from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path

from wiki.loader import WikiGraph


def read_index(wiki_path: str) -> str:
    p = Path(wiki_path) / "index.md"
    if not p.exists():
        return ""
    return p.read_text(encoding="utf-8", errors="replace")


def read_log(wiki_path: str) -> str:
    p = Path(wiki_path) / "log.md"
    if not p.exists():
        return ""
    return p.read_text(encoding="utf-8", errors="replace")


def append_log(wiki_path: str, entry: str) -> None:
    p = Path(wiki_path) / "log.md"
    ts = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    line = f"[{ts}] {entry}\n"
    existing = p.read_text(encoding="utf-8", errors="replace") if p.exists() else ""
    p.write_text(line + existing, encoding="utf-8")


def rebuild_index(graph: WikiGraph, wiki_path: str) -> None:
    lines: list[str] = ["# Wiki Index\n"]
    by_category: dict[str, list] = {}
    for slug, page in sorted(graph.pages.items()):
        cat = page.category or "misc"
        by_category.setdefault(cat, []).append((slug, page))

    for cat, pages in sorted(by_category.items()):
        lines.append(f"\n## {cat.title()}\n")
        for slug, page in pages:
            tags_str = ", ".join(page.tags)
            lines.append(f"- [{page.title}]({page.path}) `{slug}` — {tags_str}\n")

    Path(wiki_path, "index.md").write_text("".join(lines), encoding="utf-8")
