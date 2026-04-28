---
title: Chroma
type: tool
category: vector-db
tags: [chroma, vector-db, embedded, python, development, ann]
updated: 2026-04-28
---

## Description

Chroma is an open-source embedding database designed for simplicity and developer ergonomics. It runs embedded in-process (no server required) for local development, or as a client-server deployment for production use. Chroma stores embeddings, documents, and metadata together, and supports filtering by metadata alongside vector similarity search.

Chroma's Python and JavaScript clients make it the lowest-friction option for building RAG prototypes. It integrates directly with LangChain and LlamaIndex as a vector store backend. For production, Chroma server mode persists data to disk (SQLite for metadata, HNSW index in memory or on disk) and exposes an HTTP API.

## Best For

- Rapid RAG prototyping and experimentation without infrastructure setup
- Local development: single `pip install chromadb`, zero config
- LangChain and LlamaIndex integrations with minimal boilerplate
- Small-to-medium datasets where HNSW in-memory fits comfortably
- Developer environments and CI/CD pipelines that need an ephemeral vector store

## Tradeoffs

- ✅ Embedded mode: zero infrastructure, runs in the same process as the application
- ✅ Simplest API among vector DBs: `collection.add()`, `collection.query()`
- ✅ First-class LangChain and LlamaIndex integration
- ✅ Multi-modal: store embeddings from any model, auto-embed text via configured embedding function
- ❌ Not designed for high-concurrency production workloads at scale
- ❌ No built-in replication or HA; production server mode is single-node
- ❌ HNSW index held in memory; large datasets require significant RAM or on-disk mode (slower)
- ❌ Lacks advanced features: no sparse vectors, no hybrid search natively

## Hard Constraints

- Embedded SQLite backend: not safe for concurrent multi-process writes
- Production server: single-node only; horizontal scaling not supported as of 0.5
- Max collection size bounded by available RAM for HNSW index in default config
- No built-in authentication in open-source version; use reverse proxy for access control

## Related

- [[qdrant]] — Production-grade alternative when scale and filtering are needed
- [[pinecone]] — Managed production alternative
- [[weaviate]] — Alternative with richer schema and multimodal capabilities
- [[vector-search]] — Underlying HNSW algorithm concepts
- [[rag]] — Chroma is the default vector store for many RAG tutorials
- [[llamaindex]] — Native Chroma integration as a vector store
- [[langchain]] — LangChain `Chroma` vector store wrapper

## Evidence

- DOC:CH-001 — "Chroma can run in-process as an embedded database with no server required. Simply import chromadb, create a client with chromadb.Client(), and start storing and querying embeddings immediately." (Chroma documentation, Getting Started)
- DOC:CH-002 — "Chroma supports metadata filtering with a MongoDB-style query syntax. Filters can be combined with vector similarity using the where and where_document parameters in collection.query()." (Chroma documentation, Filtering)
- DOC:CH-003 — "In client-server mode, Chroma persists data to a configurable directory using SQLite for metadata and a disk-backed HNSW index. The server exposes a FastAPI HTTP interface compatible with the Python and JS clients." (Chroma documentation, Deployment)
