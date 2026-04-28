"""URL content fetcher for wiki ingest pipeline.

Handles Medium, arxiv, Reddit, docs sites, and engineering blogs.
Returns (title, cleaned_text) ready for LLM processing.
"""
from __future__ import annotations

import json
import re
import httpx
from bs4 import BeautifulSoup

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (compatible; InfraGraphBot/1.0; "
        "+https://infragraph.ai/bot)"
    ),
    "Accept-Language": "en-US,en;q=0.9",
}

MAX_CHARS = 12_000  # keep within llama3.2 context budget


async def fetch_url(url: str) -> tuple[str, str]:
    """Fetch a URL and return (title, extracted_text)."""
    async with httpx.AsyncClient(
        headers=HEADERS, follow_redirects=True, timeout=30.0,
        verify=False,  # avoid SSL cert issues on some hosts
    ) as client:
        if _is_reddit(url):
            return await _fetch_reddit(url, client)
        if _is_arxiv(url):
            return await _fetch_arxiv(url, client)
        if _is_medium(url):
            return await _fetch_medium(url, client)
        return await _fetch_html(url, client)


# ── Helpers ────────────────────────────────────────────────────────────────────

def _is_reddit(url: str) -> bool:
    return "reddit.com" in url

def _is_arxiv(url: str) -> bool:
    return "arxiv.org" in url

def _is_medium(url: str) -> bool:
    return "medium.com" in url


async def _fetch_reddit(url: str, client: httpx.AsyncClient) -> tuple[str, str]:
    """Fetch Reddit JSON — top posts + titles from a subreddit or thread."""
    json_url = url.rstrip("/") + ".json?limit=25&sort=top&t=month"
    try:
        resp = await client.get(json_url, headers={**HEADERS, "Accept": "application/json"})
        data = resp.json()
        posts = data.get("data", {}).get("children", [])
        lines = []
        for p in posts[:20]:
            d = p.get("data", {})
            title = d.get("title", "")
            body = d.get("selftext", "")[:500]
            score = d.get("score", 0)
            lines.append(f"[score:{score}] {title}\n{body}")
        title = f"Reddit top posts — {url.split('r/')[-1].split('/')[0]}"
        return title, "\n\n".join(lines)[:MAX_CHARS]
    except Exception:
        # Fallback to HTML scrape
        return await _fetch_html(url, client)


async def _fetch_arxiv(url: str, client: httpx.AsyncClient) -> tuple[str, str]:
    """Fetch arxiv abstract page — abstract + metadata only (no full PDF)."""
    # Normalise to abstract page
    arxiv_id = re.search(r"(\d{4}\.\d{4,5})", url)
    if arxiv_id:
        abs_url = f"https://arxiv.org/abs/{arxiv_id.group(1)}"
    else:
        abs_url = url
    resp = await client.get(abs_url)
    soup = BeautifulSoup(resp.text, "html.parser")

    title_tag = soup.find("h1", class_="title")
    title = title_tag.get_text(strip=True).replace("Title:", "").strip() if title_tag else abs_url

    abstract_tag = soup.find("blockquote", class_="abstract")
    abstract = abstract_tag.get_text(strip=True).replace("Abstract:", "").strip() if abstract_tag else ""

    authors_tag = soup.find("div", class_="authors")
    authors = authors_tag.get_text(strip=True) if authors_tag else ""

    content = f"Title: {title}\nAuthors: {authors}\n\nAbstract:\n{abstract}"
    return title, content[:MAX_CHARS]


