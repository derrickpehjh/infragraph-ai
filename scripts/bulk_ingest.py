"""
InfraGraph AI — Bulk Wiki Ingest
Sends all URLs to the /api/wiki/ingest_bulk endpoint.

Usage:
    python scripts/bulk_ingest.py                  # uses localhost:8001
    python scripts/bulk_ingest.py --api http://... # custom backend URL
"""
import argparse
import json
import urllib.request

URLS = [
    # ── Core AI Infra / Stack ─────────────────────────────────────────────────
    "https://medium.com/@harshalsant0/inside-the-ai-infrastructure-stack-from-gpus-to-production-llm-applications-22c535038dd3",
    "https://medium.com/@vishwahiren16/how-ai-infrastructure-works-in-production-from-kubernetes-to-vllm-244cb84c18be",
    "https://machine-learning-made-simple.medium.com/the-new-ai-infrastructure-stack-a6e211ab950f",
    "https://medium.com/@sanjeebmeister/the-complete-mlops-llmops-roadmap-for-2026-building-production-grade-ai-systems-bdcca5ed2771",
    "https://medium.com/ai-mindset/building-production-ready-llm-systems-in-2025-the-strategic-tech-stack-00208a89206e",
    "https://medium.com/@christianpengu/the-ultimate-open-source-llm-stack-a785825d25b2",
    "https://medium.com/@digvijay17july/ml-inference-runtimes-in-2026-an-architects-guide-to-choosing-the-right-engine-d3989a87d052",

    # ── Compute & Orchestration ───────────────────────────────────────────────
    "https://cloud.google.com/architecture/best-practices-for-running-kubernetes-in-production",
    "https://docs.ray.io/en/latest/ray-core/architecture.html",
    "https://medium.com/@abhishekshah0910/the-ai-native-cluster-scaling-llm-inference-with-kubernetes-0fd705d54399",
    "https://arcfraofficial.medium.com/kubernetes-2025-review-2026-forecast-mastering-enterprise-adoption-with-confidence-and-control-fbf4232f137e",
    "https://medium.com/devops-ai-decoded/top-ai-powered-kubernetes-tools-for-2026-debug-optimize-and-scale-effortlessly-553a6c936fe9",
    "https://medium.com/illumination/someone-just-built-kubernetes-for-ai-agents-and-it-might-change-how-we-deploy-everything-d07681ee1770",
    "https://medium.com/@orlando1409/beyond-kubernetes-platform-engineering-trends-for-2026-8f82e09e27e0",

    # ── Streaming & Messaging ─────────────────────────────────────────────────
    "https://developer.confluent.io/learn-kafka/",
    "https://medium.com/@mahmoudsallam2111/apache-kafka-the-backbone-of-modern-data-streaming-3bb202d2e50a",
    "https://kai-waehner.medium.com/top-trends-for-data-streaming-with-apache-kafka-and-flink-in-2025-636583892b2d",
    "https://medium.com/@techInFocus/how-kafka-became-the-core-of-2025s-data-stack-d6932481c59a",
    "https://medium.com/the-software-frontier/kafka-at-a-crossroads-the-future-of-data-streaming-a703ec198e91",
    "https://medium.com/towards-data-engineering/building-event-driven-architectures-with-kafka-and-mulesoft-ca060c9d6b96",

    # ── Data Processing ───────────────────────────────────────────────────────
    "https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/overview/",
    "https://medium.com/@fiorello.matteo/apache-flink-in-2026-a-production-users-deep-dive-into-what-s-new-ff19d265490f",
    "https://medium.com/@ashfaqbs/when-ai-meets-real-time-building-intelligent-data-streaming-pipelines-with-apache-flink-1f0b0c798614",
    "https://deltastream.medium.com/the-flink-2-0-official-release-is-stream-processing-all-grown-up-bd571efcf7a0",
    "https://deltastream.medium.com/a-guide-to-the-top-stream-processing-frameworks-9988c25e2807",

    # ── LLM / Model Layer ─────────────────────────────────────────────────────
    "https://arxiv.org/abs/2303.08774",
    "https://medium.com/@knish5790/fine-tuning-large-language-models-llms-in-2025-623567db84e9",
    "https://medium.com/@pradeepdas/the-fine-tuning-landscape-in-2025-a-comprehensive-analysis-d650d24bed97",
    "https://medium.com/@grasim.jain/understanding-fine-tuning-how-it-enhances-llm-performance-d388cf325432",
    "https://medium.com/@gracie.bolton/navigating-the-future-key-trends-in-large-language-models-llm-for-enterprise-software-f32a6243ecc7",
    "https://medium.com/@abhi-84/fine-tuning-llms-in-2025-4-proven-techniques-that-turn-small-models-into-specialists-fe28be9455a8",

    # ── Model Serving / Inference ─────────────────────────────────────────────
    "https://docs.nvidia.com/deeplearning/triton-inference-server/user-guide/docs/architecture.html",
    "https://arxiv.org/abs/2309.06180",
    "https://medium.com/@manishsingh7163/running-triton-inference-server-with-vllm-76309370cf50",
    "https://medium.com/@poojambaladinni/transforming-llm-serving-nvidia-triton-inference-server-meets-vllm-backend-303bae014759",
    "https://medium.com/@tam.tamanna18/vllm-vs-triton-for-smarter-ai-deployment-02b61f898b33",
    "https://medium.com/@rkuma18/guide-to-llm-serving-stacks-vllm-vs-tgi-vs-triton-a10f96a3fcaf",
    "https://medium.com/@amitkharche/serving-llms-at-scale-huggingface-triton-vllm-in-the-enterprise-c1d0f53eb5c4",

    # ── Vector Databases ──────────────────────────────────────────────────────
    "https://www.pinecone.io/learn/vector-database/",
    "https://weaviate.io/developers/weaviate",
    "https://medium.com/@rijuldahiya/qdrant-vs-pinecone-which-vector-database-should-you-choose-in-2026-98175a074027",
    "https://medium.com/data-science-collective/vector-databases-are-dying-heres-the-production-evidence-8c17b54687e2",
    "https://medium.com/tech-ai-made-easy/vector-database-comparison-pinecone-vs-weaviate-vs-qdrant-vs-faiss-vs-milvus-vs-chroma-2025-15bf152f891d",
    "https://medium.com/@bhagyarana80/top-10-vector-databases-for-2025-when-each-one-wins-fa2978b67650",
    "https://medium.com/@anandvlinkedin/build-your-own-vector-database-using-open-source-tools-pinecone-vs-milvus-vs-weaviate-vs-qdrant-8ca8fcade3a2",

    # ── RAG Systems ───────────────────────────────────────────────────────────
    "https://arxiv.org/abs/2005.11401",
    "https://docs.llamaindex.ai/en/stable/",
    "https://medium.com/@angelosorte1/rag-architectures-every-ai-developer-must-know-in-2026-a-complete-guide-with-examples-ea59471aeb01",
    "https://medium.com/@anithaamalan/rag-in-2026-what-it-is-why-it-matters-and-which-type-to-use-350ded2ca2af",
    "https://alwyns2508.medium.com/retrieval-augmented-generation-rag-in-production-what-actually-breaks-and-how-to-fix-it-5f76c94c0591",
    "https://dev523.medium.com/the-evolution-of-rag-how-retrieval-augmented-generation-is-transforming-enterprise-ai-in-2025-a0265bc1c297",
    "https://medium.com/@mehulpratapsingh/2025s-ultimate-guide-to-rag-retrieval-how-to-pick-the-right-method-and-why-your-ai-s-success-2cedcda99f8a",

    # ── Cloud Architecture ────────────────────────────────────────────────────
    "https://aws.amazon.com/architecture/well-architected/",
    "https://asad101.medium.com/cloud-computing-in-2026-how-aws-azure-and-google-cloud-are-reshaping-the-digital-future-5c1eefe4a965",
    "https://medium.com/@surbhi19/aws-vs-azure-vs-gcp-for-devops-in-2026-which-cloud-should-you-choose-027a48219d19",
    "https://medium.com/@jimalfareh/the-ultimate-guide-to-mlops-comparing-aws-azure-and-gcp-in-2025-1e7aac46ce52",
    "https://agentnativedev.medium.com/agentic-identity-in-aws-azure-gcp-and-oss-workloads-sponsorship-secrets-and-shadow-detection-dd23b3e3da25",
    "https://medium.com/@iqinfinite_technologies/how-to-build-a-resilient-cloud-infrastructure-across-aws-azure-and-gcp-a0b9b4e752bc",

    # ── Storage & Databases ───────────────────────────────────────────────────
    "https://docs.snowflake.com/en/user-guide/intro-key-concepts",
    "https://medium.com/@yashbatra11111/top-8-database-solutions-for-2025-postgresql-snowflake-mongodb-and-emerging-winners-c33261b38886",
    "https://vardhmanandroid2015.medium.com/modern-data-lakehouse-in-2026-from-open-source-foundations-to-databricks-snowflake-microsoft-2d1272d4875e",
    "https://medium.com/@sqlmentor/modern-sql-architectures-from-postgresql-to-snowflake-dc13ec104dd0",
    "https://medium.com/snowflake/building-a-true-lakehouse-via-snowflake-postgres-and-pg-lake-4c798c6fe5f7",
    "https://medium.com/@kundu057/snowflake-architecture-explained-storage-compute-and-cloud-services-ab94a708e29b",

    # ── Observability ─────────────────────────────────────────────────────────
    "https://prometheus.io/docs/introduction/overview/",
    "https://medium.com/@krishnafattepurkar/building-a-production-ready-observability-stack-the-complete-2026-guide-9ec6e7e06da2",
    "https://medium.com/@babithaantony_886/building-an-ai-powered-observability-stack-prometheus-grafana-and-openai-in-production-a9ae0abc4f8e",
    "https://medium.com/@lucasmuellner/prometheus-x-grafana-how-to-set-up-a-powerful-observability-frontend-afc6926ea199",
    "https://medium.com/@priyanshu011109/observability-in-2025-seeing-everything-with-opentelemetry-prometheus-grafana-c1e16e5bd57f",
    "https://medium.com/@neamulkabiremon/production-ready-observability-with-prometheus-loki-grafana-2ce1ba9f7423",

    # ── Security / SIEM ───────────────────────────────────────────────────────
    "https://www.elastic.co/security",
    "https://medium.com/@andresmorales1498/splunk-vs-elastic-which-siem-is-right-for-your-organization-1c7f40b15a6d",
    "https://medium.com/@rehmanwaraich107/splunk-vs-elk-in-2026-why-your-choice-could-define-your-socs-survival-e6ea4f95059d",
    "https://tamirsuliman.medium.com/comparing-popular-siem-pipeline-designs-elastic-siem-arcsight-qradar-and-splunk-part-1-86936acde898",
    "https://tamirsuliman.medium.com/comparing-popular-siem-data-pipeline-designs-elastic-arcsight-qradar-and-splunk-part-2-f0fbd9070de6",
    "https://medium.com/fmisec/data-engineering-detection-engineering-and-secdataops-where-the-magic-and-mayhem-happens-d1ceeea2d594",

    # ── Engineering Blogs (evergreen) ─────────────────────────────────────────
    "https://eng.uber.com/",
    "https://netflixtechblog.com/",
    "https://engineering.fb.com/",

    # ── Reddit (community signals) ────────────────────────────────────────────
    "https://www.reddit.com/r/MachineLearning/",
    "https://www.reddit.com/r/devops/",
    "https://www.reddit.com/r/kubernetes/",
    "https://www.reddit.com/r/dataengineering/",
    "https://www.reddit.com/r/LocalLLaMA/",
]


def ingest_bulk(api_base: str, delay: float = 3.0):
    url = f"{api_base}/api/wiki/ingest_bulk"
    payload = json.dumps({"urls": URLS, "delay_seconds": delay}).encode()

    req = urllib.request.Request(
        url,
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    print(f"Sending {len(URLS)} URLs to {url}")
    print("Fire-and-forget — returns immediately, processes in background.")
    print("Watch progress via: GET /api/wiki/log  or the Log tab in WikiPanel.")
    print("─" * 60)

    with urllib.request.urlopen(req, timeout=30) as resp:
        result = json.loads(resp.read())

    print(f"\n✓ {result.get('message', result)}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--api", default="http://localhost:8001", help="Backend base URL")
    parser.add_argument("--delay", type=float, default=3.0, help="Seconds between URL fetches")
    args = parser.parse_args()
    ingest_bulk(args.api, args.delay)
