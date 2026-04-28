---
title: Real-Time Analytics
type: use-case
category: streaming
tags: [analytics, olap, windowed-aggregation, dashboards, streaming-sql, kappa-architecture]
updated: 2026-04-28
---

## Overview

Real-time analytics systems compute and serve aggregated metrics with latency measured in seconds rather than hours. Use cases include live dashboards (revenue, signups, error rates), operational metrics (SLA compliance, inventory levels), and customer-facing analytics (per-tenant usage reports). The challenge is combining freshness (new data appears within seconds) with correctness (aggregates must be exact or within bounded error) at scale.

## Architecture

```
Event Sources (apps, IoT, CDC)
        ↓
    Kafka (event backbone)
        ↓
    Flink (windowed aggregation, sessionization)
        ↓          ↓
   OLAP Store    Kafka (pre-aggregated)
  (Snowflake/       ↓
   ClickHouse)   Serving Layer (API)
        ↓               ↓
    Grafana         Frontend Dashboard
```

A Kappa architecture uses a single streaming pipeline for both real-time and historical data, replaying Kafka from offset 0 for backfill. Lambda architecture (dual batch + streaming) is simpler operationally when batch accuracy is required for historical data and streaming handles recency.

## Component Choices

- **Event backbone:** [[kafka]] with long retention (days to weeks) to allow replay for late-arriving events and backfill.
- **Stream processor:** [[flink]] for tumbling, sliding, and session windows with watermark-based out-of-order event handling.
- **OLAP store:** [[snowflake]] for query-ad-hoc analytics on historical data; ClickHouse or Apache Druid for sub-second aggregation queries on hot data.
- **Dashboards:** [[grafana]] for operational dashboards; connect directly to Prometheus for infrastructure metrics and to OLAP store for business metrics.
- **Observability:** [[prometheus]] for pipeline health (consumer lag, checkpoint duration, error rate).

## Failure Modes

- **Late-arriving events:** Events arrive after their window closes. Flink's allowed lateness and side outputs collect late events; decide whether to correct past aggregates or discard.
- **Watermark skew:** A single slow partition can hold back the entire watermark, causing all windows to wait. Monitor per-partition event lag and consider idle partition handling.
- **OLAP ingestion lag:** If the OLAP store ingestion pipeline has high latency, dashboard freshness degrades silently. Set freshness SLAs with Grafana alerts on `NOW() - MAX(event_time)`.
- **Backfill storms:** Replaying months of Kafka history for backfill can overwhelm the OLAP store with writes. Rate-limit backfill pipelines and run during off-peak hours.

## Related

- [[kafka]] — Event backbone with long retention for replay and backfill
- [[flink]] — Windowed aggregation engine with watermark-based out-of-order handling
- [[snowflake]] — OLAP store for historical and ad-hoc query workloads
- [[grafana]] — Dashboard layer for operational and business metrics
- [[prometheus]] — Pipeline health monitoring
- [[high-throughput]] — Analytics pipelines must sustain event ingestion rates at peak

## Evidence

- DOC:RTA-001 — "Flink's event-time processing assigns each event a timestamp from its content and uses watermarks to track progress through event time. Watermarks allow windows to close even in the presence of out-of-order events, up to a configurable allowed lateness." (Flink documentation, Event Time)
- DOC:RTA-002 — "Snowflake's micro-partition architecture automatically clusters data by ingestion time. Continuous data loading via Snowpipe ingests new files within minutes of landing in cloud storage, enabling near-real-time query freshness without manual pipeline scheduling." (Snowflake documentation, Snowpipe)
- LOG:2026-04-28-002 — Initial use-case page created for real-time analytics pipeline architecture reference.
