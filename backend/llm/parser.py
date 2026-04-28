from __future__ import annotations

import json
import re


def safe_json(text: str) -> dict | None:
    """Extract the first valid JSON object or array from LLM output."""
    # Strip markdown code fences
    cleaned = re.sub(r"```(?:json)?\s*", "", text).replace("```", "").strip()

    # Try direct parse first
    try:
        result = json.loads(cleaned)
        if isinstance(result, (dict, list)):
            return result
    except json.JSONDecodeError:
        pass

    # Find the first { ... } or [ ... ] block
    for pattern in (r"\{[\s\S]*\}", r"\[[\s\S]*\]"):
        match = re.search(pattern, cleaned)
        if match:
            try:
                result = json.loads(match.group())
                if isinstance(result, (dict, list)):
                    return result
            except json.JSONDecodeError:
                continue

    return None


def ensure_keys(data: dict, required: list[str]) -> dict:
    """Return data with missing keys set to [] or empty string."""
    for key in required:
        if key not in data:
            data[key] = [] if key not in ("recommendation", "why_text", "cost_usd", "complexity_score") else ""
    return data