async def _fetch_medium(url: str, client: httpx.AsyncClient) -> tuple[str, str]:
    """Fetch a Medium article via their public RSS feed (no login required).

    Medium serves a JS/login wall to bots on article pages, but their per-author
    RSS feed returns the full article body as HTML in <content:encoded>.
    Strategy:
      1. Parse the author handle + article slug from the URL.
      2. Fetch the author's RSS feed and find the matching entry by URL.
      3. If not found (cross-publication articles), fall back to HTML scrape
         with a realistic browser User-Agent that Medium accepts more often.
    """
    import xml.etree.ElementTree as ET

    # Build a list of RSS feeds to try, in priority order.
    # Patterns handled:
    #   medium.com/@handle/slug          → feed/@handle
    #   handle.medium.com/slug           → feed/@handle
    #   publication.medium.com/slug      → feed/publication (publication feed)
    #   medium.com/publication/slug      → feed/publication
    rss_candidates: list[str] = []

    m = re.search(r"medium\.com/@([\w-]+)", url)
    if m:
        rss_candidates.append(f"https://medium.com/feed/@{m.group(1)}")

    m2 = re.match(r"https?://([\w-]+)\.medium\.com/", url)
    if m2 and m2.group(1) not in ("www", "blog"):
        handle = m2.group(1)
        rss_candidates.append(f"https://medium.com/feed/@{handle}")
        rss_candidates.append(f"https://{handle}.medium.com/feed")

    m3 = re.search(r"medium\.com/([\w-]+)/[\w-]", url)
    if m3 and not m3.group(1).startswith("@"):
        rss_candidates.append(f"https://medium.com/feed/{m3.group(1)}")

    slug = url.split("?")[0].rstrip("/").split("/")[-1]

    for author_rss in rss_candidates:
        try:
            rss_resp = await client.get(author_rss, timeout=20.0)
            if rss_resp.status_code != 200:
                continue
            root = ET.fromstring(rss_resp.text)
            ns = {"content": "http://purl.org/rss/1.0/modules/content/"}
            for item in root.iter("item"):
                item_link = (item.findtext("link") or item.findtext("guid") or "").strip()
                if slug and slug in item_link:
                    title = (item.findtext("title") or "").strip()
                    raw_html = item.findtext("content:encoded", namespaces=ns) or ""
                    soup = BeautifulSoup(raw_html, "html.parser")
                    text = soup.get_text(separator="\n", strip=True)
                    text = re.sub(r"\n{3,}", "\n\n", text)
                    if len(text) >= 50:
                        return title or url, text[:MAX_CHARS]
        except Exception:
            continue  # try next candidate

    # Fallback: try HTML with a desktop Chrome UA — sometimes works for public posts
    chrome_headers = {
        **HEADERS,
        "User-Agent": (
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) "
            "Chrome/124.0.0.0 Safari/537.36"
        ),
    }
    try:
        resp = await client.get(url, headers=chrome_headers, timeout=20.0)
        soup = BeautifulSoup(resp.text, "html.parser")
        title_tag = soup.find("title")
        title = title_tag.get_text(strip=True) if title_tag else url
        for tag in soup(["script", "style", "nav", "footer", "header", "aside"]):
            tag.decompose()
        article = soup.find("article") or soup.find("main") or soup.find("body")
        text = article.get_text(separator="\n", strip=True) if article else ""
        text = re.sub(r"\n{3,}", "\n\n", text)
        if len(text) >= 50:
            return title, text[:MAX_CHARS]
    except Exception:
        pass

    raise ValueError(f"Could not extract content from Medium URL: {url}")


_404_SIGNALS = re.compile(
    r"(page not found|404|not found|no such file|document not found"
    r"|couldn.t find|doesn.t exist|moved permanently)",
    re.I,
)

async def _fetch_html(url: str, client: httpx.AsyncClient) -> tuple[str, str]:
    """Generic HTML fetcher — extracts main article/content text."""
    resp = await client.get(url)

    # Reject 4xx/5xx responses outright
    if resp.status_code >= 400:
        raise ValueError(f"HTTP {resp.status_code} for {url}")

    soup = BeautifulSoup(resp.text, "html.parser")

    # Title
    title_tag = soup.find("title")
    title = title_tag.get_text(strip=True) if title_tag else url

    # Reject pages that are clearly 404s served with 200 status
    if _404_SIGNALS.search(title):
        raise ValueError(f"Page appears to be a 404 (title: {title!r})")

    # Remove noise
    for tag in soup(["script", "style", "nav", "footer", "header",
                     "aside", "form", "noscript", "iframe"]):
        tag.decompose()

    # Prefer semantic content containers
    content_tag = (
        soup.find("article")
        or soup.find("main")
        or soup.find(class_=re.compile(r"(post|article|content|entry|prose)", re.I))
        or soup.find("body")
    )
    text = content_tag.get_text(separator="\n", strip=True) if content_tag else ""

    # Collapse excessive blank lines
    text = re.sub(r"\n{3,}", "\n\n", text)

    return title, text[:MAX_CHARS]
