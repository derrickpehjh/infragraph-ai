from __future__ import annotations

import re

from fastapi import APIRouter, Request

router = APIRouter(prefix="/compare", tags=["compare"])


_FIELD_DEFAULTS = {
    "latency_ms": "N/A",
    "throughput": "N/A",
    "cost_model": "N/A",
    "ecosystem_score": "3",
    "failure_scenario": "No failure scenario documented yet.",
}


@router.get("")
async def compare(tools: str, request: Request):
    """Compare wiki pages for the given comma-separated tool slugs."""
    graph = request.app.state.wiki_graph
    slugs = [t.strip() for t in tools.split(",") if t.strip()]
    result = []

    for slug in slugs:
        page = graph.get_page(slug)
        if page is None:
            result.append({"name": slug, "error": "page not found"})
            continue

        entry = {
            "name": page.title,
            "latency_ms": _extract_metric(page, "latency_ms"),
            "throughput": _extract_metric(page, "throughput"),
            "cost_model": _extract_metric(page, "cost_model"),
            "ecosystem_score": _extract_metric(page, "ecosystem_score"),
            "failure_scenario": _extract_metric(page, "failure_scenario"),
            "tradeoffs": page.evidence or _extract_tradeoffs(page.content),
            "tags": page.tags,
        }
        result.append(entry)

    return {"tools": result}


def _extract_metric(page, field: str) -> str:
    """Extract metric from frontmatter first, then key/value body lines, then heuristics."""
    frontmatter_value = _extract_from_frontmatter(page, field)
    if frontmatter_value:
        return frontmatter_value

    body_value = _extract_key_value_in_body(page.content, field)
    if body_value:
        return body_value

    heuristic_value = _extract_metric_heuristic(page.content, field)
    if heuristic_value:
        return heuristic_value

    return _FIELD_DEFAULTS.get(field, "N/A")


def _extract_from_frontmatter(page, field: str) -> str:
    meta = getattr(page, "meta", {}) or {}
    value = meta.get(field)
    if value is None:
        return ""
    text = str(value).strip().strip('"\'')
    return text


def _extract_key_value_in_body(content: str, field: str) -> str:
    pattern = rf"(?im)^\s*{re.escape(field)}\s*[:\-]\s*(.+)$"
    match = re.search(pattern, content)
    if match:
        return match.group(1).strip()
    return ""


def _extract_metric_heuristic(content: str, field: str) -> str:
    if field == "throughput":
        m = re.search(r"(?i)(\d[\d,.]*\s*(?:MB/s|GB/s|events/sec|records per second|records/sec))", content)
        if m:
            return m.group(1).strip()

    if field == "cost_model":
        lower = content.lower()
        if "fully managed" in lower or "serverless" in lower:
            return "Managed service pricing"
        if "shard" in lower and "pricing" in lower:
            return "Shard-based pricing"
        if "self-managed" in lower or "self managed" in lower:
            return "Self-managed infra + ops"
        if "license" in lower or "enterprise" in lower:
            return "Infrastructure + optional enterprise license"

    if field == "failure_scenario":
        bullets = re.findall(r"(?im)^\s*[-*+]\s+(.+)$", content)
        for bullet in bullets:
            b = bullet.strip()
            if re.search(r"(?i)(fail|overload|rebalance|pause|disrupt|constraint|limit|degrad)", b):
                return b

    if field == "ecosystem_score":
        lower = content.lower()
        if "rich ecosystem" in lower or "kafka connect" in lower:
            return "5"
        if "smaller ecosystem" in lower or "limited ecosystem" in lower:
            return "3"
        return "4"

    if field == "latency_ms":
        m = re.search(r"(?i)(?:sub-?\s*)?(\d+(?:\.\d+)?)\s*ms", content)
        if m:
            return m.group(1)

    return ""


def _extract_tradeoffs(content: str) -> list[str]:
    """Extract bullet-point tradeoffs from content."""
    lines = content.splitlines()
    tradeoffs = []
    for line in lines:
        stripped = line.strip()
        if stripped.startswith(("-", "*", "+")) and len(stripped) > 2:
            tradeoffs.append(stripped[1:].strip())
        if len(tradeoffs) >= 6:
            break
    return tradeoffs
