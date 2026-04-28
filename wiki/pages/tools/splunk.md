---
title: Splunk
type: tool
category: observability
tags: [splunk, siem, log-aggregation, spl, security, search]
updated: 2026-04-28
---

## Description

Splunk is an enterprise platform for ingesting, indexing, searching, and visualizing machine-generated data — primarily logs, events, and metrics. Data is ingested via Universal Forwarders (lightweight agents), HEC (HTTP Event Collector) for direct API push, or streaming integrations (Kafka, Kinesis, Syslog). Splunk indexes data in a proprietary format optimized for full-text and field-based search using SPL (Search Processing Language).

Splunk Enterprise Security (ES) extends Splunk into a SIEM with correlation search, risk-based alerting, threat intelligence frameworks (MITRE ATT&CK), and incident investigation dashboards. Splunk Mission Control provides unified SOC workflows. Splunk SOAR (formerly Phantom) automates incident response playbooks triggered by ES alerts.

## Best For

- Enterprise SIEM: log correlation, threat detection, and security incident investigation
- Compliance and audit log retention with role-based access and field-level masking
- Operational log analytics for infrastructure at scale (thousands of hosts)
- SPL-powered ad-hoc investigation with full-text search across petabytes
- Integration with security tools: Okta, CrowdStrike, AWS CloudTrail, Microsoft 365

## Tradeoffs

- ✅ Best-in-class full-text search over machine data at petabyte scale
- ✅ Rich SPL ecosystem: stats, eventstats, transaction, iplookup for complex correlations
- ✅ ES provides out-of-the-box correlation searches aligned with MITRE ATT&CK
- ✅ Extensive app marketplace: 2000+ apps for vendor integrations
- ❌ Licensing cost: priced per GB ingested per day; costs escalate rapidly at high volume
- ❌ Self-managed Splunk requires significant ops expertise (indexer clusters, search head clusters)
- ❌ SPL is a proprietary query language; not transferable to other platforms
- ❌ Heavy index storage requirements; 10x+ raw data size for indexed data

## Hard Constraints

- Default max search result set: 50,000 events (configurable); large result sets require summary indexing or report acceleration
- HEC token throughput: limited by indexer count; plan for indexer cluster sizing at high ingest rates
- Splunk Cloud ingest latency: typically 30–60 seconds from event to searchable; not suitable for real-time alerting below 1-minute windows

## Related

- [[kafka]] — Kafka → Splunk Kafka Connect sink or HEC for streaming log ingestion
- [[kinesis]] — Kinesis Firehose → Splunk HEC for AWS-native log delivery
- [[grafana]] — Grafana as lightweight alternative for metrics; Splunk for deep log search
- [[prometheus]] — Prometheus for metrics; Splunk for logs — common complementary pair
- [[siem-pipeline]] — Splunk as the terminal SIEM in log ingestion pipeline
- [[fault-tolerance]] — Splunk indexer clustering for HA; replication factor for data durability

## Evidence

- DOC:SP2-001 — "Splunk HEC (HTTP Event Collector) accepts JSON-formatted events over HTTP/HTTPS with token-based authentication. HEC supports batching of multiple events per request and acknowledgements (indexer acknowledgement) to ensure no event loss on network interruption." (Splunk documentation, HTTP Event Collector)
- DOC:SP2-002 — "Splunk Enterprise Security correlation searches run on a schedule against a summary index populated by data models. Correlation searches generate notable events in the incident review dashboard. Risk-based alerting scores individual events by risk and fires alerts when a risk threshold is exceeded over a time window." (Splunk ES documentation, Risk-Based Alerting)
- DOC:SP2-003 — "SPL's transaction command groups events into transactions based on field values and time proximity. For example, grouping authentication events by src_ip within a 5-minute window reveals brute-force patterns: | transaction src_ip maxspan=5m | where eventcount > 10." (Splunk documentation, SPL Transaction Command)
