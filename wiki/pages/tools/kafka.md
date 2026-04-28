---
title: Apache Kafka
type: tool
category: streaming
tags: [kafka, streaming, event-streaming, jvm, distributed-log, kraft]
updated: 2026-04-28
latency_ms: 8
throughput: "Millions of events/sec per cluster"
cost_model: "Self-managed infra + ops"
ecosystem_score: 5
failure_scenario: "Consumer group rebalances can temporarily pause consumption under membership churn."
---

## Description

Apache Kafka is a distributed event streaming platform built around an immutable, partitioned commit log. Producers append records to topics; consumers read at their own pace using offsets stored either in Kafka itself or externally. Kafka's durability comes from configurable replication across brokers, and its throughput is achieved by batching, zero-copy I/O, and sequential disk writes.

As of Kafka 3.3+, KRaft mode replaces ZooKeeper for metadata management, eliminating a major operational dependency. The KRaft controller quorum stores cluster metadata in an internal `__cluster_metadata` topic, enabling faster leader elections and simpler deployments.

## Best For

- High-throughput event ingestion (millions of events/sec per cluster)
- Durable, replayable event logs with configurable retention (time- or size-based)
- Decoupling producers from consumers across teams or services
- Exactly-once semantics in Kafka Streams or with idempotent producers + transactional APIs
- Change Data Capture (CDC) source via Debezium connectors

## Tradeoffs

- ✅ Massive throughput; sequential writes saturate disk bandwidth efficiently
- ✅ Replayability — consumers can reset offsets and reprocess history
- ✅ Rich ecosystem: Kafka Connect, Kafka Streams, ksqlDB, MirrorMaker 2
- ❌ JVM operational overhead; heap tuning required to avoid GC pauses
- ❌ Partition count is fixed at topic creation; repartitioning is disruptive
- ❌ Minimum viable cluster is 3 brokers + 3 KRaft controllers for HA
- ❌ Not designed for sub-millisecond latency; linger.ms tuning trades latency for throughput

## Hard Constraints

- Default max message size: 1 MB (`message.max.bytes`); increase requires coordinated broker + producer + consumer config changes
- Partition count cannot be decreased after topic creation
- Consumer group rebalances block consumption; minimize with static membership (`group.instance.id`)
- Exactly-once delivery requires `enable.idempotence=true` and transactional producers; adds ~10–15% throughput overhead

## Related

- [[redpanda]] — Kafka-API-compatible alternative with lower latency and no JVM
- [[kinesis]] — AWS managed alternative with shard-based scaling
- [[flink]] — Primary stateful stream processor consuming from Kafka
- [[streaming]] — Concept page covering delivery semantics and backpressure
- [[fraud-detection]] — Kafka as the event backbone in real-time scoring pipelines
- [[siem-pipeline]] — Kafka for log fan-out before SIEM ingestion
- [[real-time-analytics]] — Kafka as the ingestion layer for windowed aggregation

## Evidence

- DOC:KAFKA-001 — "Kafka achieves high throughput by batching records and writing sequentially to disk, exploiting OS page cache for reads. Zero-copy sendfile(2) syscall reduces CPU overhead for consumer reads." (Kafka documentation, Design section)
- DOC:KAFKA-002 — "KRaft mode removes the dependency on ZooKeeper. The metadata log stored in __cluster_metadata enables the controller to replicate state to brokers without a separate ZK ensemble, reducing operational complexity and improving startup time." (Kafka 3.3 release notes)
- DOC:KAFKA-003 — "Exactly-once semantics require enable.idempotence=true on the producer and transactional.id configured. The broker deduplicates using producer epoch and sequence numbers per partition." (Kafka documentation, Transactions)
