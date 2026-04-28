# Wiki Index

## Streaming
- [Apache Kafka](pages/tools/kafka.md) `kafka` — kafka, streaming, event-streaming, jvm, distributed-log, kraft
- [Amazon Kinesis Data Streams](pages/tools/kinesis.md) `kinesis` — kinesis, aws, managed, streaming, shards, serverless
- [Redpanda](pages/tools/redpanda.md) `redpanda` — redpanda, kafka-compatible, cpp, streaming, low-latency, kraft
- [Apache Flink](pages/tools/flink.md) `flink` — flink, stream-processing, stateful, java, exactly-once, windowing
- [Apache Spark](pages/tools/spark.md) `spark` — spark, batch, streaming, dataframes, python, scala, distributed
- [Event Streaming](pages/concepts/streaming.md) `streaming` — streaming, event-streaming, kafka, delivery-semantics, backpressure, exactly-once

## Vector DB
- [Qdrant](pages/tools/qdrant.md) `qdrant` — qdrant, vector-db, rust, hnsw, ann, similarity-search
- [Pinecone](pages/tools/pinecone.md) `pinecone` — pinecone, managed, vector-db, serverless, ann, similarity-search
- [Weaviate](pages/tools/weaviate.md) `weaviate` — weaviate, vector-db, graphql, multimodal, hnsw, ann
- [Chroma](pages/tools/chroma.md) `chroma` — chroma, vector-db, embedded, python, development, ann
- [Vector Search](pages/concepts/vector-search.md) `vector-search` — vector-search, hnsw, ann, embeddings, recall, similarity

## LLM & Serving
- [vLLM](pages/tools/vllm.md) `vllm` — vllm, llm-serving, pagedattention, gpu, throughput, inference
- [NVIDIA Triton Inference Server](pages/tools/triton.md) `triton` — triton, model-serving, nvidia, gpu, onnx, tensorrt, multi-framework
- [Ollama](pages/tools/ollama.md) `ollama` — ollama, local-llm, gguf, llama.cpp, developer, macos, linux
- [Ray](pages/tools/ray.md) `ray` — ray, distributed-python, ml, serving, train, tune, python

## Framework
- [LangChain](pages/tools/langchain.md) `langchain` — langchain, llm, agents, chains, python, framework, tools
- [LlamaIndex](pages/tools/llamaindex.md) `llamaindex` — llamaindex, rag, framework, data-connectors, python, indexing
- [Retrieval-Augmented Generation (RAG)](pages/concepts/rag.md) `rag` — rag, retrieval, generation, chunking, re-ranking, embeddings, llm
- [RAG Pipeline System](pages/use-cases/rag-system.md) `rag-system` — rag, retrieval, generation, vector-db, llm, embeddings, grounding, knowledge-base

## Compute & Orchestration
- [Kubernetes](pages/tools/kubernetes.md) `kubernetes` — kubernetes, k8s, containers, orchestration, pods, autoscaling

## Storage & Databases
- [PostgreSQL](pages/tools/postgresql.md) `postgresql` — postgresql, oltp, relational, pgvector, sql, acid
- [MongoDB](pages/tools/mongodb.md) `mongodb` — mongodb, document-db, nosql, atlas, json, flexible-schema
- [Snowflake](pages/tools/snowflake.md) `snowflake` — snowflake, data-warehouse, olap, cloud, sql, separation-of-compute-storage

## Observability
- [Prometheus](pages/tools/prometheus.md) `prometheus` — prometheus, metrics, promql, monitoring, pull-model, alerting
- [Grafana](pages/tools/grafana.md) `grafana` — grafana, dashboards, visualization, alerting, metrics, logs

## Security
- [Splunk](pages/tools/splunk.md) `splunk` — splunk, siem, log-aggregation, spl, security, search

## Infra Constraints
- [High Throughput](pages/constraints/high-throughput.md) `high-throughput` — throughput, rps, tps, scalability, horizontal-scaling, batching, backpressure
- [Low Latency](pages/constraints/low-latency.md) `low-latency` — latency, p99, tail-latency, rtt, sla, real-time, sub-millisecond
- [Fault Tolerance](pages/constraints/fault-tolerance.md) `fault-tolerance` — fault-tolerance, ha, replication, idempotency, circuit-breaker, chaos-engineering, sla
- [Cost-Sensitive Deployments](pages/constraints/cost-sensitive.md) `cost-sensitive` — cost, cloud-cost, spot-instances, resource-efficiency, tco, serverless, rightsizing

## Use Cases
- [Real-Time Analytics](pages/use-cases/real-time-analytics.md) `real-time-analytics` — analytics, olap, windowed-aggregation, dashboards, streaming-sql, kappa-architecture
- [Real-Time Fraud Detection](pages/use-cases/fraud-detection.md) `fraud-detection` — fraud, real-time, ml, scoring, event-streaming, feature-store, sub-100ms
- [LLM Inference at Scale](pages/use-cases/llm-inference.md) `llm-inference` — llm, inference, serving, gpu, throughput, latency, continuous-batching, quantization
- [SIEM Ingestion Pipeline](pages/use-cases/siem-pipeline.md) `siem-pipeline` — siem, security, log-ingestion, splunk, threat-detection, fan-out, enrichment
