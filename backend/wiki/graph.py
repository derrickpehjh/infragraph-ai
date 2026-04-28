from __future__ import annotations

from collections import deque

from wiki.loader import WikiGraph


def find_relevant_slugs(
    graph: WikiGraph, concepts: list[str], constraints: list[str]
) -> list[str]:
    """Return slugs whose title or tags overlap with concepts/constraints."""
    terms = {t.lower() for t in concepts + constraints}
    results: list[str] = []
    for slug, page in graph.pages.items():
        page_terms = {page.title.lower()} | {t.lower() for t in page.tags}
        if page_terms & terms:
            results.append(slug)
    return results


def expand_neighbors(
    graph: WikiGraph, slugs: list[str], depth: int = 1
) -> set[str]:
    """BFS expansion up to `depth` hops from the seed slugs."""
    visited: set[str] = set(slugs)
    frontier: deque[tuple[str, int]] = deque((s, 0) for s in slugs)

    while frontier:
        current, d = frontier.popleft()
        if d >= depth:
            continue
        for neighbor in graph.get_neighbors(current):
            if neighbor not in visited:
                visited.add(neighbor)
                frontier.append((neighbor, d + 1))

    return visited


def get_graph_json(graph: WikiGraph) -> dict:
    """Serialise the full graph to a JSON-friendly dict."""
    nodes = [
        {
            "id": slug,
            "label": page.title,
            "type": page.type,
            "tags": page.tags,
        }
        for slug, page in graph.pages.items()
    ]

    seen: set[tuple[str, str]] = set()
    edges: list[dict] = []
    for source, targets in graph.edges.items():
        for target in targets:
            key = tuple(sorted((source, target)))
            if key not in seen:
                seen.add(key)
                edges.append({"source": source, "target": target})

    return {"nodes": nodes, "edges": edges}
