---
title: Grafana
type: tool
category: observability
tags: [grafana, dashboards, visualization, alerting, metrics, logs]
updated: 2026-04-28
---

## Description

Grafana is an open-source analytics and monitoring platform for visualizing time series data from multiple sources in unified dashboards. It supports 50+ data source plugins including Prometheus, Loki (logs), Tempo (traces), InfluxDB, Elasticsearch, and SQL databases. Grafana panels (graph, stat, table, heatmap, gauge) are configured via a JSON model and can be templated with variables for dynamic filtering.

Grafana Alerting (unified alerting in 9.0+) evaluates alert rules against any data source and routes notifications through contact points (Slack, PagerDuty, email) via a notification policy tree. Grafana OnCall integrates on-call scheduling. Grafana Loki provides a Prometheus-like log aggregation system (label-based, not full-text indexed by default) that Grafana natively queries via LogQL.

## Best For

- Unified observability dashboards combining metrics (Prometheus), logs (Loki), and traces (Tempo)
- SLO dashboards with error budget burn rate panels
- Operational dashboards for Kafka consumer lag, GPU utilization, vLLM throughput
- Alerting with multi-condition rules and silence/inhibit logic
- Sharing dashboards across teams via folders, permissions, and dashboard-as-code (Grafonnet/Jsonnet)

## Tradeoffs

- ✅ Multi-source: combine Prometheus, Loki, and Tempo in one dashboard (correlated observability)
- ✅ Dashboard-as-code: export JSON or use Grafonnet to version-control dashboards in git
- ✅ Grafana Cloud provides managed Grafana + Prometheus + Loki + Tempo stack
- ✅ Explore view enables ad-hoc PromQL and LogQL queries without pre-built dashboards
- ❌ Grafana itself has no data storage; it only queries external sources
- ❌ Dashboard JSON schema changes across versions can break imported dashboards
- ❌ Alerting evaluation runs inside Grafana; high alert load requires dedicated Grafana instances
- ❌ Loki is not a full-text search engine; regex-heavy LogQL queries on large volumes are slow (prefer Splunk or Elasticsearch for SIEM)

## Hard Constraints

- Grafana OSS: no SSO/LDAP by default (requires Grafana Enterprise or manually configuring OAuth)
- Loki: not designed for high-cardinality label sets; log lines without labels cannot be efficiently queried
- Alert evaluation interval minimum: 10 seconds in Grafana OSS

## Related

- [[prometheus]] — Primary metrics data source for Grafana dashboards
- [[kubernetes]] — Grafana dashboards for K8s cluster metrics and workload health
- [[splunk]] — Grafana alternative for enterprise log search; complementary for security use cases
- [[vllm]] — Grafana dashboard for vLLM throughput, TTFT, and GPU utilization metrics
- [[real-time-analytics]] — Grafana as the dashboard layer for streaming analytics
- [[siem-pipeline]] — Grafana with Loki for lightweight log correlation before Splunk ingestion

## Evidence

- DOC:GF-001 — "Grafana's unified alerting evaluates alert rules on a per-data-source basis using the same query language as dashboards. Rules are organized in groups with configurable evaluation intervals. Each rule produces alerts that flow through the notification policy tree." (Grafana documentation, Unified Alerting)
- DOC:GF-002 — "Grafana Tempo stores distributed traces and integrates with Grafana to enable trace-to-log and trace-to-metric correlation. From a Tempo trace span, users can jump to Loki logs for that service in the same time window via derived fields." (Grafana documentation, Tempo Integration)
- DOC:GF-003 — "LogQL, Loki's query language, uses a stream selector (label filters) and optional pipeline stages (pattern, regex, JSON parsing, metric extraction). Log metric queries convert log streams to time series: sum(rate({app='vllm'} |= 'error' [5m])) by (pod)." (Grafana Loki documentation, LogQL)
