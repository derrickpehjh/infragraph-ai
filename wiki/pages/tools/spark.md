---
title: Apache Spark
type: tool
category: streaming
tags: [spark, batch, streaming, dataframes, python, scala, distributed]
updated: 2026-04-28
---

## Description

Apache Spark is a unified analytics engine for large-scale data processing. Its core abstraction is the Resilient Distributed Dataset (RDD), but modern usage primarily targets the DataFrame/Dataset API and Spark SQL, which optimize query plans via the Catalyst optimizer and generate JVM bytecode via Tungsten. Spark runs on Kubernetes, YARN, or standalone mode, and reads from HDFS, S3, Delta Lake, and Kafka.

Structured Streaming extends Spark's DataFrame model to unbounded streams using micro-batch execution (default) or continuous processing (experimental). Spark's strength is its ecosystem: MLlib for distributed ML, GraphX for graph processing, and deep Delta Lake integration for ACID lakehouse patterns.

## Best For

- Large-scale batch ETL and data transformation at petabyte scale
- Unified batch + streaming pipelines using Structured Streaming (same API)
- Machine learning training on distributed data using MLlib or PySpark + PyTorch
- Delta Lake / lakehouse architectures requiring ACID transactions on object storage
- SQL analytics via Spark SQL and integration with Hive Metastore or AWS Glue

## Tradeoffs

- ✅ Enormous ecosystem: Delta Lake, MLlib, Koalas/Pandas API, dbt integration
- ✅ Catalyst optimizer and AQE (Adaptive Query Execution) handle complex query plans
- ✅ Native integration with cloud object stores (S3A, ADLS, GCS)
- ✅ Structured Streaming provides exactly-once with Kafka + Delta Lake as sink
- ❌ Micro-batch streaming adds latency (100 ms–seconds); not suitable for true real-time
- ❌ JVM startup overhead makes it poor for ad-hoc or small-dataset workloads
- ❌ Memory management complexity: driver heap, executor heap, off-heap, shuffle memory
- ❌ Shuffle operations for joins/aggregations are expensive and a common bottleneck

## Hard Constraints

- Structured Streaming micro-batch: minimum latency bounded by trigger interval (default 0 = as fast as possible, but still micro-batch)
- Driver is a single point of failure; driver HA requires Spark on Kubernetes or YARN HA
- Data skew: a single large key in a join or aggregation causes one executor to dominate; requires salting or AQE skew join hint

## Related

- [[flink]] — True streaming alternative with lower latency and more sophisticated state management
- [[kafka]] — Primary streaming source for Structured Streaming
- [[kubernetes]] — Common execution environment for Spark on K8s mode
- [[snowflake]] — Common downstream sink or alternative for SQL analytics
- [[high-throughput]] — Spark's horizontal scaling patterns
- [[real-time-analytics]] — Spark Structured Streaming in lambda/kappa architectures

## Evidence

- DOC:SP-001 — "Adaptive Query Execution (AQE) in Spark 3.0+ re-optimizes query plans at runtime using shuffle statistics. It automatically coalesces small post-shuffle partitions, switches join strategies, and handles skewed joins by splitting large partition tasks." (Apache Spark documentation, Adaptive Query Execution)
- DOC:SP-002 — "Structured Streaming provides end-to-end exactly-once fault tolerance guarantees through checkpointing and Write-Ahead Logs. The streaming engine tracks the progress of each trigger in a checkpoint location, enabling recovery from failures." (Apache Spark documentation, Structured Streaming)
- DOC:SP-003 — "Delta Lake provides ACID transactions on top of cloud object stores. Spark can read and write Delta tables with full transactional isolation, enabling concurrent reads during writes and time travel via transaction log versioning." (Delta Lake documentation, ACID Transactions)
