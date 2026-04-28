from __future__ import annotations

from pathlib import Path

from llm.client import OllamaClient
from llm.parser import safe_json
from llm.prompts import SELECT_PAGES_PROMPT
from wiki.index import read_index
from wiki.loader import WikiGraph, WikiPage


async def retrieve(
    query: str,
    graph: WikiGraph,
    llm: OllamaClient,
    wiki_path: str,
) -> dict:
    """Karpathy wiki pattern: index -> LLM selects slugs -> read full pages."""
    index_content = read_index(wiki_path)

    raw = await llm.generate(SELECT_PAGES_PROMPT(index_content, query))
    parsed = safe_json(raw)

    selected_slugs: list[str] = []
    if isinstance(parsed, list):
        selected_slugs = [s for s in parsed if isinstance(s, str)]
    elif isinstance(parsed, dict) and "slugs" in parsed:
        selected_slugs = parsed["slugs"]

    # Fallback: return all slugs if LLM gave nothing
    if not selected_slugs:
        selected_slugs = graph.get_all_slugs()[:10]

    raw_pages: list[WikiPage] = []
    chunks: list[str] = []

    for slug in selected_slugs:
        page = graph.get_page(slug)
        if page is None:
            page = _load_page_from_disk(slug, wiki_path)
        if page:
            raw_pages.append(page)
            chunks.append(f"## {page.title}\n{page.content}")

    pages_content = "\n\n---\n\n".join(chunks)

    return {
        "selected_slugs": selected_slugs,
        "pages_content": pages_content,
        "raw_pages": raw_pages,
    }


def _load_page_from_disk(slug: str, wiki_path: str) -> WikiPage | None:
    """Try to read a page directly from disk by slug."""
    candidate = Path(wiki_path) / f"{slug}.md"
    if not candidate.exists():
        return None
    from wiki.loader import WikiPage, _parse_frontmatter, _strip_frontmatter, _coerce_list, parse_links
    content = candidate.read_text(encoding="utf-8", errors="replace")
    meta = _parse_frontmatter(content)
    body = _strip_frontmatter(content)
    return WikiPage(
        title=meta.get("title", slug),
        type=meta.get("type", ""),
        category=meta.get("category", ""),
        tags=_coerce_list(meta.get("tags", [])),
        content=body,
        path=str(candidate.name),
        related=parse_links(body),
        evidence=_coerce_list(meta.get("evidence", [])),
    )
