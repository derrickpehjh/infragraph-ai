---
title: Weaviate
type: tool
category: vector-db
tags: [weaviate, vector-db, graphql, multimodal, hnsw, ann]
updated: 2026-04-28
latency_ms: 4
throughput: "Strong hybrid query throughput with in-memory HNSW"
cost_model: "Self-managed infra or managed Weaviate Cloud"
ecosystem_score: 4
failure_scenario: "Inline vectorization modules can increase write-path latency under heavy ingest."
---

## Description

Weaviate is an open-source vector database that models data as typed objects with properties, backed by both a vector index (HNSW by default) and an inverted index for BM25 lexical search. Its GraphQL API supports complex queries combining semantic similarity, keyword search, and structured filtering in a single request. Weaviate's modular vectorization system allows attaching `text2vec`, `img2vec`, `multi2vec`, or `ref2vec` modules to classes, enabling automatic embedding generation at write time without a separate embedding step.

Weaviate Cloud Services (WCS) provides a managed deployment. Self-hosted Weaviate runs as a Docker container or Kubernetes deployment with Helm charts. Replication is configurable with an async replication factor.

## Best For

- Multimodal search: text, image, and cross-modal queries in one schema
- Applications preferring a GraphQL API for flexible query composition
- Hybrid search (BM25 + vector) via `hybrid` query type
- Schema-driven data modeling where objects and references matter (e.g. knowledge graphs)
- Generative search: Weaviate's `generate` module passes retrieved objects to an LLM inline

## Tradeoffs

- ✅ Native multimodal embeddings without external preprocessing pipelines
- ✅ GraphQL API enables complex multi-class joins and aggregations
- ✅ Generative search module calls LLM providers (OpenAI, Cohere, Anthropic) within a single query
- ✅ BM25 + vector hybrid search out of the box
- ❌ GraphQL can be verbose for simple use cases vs REST
- ❌ HNSW index is fully in-memory by default; large datasets require significant RAM
- ❌ Schema migrations (adding properties) require reindexing in some versions
- ❌ Module dependency chain adds latency at write time if vectorization is inline

## Hard Constraints

- HNSW index is held in memory unless flat (brute-force) compression or PQ is enabled
- Max object size: approximately 100 MB per object (practical limit, not hard limit)
- Replication: async by default; read-your-writes consistency requires `consistency_level: ALL` queries
- Cross-references between classes require explicit schema definition before use

## Related

- [[qdrant]] — Alternative with stronger filtering capabilities and Rust performance
- [[pinecone]] — Fully managed alternative for teams avoiding self-hosted ops
- [[chroma]] — Simpler embedded alternative for development
- [[vector-search]] — HNSW, ANN algorithms, and multimodal embedding concepts
- [[rag]] — Weaviate's generative search module as an integrated RAG approach
- [[rag-system]] — Weaviate in end-to-end RAG pipelines
- [[llamaindex]] — LlamaIndex supports Weaviate as a vector store

## Evidence

- DOC:WV-001 — "Weaviate's hybrid search combines BM25 (sparse) and vector (dense) search using reciprocal rank fusion. The alpha parameter weights the contribution of each: alpha=0 is pure BM25, alpha=1 is pure vector search." (Weaviate documentation, Hybrid Search)
- DOC:WV-002 — "The multi2vec-clip module vectorizes text and images into a shared embedding space, enabling cross-modal queries: search images with text or find text documents similar to an uploaded image." (Weaviate documentation, multi2vec-clip)
- DOC:WV-003 — "Generative search (RAG) in Weaviate passes retrieved objects directly to a configured LLM. A single GraphQL query can retrieve, rank, and generate a response, eliminating the need for a separate orchestration layer." (Weaviate documentation, Generative Search)


Updated Weaviate documentation and added new features