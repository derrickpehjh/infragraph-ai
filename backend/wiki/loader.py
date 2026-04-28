from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path


@dataclass
class WikiPage:
    title: str
    type: str
    category: str
    tags: list[str]
    content: str
    path: str
    related: list[str] = field(default_factory=list)
    evidence: list[dict] = field(default_factory=list)
    meta: dict = field(default_factory=dict)


class WikiGraph:
    def __init__(self) -> None:
        self.pages: dict[str, WikiPage] = {}
        self.edges: dict[str, set[str]] = {}

    def load_all(self, wiki_path: str) -> None:
        root = Path(wiki_path)
        self.pages.clear()
        self.edges.clear()

        for md_file in root.rglob("*.md"):
            if md_file.name in ("index.md", "log.md"):
                continue
            content = md_file.read_text(encoding="utf-8", errors="replace")
            slug = slugify(md_file.stem)
            meta = _parse_frontmatter(content)
            body = _strip_frontmatter(content)
            linked_slugs = parse_links(body)

            page = WikiPage(
                title=meta.get("title", md_file.stem),
                type=meta.get("type", ""),
                category=meta.get("category", ""),
                tags=_coerce_list(meta.get("tags", [])),
                content=body,
                path=str(md_file.relative_to(root)),
                related=linked_slugs,
                evidence=_coerce_list(meta.get("evidence", [])),
                meta=meta,
            )
            self.pages[slug] = page

        for slug, page in self.pages.items():
            self.edges.setdefault(slug, set())
            for target in page.related:
                if target in self.pages:
                    self.edges[slug].add(target)
                    self.edges.setdefault(target, set()).add(slug)

    def get_page(self, slug: str) -> WikiPage | None:
        return self.pages.get(slug)

    def get_neighbors(self, slug: str) -> list[str]:
        return list(self.edges.get(slug, set()))

    def get_all_slugs(self) -> list[str]:
        return list(self.pages.keys())


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def slugify(title: str) -> str:
    return re.sub(r"[^a-z0-9-]", "-", title.lower().strip()).strip("-")


def parse_links(content: str) -> list[str]:
    titles = re.findall(r"\[\[([^\]]+)\]\]", content)
    return [slugify(t) for t in titles]


def _parse_frontmatter(content: str) -> dict:
    meta: dict = {}
    if not content.startswith("---"):
        return meta
    end = content.find("---", 3)
    if end == -1:
        return meta
    block = content[3:end].strip()
    for line in block.splitlines():
        if ":" in line:
            k, _, v = line.partition(":")
            meta[k.strip()] = v.strip()
    return meta


def _strip_frontmatter(content: str) -> str:
    if not content.startswith("---"):
        return content
    end = content.find("---", 3)
    if end == -1:
        return content
    return content[end + 3:].strip()


def _coerce_list(value) -> list:
    if isinstance(value, list):
        return value
    if isinstance(value, str):
        cleaned = value.strip("[]")
        return [v.strip() for v in cleaned.split(",") if v.strip()]
    return []
