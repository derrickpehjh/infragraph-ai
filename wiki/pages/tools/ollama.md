---
title: Ollama
type: tool
category: serving
tags: [ollama, local-llm, gguf, llama.cpp, developer, macos, linux]
updated: 2026-04-28
---

## Description

Ollama is a tool for running large language models locally on developer machines and small servers. It wraps `llama.cpp` with a REST API and model management CLI, handling model download, quantization selection, and serving in a single binary. Models are distributed in GGUF format (GPT-Generated Unified Format) and can be quantized to Q4_K_M, Q5_K_M, Q8_0, and other bit widths to fit available RAM.

Ollama supports GPU acceleration on Apple Silicon (via Metal), NVIDIA GPUs (via CUDA), and AMD GPUs (via ROCm). On Apple Silicon, it uses unified memory so models can span CPU and GPU memory seamlessly. The REST API is OpenAI-compatible for chat completions and embeddings, enabling easy integration with LangChain, LlamaIndex, and Open WebUI.

## Best For

- Local development and prototyping without cloud API costs or data privacy concerns
- Air-gapped environments where cloud LLM APIs are unavailable
- Running open-weight models (Llama 3, Mistral, Gemma, Qwen) on consumer hardware
- Developer inner loop: fast iteration with local models before deploying to vLLM in production
- Generating local embeddings via `ollama pull nomic-embed-text`

## Tradeoffs

- ✅ Single binary install; `ollama pull llama3` downloads and runs a model in one step
- ✅ Metal/CUDA/ROCm GPU acceleration with CPU fallback
- ✅ OpenAI-compatible API; LangChain `ChatOllama` and LlamaIndex `Ollama` integrations work out of the box
- ✅ Model library with one-command pull for 50+ popular models
- ❌ Not designed for high-throughput multi-user serving; single-model, sequential serving
- ❌ No continuous batching or PagedAttention; limited concurrency
- ❌ GGUF quantization degrades model quality; Q4 loses ~2–5% accuracy vs fp16 on benchmarks
- ❌ Large models (70B) require 48+ GB RAM/VRAM; impractical on most developer machines

## Hard Constraints

- Model loading into VRAM/RAM at startup; first request is slow (model load time)
- Concurrent request limit: Ollama serves one model at a time by default; `OLLAMA_NUM_PARALLEL` enables limited concurrency but is not production-grade
- GGUF models only; does not serve safetensors or ONNX models directly

## Related

- [[vllm]] — Production-grade alternative for high-throughput multi-user serving
- [[triton]] — NVIDIA Triton for production multi-framework model serving
- [[llm-inference]] — KV cache, quantization, and batching concepts relevant to Ollama's architecture
- [[langchain]] — LangChain's ChatOllama integration
- [[llamaindex]] — LlamaIndex Ollama LLM and embedding integrations
- [[cost-sensitive]] — Ollama eliminates API costs for dev/test workloads

## Evidence

- DOC:OL-001 — "Ollama uses llama.cpp as its inference backend, providing CPU and GPU acceleration. On Apple Silicon, models run using Metal and benefit from unified memory architecture, allowing the GPU and CPU to share the same physical memory pool." (Ollama documentation, Overview)
- DOC:OL-002 — "GGUF (GPT-Generated Unified Format) is the model format used by Ollama and llama.cpp. It stores quantized weights, tokenizer, and model metadata in a single file. Q4_K_M quantization reduces a 7B model from ~14 GB (fp16) to ~4.1 GB with minimal perplexity increase." (llama.cpp documentation, GGUF Format)
- DOC:OL-003 — "Ollama's REST API is compatible with the OpenAI chat completions format. Setting base_url='http://localhost:11434/v1' in the OpenAI Python SDK routes requests to a local Ollama instance without code changes." (Ollama documentation, API Compatibility)
