---
title: PostgreSQL
type: tool
category: storage
tags: [postgresql, oltp, relational, pgvector, sql, acid]
updated: 2026-04-28
---

## Description

PostgreSQL is an open-source object-relational database known for ACID compliance, extensibility, and SQL standards conformance. It supports advanced data types (JSONB, arrays, hstore, geometric types), full-text search, table partitioning, logical replication, and a rich extension ecosystem. PostgreSQL's MVCC (Multi-Version Concurrency Control) implementation allows readers and writers to proceed concurrently without locking.

The `pgvector` extension adds vector similarity search to PostgreSQL, supporting IVFFlat and HNSW index types for approximate nearest-neighbor search. This enables "vector search within your existing database" — storing embeddings alongside metadata and performing hybrid SQL + vector queries in a single ACID transaction. Managed PostgreSQL is available on AWS RDS, Aurora PostgreSQL, Google Cloud SQL, Supabase, and Neon.

## Best For

- OLTP workloads requiring strong consistency and relational integrity
- Applications already on PostgreSQL wanting to add vector search without a separate vector DB (pgvector)
- Complex queries combining vector similarity with structured filters in one query (`WHERE user_id = ? ORDER BY embedding <=> $1 LIMIT 10`)
- Event sourcing and audit tables leveraging PostgreSQL's WAL and logical decoding (Debezium CDC)
- Geospatial workloads via PostGIS extension

## Tradeoffs

- ✅ Single system for relational data + vector search; simplifies architecture for moderate scale
- ✅ ACID transactions across vector and relational data in one query
- ✅ Rich extension ecosystem: pgvector, PostGIS, TimescaleDB, pg_partman
- ✅ Logical replication for CDC and streaming data into Kafka via Debezium
- ❌ pgvector HNSW index is slower to build and query than dedicated vector DBs at >1M vectors
- ❌ MVCC bloat: long-running transactions prevent VACUUM, causing table bloat — requires tuning `autovacuum`
- ❌ Vertical scaling; horizontal sharding requires Citus or external sharding layer
- ❌ Not designed for analytical workloads; use Snowflake or Spark for OLAP

## Hard Constraints

- pgvector HNSW: `max_connections` limits parallel index build; building on large datasets requires maintenance windows
- Default `max_connections`: 100; connection pooling (PgBouncer) is mandatory for high-concurrency apps
- WAL size and retention must be configured for logical replication slots; unconsumed slots cause WAL accumulation and disk exhaustion
- JSONB indexing: GIN indexes support `@>` and `?` operators but not all JSONB path operations

## Related

- [[qdrant]] — Dedicated vector DB for scale beyond pgvector's sweet spot
- [[mongodb]] — Alternative document store for schema-flexible data
- [[snowflake]] — OLAP complement for analytical queries over PostgreSQL operational data
- [[kafka]] — Debezium captures PostgreSQL WAL changes and publishes to Kafka topics
- [[vector-search]] — pgvector's IVFFlat and HNSW implementation details
- [[rag-system]] — PostgreSQL + pgvector as a combined metadata + vector store in RAG

## Evidence

- DOC:PG-001 — "pgvector supports two index types: IVFFlat (inverted file with flat quantization) for fast approximate search with lower build time, and HNSW for higher recall at the cost of slower index construction and higher memory use. IVFFlat requires a training phase to cluster centroids; HNSW builds an incremental graph." (pgvector documentation, Indexing)
- DOC:PG-002 — "PostgreSQL's logical replication decodes WAL records into a logical change stream. Debezium's PostgreSQL connector reads from a replication slot and publishes INSERT, UPDATE, and DELETE events to Kafka topics, enabling real-time CDC pipelines." (Debezium documentation, PostgreSQL Connector)
- DOC:PG-003 — "MVCC in PostgreSQL allows readers to see a consistent snapshot of the database without blocking writers. Each row version has xmin and xmax transaction IDs; VACUUM reclaims dead row versions. Autovacuum must be tuned aggressively for high-churn tables." (PostgreSQL documentation, MVCC)
