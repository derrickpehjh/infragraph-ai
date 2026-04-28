---
title: Real-Time Fraud Detection
type: use-case
category: streaming
tags: [fraud, real-time, ml, scoring, event-streaming, feature-store, sub-100ms]
updated: 2026-04-28
---

## Overview

Real-time fraud detection scores transactions as they occur, blocking suspicious activity before it clears. The system must produce a risk score and decision within 50–100 ms of the transaction event, including feature retrieval, model inference, and rule evaluation. False-negative tolerance is low (missed fraud is direct financial loss); false-positive tolerance is also low (blocking legitimate customers causes churn).

## Architecture

```
Payment Gateway → Kafka (transaction events)
                    ↓
              Flink (feature computation + enrichment)
                    ↓               ↓
              Feature Store     Kafka (scored events)
              (Redis hot tier)       ↓
                    ↓          Decision Service
              ML Model API      (rules + model score)
              (vLLM/Triton)          ↓
                                Block / Allow → Card Network
```

Flink consumes raw transaction events, enriches them with pre-computed user and merchant features from a Redis feature store, calls the ML scoring API, and emits scored events. A rules engine combines the model score with hard rules (country mismatch, velocity limits) to produce the final decision.

## Component Choices

- **Event backbone:** [[kafka]] for durable, replayable transaction events. Replay enables retrospective fraud investigation and model retraining on historical data.
- **Stream processor:** [[flink]] for stateful feature computation (e.g., 7-day rolling spend per merchant) with exactly-once semantics and sub-second latency.
- **Feature store hot tier:** Redis (in-memory) for sub-millisecond feature retrieval; pre-computed features are written to Redis by a separate offline pipeline.
- **Model serving:** [[triton]] for GPU-accelerated inference with model ensemble support; target p99 < 20 ms for the scoring call.
- **Observability:** [[prometheus]] + [[grafana]] for fraud rate, model latency, and false-positive dashboards.

## Failure Modes

- **Feature staleness:** If the offline feature pipeline falls behind, model scores are based on stale features. Mitigate with freshness SLAs and alert on pipeline lag > N minutes.
- **Scoring API timeout:** If the ML API is slow, the decision service must fall back to rules-only scoring rather than blocking the transaction. Define a latency budget and circuit-break to fallback.
- **Kafka consumer lag:** If Flink falls behind, fraud decisions are delayed. Monitor consumer lag and alert before it exceeds the business SLA.
- **Model drift:** Fraudsters adapt; a model that was 97% accurate degrades over weeks. Implement continuous model evaluation and scheduled retraining.

## Related

- [[kafka]] — Transaction event backbone with replay for retrospective analysis
- [[flink]] — Stateful feature computation and exactly-once stream processing
- [[triton]] — Sub-20 ms GPU model serving for the scoring API
- [[prometheus]] — Latency and fraud-rate monitoring
- [[low-latency]] — Hard constraint: scoring must complete within the transaction timeout window
- [[fault-tolerance]] — Fallback to rules-only scoring when ML service is degraded

## Evidence

- DOC:FD-001 — "Apache Flink's stateful stream processing enables computing rolling aggregates (e.g., 24-hour transaction count per user) with exactly-once guarantees. State is backed by RocksDB and checkpointed to durable storage for fault tolerance." (Flink documentation, Stateful Stream Processing)
- DOC:FD-002 — "NVIDIA Triton Inference Server supports model ensembles, allowing a pre-processing model, a scoring model, and a post-processing model to execute as a pipeline within a single inference request, reducing latency by eliminating inter-service network hops." (Triton documentation, Model Ensemble)
- LOG:2026-04-28-001 — Initial use-case page created for fraud detection pipeline architecture reference.
