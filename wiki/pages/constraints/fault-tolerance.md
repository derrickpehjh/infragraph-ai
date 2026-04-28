---
title: Fault Tolerance
type: constraint
category: infra
tags: [fault-tolerance, ha, replication, idempotency, circuit-breaker, chaos-engineering, sla]
updated: 2026-04-28
---

## Overview

Fault-tolerant systems continue operating correctly despite partial failures of their components. Modern distributed systems treat failure as the expected case: hardware fails, networks partition, and dependencies become temporarily unavailable. Fault tolerance is achieved through redundancy, isolation, graceful degradation, and recovery automation.

Fault tolerance exists on a spectrum: at minimum, a system should detect failures and alert operators; at maximum, it should automatically recover without human intervention. The cost of fault tolerance — in complexity, hardware, and operational burden — should be proportional to the business impact of downtime.

## Techniques

- **Replication:** Maintain multiple copies of data across independent failure domains (racks, zones, regions). Replication factor ≥ 3 with leader election handles single-node failures transparently. Kafka `min.insync.replicas=2` ensures writes are not acknowledged until at least two replicas confirm.
- **Idempotency:** Design operations so they can be safely retried on failure. HTTP `PUT` is idempotent; `POST` is not. Kafka's idempotent producer uses producer IDs and sequence numbers to deduplicate retried sends at the broker.
- **Circuit breakers:** After a threshold of failures, stop calling a failing dependency and return a fast error. This prevents cascading failure where a slow dependency causes a backlog that exhausts thread pools upstream. Resilience4j, Hystrix (legacy), and Envoy implement this pattern.
- **Bulkheads:** Isolate failure domains so that failures in one subsystem do not exhaust resources shared with another. Thread pool bulkheads (different pool per downstream), process bulkheads (separate containers), and zone bulkheads (traffic routing) are progressively stronger isolation.
- **Checkpointing:** Persist processing progress periodically so recovery can resume from a checkpoint rather than reprocessing from the beginning. Flink checkpoints operator state and Kafka offsets atomically, enabling exactly-once recovery.
- **Graceful degradation:** Define a reduced-functionality mode for when dependencies are unavailable. A recommendation system can fall back to popularity-ranked results if the ML model is unreachable, rather than returning an error.

## Tools That Help

- [[kafka]] — Configurable replication with min.insync.replicas and idempotent producers
- [[flink]] — Distributed checkpointing for stateful stream processing recovery
- [[kubernetes]] — Pod restarts, health checks, rolling deployments, and zone-aware scheduling
- [[postgresql]] — Streaming replication with automatic failover (Patroni, pg_auto_failover)
- [[prometheus]] — Alerting on failure signals (error rate, uptime, replication lag)
- [[grafana]] — Visualization of fault indicators and SLA burn-down

## Anti-Patterns

- Retry without backoff: aggressive retries on a failing service amplify load and delay recovery. Always apply exponential backoff with jitter.
- Shared fate: deploying all replicas in the same failure domain (rack, zone, host) defeats replication. Enforce topology spread constraints.
- Silent failures: catching exceptions and continuing without logging or incrementing error metrics makes failures invisible until a downstream symptom surfaces. Always propagate or record.
- Testing in production only: chaos engineering (Chaos Monkey, Gremlin) should be practiced in staging with known blast radius before relying on resilience properties in production.

## Related

- [[kafka]] — Replication and idempotent delivery for fault-tolerant streaming
- [[flink]] — Checkpointed stateful processing for exactly-once fault tolerance
- [[kubernetes]] — Container-level fault isolation and automated recovery
- [[high-throughput]] — Fault tolerance must be maintained at high throughput
- [[prometheus]] — Failure detection and alerting

## Evidence

- DOC:FT-001 — "Kafka's idempotent producer assigns each producer a PID (Producer ID) and maintains sequence numbers per partition. The broker rejects duplicate sequence numbers, ensuring that retried sends are deduplicated even across producer restarts within an epoch." (Kafka documentation, Idempotent Producer)
- DOC:FT-002 — "Flink's checkpointing algorithm (Chandy-Lamport variant) inserts barriers into data streams. When all operators have received a barrier from all inputs, a snapshot is taken and written to a distributed store (HDFS, S3, RocksDB). Recovery replays from the last complete checkpoint." (Flink documentation, Fault Tolerance via State Snapshots)
- DOC:FT-003 — "The circuit breaker pattern, as described by Michael Nygard in Release It!, prevents cascading failures by tracking the error rate of an operation and opening the circuit (bypassing the call) when the rate exceeds a threshold, allowing the downstream service time to recover." (Release It!, 2nd ed., Chapter 5)
