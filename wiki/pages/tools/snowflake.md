---
title: Snowflake
type: tool
category: storage
tags: [snowflake, data-warehouse, olap, cloud, sql, separation-of-compute-storage]
updated: 2026-04-28
---

## Description

Snowflake is a cloud-native data warehouse built on a multi-cluster shared data architecture. Storage (columnar micro-partitions in cloud object storage) is fully separated from compute (virtual warehouses), allowing independent scaling. Multiple virtual warehouses can query the same data concurrently without contention, and each warehouse auto-suspends when idle to eliminate idle costs.

Snowflake's micro-partition format automatically applies columnar compression and clustering, enabling partition pruning for selective queries. Snowflake supports semi-structured data (VARIANT type for JSON, Avro, Parquet, ORC) with native JSON path querying. Snowpark provides Python, Java, and Scala APIs for in-warehouse data processing, reducing data movement for ML feature engineering.

## Best For

- Enterprise OLAP workloads: BI dashboards, ad-hoc analytics, data sharing
- Data sharing and Marketplace: securely share live datasets across accounts without copying data
- Processing large semi-structured JSON or Parquet datasets alongside structured tables
- Snowpark ML: in-warehouse feature engineering and model training without exporting data
- Data applications requiring multi-tenant isolation via separate virtual warehouses

## Tradeoffs

- ✅ True compute/storage separation; scale compute up for bursts, down for cost control
- ✅ Zero-copy data sharing across Snowflake accounts (no ETL, no data movement)
- ✅ VARIANT type enables SQL queries over nested JSON without schema migration
- ✅ Time Travel: query historical data up to 90 days back; restore dropped tables
- ❌ Per-second compute billing can be expensive for long-running, frequent queries
- ❌ Not suitable for OLTP; row-level updates are expensive (merge operations rewrite micro-partitions)
- ❌ Egress costs for exporting data; prefer in-Snowflake processing with Snowpark
- ❌ Cold start for suspended warehouses adds 1–5 seconds to first query

## Hard Constraints

- Warehouse suspend time: minimum 60 seconds before auto-suspend activates (Snowflake-managed)
- VARIANT column: max 16 MB per cell; deeply nested JSON may require flattening
- Time Travel retention: maximum 90 days on Enterprise tier; 1 day on Standard tier
- Clustering keys: beneficial for large tables (>1 TB); small tables don't benefit and incur reclustering cost

## Related

- [[spark]] — Spark reads from and writes to Snowflake via JDBC or Snowflake connector; common in lakehouse architectures
- [[postgresql]] — OLTP complement; operational data replicated to Snowflake for analytics
- [[kafka]] — Kafka → Snowflake Connector (Snowflake Kafka Connector) for near-real-time ingestion
- [[real-time-analytics]] — Snowflake as the analytical sink in streaming pipelines
- [[cost-sensitive]] — Snowflake's auto-suspend and warehouse sizing for cost optimization
- [[high-throughput]] — Multi-cluster virtual warehouses for concurrent query scaling

## Evidence

- DOC:SF-001 — "Snowflake's storage layer consists of micro-partitions: immutable, columnar files of 50–500 MB (compressed) stored in cloud object storage. Metadata about micro-partitions (min/max values per column, NULL counts, row counts) enables partition pruning without scanning data." (Snowflake documentation, Micro-Partitions)
- DOC:SF-002 — "Data Sharing in Snowflake uses a zero-copy mechanism: the data provider grants access to live database objects. The consumer's Snowflake account queries the provider's data directly without any data movement, replication, or transformation." (Snowflake documentation, Secure Data Sharing)
- DOC:SF-003 — "Snowpark allows developers to write data pipelines in Python, Java, or Scala that execute natively inside Snowflake. DataFrames are lazily evaluated and translated to SQL, keeping processing in-warehouse and minimizing data egress costs." (Snowflake documentation, Snowpark)
