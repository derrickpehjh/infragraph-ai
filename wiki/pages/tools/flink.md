---
title: Apache Flink
type: tool
category: streaming
tags: [flink, stream-processing, stateful, java, exactly-once, windowing]
updated: 2026-04-28
---

## Description

Apache Flink is a stateful stream processing framework that treats bounded and unbounded data as first-class concepts. Its unified DataStream API handles real-time event streams; its Table/SQL API supports batch and streaming with identical syntax. Flink's core innovation is its managed state backend: operator state is stored in RocksDB or heap memory, checkpointed asynchronously to durable storage (S3, HDFS) using Chandy-Lamport distributed snapshots.

Exactly-once processing is achieved end-to-end when paired with Kafka sources/sinks using two-phase commit (TwoPhaseCommitSinkFunction). Flink's watermark mechanism handles out-of-order events, and event-time windowing allows correct aggregations over late-arriving data.

## Best For

- Complex event processing with stateful aggregations (session windows, pattern detection)
- Exactly-once end-to-end pipelines from Kafka to Kafka/database sinks
- Stream-batch unification: run the same SQL on historical batch data and live streams
- CEP (Complex Event Processing) using Flink's pattern matching library
- Large-scale joins: windowed stream-stream and stream-table joins with managed state

## Tradeoffs

- ✅ True exactly-once with Kafka via 2PC sink; most rigorous delivery guarantee in OSS streaming
- ✅ Checkpointing enables fault-tolerant, stateful processing with automatic recovery
- ✅ Rich windowing: tumbling, sliding, session, global windows with custom triggers
- ✅ Table/SQL API lowers barrier for analysts familiar with SQL
- ❌ JVM operational complexity; tuning heap, off-heap, and RocksDB memory is non-trivial
- ❌ Stateful upgrades (changing operator logic) require savepoints and careful version management
- ❌ Higher latency than Spark Streaming for micro-batches; true streaming adds overhead vs Kafka Streams for simple cases
- ❌ Cold start from checkpoint can take minutes for large state

## Hard Constraints

- RocksDB state backend: state size limited by disk, not RAM — but LSM compaction can cause latency spikes
- Checkpointing interval vs state size: large state → longer checkpoint → higher barrier latency
- Exactly-once with Kafka sinks requires Kafka transactions; incompatible with some downstream consumers that don't handle transaction markers

## Related

- [[kafka]] — Primary source and sink for Flink pipelines
- [[redpanda]] — Kafka-compatible source/sink via Kafka connector
- [[spark]] — Alternative for batch-heavy workloads; less ideal for low-latency streaming
- [[streaming]] — Exactly-once semantics, watermarks, and backpressure concepts
- [[real-time-analytics]] — Flink as the windowed aggregation engine
- [[fraud-detection]] — Flink CEP for pattern-based fraud rule evaluation
- [[high-throughput]] — Flink's parallelism and state partitioning for throughput scaling

## Evidence

- DOC:FL-001 — "Flink's checkpointing uses the Chandy-Lamport algorithm adapted for dataflow graphs. Barriers are injected into data streams and propagated through operators. When all operators have acknowledged a barrier, a consistent global snapshot is committed to durable storage." (Apache Flink documentation, Checkpointing)
- DOC:FL-002 — "For exactly-once guarantees with Kafka, Flink's FlinkKafkaProducer uses the two-phase commit protocol. Records are written to Kafka transactions that are committed only after the Flink checkpoint succeeds, and aborted on failure." (Apache Flink documentation, Kafka Connector)
- DOC:FL-003 — "Flink's watermark strategy handles out-of-order events by tracking the maximum event timestamp seen minus a configurable maxOutOfOrderness bound. Events arriving after the watermark are considered late and can be routed to a side output." (Apache Flink documentation, Event Time and Watermarks)


Updated content to reflect new information on Flink's APIs and features.