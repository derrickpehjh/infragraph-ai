# Contributing to InfraGraph AI

## Ways to Contribute

### Adding Wiki Pages

The easiest contribution. Wiki pages live in `wiki/pages/` as Markdown files with YAML frontmatter. Follow the schema in [`wiki/SCHEMA.md`](wiki/SCHEMA.md):

```yaml
---
title: Your Tool Name
type: tool          # tool | concept | constraint | use-case
category: streaming # see SCHEMA.md for valid categories
tags: [tag1, tag2]
updated: YYYY-MM-DD
---
```

After adding a page:
1. Add it to `wiki/index.md` under the correct category
2. Add at least one `[[wikilink]]` from an existing page to yours (no orphans)
3. Include an **Evidence** section with at least one `DOC:` or `LOG:` citation

### Improving the Backend

- Backend source is in `backend/` — FastAPI + Python 3.11
- Follow existing patterns in `backend/routers/` for new endpoints
- LLM prompts live in `backend/llm/prompts.py` — keep them in JSON mode
- Test manually: `uvicorn main:app --reload --port 8001` from `backend/`

### Improving the Frontend

- Frontend source is in `frontend/` — Next.js 14 App Router + TypeScript
- Components in `frontend/components/`, pages in `frontend/app/app/`
- Design tokens: dark background `#020203`, primary `#2563eb`, glass-morphism surfaces
- Run: `npm run dev` from `frontend/`

## Development Setup

See [README.md](README.md#development-without-docker).

## Pull Request Guidelines

1. Keep PRs focused — one feature or fix per PR
2. For new wiki pages: include the page file + index.md update in one commit
3. For backend changes: verify `GET /health` still returns `{"status": "ok"}` after your change
4. No breaking changes to the API schema without updating the frontend consumers

## Reporting Issues

Open a GitHub issue with:
- What you expected
- What happened instead
- Ollama model version (`ollama list`) and Docker Compose version (`docker compose version`)
