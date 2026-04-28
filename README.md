# InfraGraph AI

**Graph-powered infrastructure decision copilot.** Ask a natural language question about your infrastructure stack and get a structured recommendation backed by a curated knowledge graph — then compare shortlisted tools, generate a constraint-aware architecture, and export Terraform.

> **Retrieval method:** InfraGraph uses the [Karpathy wiki pattern](https://karpathy.ai) — no vector database. The LLM reads a compact `wiki/index.md`, selects the relevant page slugs, then reads those full `.md` files as context before synthesising its answer.

---

## Features

- **RAG Query** — Ask any infra question; get a recommendation with *why*, alternatives, tradeoffs, and an interactive evidence-backed graph
- **Graph Explorer** — Click any node to BFS-expand its neighbourhood; inspect full wiki pages inline
- **Tool Compare** — Side-by-side latency, throughput, cost model, ecosystem score, and failure scenarios for any set of tools
- **Architect** — Specify cloud + scale + latency + priority → get a labelled architecture diagram + cost/complexity report + Terraform HCL
- **Wiki Ingest** — Feed new URLs (Medium, Reddit, arXiv, generic HTML) into the knowledge base via the API; the LLM creates or updates pages automatically

---

## Architecture

```
External Sources ──► fetcher.py ──► wiki/pages/ (35 .md files)
                                         │
                     WikiGraph ◄─────────┘   ──► wiki/index.md
                     (loader.py)
                          │
           ┌──────────────┴───────────────┐
           ▼                              ▼
     Karpathy RAG                   BFS graph.py
  (retriever + synthesizer)        (neighbor expand)
           │
           ▼
     FastAPI :8001
  /search · /graph · /architect · /compare · /wiki
           │
           ▼
     Next.js 14 :3000           Ollama :11434
  Query · Explorer               llama3.2
  Compare · Architect            JSON mode
```

See [`Architecture.html`](Architecture.html) for the full annotated system diagram.

---

## Tech Stack

| Layer | Stack |
|---|---|
| Frontend | Next.js 14, React 18, TypeScript 5, Tailwind CSS 3, React Flow 11, Dagre |
| Backend | FastAPI 0.111, Pydantic v2, uvicorn, Python 3.11, httpx |
| Inference | Ollama (llama3.2) — local, JSON mode, no GPU required |
| Wiki ingest | BeautifulSoup4, feedparser, python-frontmatter |
| Infra | Docker Compose, ngrok |

---

## Prerequisites

- **Docker + Docker Compose** v2+
- **Ollama** running on the host with `llama3.2` pulled:
  ```bash
  ollama pull llama3.2
  ```
- **ngrok** account (free tier) — only needed for a public URL; the app works fully without it

---

## Quick Start

```bash
# 1. Clone
git clone https://github.com/<your-username>/infragraph-ai.git
cd infragraph-ai

# 2. Configure environment
cp .env.example .env
# Edit .env — add your NGROK_AUTHTOKEN and NGROK_DOMAIN if you want a public URL

# 3. Start
docker compose up --build

# 4. Open
open http://localhost:3000
```

Backend API is available at `http://localhost:8001`. ngrok inspector UI at `http://localhost:4041`.

---

## Development (without Docker)

**Backend:**
```bash
cd backend
python -m venv .venv && source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
WIKI_PATH=../wiki OLLAMA_URL=http://localhost:11434 uvicorn main:app --reload --port 8001
```

**Frontend:**
```bash
cd frontend
npm install
NEXT_PUBLIC_API_URL=http://localhost:8001 npm run dev
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/search` | RAG query → recommendation + graph + evidence |
| `GET`  | `/api/search/suggest?q=` | Prefix autocomplete (top 5) |
| `GET`  | `/api/graph/nodes` | Full graph (all pages + edges) |
| `GET`  | `/api/graph/nodes/{slug}` | Single page with related + evidence |
| `GET`  | `/api/graph/discover/{slug}?depth=2` | BFS neighbour expansion |
| `POST` | `/api/architect/generate` | Constraint-driven architecture + cost report |
| `GET`  | `/api/compare?tools=kafka,kinesis` | Tool comparison metrics |
| `POST` | `/api/wiki/ingest` | Ingest raw text → new/updated wiki pages |
| `POST` | `/api/wiki/ingest_url` | Fetch URL and ingest |
| `POST` | `/api/wiki/ingest_bulk` | Fire-and-forget bulk URL ingest |
| `POST` | `/api/wiki/lint` | Audit wiki for orphans, broken links, gaps |
| `GET`  | `/api/wiki/log` | Operation audit trail |
| `GET`  | `/health` | Service health + Ollama status + page count |

---

## Wiki Structure

```
wiki/
├── SCHEMA.md          # Page format spec and LLM maintenance rules
├── index.md           # Auto-generated index grouped by category
├── log.md             # Append-only operation audit trail
├── pages/
│   ├── tools/         # 22 infrastructure tool pages (kafka, kinesis, mongodb, …)
│   ├── concepts/      # rag, streaming, vector-search, caching
│   ├── constraints/   # high-throughput, low-latency, fault-tolerance, cost-sensitive
│   └── use-cases/     # fraud-detection, real-time-analytics, rag-system, llm-inference, siem-pipeline
└── raw/               # Immutable seed source files — LLM never modifies these
```

Each page is a Markdown file with YAML frontmatter (`title`, `type`, `category`, `tags`, `updated`) and `[[wikilink]]` syntax for cross-references. See [`wiki/SCHEMA.md`](wiki/SCHEMA.md) for the full schema.

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

---

## License

MIT
