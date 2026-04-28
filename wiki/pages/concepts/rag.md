---
title: Retrieval-Augmented Generation (RAG)
type: concept
category: framework
tags: [rag, retrieval, generation, chunking, re-ranking, embeddings, llm]
updated: 2026-04-28
---

## Description

Retrieval-Augmented Generation (RAG) augments an LLM's generation with relevant context retrieved at query time from an external knowledge base. Rather than relying on knowledge baked into model weights (which can be stale, hallucinated, or missing), RAG retrieves documents containing relevant information and includes them in the LLM's prompt as grounding context.

A RAG pipeline has two phases: **offline indexing** (chunking documents → embedding → storing in vector DB) and **online retrieval** (embedding query → ANN search → re-ranking → LLM generation with retrieved context). Quality of the final answer depends heavily on recall at the retrieval step and relevance of the retrieved chunks.

## Key Properties

- **Chunking strategy:** How documents are split determines what information is retrievable. Fixed-size chunking (512 tokens with 50-token overlap) is simple; semantic chunking (split at topic boundaries using a classifier) improves coherence. Chunk size is a tradeoff: small chunks improve precision but lose context; large chunks improve context but dilute the embedding signal.
- **Dense retrieval:** Bi-encoder models (sentence-transformers) embed query and documents separately into the same vector space. Fast at query time (pre-computed document embeddings), but may miss keyword-exact matches.
- **Sparse retrieval:** BM25 or SPLADE provides lexical matching. Robust for rare terms, domain jargon, and product names that dense models may not embed distinctively.
- **Hybrid retrieval:** Combining dense + sparse via reciprocal rank fusion (RRF) consistently outperforms either alone on BEIR benchmarks. Now natively supported by Qdrant (multi-vector), Weaviate (hybrid query), and Pinecone (hybrid index).
- **Re-ranking:** A cross-encoder re-ranker (Cohere Rerank, `cross-encoder/ms-marco-MiniLM-L-6-v2`) scores each retrieved chunk against the query with full attention, significantly improving precision. Retrieve 50–100 candidates, re-rank to top 5–10 for the LLM context.
- **Context window management:** Chunks passed to the LLM must fit within the context window. With long contexts (128k), all retrieved chunks fit easily; with shorter contexts, prioritize by re-ranker score.

## Common Pitfalls

- Naive fixed-size chunking that splits tables or code blocks mid-structure; use structure-aware chunking for such content
- Missing re-ranking: top-k ANN results are not the same as top-k most relevant; re-ranking bridges this gap
- Not evaluating retrieval quality separately from generation quality; use RAGAs or TREC-style recall@k metrics
- Context stuffing: inserting all retrieved chunks without considering position bias ("lost in the middle" effect)

## Related

- [[vector-search]] — The retrieval mechanism at the core of RAG
- [[qdrant]] — Vector DB with hybrid retrieval for RAG
- [[pinecone]] — Managed vector store for RAG pipelines
- [[llamaindex]] — RAG framework with built-in chunking, indexing, and re-ranking
- [[langchain]] — LangChain's RetrievalQA and RAG chain implementations
- [[llm-inference]] — The generation step in RAG; vLLM for high-throughput generation
- [[rag-system]] — End-to-end RAG pipeline use case

## Evidence

- DOC:RAG-001 — "Dense Passage Retrieval (DPR) showed that bi-encoder retrieval using BERT-based encoders outperforms BM25 on open-domain QA benchmarks. However, BM25 remains competitive on out-of-domain benchmarks where lexical overlap is more reliable than semantic similarity." (Karpukhin et al., 2020, Dense Passage Retrieval)
- DOC:RAG-002 — "RAGAs (Retrieval-Augmented Generation Assessment) defines four metrics: faithfulness (is the answer grounded in retrieved context?), answer relevancy (does the answer address the question?), context precision (are retrieved chunks relevant?), and context recall (does the retrieved set cover the answer?)." (RAGAs documentation)
- DOC:RAG-003 — "Cross-encoder re-rankers achieve significantly higher precision than bi-encoders by jointly encoding the query and document. Cohere Rerank-3 processes up to 10,000 tokens per document and consistently improves end-to-end RAG accuracy by 10–20% on common benchmarks." (Cohere documentation, Rerank)


Added description of RAG models with pre-trained seq2seq model and dense vector index of Wikipedia.