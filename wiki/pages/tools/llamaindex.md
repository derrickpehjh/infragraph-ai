---
title: LlamaIndex
type: tool
category: framework
tags: [llamaindex, rag, framework, data-connectors, python, indexing]
updated: 2026-04-28
---

## Description

LlamaIndex (formerly GPT Index) is a Python framework for building LLM-powered applications over custom data. Its core abstraction is the index: a data structure that stores chunked, embedded documents and supports structured retrieval. LlamaIndex provides data connectors (SimpleDirectoryReader, database loaders, web scrapers), text splitters, embedding integrations, vector store adapters, and query engines with re-ranking.

LlamaIndex's query pipeline is composable: a QueryEngine can chain a retriever, a postprocessor (re-ranker, metadata filter), and a response synthesizer. Its AgentRunner supports tool-using agents with memory, enabling multi-step reasoning over structured data. LlamaIndex 0.10 introduced a service context refactor and first-class async support throughout the API.

## Best For

- End-to-end RAG pipelines with minimal boilerplate over any data source
- Multi-document question answering with sub-question decomposition
- Structured data querying: NL-to-SQL and NL-to-Pandas via PandasQueryEngine
- Building agents that combine vector search, SQL, and API tools
- Connecting to 100+ data sources via LlamaHub loaders

## Tradeoffs

- ✅ Most comprehensive RAG abstraction library; covers loading → chunking → indexing → retrieval → generation
- ✅ First-class integrations with all major vector stores (Qdrant, Pinecone, Weaviate, Chroma, pgvector)
- ✅ Re-ranking support: Cohere Rerank, cross-encoder models, LLM-based re-rankers
- ✅ Async-first API in 0.10+; enables concurrent retrieval from multiple indexes
- ❌ High abstraction level can hide performance issues; difficult to debug retrieval quality without logging middleware
- ❌ Rapid API changes between versions; 0.9 → 0.10 was a breaking refactor
- ❌ Heavier dependency than LangChain for simple single-step chains
- ❌ Agent reliability depends on LLM quality; smaller models struggle with tool selection

## Hard Constraints

- Chunking strategy significantly impacts retrieval quality; no universal default — must benchmark for each dataset
- Default `SimpleVectorStore` is in-memory; switch to a persistent vector store for production
- Sub-question decomposition multiplies LLM calls; can increase latency 5–10x for complex queries

## Related

- [[langchain]] — Alternative framework with broader agent/chain ecosystem
- [[qdrant]] — Common vector store backend for LlamaIndex
- [[pinecone]] — Managed vector store with first-class LlamaIndex integration
- [[chroma]] — Default lightweight vector store for LlamaIndex examples
- [[rag]] — Core concept powering LlamaIndex's primary use case
- [[rag-system]] — End-to-end architecture where LlamaIndex orchestrates the pipeline
- [[ollama]] — LlamaIndex `Ollama` class for local LLM serving

## Evidence

- DOC:LI-001 — "LlamaIndex's NodePostprocessor interface allows custom re-ranking logic after retrieval. Built-in postprocessors include CohereRerank (API-based), SentenceTransformerRerank (local cross-encoder), and LLMRerank (uses LLM to score relevance). Postprocessors are chained in a RetrieverQueryEngine." (LlamaIndex documentation, Postprocessors)
- DOC:LI-002 — "Sub-question query decomposition breaks a complex query into sub-questions, each answered by a specialized query engine (e.g., one per document). The SubQuestionQueryEngine aggregates sub-answers into a final response, enabling multi-document reasoning." (LlamaIndex documentation, Sub-Question Query Engine)
- DOC:LI-003 — "LlamaHub provides 100+ data loaders contributed by the community, covering databases (PostgreSQL, MongoDB), SaaS tools (Notion, Google Drive, Slack), and web sources. Loaders are installed as llama-hub packages and return Document objects compatible with all LlamaIndex indexes." (LlamaHub documentation)


update to include ingestion pipeline, query engines, 100+ connectors