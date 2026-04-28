---
title: Event Streaming
type: concept
category: streaming
tags: [streaming, event-streaming, kafka, delivery-semantics, backpressure, exactly-once]
updated: 2026-04-28
---

## Description

Event streaming is an architectural pattern where data is modeled as an ordered, immutable log of events. Producers append events; consumers read and process them independently, maintaining their own position (offset) in the log. This decouples producers from consumers in time and processing rate, enabling fan-out, replay, and elastic scaling.

Streaming platforms (Kafka, Kinesis, Redpanda, Pulsar) differ from traditional message queues (RabbitMQ, SQS) in that events are retained for a configurable period rather than deleted after acknowledgement, allowing multiple consumers to read the same event stream independently.

## Key Properties

- **At-most-once:** Events may be lost (fire-and-forget); never processed twice. Lowest overhead. Suitable for non-critical metrics.
- **At-least-once:** Events are retried on failure; may be processed more than once. Consumer must handle duplicates (idempotent processing). Most common default in Kafka (`enable.auto.commit=false` + manual commit after processing).
- **Exactly-once:** Each event processed exactly once end-to-end. Requires idempotent producers, transactional consumers, and transactional sinks (Kafka EOS + Flink 2PC). Highest overhead.
- **Backpressure:** When a consumer processes slower than the producer produces, the lag grows. Proper backpressure propagation (Flink, Akka Streams) slows upstream producers or scales consumers. Kafka's pull model naturally buffers lag in the partition without dropping events.
- **Watermarks:** In event-time processing, a watermark is a monotonically increasing timestamp asserting "no event with time < W will arrive." Flink uses watermarks to trigger window evaluation while tolerating bounded out-of-order delivery.

## Common Pitfalls

- Consumer group rebalances during processing cause duplicate processing unless offsets are committed transactionally
- Assuming Kafka topics have low latency end-to-end; `linger.ms` and `batch.size` settings add producer-side latency for throughput
- Using event-ingestion time (broker timestamp) instead of event-time for windowing; leads to incorrect aggregations for delayed events
- Ignoring consumer lag monitoring; unbounded lag growth eventually causes OOM on stateful consumers

## Related

- [[kafka]] — Primary streaming platform; discusses KRaft, EOS, and consumer groups
- [[redpanda]] — Kafka-compatible alternative with sub-2ms latency
- [[kinesis]] — AWS managed streaming with shard-based capacity model
- [[flink]] — Stateful stream processor with exactly-once and watermark support
- [[real-time-analytics]] — Streaming as the ingestion layer for analytics
- [[fraud-detection]] — Event streaming backbone for real-time scoring
- [[high-throughput]] — Partitioning and batching strategies for throughput

## Evidence

- DOC:STR-001 — "Kafka's exactly-once semantics (EOS) requires three components: idempotent producers (enable.idempotence=true) to deduplicate retried sends, transactional producers (transactional.id) to atomically write to multiple partitions, and read-committed isolation on consumers to hide uncommitted records." (Kafka documentation, Exactly-Once Semantics)
- DOC:STR-002 — "Flink's watermark strategy defines how event-time watermarks are generated from event timestamps. The BoundedOutOfOrdernessWatermarks strategy emits a watermark of max_observed_timestamp - maxOutOfOrderness. Events arriving after the watermark are late and can be handled via side outputs or allowed lateness." (Apache Flink documentation, Watermarks)
- DOC:STR-003 — "Backpressure in Flink is implemented through its credit-based network stack. When a downstream buffer is full, upstream tasks block on send, propagating backpressure through the entire pipeline to the source. This prevents unbounded buffering and out-of-memory errors." (Apache Flink documentation, Network Backpressure)


Added new section on timely stream processing and updated examples.

Apache Flink is a distributed streaming data processing engine. It provides high-throughput and low-latency processing of large-scale datasets.