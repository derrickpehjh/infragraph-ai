---
title: Prometheus
type: tool
category: observability
tags: [prometheus, metrics, promql, monitoring, pull-model, alerting]
updated: 2026-04-28
---

## Description

Prometheus is an open-source metrics collection and alerting system using a pull-based model. Targets expose metrics via HTTP endpoints (typically `/metrics`) in the Prometheus text exposition format. The Prometheus server scrapes these endpoints at configured intervals, storing time series in a local TSDB (Time Series Database) optimized for append-only writes and range queries.

PromQL (Prometheus Query Language) is a functional query language for aggregating, transforming, and alerting on time series. Alertmanager handles alert routing, deduplication, grouping, and silencing. The Pushgateway allows batch jobs to push metrics before exiting. Prometheus Federation and remote_write enable hierarchical or long-term storage configurations (Thanos, Cortex, VictoriaMetrics).

## Best For

- Kubernetes cluster monitoring: CPU, memory, network per pod/node via kube-state-metrics and node-exporter
- Application-level SLI/SLO monitoring with custom business metrics
- GPU utilization monitoring via NVIDIA DCGM Exporter (`DCGM_FI_DEV_GPU_UTIL` metrics)
- Alerting pipelines: Prometheus → Alertmanager → PagerDuty/Slack
- Long-term metrics storage via remote_write to Thanos or VictoriaMetrics

## Tradeoffs

- ✅ Pull model enables service discovery without per-application configuration
- ✅ PromQL is expressive for ratio-based SLO calculations and histogram quantiles
- ✅ Massive ecosystem: 1000+ exporters for databases, hardware, OS, and application runtimes
- ✅ Native Kubernetes integration via Prometheus Operator and ServiceMonitor CRDs
- ❌ Local TSDB retention limited by disk; default 15 days — long-term storage requires Thanos/Cortex
- ❌ Pull model struggles with ephemeral jobs and firewall-traversal scenarios (use Pushgateway or remote_write agent mode)
- ❌ High-cardinality labels (e.g., per-request user IDs) cause TSDB memory explosion
- ❌ No built-in distributed storage; single Prometheus server is a SPOF without Thanos

## Hard Constraints

- High-cardinality metrics (>millions of unique label combinations) cause out-of-memory crashes; avoid dynamic labels like trace IDs or request IDs
- Scrape interval minimum: 1s; sub-second metrics require custom solutions
- TSDB block compaction: by default blocks compact after 2 hours; query performance degrades with many small blocks from high-frequency writes

## Related

- [[grafana]] — Primary visualization and dashboarding layer for Prometheus metrics
- [[kubernetes]] — Prometheus Operator for K8s-native deployment and ServiceMonitor-based scrape config
- [[vllm]] — vLLM exposes Prometheus-compatible metrics for token throughput and latency
- [[ray]] — Ray exposes metrics via Prometheus endpoint for cluster and task monitoring
- [[low-latency]] — Prometheus histograms for P99 latency tracking
- [[fault-tolerance]] — Alertmanager for alerting on availability and error rate SLOs

## Evidence

- DOC:PROM-001 — "Prometheus stores all samples in a local time series database. The storage format uses chunks of 120 samples per time series, with Gorilla-style XOR compression for timestamps and delta-of-delta for values, achieving ~1.3 bytes per sample on typical workloads." (Prometheus documentation, Storage)
- DOC:PROM-002 — "PromQL's histogram_quantile function computes quantile estimates from histogram buckets. To track P99 request latency: histogram_quantile(0.99, rate(http_request_duration_seconds_bucket[5m])). Accuracy depends on bucket boundaries matching the expected latency distribution." (Prometheus documentation, PromQL Functions)
- DOC:PROM-003 — "Remote write allows Prometheus to stream samples to a remote storage system. Combined with Thanos Receive or VictoriaMetrics, this enables global query views and retention beyond local TSDB limits without federation overhead." (Prometheus documentation, Remote Write)
