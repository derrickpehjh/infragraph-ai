---
title: Amazon Kinesis Data Streams
type: tool
category: streaming
tags: [kinesis, aws, managed, streaming, shards, serverless]
updated: 2026-04-28
latency_ms: 15
throughput: "1 MB/s write and 2 MB/s read per shard"
cost_model: "Managed shard-based pricing (or on-demand)"
ecosystem_score: 4
failure_scenario: "Hot shards can throttle writes during uneven key distribution."
---

## Description

Amazon Kinesis Data Streams (KDS) is a fully managed, serverless-capable streaming service on AWS. Data is organized into shards, each providing 1 MB/s write and 2 MB/s read throughput. Kinesis On-Demand mode automatically scales shard capacity based on traffic, removing the need for manual shard management. Records are retained for 24 hours by default, extendable to 365 days with Extended Data Retention.

The Kinesis ecosystem includes Kinesis Data Firehose (managed delivery to S3, Redshift, OpenSearch, Splunk) and Kinesis Data Analytics (managed Flink for SQL-based stream processing). The service integrates natively with AWS Lambda for serverless event processing via event source mappings.

## Best For

- AWS-native architectures where managed operational overhead is preferred
- Fan-out to multiple consumers using Enhanced Fan-Out (dedicated 2 MB/s per consumer per shard)
- Serverless event processing via Lambda triggers
- Near-real-time delivery to S3 or Redshift via Kinesis Firehose
- Compliance scenarios requiring 365-day retention without self-managed broker clusters

## Tradeoffs

- ✅ Fully managed — no brokers, ZooKeeper, or KRaft to operate
- ✅ Native IAM integration; fine-grained per-stream access control
- ✅ On-Demand mode handles traffic spikes automatically
- ✅ Enhanced Fan-Out gives each consumer dedicated throughput
- ❌ Shard-level pricing model; costs grow linearly with throughput in Provisioned mode
- ❌ No Kafka-compatible API; migration requires application changes
- ❌ 1 MB max record size (vs Kafka's configurable limit)
- ❌ Limited ecosystem compared to Kafka (no Kafka Connect, ksqlDB)

## Hard Constraints

- Max record size: 1 MB per `PutRecord` call
- Provisioned mode: 1 MB/s write, 2 MB/s read per shard; must estimate and pre-provision
- Enhanced Fan-Out: 5 consumers per shard before additional cost
- Kinesis Firehose buffer: 60–900 seconds or 1–128 MB before delivery flush

## Related

- [[kafka]] — Self-managed alternative with richer ecosystem and no per-shard pricing
- [[redpanda]] — Kafka-compatible, self-hosted alternative
- [[flink]] — Can consume from Kinesis via Kinesis Connector for stateful processing
- [[streaming]] — Delivery semantics, at-least-once vs exactly-once comparisons
- [[real-time-analytics]] — Kinesis → Firehose → S3 is a common serverless analytics path
- [[siem-pipeline]] — Kinesis Firehose delivers logs to Splunk or OpenSearch

## Evidence

- DOC:KIN-001 — "Each shard can support writes up to 1,000 records per second, up to a maximum data write total of 1 MB per second. Each shard can support up to 5 transactions per second for reads, up to a maximum total data read rate of 2 MB per second." (Amazon Kinesis Data Streams Developer Guide)
- DOC:KIN-002 — "With Enhanced Fan-Out, each registered consumer receives its own 2 MB/s of read throughput per shard, independent of other consumers. This eliminates read throughput contention." (Amazon Kinesis Data Streams Developer Guide, Enhanced Fan-Out)
- DOC:KIN-003 — "On-Demand mode eliminates the need to provision and manage stream capacity. Kinesis Data Streams automatically accommodates your workloads as they ramp up or down." (AWS Blog, Announcing Kinesis On-Demand)
