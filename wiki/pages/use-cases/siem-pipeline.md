---
title: SIEM Ingestion Pipeline
type: use-case
category: observability
tags: [siem, security, log-ingestion, splunk, threat-detection, fan-out, enrichment]
updated: 2026-04-28
---

## Overview

A Security Information and Event Management (SIEM) ingestion pipeline collects security events from diverse sources (firewalls, endpoints, cloud trails, application logs), normalizes and enriches them, and routes them to a SIEM platform for correlation and alerting. The pipeline must be highly available (security events cannot be lost), high-throughput (billions of events/day in large organizations), and low-latency (threats must be detectable within seconds of the event occurring).

## Architecture

```
Event Sources
(firewalls, endpoints, AWS CloudTrail,
 syslog, application logs, k8s audit)
        ↓
    Kafka (fan-out backbone, per-source topics)
        ↓
    Flink (normalization, enrichment, dedup)
    - IP → geo/ASN enrichment
    - User → identity enrichment
    - Deduplication by event_id
        ↓              ↓
    Splunk HEC      Cold Storage
    (hot tier)      (S3 Parquet, 90-day retention)
        ↓
    Correlation Rules + ML Detections
        ↓
    Alert → PagerDuty / Slack
```

## Component Choices

- **Fan-out backbone:** [[kafka]] with per-source topics (e.g., `logs.cloudtrail`, `logs.firewall`). Topic-per-source allows per-source retention policies and independent consumer lag monitoring.
- **Stream processor:** [[flink]] for stateful normalization (mapping diverse log schemas to a common event model), enrichment (IP geolocation, WHOIS, user directory lookups), and deduplication using RocksDB state.
- **SIEM platform:** [[splunk]] for correlation search, dashboards, and security analyst workflows. Ingest via Splunk HEC (HTTP Event Collector) for high-throughput JSON event submission.
- **Cold storage:** S3 or GCS in Parquet format with 90-day retention for forensic investigation and compliance. Flink writes to cold storage in parallel with Splunk ingestion.
- **Observability of the pipeline:** [[prometheus]] + [[grafana]] for Kafka consumer lag, Flink checkpoint duration, Splunk HEC error rate, and events-per-second dashboards.

## Failure Modes

- **Kafka consumer lag spike:** Flink falls behind during a log burst (e.g., security incident floods logs). Monitor consumer lag; scale Flink parallelism horizontally. Kafka retention ensures no events are lost while catching up.
- **Splunk HEC backpressure:** Splunk rejects events when indexer capacity is exceeded (HTTP 429). Implement retry with exponential backoff and a dead-letter topic for events that exceed max retries.
- **Enrichment service unavailability:** If the IP geolocation service is down, enrichment fails and events pass through unenriched. Fail open (allow unenriched events) rather than blocking the pipeline; alert on enrichment failure rate.
- **Schema drift:** A source system changes its log format without notice, causing parse failures. Implement a dead-letter queue for unparseable events and alert on parse failure rate > 0.1%.

## Related

- [[kafka]] — Fan-out backbone with per-source topic isolation and durable retention
- [[flink]] — Stateful normalization, enrichment, and deduplication
- [[splunk]] — SIEM platform for correlation and analyst workflows
- [[prometheus]] — Pipeline health monitoring and alerting
- [[grafana]] — Security operations dashboards
- [[fault-tolerance]] — Events cannot be lost; exactly-once delivery and checkpointing are required
- [[high-throughput]] — Billions of events/day requires sustained high-throughput ingestion

## Evidence

- DOC:SIEM-001 — "Splunk HEC (HTTP Event Collector) accepts JSON events over HTTP/HTTPS with token-based authentication. It supports batching multiple events in a single POST body (up to 1 MB) and automatic acknowledgement with `channel` and `ack_id` for guaranteed delivery." (Splunk documentation, HTTP Event Collector)
- DOC:SIEM-002 — "Flink's RocksDB state backend stores state on local disk with async checkpointing to durable storage. This enables stateful operators (deduplication, sessionization) to maintain state larger than GPU/CPU memory with checkpoint recovery in case of failure." (Flink documentation, State Backends)
- LOG:2026-04-28-004 — Initial use-case page created for SIEM ingestion pipeline architecture reference.
