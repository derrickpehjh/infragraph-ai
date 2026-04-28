from __future__ import annotations

from fastapi import APIRouter, HTTPException, Request

from wiki.graph import expand_neighbors, get_graph_json

router = APIRouter(prefix="/graph", tags=["graph"])


@router.get("/nodes")
async def all_nodes(request: Request):
    """Return the full graph as nodes + edges."""
    graph = request.app.state.wiki_graph
    return get_graph_json(graph)


@router.get("/nodes/{slug}")
async def get_node(slug: str, request: Request):
    """Return a single wiki page by slug."""
    graph = request.app.state.wiki_graph
    page = graph.get_page(slug)
    if page is None:
        raise HTTPException(status_code=404, detail=f"Page '{slug}' not found")
    return {
        "title": page.title,
        "content": page.content,
        "related": page.related,
        "evidence": page.evidence,
        "tags": page.tags,
        "type": page.type,
        "category": page.category,
        "path": page.path,
    }


@router.get("/discover/{slug}")
async def discover(slug: str, request: Request, depth: int = 2):
    """BFS-expand from slug to find neighbouring nodes and edges."""
    graph = request.app.state.wiki_graph
    if graph.get_page(slug) is None:
        raise HTTPException(status_code=404, detail=f"Page '{slug}' not found")

    expanded = expand_neighbors(graph, [slug], depth=depth)
    nodes = []
    seen_edges: set[tuple[str, str]] = set()
    edges = []

    for s in expanded:
        page = graph.get_page(s)
        if page:
            nodes.append({"id": s, "label": page.title, "type": page.type, "tags": page.tags})
        for neighbor in graph.get_neighbors(s):
            if neighbor in expanded:
                key = tuple(sorted((s, neighbor)))
                if key not in seen_edges:
                    seen_edges.add(key)
                    edges.append({"source": s, "target": neighbor})

    return {"nodes": nodes, "edges": edges, "origin": slug}
