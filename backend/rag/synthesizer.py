from __future__ import annotations

from llm.client import OllamaClient
from llm.parser import ensure_keys, safe_json
from llm.prompts import ARCHITECT_PROMPT, SYNTHESIZE_QUERY_PROMPT

_QUERY_KEYS = [
    "recommendation", "why", "alternatives", "tradeoffs",
    "graph_nodes", "graph_edges", "evidence",
]

_ARCHITECT_KEYS = ["nodes", "report"]

_SAFE_QUERY_DEFAULT = {
    "recommendation": "",
    "why": [],
    "alternatives": [],
    "tradeoffs": [],
    "graph_nodes": [],
    "graph_edges": [],
    "evidence": [],
    "error": "LLM returned invalid JSON",
}

_SAFE_ARCHITECT_DEFAULT = {
    "nodes": [],
    "report": {
        "why": "",
        "cost_usd": 0,
        "complexity_score": 0,
        "tradeoffs": [],
        "risks": [],
    },
    "error": "LLM returned invalid JSON",
}


async def synthesize_query(
    query: str, retrieved: dict, llm: OllamaClient
) -> dict:
    pages_content = retrieved.get("pages_content", "")
    raw = await llm.generate(
        SYNTHESIZE_QUERY_PROMPT(pages_content, query), json_mode=True
    )
    data = safe_json(raw)
    if not isinstance(data, dict):
        return _SAFE_QUERY_DEFAULT.copy()
    return ensure_keys(data, _QUERY_KEYS)


async def synthesize_architect(
    constraints: str, retrieved: dict, llm: OllamaClient
) -> dict:
    pages_content = retrieved.get("pages_content", "")
    raw = await llm.generate(
        ARCHITECT_PROMPT(pages_content, constraints), json_mode=True
    )
    data = safe_json(raw)
    if not isinstance(data, dict):
        return _SAFE_ARCHITECT_DEFAULT.copy()
    return ensure_keys(data, _ARCHITECT_KEYS)
