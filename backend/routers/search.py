from __future__ import annotations

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from rag.retriever import retrieve
from rag.synthesizer import synthesize_query

router = APIRouter(prefix="/search", tags=["search"])


class SearchBody(BaseModel):
    query: str


@router.get("/suggest")
async def suggest(q: str, request: Request):
    """Fast prefix-match across page titles and tags. Returns top 5."""
    graph = request.app.state.wiki_graph
    q_lower = q.lower()
    results = []

    for slug, page in graph.pages.items():
        title_match = q_lower in page.title.lower()
        tag_match = any(q_lower in t.lower() for t in page.tags)
        if title_match or tag_match:
            results.append({
                "label": page.title,
                "description": ", ".join(page.tags),
                "type": page.type or "page",
                "route": f"/wiki/{slug}",
            })
        if len(results) >= 5:
            break

    return results


@router.post("")
async def search(body: SearchBody, request: Request):
    """Full RAG pipeline: retrieve relevant pages then synthesize answer."""
    graph = request.app.state.wiki_graph
    llm = request.app.state.llm
    wiki_path = request.app.state.wiki_path

    if not await llm.is_healthy():
        raise HTTPException(status_code=503, detail="Ollama is not available")

    retrieved = await retrieve(body.query, graph, llm, wiki_path)
    result = await synthesize_query(body.query, retrieved, llm)
    result["query"] = body.query
    return result
