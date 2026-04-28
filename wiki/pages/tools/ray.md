---
title: Ray
type: tool
category: orchestration
tags: [ray, distributed-python, ml, serving, train, tune, python]
updated: 2026-04-28
---

## Description

Ray is an open-source distributed computing framework for Python, designed to scale ML workloads from a laptop to a multi-node cluster with minimal code changes. Its actor model (stateful remote classes) and task model (stateless remote functions) abstract over distributed execution. Ray Core provides the primitives; higher-level libraries build on it: Ray Train (distributed model training), Ray Tune (hyperparameter search), Ray Serve (model serving), and Ray Data (distributed data preprocessing).

Ray Serve enables multi-model serving with HTTP routing, request batching, and deployment composition. Models can share a Ray cluster with preprocessing pipelines, enabling tight integration and reduced network hops. KubeRay provides Kubernetes-native deployment via RayCluster custom resources.

## Best For

- Parallelizing hyperparameter tuning across GPU nodes with Ray Tune (population-based, ASHA, Bayesian)
- Multi-model inference pipelines where models call each other (composition via Ray Serve deployments)
- Distributed data preprocessing for training (Ray Data with Arrow backend)
- Online/offline hybrid: same Ray cluster handles batch scoring and live inference
- Python-first teams wanting distributed compute without Spark's JVM complexity

## Tradeoffs

- ✅ Python-native API; minimal boilerplate to parallelize existing Python code
- ✅ Ray Serve handles autoscaling, request batching, and A/B routing natively
- ✅ Actor model enables stateful caching (e.g., model weights in GPU memory across requests)
- ✅ KubeRay enables cloud-native deployment with autoprovisioning
- ❌ Distributed debugging is hard; Ray's object store and task graph make stack traces non-obvious
- ❌ Ray's object store (Plasma) uses shared memory; large objects risk OOM if not managed
- ❌ Not a drop-in for Spark; lacks Spark SQL, Delta Lake, and Hive ecosystem integrations
- ❌ Ray Serve's in-process HTTP server adds overhead vs Triton for pure model serving throughput

## Hard Constraints

- Ray object store is bounded by `object_store_memory` (default 30% of available RAM); spill-to-disk is configurable
- GPU actors hold GPU memory for their lifetime; fractional GPU allocation requires `num_gpus=0.5` (time-multiplexed)
- Ray cluster head node is a single point of failure; head HA is experimental

## Related

- [[kubernetes]] — KubeRay operator for K8s-native Ray cluster management
- [[vllm]] — vLLM integrates with Ray for multi-GPU tensor parallelism
- [[triton]] — Alternative model server for Triton-native frameworks (TensorRT, ONNX)
- [[llm-inference]] — Ray Serve batching and vLLM integration for LLM throughput
- [[high-throughput]] — Ray's actor pool and request batching for throughput scaling
- [[cost-sensitive]] — Ray autoscaling on spot instances for cost-efficient training

## Evidence

- DOC:RAY-001 — "Ray Serve supports request batching via the @serve.batch decorator. Requests are accumulated into a batch up to a configurable max_batch_size within a batch_wait_timeout_s window, then processed together. This is critical for GPU efficiency in LLM serving." (Ray documentation, Ray Serve Batching)
- DOC:RAY-002 — "Ray Tune integrates with major ML frameworks (PyTorch, TensorFlow, Hugging Face) and supports distributed hyperparameter search using ASHA, PBT, and Bayesian optimization. Trials run as Ray tasks across the cluster with shared parameter logging." (Ray documentation, Ray Tune)
- DOC:RAY-003 — "KubeRay provides Kubernetes-native lifecycle management for Ray clusters via the RayCluster, RayJob, and RayService CRDs. Worker groups support heterogeneous node types, enabling CPU workers for preprocessing and GPU workers for training in the same cluster." (KubeRay documentation)
