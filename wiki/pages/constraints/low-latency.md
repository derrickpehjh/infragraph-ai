---
title: Low Latency
type: constraint
category: infra
tags: [latency, p99, tail-latency, rtt, sla, real-time, sub-millisecond]
updated: 2026-04-28
---

## Overview

Low-latency systems must respond within tight time bounds, typically measured at percentiles: p50 (median), p95, p99, and p99.9 (tail). Tail latency is the decisive metric for user-facing systems — a p99 of 200 ms means 1 in 100 requests takes at least 200 ms, which in high-traffic systems translates to thousands of slow requests per second.

Latency is governed by the sum of: network round trips, queuing time, processing time, and serialization overhead. Reducing any component reduces total latency. The largest gains typically come from eliminating network hops (colocation, caching) and queuing delays (dedicated threads, lock-free data structures).

## Techniques

- **Colocation:** Place components on the same machine or in the same availability zone to eliminate WAN latency. Service mesh sidecar patterns (Envoy) add ~1 ms per hop; minimize proxy layers in hot paths.
- **Memory-resident data:** Avoid disk I/O in the critical path. Redis lookups complete in < 1 ms; PostgreSQL index reads add 1–5 ms; disk fallbacks add 10–100 ms. Keep hot data in RAM.
- **Lock-free and wait-free structures:** Java's `ConcurrentHashMap` and LMAX Disruptor use ring buffers and memory fences instead of mutexes. Eliminates lock contention at the cost of complexity.
- **DPDK / kernel bypass:** User-space networking (Redpanda, SPDK) bypasses the Linux kernel network stack, reducing per-packet latency from ~50 µs to ~2 µs for NVMe and network I/O.
- **Connection pooling and keepalives:** Re-using TCP connections eliminates per-request TCP + TLS handshake overhead. PgBouncer for PostgreSQL, connection reuse in HTTP/2 and gRPC.
- **Streaming responses:** For LLM or large result sets, stream tokens/chunks as they are generated rather than buffering the full response. Reduces time-to-first-token (TTFT) which users perceive as latency.

## Tools That Help

- [[redpanda]] — Sub-millisecond Kafka-compatible streaming via DPDK kernel bypass
- [[redis]] — Sub-millisecond in-memory data access for hot-path lookups
- [[vllm]] — Continuous batching and PagedAttention for low-TTFT LLM inference
- [[triton]] — Model serving with GPU pipeline parallelism and CUDA graph execution
- [[postgresql]] — Prepared statements and connection pooling (PgBouncer) for DB-layer latency reduction

## Anti-Patterns

- Synchronous blocking calls in async event loops: mixing asyncio with synchronous blocking I/O (e.g., `open()`, requests.get()) causes event loop starvation; use async libraries or thread pools.
- Unbounded retry storms: a latency spike triggers retries, which increase load, which increases latency. Apply exponential backoff with jitter and circuit breakers.
- Head-of-line blocking: HTTP/1.1 without pipelining blocks all requests behind a slow response; upgrade to HTTP/2 or gRPC which multiplex streams over a single connection.
- Ignoring GC pauses: JVM stop-the-world GC events can add 100 ms+ of tail latency. Use G1GC with bounded pause targets or prefer non-JVM runtimes for sub-10 ms p99 requirements.

## Related

- [[redpanda]] — Kafka alternative optimized for low-latency streaming
- [[vllm]] — Low-latency LLM token generation
- [[caching]] — Primary tool for eliminating latency in read-heavy paths
- [[high-throughput]] — Throughput and latency tradeoffs; batching improves throughput at latency cost
- [[fraud-detection]] — Latency-critical use case requiring sub-100 ms scoring decisions

## Evidence

- DOC:LL-001 — "Redpanda uses DPDK (Data Plane Development Kit) to bypass the Linux kernel network stack, achieving message round-trip latency of under 1 ms at p99 for small message sizes where Kafka p99 is typically 5–15 ms." (Redpanda documentation, Architecture)
- DOC:LL-002 — "vLLM's continuous batching processes new requests as soon as a sequence slot is freed, rather than waiting for a full batch to complete. This reduces time-to-first-token by up to 10x compared to static batching." (Kwon et al., 2023, Efficient Memory Management for Large Language Model Serving with PagedAttention)
- DOC:LL-003 — "The LMAX Disruptor's ring buffer uses pre-allocated memory and sequence barriers instead of locks, achieving 25 million events/sec with sub-microsecond latency on commodity hardware." (LMAX Disruptor technical paper)
