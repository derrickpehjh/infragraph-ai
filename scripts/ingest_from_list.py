#!/usr/bin/env python3
"""
Simple batch ingester that reads data/ingest_sources.json and calls
the backend endpoints `/api/wiki/ingest_url` and `/api/wiki/ingest_feed`.

Usage:
  python scripts/ingest_from_list.py --backend http://localhost:8001

This uses only the Python standard library (urllib) so no extra deps are required.
"""
import argparse
import json
import sys
from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError


def post_json(url, payload):
    data = json.dumps(payload).encode("utf-8")
    req = Request(url, data=data, headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urlopen(req, timeout=30) as resp:
            return resp.read().decode("utf-8"), resp.getcode()
    except HTTPError as e:
        return e.read().decode("utf-8"), e.code
    except URLError as e:
        return str(e), None


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--backend", default="http://localhost:8001", help="Backend base URL")
    p.add_argument("--file", default="data/ingest_sources.json")
    p.add_argument("--max-feeds", type=int, default=5)
    args = p.parse_args()

    try:
        with open(args.file, "r", encoding="utf-8") as f:
            data = json.load(f)
    except Exception as e:
        print("Failed to read ingest list:", e)
        sys.exit(1)

    urls = data.get("urls", [])
    feeds = data.get("feeds", [])

    print(f"Ingesting {len(urls)} URLs and {len(feeds)} feeds to {args.backend}")

    for u in urls:
        print("-> Ingest URL:", u)
        out, code = post_json(f"{args.backend}/api/wiki/ingest_url", {"url": u})
        print(code, out[:1000])

    if feeds:
        feed_batch = feeds
        print("-> Ingest feeds batch:", feed_batch)
        out, code = post_json(f"{args.backend}/api/wiki/ingest_feed", {"feed_urls": feed_batch, "max_items": args.max_feeds})
        print(code, out[:2000])


if __name__ == "__main__":
    main()
