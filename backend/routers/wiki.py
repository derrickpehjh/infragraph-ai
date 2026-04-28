from __future__ import annotations

import asyncio
from pathlib import Path

from fastapi import APIRouter, BackgroundTasks, HTTPException, Request
from pydantic import BaseModel

from llm.parser import safe_json
from llm.prompts import INGEST_PROMPT, LINT_PROMPT
from wiki.fetcher import fetch_url
from wiki.index import append_log, read_index, read_log, rebuild_index
from wiki.loader import slugify

router = APIRouter(prefix="/wiki", tags=["wiki"])


class IngestBody(BaseModel):
    content: str
    title: str = "untitled"
    source: str = "ui"


class IngestURLBody(BaseModel):
    url: str


class IngestBulkBody(BaseModel):
    urls: list[str]
    delay_seconds: float = 3.0   # pause between requests — be polite to servers


# ── shared ingest logic ────────────────────────────────────────────────────────

async def _run_ingest(content: str, title: str, source: str, request: Request) -> dict:
    graph = request.app.state.wiki_graph
    llm = request.app.state.llm
    wiki_path: str = request.app.state.wiki_path

    # Save raw source (immutable — LLM never modifies raw/)
    raw_dir = Path(wiki_path) / "raw"
    raw_dir.mkdir(exist_ok=True)
    (raw_dir / f"{slugify(title)}.md").write_text(content, encoding="utf-8")

    index_content = read_index(wiki_path)
    existing = list(graph.pages.keys())

    raw = await llm.generate(
        INGEST_PROMPT(content, index_content, existing), json_mode=True
    )
    data = safe_json(raw) or {}

    pages_created: list[str] = []
    pages_updated = 0

    for item in data.get("pages_to_create", []):
        p_slug = item.get("slug", "").removesuffix(".md").strip()
        p_content = item.get("content", "")
        if p_slug and p_content:
            target = Path(wiki_path) / "pages"
            target.mkdir(parents=True, exist_ok=True)
            (target / f"{p_slug}.md").write_text(p_content, encoding="utf-8")
            pages_created.append(p_slug)

    for item in data.get("pages_to_update", []):
        p_slug = item.get("slug", "").removesuffix(".md").strip()
        changes = item.get("changes", "")
        if p_slug and changes:
            # Search for page in subdirectories
            for candidate in Path(wiki_path).rglob(f"{p_slug}.md"):
                existing_text = candidate.read_text(encoding="utf-8")
                candidate.write_text(existing_text + f"\n\n{changes}", encoding="utf-8")
                pages_updated += 1
                break

    graph.load_all(wiki_path)
    rebuild_index(graph, wiki_path)
    append_log(wiki_path, f"INGEST '{title}' from {source} → {len(pages_created)} created, {pages_updated} updated")

    return {
        "pages_created": len(pages_created),
        "pages_updated": pages_updated,
        "new_slugs": pages_created,
    }


# ── endpoints ──────────────────────────────────────────────────────────────────

@router.post("/ingest")
async def ingest(body: IngestBody, request: Request):
    """Ingest raw text content through the LLM wiki pipeline."""
    if not await request.app.state.llm.is_healthy():
        raise HTTPException(status_code=503, detail="Ollama unavailable")
    return await _run_ingest(body.content, body.title, body.source, request)


@router.post("/ingest_url")
async def ingest_url(body: IngestURLBody, request: Request):
    """Fetch a URL, extract content, then run the LLM ingest pipeline."""
    if not await request.app.state.llm.is_healthy():
        raise HTTPException(status_code=503, detail="Ollama unavailable")

    url = body.url.strip()
    if not url:
        raise HTTPException(status_code=400, detail="Missing url")

    try:
        title, content = await fetch_url(url)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Fetch failed: {e}")

    if len(content) < 50:
        raise HTTPException(status_code=422, detail="Could not extract meaningful content from URL")

    return await _run_ingest(content, title, url, request)


