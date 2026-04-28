from __future__ import annotations

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from rag.retriever import retrieve
from rag.synthesizer import synthesize_architect

router = APIRouter(prefix="/architect", tags=["architect"])


class ArchitectBody(BaseModel):
    cloud: str
    scale: int
    latency: str
    priority: str


@router.post("/generate")
async def generate(body: ArchitectBody, request: Request):
    """Generate an architecture recommendation from constraints."""
    graph = request.app.state.wiki_graph
    llm = request.app.state.llm
    wiki_path = request.app.state.wiki_path

    if not await llm.is_healthy():
        raise HTTPException(status_code=503, detail="Ollama is not available")

    query = f"{body.latency} {body.priority} architecture on {body.cloud} at scale {body.scale}"
    retrieved = await retrieve(query, graph, llm, wiki_path)
    constraints = (
        f"Cloud: {body.cloud}, Scale: {body.scale}, "
        f"Latency: {body.latency}, Priority: {body.priority}"
    )
    result = await synthesize_architect(constraints, retrieved, llm)
    return result
