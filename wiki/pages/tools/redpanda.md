---
title: Redpanda
type: tool
category: streaming
tags: [redpanda, kafka-compatible, cpp, streaming, low-latency, kraft]
updated: 2026-04-28
latency_ms: 2
throughput: "High throughput with thread-per-core architecture"
cost_model: "Self-managed infra; enterprise features licensed"
ecosystem_score: 3
failure_scenario: "Shared CPU contention can degrade tail latency in containerized deployments."
---

## Description

Redpanda is a Kafka-API-compatible streaming platform written entirely in C++ using the Seastar framework. It replaces Kafka's JVM runtime and ZooKeeper/KRaft controller with a single binary that uses a thread-per-core architecture to eliminate JVM garbage collection pauses. Each CPU core owns its partition data exclusively, preventing cross-core synchronization and enabling deterministic latency.

Redpanda is fully compatible with the Kafka wire protocol, so existing Kafka clients (confluent-kafka-python, kafka-go, librdkafka) connect without modification. It ships with a built-in Schema Registry API and Kafka Connect-compatible HTTP Sink.

## Best For

- Workloads requiring sub-2 ms P99 produce latency without JVM tuning
- Teams that want Kafka compatibility without operating JVM brokers
- Edge or resource-constrained deployments (single binary, lower memory footprint)
- Tiered storage: automatic offload of cold segments to S3/GCS with local hot cache

## Tradeoffs

- ✅ Sub-2 ms P99 tail latency without GC tuning (measured in Redpanda benchmarks)
- ✅ Drop-in Kafka API compatibility; migrate by changing bootstrap servers
- ✅ Single-binary deployment; no ZooKeeper, no separate controller quorum
- ✅ Built-in Tiered Storage offloads to object storage, reducing broker disk
- ❌ Smaller ecosystem than Kafka — Kafka Streams not supported natively (use Flink or external)
- ❌ Raft-based metadata consensus; smaller community than Kafka for troubleshooting
- ❌ Thread-per-core model requires careful CPU pinning in containerized environments
- ❌ Enterprise features (RBAC, audit log, FIPS) require Redpanda Enterprise license

## Hard Constraints

- Default max message size: 1 MB (`kafka_batch_max_bytes`); tunable but affects memory per core
- CPU isolation is critical: Seastar's thread-per-core performs poorly when cores are shared with other workloads (use `--cpuset` or dedicated nodes)
- Redpanda Connect (Benthos) replaces Kafka Connect; not all Kafka connectors are available

## Related

- [[kafka]] — The protocol origin; Redpanda is API-compatible but architecturally distinct
- [[kinesis]] — AWS managed alternative for teams preferring zero ops
- [[flink]] — Stateful stream processing that connects to Redpanda via Kafka connector
- [[streaming]] — Delivery semantics, backpressure, and exactly-once patterns
- [[low-latency]] — Redpanda's primary differentiator vs Kafka for latency-sensitive workloads
- [[real-time-analytics]] — Redpanda as low-latency ingestion layer

## Evidence

- DOC:RP-001 — "Redpanda's thread-per-core architecture assigns each CPU core exclusive ownership of a subset of partitions. There are no locks between cores and no JVM garbage collection, enabling median produce latency under 200 µs and P99 under 2 ms at high throughput." (Redpanda documentation, Architecture)
- DOC:RP-002 — "Redpanda is fully compatible with Kafka clients using API versions 0.11 and above. To migrate, update the bootstrap.servers configuration to point to your Redpanda cluster. No client code changes are required." (Redpanda documentation, Kafka Compatibility)
- DOC:RP-003 — "Tiered Storage automatically moves log segments older than the local retention threshold to object storage (S3, GCS, or Azure Blob). Consumers transparently fetch cold data from object storage via the broker cache." (Redpanda documentation, Tiered Storage)