async def _bulk_task(urls: list[str], delay: float, app_state: any, wiki_path: str) -> None:
    """Background task — runs after response is sent. Progress visible in /wiki/log."""
    from wiki.loader import WikiGraph
    llm = app_state.llm
    graph = app_state.wiki_graph

    append_log(wiki_path, f"BULK START — {len(urls)} URLs queued")

    for i, url in enumerate(urls):
        url = url.strip()
        if not url:
            continue
        try:
            title, content = await fetch_url(url)
            if len(content) < 50:
                append_log(wiki_path, f"BULK SKIP {url} — no content")
                continue

            raw_dir = Path(wiki_path) / "raw"
            raw_dir.mkdir(exist_ok=True)
            (raw_dir / f"{slugify(title)}.md").write_text(content, encoding="utf-8")

            index_content = read_index(wiki_path)
            existing = list(graph.pages.keys())
            raw = await llm.generate(INGEST_PROMPT(content, index_content, existing), json_mode=True)
            data = safe_json(raw) or {}

            created, updated = 0, 0
            for item in data.get("pages_to_create", []):
                p_slug = item.get("slug", "").removesuffix(".md").strip()
                p_content = item.get("content", "")
                if p_slug and p_content:
                    target = Path(wiki_path) / "pages"
                    target.mkdir(parents=True, exist_ok=True)
                    (target / f"{p_slug}.md").write_text(p_content, encoding="utf-8")
                    created += 1

            for item in data.get("pages_to_update", []):
                p_slug = item.get("slug", "").removesuffix(".md").strip()
                changes = item.get("changes", "")
                if p_slug and changes:
                    for candidate in Path(wiki_path).rglob(f"{p_slug}.md"):
                        candidate.write_text(candidate.read_text(encoding="utf-8") + f"\n\n{changes}", encoding="utf-8")
                        updated += 1
                        break

            graph.load_all(wiki_path)
            rebuild_index(graph, wiki_path)
            append_log(wiki_path, f"BULK OK [{i+1}/{len(urls)}] '{title}' → +{created} created, {updated} updated")

        except Exception as e:
            append_log(wiki_path, f"BULK ERR [{i+1}/{len(urls)}] {url} — {e}")

        if i < len(urls) - 1:
            await asyncio.sleep(delay)

    append_log(wiki_path, f"BULK DONE — {len(urls)} URLs processed")


@router.post("/ingest_bulk")
async def ingest_bulk(body: IngestBulkBody, request: Request, background_tasks: BackgroundTasks):
    """
    Fire-and-forget bulk URL ingest. Returns immediately — processing happens
    in the background. Poll GET /api/wiki/log to watch progress.
    """
    if not await request.app.state.llm.is_healthy():
        raise HTTPException(status_code=503, detail="Ollama unavailable")

    urls = [u.strip() for u in body.urls if u.strip()]
    if not urls:
        raise HTTPException(status_code=400, detail="No URLs provided")

    background_tasks.add_task(
        _bulk_task, urls, body.delay_seconds,
        request.app.state, request.app.state.wiki_path
    )

    return {
        "status": "started",
        "url_count": len(urls),
        "message": f"Processing {len(urls)} URLs in background. Watch the Log tab for progress.",
    }


@router.post("/lint")
async def lint(request: Request):
    """Ask LLM to audit the wiki for structural issues."""
    graph = request.app.state.wiki_graph
    llm = request.app.state.llm
    wiki_path: str = request.app.state.wiki_path

    if not await llm.is_healthy():
        raise HTTPException(status_code=503, detail="Ollama unavailable")

    index_content = read_index(wiki_path)
    sample_slugs = list(graph.pages.keys())[:5]
    sample_chunks = []
    for s in sample_slugs:
        p = graph.get_page(s)
        if p:
            sample_chunks.append(f"## {p.title}\n{p.content[:500]}")
    sample_pages = "\n\n---\n\n".join(sample_chunks)

    raw = await llm.generate(LINT_PROMPT(index_content, sample_pages), json_mode=True)
    data = safe_json(raw) or {}

    return {
        "orphans": data.get("orphans", []),
        "missing_links": data.get("missing_links", []),
        "contradictions": data.get("contradictions", []),
        "gaps": data.get("gaps", []),
    }


@router.get("/log")
async def get_log(request: Request):
    wiki_path: str = request.app.state.wiki_path
    log_text = read_log(wiki_path)
    entries = [line for line in log_text.splitlines() if line.strip()]
    return {"entries": entries}
