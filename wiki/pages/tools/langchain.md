---
title: LangChain
type: tool
category: framework
tags: [langchain, llm, agents, chains, python, framework, tools]
updated: 2026-04-28
---

## Description

LangChain is a Python (and JavaScript) framework for building LLM-powered applications through composable "chains" and "agents." Its core primitives are LLMs/ChatModels (wrappers around provider APIs), Prompts (templates with variable substitution), OutputParsers, and Chains (sequences of LLM calls). LangGraph, a graph-based extension, supports stateful multi-agent workflows with explicit control flow.

LangChain's ecosystem breadth is its key strength: integrations with 100+ LLM providers, 50+ vector stores, 100+ tools (web search, code execution, databases), and LangSmith for tracing and evaluation. LangChain Expression Language (LCEL) uses a pipe syntax (`|`) to compose runnables with built-in streaming, batching, and async support.

## Best For

- Rapid prototyping of LLM applications with diverse provider and tool integrations
- Conversational agents with memory (ConversationBufferMemory, ConversationSummaryMemory)
- Multi-step agents that use tools: web search, code execution, database queries
- LangGraph for complex multi-agent workflows with conditional branching and cycles
- LangSmith observability for tracing, debugging, and evaluating LLM chains

## Tradeoffs

- ✅ Widest ecosystem of integrations (LLMs, vector stores, tools, loaders)
- ✅ LCEL provides composable, streaming-native chain construction
- ✅ LangGraph enables sophisticated stateful agent workflows with human-in-the-loop
- ✅ LangSmith provides production-grade tracing and evaluation
- ❌ Abstraction layers can obscure what prompts/calls are actually being made
- ❌ Rapid version churn; 0.1 → 0.2 introduced breaking changes in core APIs
- ❌ Performance overhead from abstraction layers vs direct API calls for simple use cases
- ❌ Agent reliability: ReAct agents with smaller LLMs frequently miss tool call formats

## Hard Constraints

- LangChain agents default to ReAct prompting; tool reliability depends on underlying LLM's instruction following
- Memory objects are in-memory by default; use Redis or Postgres-backed memory for persistent conversational state
- LCEL streaming requires provider support; not all integrations support token-level streaming

## Related

- [[llamaindex]] — Alternative framework with stronger RAG and data indexing focus
- [[qdrant]] — Common vector store for LangChain RAG chains
- [[chroma]] — Default vector store in LangChain tutorials
- [[ollama]] — LangChain `ChatOllama` for local model serving
- [[rag]] — LangChain's RetrievalQA and RAG chain patterns
- [[rag-system]] — LangChain as orchestration layer in RAG pipelines
- [[langchain]] — Self-referential; see LangGraph for multi-agent extension

## Evidence

- DOC:LC-001 — "LangChain Expression Language (LCEL) uses a pipe operator to compose Runnable objects. Each Runnable implements invoke, batch, stream, and ainvoke, enabling uniform async and streaming support across any chain." (LangChain documentation, LCEL)
- DOC:LC-002 — "LangGraph models agent workflows as directed graphs with nodes (functions or LLMs) and edges (conditional transitions). Cycles are supported, enabling iterative reflection and self-correction loops. State is passed as a typed dictionary through the graph." (LangGraph documentation, Core Concepts)
- DOC:LC-003 — "LangSmith traces every LLM call, tool invocation, and chain step. Traces include input/output, latency, token counts, and cost. Datasets and evaluators enable automated regression testing of chain behavior." (LangSmith documentation, Tracing)


update to include RetrievalQA, LangSmith

update content