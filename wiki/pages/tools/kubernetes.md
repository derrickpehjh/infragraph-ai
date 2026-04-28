---
title: Kubernetes
type: tool
category: orchestration
tags: [kubernetes, k8s, containers, orchestration, pods, autoscaling]
updated: 2026-04-28
---

## Description

Kubernetes (K8s) is an open-source container orchestration system that automates deployment, scaling, and management of containerized workloads. Its control plane (API server, etcd, scheduler, controller manager) maintains desired state by reconciling resource objects (Pods, Deployments, StatefulSets, Services). Worker nodes run the kubelet agent and a container runtime (containerd or CRI-O).

Key primitives for AI/ML workloads include: Horizontal Pod Autoscaler (HPA) for CPU/memory-based scaling, KEDA for event-driven autoscaling (Kafka consumer lag, queue depth), and resource requests/limits for GPU allocation via the NVIDIA device plugin. StatefulSets manage ordered, persistent workloads like Kafka brokers or databases.

## Best For

- Running heterogeneous AI/ML services: vector DBs, model servers, streaming processors in one cluster
- GPU workload scheduling with fractional GPU support (MIG, time-slicing) via NVIDIA device plugin
- GitOps-driven deployments with ArgoCD or Flux for infrastructure-as-code
- Event-driven autoscaling of consumers using KEDA (scale Kafka consumers by lag)
- Namespace-based multi-tenant isolation with RBAC and NetworkPolicies

## Tradeoffs

- ✅ De facto standard; every major cloud (EKS, GKE, AKS) offers managed control planes
- ✅ Rich ecosystem: Helm, Kustomize, Istio, cert-manager, Knative
- ✅ GPU workload support via device plugin and node selectors/taints
- ✅ KEDA enables autoscaling from zero based on external metrics
- ❌ High operational complexity; etcd management, certificate rotation, upgrade cadence
- ❌ Stateful workloads (databases) are complex to operate on K8s; prefer managed services
- ❌ Default scheduler is not GPU-aware; requires custom schedulers (Volcano, NVIDIA GPU Operator) for ML training queues
- ❌ Networking overhead: CNI plugins (Calico, Cilium) add latency between pods vs bare-metal

## Hard Constraints

- etcd: recommended max 8 GB data store; large clusters require etcd tuning and compaction
- Default Pod limit per node: 110 Pods (`--max-pods`); increase requires kubelet config change
- GPU resources are not divisible by default: a Pod requests a whole GPU; fractional GPU requires MIG or time-slicing configuration
- PersistentVolume reclaim policy: `Delete` mode destroys data on PVC deletion — use `Retain` for stateful workloads

## Related

- [[ray]] — Python-native distributed compute framework that deploys on Kubernetes via KubeRay
- [[vllm]] — Deployed on K8s for scalable LLM inference with GPU pods
- [[triton]] — NVIDIA Triton model server deployed as K8s Deployment with GPU node selectors
- [[prometheus]] — Standard K8s monitoring via kube-state-metrics and Prometheus Operator
- [[grafana]] — Visualization layer for K8s metrics from Prometheus
- [[fault-tolerance]] — K8s self-healing (restart policies, liveness probes) as fault-tolerance primitive
- [[high-throughput]] — HPA and KEDA for throughput-driven scaling

## Evidence

- DOC:K8S-001 — "KEDA (Kubernetes Event-Driven Autoscaling) works alongside Kubernetes HPA to scale workloads based on external event sources. The Kafka scaler triggers scaling based on consumer group lag: when lag exceeds the threshold, replica count increases; when lag clears, replicas scale to zero." (KEDA documentation, Kafka Scaler)
- DOC:K8S-002 — "The NVIDIA GPU Operator automates the management of all NVIDIA software components needed to provision GPUs in Kubernetes, including the device plugin, driver, container toolkit, and DCGM exporter for metrics." (NVIDIA GPU Operator documentation)
- DOC:K8S-003 — "Kubernetes StatefulSets provide stable network identities and ordered, graceful deployment and scaling. Each Pod gets a persistent hostname (pod-0, pod-1, ...) and a dedicated PersistentVolumeClaim, making StatefulSets suitable for Kafka brokers and database replicas." (Kubernetes documentation, StatefulSets)


update to include GPU node pools, rolling deploy