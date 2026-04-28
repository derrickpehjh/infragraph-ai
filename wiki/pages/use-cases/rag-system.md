---
title: RAG Pipeline System
type: use-case
category: framework
tags: [rag, retrieval, generation, vector-db, llm, embeddings, grounding, knowledge-base]
updated: 2026-04-28
---

## Overview

A RAG (Retrieval-Augmented Generation) pipeline system grounds LLM responses in a private knowledge base, enabling factually accurate answers about proprietary data without fine-tuning the model weights. Common deployments: internal knowledge bases, documentation Q&A, customer support copilots, and code search assistants.

## Architecture

```
Document Sources (PDFs, wikis, code, DBs)
        ↓
    Ingestion Pipeline
    (chunking → embedding → upsert)
        ↓
    Vector Store (Qdrant / Pinecone / Weaviate)
        ↓           ↓ (BM25 index)
    Dense ANN    Sparse Retrieval
        ↓               ↓
           Hybrid Retrieval (RRF fusion)
                    ↓
              Re-ranker (cross-encoder)
                    ↓
            LLM (Ollama / API)
            with retrieved context
                    ↓
             Grounded Response
```

## Component Choices

- **Ingestion framework:** [[llamaindex]] for document loading, chunking, and index management; supports PDF, Notion, GitHub, and 100+ connectors.
- **Orchestration:** [[langchain]] for chain composition and retrieval QA chains; LangSmith for tracing and evaluation.
- **Vector store:** [[qdrant]] for hybrid dense+sparse retrieval with payload filtering; [[pinecone]] for managed zero-ops deployment; [[weaviate]] for built-in cross-encoder re-ranking.
- **Local LLM:** [[ollama]] for local inference on CPU/GPU without API costs; supports llama3, mistral, phi-3, and 50+ models.
- **Embeddings:** `nomic-embed-text` via Ollama or `text-embedding-3-small` via OpenAI; dimension 768 or 1536 respectively.
- **Re-ranking:** Cohere Rerank or `cross-encoder/ms-marco-MiniLM-L-6-v2` for precision improvement on top-k candidates.

## Failure Modes

- **Retrieval misses:** If the relevant chunk is not in the top-k, the LLM cannot answer correctly. Measure recall@10 against a golden dataset; tune chunk size, overlap, and embedding model.
- **Context stuffing:** Exceeding the LLM context window with too many retrieved chunks; implement a budget that selects the highest-scoring chunks that fit within the window.
- **Hallucination on empty retrieval:** When no relevant chunks are retrieved, the LLM may hallucinate an answer. Implement a confidence gate: if max similarity score < threshold, return "I don't know."
- **Embedding drift:** Changing the embedding model invalidates all stored vectors. Never update the embedding model without re-indexing the entire corpus.
- **Chunking inconsistency:** Splitting documents differently across ingestion runs creates duplicate or partial chunks. Use a deterministic chunking hash to detect and deduplicate on re-ingestion.

## Related

- [[rag]] — Core concept: retrieval mechanism, chunking strategy, dense vs. sparse retrieval
- [[vector-search]] — The ANN retrieval layer at the core of the RAG pipeline
- [[qdrant]] — Hybrid retrieval vector store
- [[pinecone]] — Managed vector store for RAG
- [[weaviate]] — Vector DB with built-in re-ranking
- [[llamaindex]] — RAG ingestion and query framework
- [[langchain]] — Chain composition for RAG QA workflows
- [[ollama]] — Local LLM for RAG generation without API costs

## Evidence

- DOC:RAGS-001 — "LlamaIndex's IngestionPipeline applies a series of transformations to documents (chunking, embedding, metadata extraction) and upserts resulting nodes into a vector store. Deterministic document IDs enable re-ingestion to update only changed documents." (LlamaIndex documentation, Ingestion Pipeline)
- DOC:RAGS-002 — "Hybrid search in Qdrant combines dense vector similarity and sparse BM25 scores using Reciprocal Rank Fusion (RRF). RRF consistently outperforms single-modality retrieval on BEIR benchmarks by exploiting complementary signals from semantic and lexical matching." (Qdrant documentation, Hybrid Search)
- LOG:2026-04-28-003 — Initial use-case page created for RAG pipeline system architecture reference.
