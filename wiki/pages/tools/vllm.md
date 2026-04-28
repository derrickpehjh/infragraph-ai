---
title: vLLM
type: tool
category: serving
tags: [vllm, llm-serving, pagedattention, gpu, throughput, inference]
updated: 2026-04-28
---

## Description

vLLM is a high-throughput LLM inference engine developed at UC Berkeley. Its core innovation is PagedAttention: the KV cache is managed in non-contiguous pages (similar to OS virtual memory), eliminating fragmentation and enabling near-zero KV cache waste. This allows vLLM to serve significantly more concurrent requests than naive implementations that pre-allocate contiguous KV cache blocks per sequence.

vLLM exposes an OpenAI-compatible REST API, making it a drop-in replacement for the OpenAI API in self-hosted deployments. It supports continuous batching (in-flight batching), where new requests join a batch mid-generation without waiting for the entire batch to finish. Tensor parallelism distributes model weights across multiple GPUs using Ray or native NCCL.

## Best For

- High-throughput LLM serving where maximizing tokens/second per GPU matters
- Self-hosted OpenAI-compatible API endpoints for OSS models (Llama, Mistral, Qwen)
- Multi-GPU serving via tensor parallelism for models exceeding single-GPU VRAM
- Speculative decoding to reduce latency using a small draft model
- Prefix caching: shared system prompts are cached across requests, reducing KV recomputation

## Tradeoffs

- ✅ PagedAttention reduces KV cache waste to <4% vs 60–80% in naive implementations
- ✅ Continuous batching maximizes GPU utilization compared to static batching
- ✅ OpenAI-compatible API: drop-in for clients using `openai` Python SDK
- ✅ Prefix caching dramatically accelerates requests sharing long system prompts
- ❌ Requires significant GPU VRAM; minimum ~24 GB for 7B models at float16
- ❌ Quantization support (GPTQ, AWQ, int8) varies by model; not all models are optimized
- ❌ Complex multi-node tensor parallelism setup; requires NCCL and low-latency interconnect (NVLink, InfiniBand)
- ❌ Cold start: model loading from disk takes minutes for large models

## Hard Constraints

- GPU VRAM: model weights + KV cache must fit; 7B @ fp16 = ~14 GB weights + KV cache overhead
- Tensor parallel degree must evenly divide the model's attention heads
- Quantized models (GPTQ) require `exllama` or `marlin` kernel support; not universally available
- Context length is bounded by available KV cache pages; very long contexts reduce batch size

## Related

- [[ollama]] — Local LLM runner optimized for developer UX, not high-throughput serving
- [[triton]] — NVIDIA Triton as an alternative serving backend for TensorRT-optimized models
- [[ray]] — Ray provides tensor parallelism coordination for multi-node vLLM deployments
- [[kubernetes]] — vLLM deployed as GPU pods in K8s for scalable serving
- [[llm-inference]] — Core concepts: KV cache, batching, quantization, throughput vs latency
- [[rag-system]] — vLLM as the generation step in RAG pipelines
- [[low-latency]] — Speculative decoding and prefix caching for latency reduction

## Evidence

- DOC:VLLM-001 — "PagedAttention partitions the KV cache into fixed-size blocks and manages them with a block table, analogous to OS page tables. This allows non-contiguous physical memory allocation for KV cache, reducing fragmentation to near zero and enabling up to 24x higher throughput than HuggingFace Transformers." (Kwon et al., 2023, Efficient Memory Management for Large Language Model Serving with PagedAttention)
- DOC:VLLM-002 — "Continuous batching (also called in-flight batching) allows new requests to be added to an ongoing batch at each iteration step. This eliminates head-of-line blocking where a long-running sequence prevents shorter sequences from starting." (vLLM documentation, Continuous Batching)
- DOC:VLLM-003 — "Automatic prefix caching (APC) caches KV activations for shared prompt prefixes. When multiple requests share the same system prompt, subsequent requests hit the prefix cache and skip recomputation, reducing TTFT by up to 90% for long cached prefixes." (vLLM documentation, Automatic Prefix Caching)


update to include continuous batching, PagedAttention, OpenAI-compatible API

Add reference to PagedAttention and mention of near-zero waste in KV cache memory.

updated with new information about PagedAttention and vLLM