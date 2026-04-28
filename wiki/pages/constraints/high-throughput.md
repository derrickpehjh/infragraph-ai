---
title: High Throughput
type: constraint
category: infra
tags: [throughput, rps, tps, scalability, horizontal-scaling, batching, backpressure]
updated: 2026-04-28
---

## Overview

High-throughput systems must sustain large volumes of operations per unit time — typically measured in requests-per-second (RPS), events-per-second (EPS), or bytes-per-second. Achieving high throughput requires matching each layer's capacity to the workload and eliminating bottlenecks through batching, parallelism, and efficient I/O.

Throughput and latency are not the same: a system can have high throughput with high average latency (batch processing) or low latency with low throughput (single-threaded request handling). Architectural decisions that optimize for throughput often degrade tail latency.

## Techniques

- **Horizontal scaling:** Add replicas to distribute load. Works well for stateless services; stateful services require consistent hashing or shard-aware routing to avoid hot partitions.
- **Batching:** Accumulate multiple operations and submit as a single request. Kafka producers use `linger.ms` and `batch.size` to amortize network overhead. PostgreSQL COPY is orders of magnitude faster than individual INSERTs for bulk loads.
- **Asynchronous I/O:** Non-blocking event loops (asyncio, Netty, Tokio) allow a single thread to multiplex thousands of concurrent I/O operations, eliminating thread-per-request overhead.
- **Zero-copy transfers:** `sendfile(2)` and `splice(2)` move data from disk to network without copying through userspace. Kafka and Nginx exploit this for high-bandwidth read paths.
- **Compression:** Snappy, LZ4, or Zstd reduce bytes-on-the-wire and bytes-on-disk at the cost of CPU. For I/O-bound workloads, compression increases effective throughput by reducing the bottleneck (bandwidth), even if CPU usage rises.
- **Backpressure:** Upstream systems must signal capacity limits to producers. Without backpressure, a fast producer can overwhelm a slow consumer. Kafka consumer lag, gRPC flow control, and Reactive Streams are backpressure mechanisms.

## Tools That Help

- [[kafka]] — Sequential disk writes + zero-copy reads enable millions of events/sec per broker
- [[redpanda]] — Kafka-compatible with lower per-message overhead via C++ DPDK networking
- [[flink]] — Parallel streaming operators with credit-based backpressure for stateful throughput
- [[spark]] — Batch parallelism with RDD/DataFrame partitioning across hundreds of executors
- [[ray]] — Distributed task queue with actor model for Python-native high-throughput workloads
- [[caching]] — Read caching eliminates repeated computation; write-back caching absorbs write bursts

## Anti-Patterns

- Over-partitioning: too many Kafka partitions or shards increases coordination overhead without proportional throughput gains; every partition has a leader election cost.
- Synchronous fan-out: calling multiple downstream services sequentially; use parallel async calls or a message queue instead.
- Hot-key bottlenecks: a single key (user ID, tenant ID) receiving disproportionate traffic that a single partition/shard cannot absorb; use key salting or read replicas.
- Undersized connection pools: thread-per-connection without pooling causes contention and context switching at scale; pool connections and reuse them.

## Related

- [[kafka]] — The canonical high-throughput event stream
- [[flink]] — Stateful stream processing with throughput-first design
- [[caching]] — Read-path throughput amplification
- [[fault-tolerance]] — Throughput guarantees must be maintained during failures

## Evidence

- DOC:HT-001 — "Kafka achieves high throughput by writing to disk sequentially and using sendfile to serve consumers, exploiting the OS page cache. A single broker can sustain hundreds of MB/s of writes and reads." (Kafka documentation, Design)
- DOC:HT-002 — "PostgreSQL COPY ingests data at rates 10–100x faster than individual INSERT statements by bypassing the query planner and batching WAL writes." (PostgreSQL documentation, COPY command)
- DOC:HT-003 — "Backpressure in Apache Flink uses a credit-based flow control mechanism: a downstream operator signals available buffer credits to upstream; upstream pauses when credits are exhausted, preventing out-of-memory failures under sustained load." (Flink documentation, Network stack)
