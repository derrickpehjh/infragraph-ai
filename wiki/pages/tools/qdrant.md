---
title: Qdrant
type: tool
category: vector-db
tags: [qdrant, vector-db, rust, hnsw, ann, similarity-search]
updated: 2026-04-28
latency_ms: 3
throughput: "High throughput ANN search with filterable HNSW"
cost_model: "Self-managed or managed cloud pricing"
ecosystem_score: 3
failure_scenario: "Index rebuild windows can impact throughput on very large collections."
---

## Description

Qdrant is an open-source vector similarity search engine written in Rust. It stores high-dimensional vectors alongside arbitrary JSON payloads and provides filtered nearest-neighbor search combining HNSW (Hierarchical Navigable Small World) graph traversal with payload-level filtering. Qdrant's filterable HNSW implementation avoids the precision loss of post-filtering by integrating filter conditions directly into graph traversal.

Qdrant supports multiple quantization methods (scalar int8, product quantization, binary quantization) to compress vectors in memory while preserving recall above configurable thresholds. It offers on-disk vector storage for datasets that exceed RAM. Qdrant Cloud provides a managed deployment; self-hosted Qdrant runs as a single binary or in a distributed cluster.

## Best For

- RAG pipelines requiring filtered vector search (e.g. "find similar docs where tenant_id = X")
- Datasets too large for pure in-memory storage using on-disk HNSW
- High-recall production search where configurable ef parameter trades speed for accuracy
- Multi-vector search: Qdrant supports multiple named vectors per point (e.g. dense + sparse)
- Rust-native performance with predictable memory usage

## Tradeoffs

- ✅ Filtered HNSW avoids recall degradation from naive post-filtering
- ✅ Multiple quantization options reduce RAM by 4–32x with minimal recall loss
- ✅ Native sparse vector support enables hybrid dense+BM25 retrieval
- ✅ Payload indexing on JSON fields for fast structured filtering
- ❌ Distributed mode (sharding + replication) adds operational complexity
- ❌ Smaller managed offering vs Pinecone — less turnkey for AWS/GCP teams
- ❌ HNSW index build time grows with dataset size; plan for index rebuild windows

## Hard Constraints

- HNSW `m` and `ef_construct` parameters must be set at collection creation; changing requires full re-index
- Max vector dimensionality: 65,535 dimensions
- Scalar quantization reduces precision; run recall benchmarks before production use
- Distributed deployments require a Raft quorum for cluster state

## Related

- [[pinecone]] — Managed alternative with simpler ops but less filtering flexibility
- [[weaviate]] — Alternative with GraphQL API and multimodal support
- [[chroma]] — Lightweight embedded alternative for development and small datasets
- [[vector-search]] — Concept page covering HNSW, ANN, recall/speed tradeoffs
- [[rag]] — Qdrant as the retrieval layer in RAG architectures
- [[rag-system]] — End-to-end RAG pipeline use case
- [[postgresql]] — pgvector as an alternative for teams already on Postgres

## Evidence

- DOC:QD-001 — "Qdrant's filterable HNSW integrates payload conditions into the graph search itself, avoiding the need to over-fetch results and post-filter. This preserves recall at the same level as unfiltered search even with highly selective filters." (Qdrant documentation, Filtering)
- DOC:QD-002 — "Scalar quantization compresses float32 vectors to int8, reducing memory usage by 4x. With rescore enabled, Qdrant re-ranks quantized results using original vectors, recovering recall to within 1–2% of unquantized search." (Qdrant documentation, Quantization)
- DOC:QD-003 — "Named vectors allow each point to store multiple vector representations under different names. A single point can have a 'dense' vector from a bi-encoder and a 'sparse' vector from SPLADE, enabling hybrid retrieval in one query." (Qdrant documentation, Named Vectors)
