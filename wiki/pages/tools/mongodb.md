---
title: MongoDB
type: tool
category: storage
tags: [mongodb, document-db, nosql, atlas, json, flexible-schema]
updated: 2026-04-28
---

## Description

MongoDB is a document-oriented database that stores data as BSON (Binary JSON) documents in collections. Its flexible schema model allows documents in the same collection to have different fields, making it suitable for evolving data models and semi-structured data. MongoDB supports rich query operators, aggregation pipelines, multi-document ACID transactions (since 4.0), and a Change Streams API for real-time event-driven architectures.

MongoDB Atlas, the managed cloud offering, provides Atlas Vector Search (powered by Lucene's HNSW implementation), Atlas Search (full-text), and Atlas Stream Processing (Flink-backed). Atlas supports cross-region replication with global clusters. Self-hosted MongoDB uses a replica set (primary + secondaries) or sharded cluster for horizontal scaling.

## Best For

- Applications with frequently changing or polymorphic document structures
- Storing embeddings alongside document content in Atlas Vector Search (unified store)
- Real-time event-driven applications using Change Streams (CDC without Debezium)
- Content management, product catalogs, and IoT sensor data with variable schemas
- Geospatial queries via 2dsphere indexes

## Tradeoffs

- ✅ Flexible schema: no migration required for adding new fields
- ✅ Atlas Vector Search provides vector + full-text hybrid search in one platform
- ✅ Change Streams enable real-time event processing without external CDC tooling
- ✅ Aggregation pipeline is expressive for complex data transformations in-database
- ❌ BSON document model: joins are expensive (use `$lookup`); relational data is better in PostgreSQL
- ❌ Multi-document transactions exist but add overhead; design for single-document operations when possible
- ❌ Sharding key selection is permanent and impacts performance; wrong key causes hot shards
- ❌ WiredTiger storage engine holds locks at collection level for some operations; can cause contention

## Hard Constraints

- Document size limit: 16 MB per BSON document
- Shard key: cannot be changed after sharding; choose based on write distribution and query patterns
- Atlas Vector Search index: separate from Atlas Search index; requires index definition in Atlas UI or API
- Change Streams require a replica set or sharded cluster; not available on standalone deployments

## Related

- [[postgresql]] — Relational alternative for structured data with pgvector for embeddings
- [[kafka]] — MongoDB Change Streams or Debezium MongoDB connector for streaming changes to Kafka
- [[qdrant]] — Dedicated vector DB when vector search scale exceeds Atlas Vector Search needs
- [[vector-search]] — Atlas Vector Search uses Lucene HNSW under the hood
- [[rag-system]] — MongoDB Atlas as unified document + vector store in RAG pipelines
- [[streaming]] — Change Streams as an alternative to Kafka CDC for MongoDB-native apps

## Evidence

- DOC:MDB-001 — "MongoDB Change Streams provide a real-time stream of data changes at the collection, database, or deployment level. Applications subscribe to a change stream using a watch() call and receive change events (insert, update, delete, replace) with the document before and after the change." (MongoDB documentation, Change Streams)
- DOC:MDB-002 — "Atlas Vector Search uses the HNSW algorithm implemented in Apache Lucene. Vector indexes are defined with a dimensions field (up to 4096) and a similarity metric (euclidean, cosine, dotProduct). Search combines vector similarity with Atlas Search filters in a single $search stage." (MongoDB Atlas documentation, Vector Search)
- DOC:MDB-003 — "Multi-document ACID transactions in MongoDB use a snapshot isolation level. Transactions acquire collection-level intent locks and document-level locks. Long-running transactions (>60 seconds by default) are automatically aborted to prevent lock contention." (MongoDB documentation, Transactions)
