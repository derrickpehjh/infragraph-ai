---
title: Cost-Sensitive Deployments
type: constraint
category: infra
tags: [cost, cloud-cost, spot-instances, resource-efficiency, tco, serverless, rightsizing]
updated: 2026-04-28
---

## Overview

Cost-sensitive deployments must achieve their functional goals within a tight budget. Cloud infrastructure costs are dominated by compute (EC2/GKE/AKS), storage (S3/GCS/EBS), and data transfer. For ML workloads, GPU instance costs are frequently the dominant line item. Cost constraints interact with every architectural decision: the cheapest solution per unit of work requires right-sizing, preemptible capacity, and eliminating waste.

Total cost of ownership (TCO) includes not just infrastructure but operational cost: the engineering time to maintain a system contributes to TCO as much as the monthly AWS bill. Managed services cost more per unit of work but reduce operational burden.

## Techniques

- **Spot/preemptible instances:** AWS Spot and GCP Preemptible VMs cost 60–90% less than on-demand, with the trade-off of possible interruption. Suitable for fault-tolerant batch workloads (Spark jobs, training runs, data exports). Flink on Kubernetes with checkpointing can recover from Spot interruptions.
- **Autoscaling with scale-to-zero:** Kubernetes HPA/KEDA scale pods down during low traffic, eliminating idle compute cost. Serverless (AWS Lambda, Cloud Run) scales to zero automatically but adds cold-start latency.
- **Storage tiering:** Move infrequently-accessed data to cheaper storage tiers (S3 Glacier, Nearline). Use lifecycle policies to automate tier transitions based on object age.
- **Rightsizing:** Over-provisioned instances waste money. Profile actual CPU/memory usage with Prometheus and reduce instance sizes to match the p95 load plus a safety margin.
- **On-demand vs. reserved vs. savings plans:** Reserved instances (1- or 3-year) save 30–60% over on-demand for stable baseline workloads. AWS Savings Plans extend this to compute-family-level commitments.
- **Self-hosted open source vs. managed:** Kafka vs. Confluent Cloud, Qdrant vs. Pinecone, PostgreSQL vs. Aurora. Self-hosted is cheaper at scale but requires operational expertise. Managed is appropriate at early stages or when ops capacity is scarce.

## Tools That Help

- [[kafka]] — Self-hosted Kafka on spot instances for cost-efficient high-throughput streaming
- [[redpanda]] — Single-binary deployment reduces operational overhead vs. Kafka+ZooKeeper cluster
- [[ollama]] — Local LLM inference eliminates per-token API cost; viable on consumer GPUs
- [[ray]] — Spot instance integration with automatic task retry for cost-efficient distributed compute
- [[kubernetes]] — KEDA event-driven autoscaling and Spot node pools for cost control
- [[prometheus]] — Resource utilization metrics to identify rightsizing opportunities

## Anti-Patterns

- Premature managed services: using Confluent Cloud or Pinecone before volume justifies the premium; start self-hosted, migrate when ops burden exceeds cost savings.
- Ignoring egress: data transfer out of cloud regions costs $0.08–0.09/GB. Architectures that move large datasets across regions accumulate egress costs that dwarf compute savings.
- Over-indexing on unit cost: optimizing compute unit cost while leaving idle resources running. Idle CPU at $0.01/hr is more expensive than busy CPU at $0.10/hr.
- No cost attribution: without tagging and cost-allocation by team or service, there is no feedback loop to identify and reduce waste.

## Related

- [[ollama]] — Zero-API-cost local LLM inference
- [[kafka]] — Self-hosted alternative to managed streaming services
- [[fault-tolerance]] — Spot instance interruptions require fault-tolerant designs
- [[kubernetes]] — Autoscaling and Spot integration for cost control

## Evidence

- DOC:CS-001 — "AWS Spot Instances offer savings of up to 90% compared to On-Demand prices, with the trade-off that instances can be interrupted with a 2-minute warning when EC2 needs the capacity back. Spot Instances are suitable for fault-tolerant, flexible, stateless workloads." (AWS documentation, Spot Instances)
- DOC:CS-002 — "KEDA (Kubernetes Event-Driven Autoscaler) scales deployments based on external event sources such as Kafka consumer lag, RabbitMQ queue depth, or custom Prometheus metrics. It supports scale-to-zero, eliminating idle pod cost during low-traffic periods." (KEDA documentation, Scalers)
- DOC:CS-003 — "AWS Compute Savings Plans offer up to 66% savings over On-Demand in exchange for a consistent amount of compute usage (measured in $/hour) over a 1- or 3-year term, flexible across instance families, sizes, regions, and OS." (AWS documentation, Savings Plans)
