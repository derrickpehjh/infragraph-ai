---
title: Vector Search
type: concept
category: vector-db
tags: [vector-search, hnsw, ann, embeddings, recall, similarity]
updated: 2026-04-28
---

## Description

Vector search finds the nearest neighbors to a query vector in a high-dimensional embedding space. Exact nearest-neighbor search (brute-force L2 or cosine distance over all vectors) is O(n·d) and impractical at millions of vectors. Approximate Nearest Neighbor (ANN) algorithms trade a small recall loss for orders-of-magnitude speedup.

Embeddings are dense vector representations produced by encoder models: text embeddings from sentence transformers (e.g., `text-embedding-3-small`, `nomic-embed-text`), image embeddings from CLIP, or multimodal embeddings from models like ImageBind. The choice of embedding model determines the semantic space; distance metrics (cosine similarity, dot product, Euclidean L2) must match the model's training objective.

## Key Properties

- **HNSW (Hierarchical Navigable Small World):** A layered graph structure where each node connects to M neighbors. Search starts at the top layer (sparse, long-range links) and greedily descends to denser layers, converging to approximate nearest neighbors in O(log n) time. `ef_construction` controls build quality; `ef` (or `ef_search`) controls query recall/speed tradeoff at query time.
- **IVFFlat:** Partitions vectors into k clusters (trained with k-means). At query time, searches `nprobe` nearest clusters. Faster to build than HNSW; lower recall for the same compute budget.
- **Recall vs Speed:** Recall@k measures the fraction of true top-k neighbors returned. Typical production targets: 95–99% recall at 100 QPS. Increase `ef` to raise recall at the cost of latency.
- **Sparse vectors:** BM25-style sparse representations (e.g., SPLADE) complement dense vectors for keyword-heavy queries. Hybrid retrieval combines dense + sparse scores via reciprocal rank fusion or weighted linear combination.

## Common Pitfalls

- Using cosine similarity for embeddings trained with dot product (OpenAI ada-002 uses dot product on normalized vectors — equivalent to cosine, but verify per model)
- Under-specifying HNSW `M` and `ef_construct` at index creation; these cannot be changed without rebuilding the index
- High-recall at low k: a 95% recall at k=5 can still miss the most relevant document 1 in 20 queries
- Metadata post-filtering after ANN retrieval causes recall collapse for selective filters; use filterable HNSW (Qdrant) or pre-filtering strategies

## Related

- [[qdrant]] — Filterable HNSW with in-graph filter evaluation
- [[pinecone]] — Managed ANN with hybrid dense+sparse support
- [[weaviate]] — BM25 + HNSW hybrid search via `hybrid` query
- [[chroma]] — Embedded HNSW for development
- [[postgresql]] — pgvector IVFFlat and HNSW implementations
- [[rag]] — Vector search as the retrieval core of RAG
- [[llm-inference]] — Embedding models that produce the vectors being searched

## Evidence

- DOC:VS-001 — "HNSW builds a multi-layer proximity graph. The base layer contains all vectors; upper layers contain exponentially fewer vectors acting as 'highways.' Greedy search from the top layer provides O(log n) average complexity, with recall controllable via the ef parameter at query time." (Malkov & Yashunin, 2020, Efficient and Robust ANN via HNSW)
- DOC:VS-002 — "Reciprocal rank fusion (RRF) combines rankings from multiple retrieval systems: score = sum(1/(k + rank_i)) for each system i. RRF is robust to score scale differences between dense and sparse systems and outperforms linear score combination in most benchmarks." (Cormack et al., 2009, Reciprocal Rank Fusion)
- DOC:VS-003 — "SPLADE (Sparse Lexical and Expansion Model) produces sparse vectors over the vocabulary where non-zero dimensions correspond to relevant terms, including expanded terms not in the original query. Combined with HNSW dense search, SPLADE hybrid retrieval achieves SOTA on BEIR benchmarks." (Formal et al., 2021, SPLADE)


Updated content to include additional vector search libraries and technologies.

add information about Weaviate's hnsw and ann capabilities

Update vector search concept page with new information

add new information about vector search algorithms

Add a new section on vector search applications

update key: 'key' to value: 'value'

update concept of vector search

Update content to include additional use cases and examples.

Added reference to GPT-4's use of vector search for similarity detection.