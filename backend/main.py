from __future__ import annotations

import asyncio
import os

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from llm.client import OllamaClient
from routers import architect, compare, graph, search, wiki
from wiki.index import read_index
from wiki.loader import WikiGraph

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://ollama:11434")
WIKI_PATH = os.getenv("WIKI_PATH", "/wiki")
MODEL = "llama3.1:8b"


async def _wait_for_ollama(llm: OllamaClient, retries: int = 30, delay: float = 2.0) -> None:
    for attempt in range(retries):
        if await llm.is_healthy():
            print(f"[startup] Ollama ready after {attempt} retries")
            return
        print(f"[startup] Waiting for Ollama ({attempt + 1}/{retries})...")
        await asyncio.sleep(delay)
    print("[startup] WARNING: Ollama did not become healthy in time")


async def _ensure_model(llm: OllamaClient) -> None:
    try:
        models = await llm.list_models()
        if not any(MODEL in m for m in models):
            print(f"[startup] Pulling {MODEL}...")
            await llm.pull_model(MODEL)
            print(f"[startup] {MODEL} ready")
        else:
            print(f"[startup] {MODEL} already present")
    except Exception as exc:
        print(f"[startup] Could not pull model: {exc}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    llm = OllamaClient(OLLAMA_URL, model=MODEL)
    await _wait_for_ollama(llm)
    await _ensure_model(llm)

    graph = WikiGraph()
    graph.load_all(WIKI_PATH)
    print(f"[startup] Wiki loaded: {len(graph.pages)} pages")

    app.state.llm = llm
    app.state.wiki_graph = graph
    app.state.wiki_path = WIKI_PATH

    yield

    await llm._http.aclose()


app = FastAPI(title="InfraGraph AI", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(search.router, prefix="/api")
app.include_router(graph.router, prefix="/api")
app.include_router(architect.router, prefix="/api")
app.include_router(compare.router, prefix="/api")
app.include_router(wiki.router, prefix="/api")


@app.get("/health")
async def health():
    llm: OllamaClient = app.state.llm
    ollama_ok = await llm.is_healthy()
    wiki_graph: WikiGraph = app.state.wiki_graph
    return {
        "status": "ok",
        "ollama": ollama_ok,
        "wiki_pages": len(wiki_graph.pages),
    }
