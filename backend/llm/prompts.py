from __future__ import annotations


def SELECT_PAGES_PROMPT(index_content: str, query: str) -> str:
    return (
        "You are a wiki navigation assistant. "
        "Given the wiki index below and a user query, return a JSON array of page slugs "
        "that are most relevant. Return ONLY the JSON array, no explanation.\n\n"
        f"WIKI INDEX:\n{index_content}\n\n"
        f"USER QUERY: {query}\n\n"
        'Return format: ["slug-one", "slug-two"]'
    )


def SYNTHESIZE_QUERY_PROMPT(pages_content: str, query: str) -> str:
    return (
        "You are an infrastructure architecture advisor. "
        "Using the wiki pages below, answer the query and return a single JSON object.\n\n"
        f"WIKI CONTENT:\n{pages_content}\n\n"
        f"QUERY: {query}\n\n"
        "Return JSON with these exact keys:\n"
        "{\n"
        '  "recommendation": "string",\n'
        '  "why": ["string"],\n'
        '  "alternatives": [{"name": "string", "reason": "string"}],\n'
        '  "tradeoffs": [{"type": "pro"|"con", "text": "string"}],\n'
        '  "graph_nodes": [{"id": "string", "label": "string", "type": "string", "x": 0, "y": 0}],\n'
        '  "graph_edges": [{"source": "string", "target": "string", "active": true}],\n'
        '  "evidence": [{"tag": "string", "relevance": "string", "excerpt": "string"}]\n'
        "}"
    )


def ARCHITECT_PROMPT(pages_content: str, constraints: str) -> str:
    return (
        "You are a cloud infrastructure architect. "
        "Using the wiki pages below, design an architecture matching the constraints "
        "and return a single JSON object.\n\n"
        f"WIKI CONTENT:\n{pages_content}\n\n"
        f"CONSTRAINTS: {constraints}\n\n"
        "Return JSON with these exact keys:\n"
        "{\n"
        '  "nodes": [{"id": "string", "label": "string", "sub": "string", "icon": "string"}],\n'
        '  "report": {\n'
        '    "why": "string",\n'
        '    "cost_usd": 0,\n'
        '    "complexity_score": 0,\n'
        '    "tradeoffs": ["string"],\n'
        '    "risks": [{"name": "string", "level": "string", "pct": 0}]\n'
        "  }\n"
        "}"
    )


def INGEST_PROMPT(
    source_content: str, schema_content: str, existing_pages_list: list[str]
) -> str:
    existing = ", ".join(existing_pages_list) or "none"
    return (
        "You are a wiki curator. "
        "Given new source content and the existing wiki schema, determine which pages "
        "to create or update. Return a single JSON object.\n\n"
        f"SOURCE CONTENT:\n{source_content}\n\n"
        f"WIKI SCHEMA:\n{schema_content}\n\n"
        f"EXISTING PAGE SLUGS: {existing}\n\n"
        "Return JSON with these exact keys:\n"
        "{\n"
        '  "pages_to_update": [{"slug": "string", "changes": "string"}],\n'
        '  "pages_to_create": [{"slug": "string", "content": "string"}],\n'
        '  "index_additions": ["string"]\n'
        "}"
    )


def LINT_PROMPT(index_content: str, sample_pages: str) -> str:
    return (
        "You are a wiki quality auditor. "
        "Analyse the wiki index and sample pages for structural issues. "
        "Return a single JSON object.\n\n"
        f"INDEX:\n{index_content}\n\n"
        f"SAMPLE PAGES:\n{sample_pages}\n\n"
        "Return JSON with these exact keys:\n"
        "{\n"
        '  "orphans": ["slug"],\n'
        '  "missing_links": [{"page": "slug", "should_link_to": "slug"}],\n'
        '  "contradictions": ["string"],\n'
        '  "gaps": ["string"]\n'
        "}"
    )
