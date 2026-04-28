# InfraGraph AI — Build Progress

## Resume Instructions
If Claude's context reset, read this file + `PLAN.md` to continue.
All source HTML prototypes are in `C:\Users\derri\AppData\Local\Temp\code*.html`.

## Architecture Summary
- Frontend: Next.js 14 + Tailwind (port 3000)
- Backend: FastAPI Python 3.11 (port 8000)
- LLM: Ollama llama3.2 (port 11434) — NO vector DB
- Retrieval: LLM reads wiki/index.md → selects pages → reads full pages (Karpathy pattern)
- Public URL: ngrok → port 3000

## Task Checklist

### Phase 1: Scaffold ✅
- [x] Directory structure created

### Phase 2: Config Files
- [ ] docker-compose.yml
- [ ] frontend/Dockerfile
- [ ] backend/Dockerfile
- [ ] ngrok.sh
- [ ] frontend/package.json
- [ ] frontend/tailwind.config.ts
- [ ] frontend/next.config.ts
- [ ] backend/requirements.txt

### Phase 3: Wiki Content ✅
- [x] wiki/SCHEMA.md
- [x] wiki/index.md
- [x] wiki/log.md
- [x] wiki/pages/tools/ (22 files)
- [x] wiki/pages/concepts/ (4 files: rag, streaming, vector-search, caching)
- [x] wiki/pages/constraints/ (4 files: high-throughput, low-latency, fault-tolerance, cost-sensitive)
- [x] wiki/pages/use-cases/ (5 files: fraud-detection, real-time-analytics, rag-system, llm-inference, siem-pipeline)
- [x] wiki/raw/ (3 seed source files)

### Phase 4: Backend
- [ ] backend/main.py
- [ ] backend/wiki/loader.py
- [ ] backend/wiki/graph.py
- [ ] backend/wiki/index.py
- [ ] backend/llm/client.py
- [ ] backend/llm/prompts.py
- [ ] backend/llm/parser.py
- [ ] backend/rag/retriever.py
- [ ] backend/rag/synthesizer.py
- [ ] backend/routers/search.py
- [ ] backend/routers/architect.py
- [ ] backend/routers/compare.py
- [ ] backend/routers/graph.py
- [ ] backend/routers/wiki.py

### Phase 5: Frontend
- [ ] frontend/app/globals.css
- [ ] frontend/app/layout.tsx
- [ ] frontend/app/page.tsx (landing)
- [ ] frontend/app/app/layout.tsx (sidebar shell)
- [ ] frontend/components/Sidebar.tsx
- [ ] frontend/components/TopBar.tsx
- [ ] frontend/components/GraphCanvas.tsx
- [ ] frontend/components/NodeDetailOverlay.tsx
- [ ] frontend/components/WikiPanel.tsx
- [ ] frontend/components/ui/GlassCard.tsx
- [ ] frontend/app/app/query/page.tsx
- [ ] frontend/app/app/explorer/page.tsx
- [ ] frontend/app/app/compare/page.tsx
- [ ] frontend/app/app/architect/page.tsx

### Phase 6: Verify ✅
- [x] docker compose up --build (no errors)
- [x] GET /api/search/suggest?q=kafka → 4 results ✓
- [x] POST /api/search → LLM round-trip returns structured JSON ✓
- [x] Frontend renders at localhost:3000 (HTTP 200)
- [x] All 5 app pages verified in browser (dev mode port 3003)
- [ ] ngrok public URL works

Notes:
- Backend on port 8001 (8000 taken by finsight project)
- Ollama shared with finsight (host port 11434, model: llama3.1:8b) — client.py uses OllamaClient(url, model=MODEL) pattern
- .claude/launch.json created for dev server configs

## Key Design Tokens (Tailwind)
```
background: #020203
primary-container: #2563eb
glass-surface: rgba(255,255,255,0.04) blur(24px) border rgba(255,255,255,0.1)
glass-floating: rgba(255,255,255,0.08) blur(40px) border rgba(255,255,255,0.2)
active-glow: box-shadow 0 0 15px rgba(37,99,235,0.3)
font: Inter only
```

## Key API Endpoints
```
GET  /api/search/suggest?q=...
POST /api/search              body: {query: string}
GET  /api/graph/nodes
GET  /api/graph/discover/:id?depth=2
POST /api/architect/generate  body: {cloud, scale, latency, priority}
GET  /api/compare?tools=kafka,kinesis
POST /api/wiki/ingest         body: {content, title, source}
POST /api/wiki/lint
GET  /api/wiki/log
```
