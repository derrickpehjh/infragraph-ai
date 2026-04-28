---
title: NVIDIA Triton Inference Server
type: tool
category: serving
tags: [triton, model-serving, nvidia, gpu, onnx, tensorrt, multi-framework]
updated: 2026-04-28
---

## Description

NVIDIA Triton Inference Server is an open-source model serving platform optimized for GPU and CPU inference across multiple frameworks: TensorRT, ONNX Runtime, PyTorch (TorchScript), TensorFlow SavedModel, and Python backends. Triton's concurrent model execution allows multiple models or multiple instances of the same model to run simultaneously on the same GPU, maximizing GPU utilization.

Triton's dynamic batching accumulates requests in a queue and batches them before GPU execution, reducing per-request overhead. The model ensemble pipeline allows chaining pre-processing (Python backend) → inference (TensorRT backend) → post-processing (Python backend) in a single Triton request. Perf Analyzer and Model Analyzer CLI tools profile and recommend optimal instance counts and batch sizes.

## Best For

- Production serving of TensorRT-optimized models where maximum GPU throughput is required
- Multi-model serving on shared GPU nodes: Triton schedules concurrent model instances
- Ensemble pipelines: pre/post-processing + model inference in one server without network hops
- ONNX model serving across heterogeneous hardware (GPU, CPU, GPU+CPU mixed)
- Streaming inference via gRPC bidirectional streaming for ASR or token streaming

## Tradeoffs

- ✅ TensorRT backend delivers maximum throughput for optimized models
- ✅ Concurrent model execution: different models share GPU without context switching overhead
- ✅ Model ensemble: eliminates client-side orchestration latency for preprocessing pipelines
- ✅ Kubernetes-native: Prometheus metrics, health endpoints, Helm charts
- ❌ TensorRT model optimization is engine-specific and not portable across GPU architectures
- ❌ Python backend for custom logic introduces GIL-related concurrency limits
- ❌ More complex to configure than vLLM for pure LLM serving workloads
- ❌ Dynamic batching tuning (max_queue_delay_microseconds, preferred_batch_size) requires profiling

## Hard Constraints

- TensorRT engines are compiled for a specific CUDA compute capability; must recompile for different GPU generations
- Model repository structure is strict: each model needs a numbered version directory (e.g., `1/model.plan`)
- gRPC max message size: default 64 MB; increase with `--grpc-infer-response-size` for large tensor payloads

## Related

- [[vllm]] — Purpose-built LLM serving with PagedAttention; preferred over Triton for LLM workloads
- [[ray]] — Ray Serve as an alternative multi-model serving framework with Python-native API
- [[kubernetes]] — Triton deployed as GPU pods in K8s; integrates with NVIDIA GPU Operator
- [[prometheus]] — Triton exposes Prometheus metrics for request throughput, latency, and GPU utilization
- [[llm-inference]] — Core inference optimization concepts relevant to Triton configuration
- [[high-throughput]] — Triton's concurrent model execution and dynamic batching for throughput

## Evidence

- DOC:TR-001 — "Triton's concurrent model execution feature allows multiple instances of a model (or different models) to execute simultaneously on the same GPU. Instance groups define how many model instances run concurrently, enabling GPU utilization above what a single-instance model would achieve." (NVIDIA Triton documentation, Model Configuration)
- DOC:TR-002 — "Dynamic batching in Triton accumulates inference requests in a queue and dispatches them as a batch to the model instance. The preferred_batch_size parameter specifies target batch sizes; max_queue_delay_microseconds sets the maximum time to wait for a full batch before dispatching." (NVIDIA Triton documentation, Dynamic Batching)
- DOC:TR-003 — "Ensemble models in Triton define a pipeline of models connected by tensor dependencies. The ensemble scheduler routes tensors between backend models within the server, eliminating client-side coordination and network round-trips between preprocessing, model inference, and postprocessing steps." (NVIDIA Triton documentation, Ensemble Models)


update to include ensemble, dynamic batching