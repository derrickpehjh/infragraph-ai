---
title: LLM Inference at Scale
type: use-case
category: serving
tags: [llm, inference, serving, gpu, throughput, latency, continuous-batching, quantization]
updated: 2026-04-28
---

## Overview

LLM inference at scale serves generation requests from large language models to concurrent users with bounded latency (time-to-first-token < 2 s, throughput > 100 tokens/sec/user) and cost-efficient GPU utilization. The challenge is that LLM inference is memory-bound: the KV cache for a single 70B model can consume 40+ GB of GPU VRAM, leaving little room for batching. Efficient serving requires memory management, batching, and potentially model parallelism across multiple GPUs.

## Architecture

```
Client Requests (HTTP / gRPC)
        ↓
    Load Balancer / API Gateway
        ↓
    Inference Router
    (model selection, queue management)
        ↓              ↓
    vLLM Worker    Triton Worker
    (continuous     (NVIDIA GPU,
     batching,       TensorRT-LLM,
     PagedAttention) FP8 quantized)
        ↓
    Model Weights (GPU VRAM + CPU offload)
        ↓
    Streaming Response (SSE / gRPC stream)
```

## Component Choices

- **Primary serving engine:** [[vllm]] for open-source models (Llama 3, Mistral, Qwen); continuous batching and PagedAttention maximize GPU utilization. Serves OpenAI-compatible API.
- **High-throughput serving:** [[triton]] for production-grade serving with model ensembles, batching policies, and NVIDIA TensorRT-LLM backend for maximum GPU efficiency.
- **Local/dev serving:** [[ollama]] for single-machine deployment without GPU cluster overhead; suitable for development and low-concurrency production.
- **Model parallelism:** Tensor parallelism across GPUs for models that exceed single-GPU VRAM (70B+ models require 4–8× A100 80 GB).
- **Quantization:** FP8 or INT4 quantization (GGUF, AWQ, GPTQ) reduces VRAM by 2–4× at < 1% accuracy loss on most benchmarks. Use BitsAndBytes for quick experimentation, TensorRT-LLM for production.
- **Observability:** [[prometheus]] for TTFT, generation throughput, queue depth, and GPU memory utilization metrics.

## Failure Modes

- **KV cache exhaustion:** Long prompts or many concurrent sessions exhaust GPU VRAM. vLLM's PagedAttention mitigates this; still requires max-sequence-length limits and queue management.
- **GPU thermal throttling:** Sustained 100% GPU utilization causes thermal throttling, increasing latency. Monitor GPU temperature and power draw; ensure adequate cooling.
- **Model loading latency:** Loading 70B model weights from disk takes 30–120 seconds. Use persistent serving processes; never load on the first request. Warm standby replicas eliminate cold starts.
- **OOM on long context:** Quadratic attention memory scales with sequence length squared. For > 32k token contexts, use sliding window attention or ring attention and test explicitly.
- **Version skew:** Deploying a new model version without traffic shifting can expose users to inconsistent output format. Use blue-green or canary deployments.

## Related

- [[vllm]] — Continuous batching and PagedAttention for efficient open-source LLM serving
- [[triton]] — Production-grade NVIDIA model serving with TensorRT backend
- [[ollama]] — Local development and low-concurrency serving
- [[ray]] — Multi-GPU and multi-node inference cluster orchestration
- [[kubernetes]] — GPU node pools, autoscaling, and rolling deployments for inference fleets
- [[low-latency]] — TTFT and token generation latency constraints
- [[rag-system]] — LLM inference is the generation step in RAG pipelines

## Evidence

- DOC:LLM-001 — "PagedAttention partitions the KV cache into fixed-size pages stored in non-contiguous memory, analogous to OS virtual memory. This eliminates memory fragmentation and allows the KV cache for one request to be interleaved with others, achieving near-100% GPU memory utilization." (Kwon et al., 2023, Efficient Memory Management for Large Language Model Serving with PagedAttention)
- DOC:LLM-002 — "Continuous batching processes new tokens for incoming requests as soon as a generation step completes, rather than waiting for all requests in a batch to finish. This reduces GPU idle time and improves throughput by 10–23x compared to static batching in high-concurrency scenarios." (Orca: A Distributed Serving System for Transformer-Based Generative Models, Yu et al., 2022)
- DOC:LLM-003 — "AWQ (Activation-aware Weight Quantization) quantizes weights to INT4 by identifying and preserving the 1% of weights that are salient (high activation magnitude), achieving near-FP16 accuracy on most LLMs while reducing model size by 4x." (Lin et al., 2023, AWQ: Activation-aware Weight Quantization for LLM Compression and Acceleration)
