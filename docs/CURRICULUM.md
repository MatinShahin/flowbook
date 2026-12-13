# Flowbook curriculum

Flowbook has **369 published lessons in 20 learning paths**. This page lists every path and module in teaching order, generated from `src/paths.ts`.

Ideas for new lessons are welcome: open a "Lesson request" issue with the topic, or comment "I'll take it" on an existing one so two people do not write the same lesson.

> Every lesson must be original work. Use your own scenarios, wording and diagrams; do not copy them from courses, books or other sites.

---

## Machine Learning (10 lessons)

How machines learn from data: training, gradient descent, overfitting, metrics, trees, clustering and neural networks.

**1. Learning from data**
- [What Machine Learning Really Is](https://flowbook-learn.vercel.app/lessons/what-is-ml/)
- [Linear Regression & Gradient Descent](https://flowbook-learn.vercel.app/lessons/linear-regression-gradient-descent/)
- [Overfitting & Train/Validation/Test Splits](https://flowbook-learn.vercel.app/lessons/overfitting-train-test/)
- [Precision, Recall & the Confusion Matrix](https://flowbook-learn.vercel.app/lessons/classification-metrics/)

**2. Classic algorithms**
- [Decision Trees & Random Forests](https://flowbook-learn.vercel.app/lessons/decision-trees-forests/)
- [K-Means Clustering](https://flowbook-learn.vercel.app/lessons/k-means-clustering/)
- [Features, Scaling & Data Leakage](https://flowbook-learn.vercel.app/lessons/feature-engineering/)

**3. Deep learning and applications**
- [Neural Networks & Backpropagation](https://flowbook-learn.vercel.app/lessons/neural-network-backprop/)
- [Convolutional Neural Networks](https://flowbook-learn.vercel.app/lessons/cnn-image-classification/)
- [How Recommendation Systems Work](https://flowbook-learn.vercel.app/lessons/recommender-systems/)

---

## LLM Foundations (11 lessons)

What a language model actually does with your words: tokens, context, embeddings and retrieval.

**1. Inside the model**
- [Tokenization: How Text Becomes Numbers](https://flowbook-learn.vercel.app/lessons/tokenization-bpe/)
- [How an LLM Writes, One Token at a Time](https://flowbook-learn.vercel.app/lessons/how-llm-generates/)
- [Attention: How Words Look at Each Other](https://flowbook-learn.vercel.app/lessons/attention-mechanism/)
- [Temperature, Top-k & Top-p](https://flowbook-learn.vercel.app/lessons/temperature-sampling/)
- [The Context Window](https://flowbook-learn.vercel.app/lessons/context-window/)

**2. Talking to models**
- [Prompt Engineering That Works](https://flowbook-learn.vercel.app/lessons/prompt-engineering/)
- [Structured Output & JSON Schemas](https://flowbook-learn.vercel.app/lessons/structured-output/)

**3. Knowledge and retrieval**
- [Embeddings & Vector Search](https://flowbook-learn.vercel.app/lessons/embeddings-vector-search/)
- [Retrieval-Augmented Generation (RAG)](https://flowbook-learn.vercel.app/lessons/rag-pipeline/)
- [Chunking Documents for RAG](https://flowbook-learn.vercel.app/lessons/chunking-strategies/)
- [Hybrid Search & Re-ranking](https://flowbook-learn.vercel.app/lessons/hybrid-search-reranking/)

---

## AI Agents (25 lessons)

Models that plan, call tools, remember and work in teams, and the guardrails that keep them safe.

**1. Agent basics**
- [The Agent Loop](https://flowbook-learn.vercel.app/lessons/agent-loop/)
- [Tool Calling in Detail](https://flowbook-learn.vercel.app/lessons/tool-calling/)
- [ReAct & Plan-and-Execute](https://flowbook-learn.vercel.app/lessons/react-planning/)
- [Reflection: Agents That Check Their Work](https://flowbook-learn.vercel.app/lessons/agent-reflection/)
- [Agent Memory: Short-Term, Long-Term & Episodic](https://flowbook-learn.vercel.app/lessons/agent-memory/)
- [Agent Memory Pipelines](https://flowbook-learn.vercel.app/lessons/agent-memory-pipeline/)

**2. Protocols**
- [Model Context Protocol (MCP)](https://flowbook-learn.vercel.app/lessons/mcp-architecture/)
- [MCP Session Lifecycle & Transports](https://flowbook-learn.vercel.app/lessons/mcp-session-lifecycle/)
- [MCP Tools, Resources & Prompts](https://flowbook-learn.vercel.app/lessons/mcp-tools-resources-prompts/)
- [Agent-to-Agent (A2A) Communication](https://flowbook-learn.vercel.app/lessons/a2a-protocol/)

**3. Agent teams and long tasks**
- [Multi-Agent Orchestration](https://flowbook-learn.vercel.app/lessons/multi-agent-orchestration/)
- [Routing, Fan-Out & Aggregation](https://flowbook-learn.vercel.app/lessons/agent-routing-fanout/)
- [Agent Handoffs & Routing](https://flowbook-learn.vercel.app/lessons/agent-handoffs/)
- [Long-Running Agents: Checkpoints & Resumption](https://flowbook-learn.vercel.app/lessons/long-running-agents/)
- [How Coding Agents Work](https://flowbook-learn.vercel.app/lessons/coding-agent/)
- [Computer-Use Agents](https://flowbook-learn.vercel.app/lessons/computer-use-agent/)

**4. Staying in control**
- [Guardrails & Human Approval](https://flowbook-learn.vercel.app/lessons/guardrails-human-approval/)
- [Agent Identity & Delegated Access](https://flowbook-learn.vercel.app/lessons/agent-identity/)
- [Sandboxing & Permissions for Agents](https://flowbook-learn.vercel.app/lessons/agent-sandboxing/)
- [Evaluating Agents with Traces](https://flowbook-learn.vercel.app/lessons/agent-evaluation/)

**5. Agents on Azure**
- [Azure AI Foundry & Azure OpenAI](https://flowbook-learn.vercel.app/lessons/azure-openai-foundry/)
- [RAG on Azure AI Search](https://flowbook-learn.vercel.app/lessons/azure-ai-search-rag/)
- [Azure AI Foundry Agent Service](https://flowbook-learn.vercel.app/lessons/azure-ai-agent-service/)
- [Azure AI Content Safety & Prompt Shields](https://flowbook-learn.vercel.app/lessons/azure-content-safety/)
- [A Production Agent on Azure, End to End](https://flowbook-learn.vercel.app/lessons/production-agent-on-azure/)

---

## Advanced AI (29 lessons)

Tuning models to your data and serving them fast and cheaply in production.

**1. Training and tuning**
- [Full Fine-Tuning vs Parameter-Efficient Tuning](https://flowbook-learn.vercel.app/lessons/full-fine-tuning/)
- [Fine-Tuning with LoRA](https://flowbook-learn.vercel.app/lessons/lora-fine-tuning/)
- [QLoRA: Fine-Tuning on One GPU](https://flowbook-learn.vercel.app/lessons/qlora-peft/)
- [Synthetic Data Generation](https://flowbook-learn.vercel.app/lessons/synthetic-data-generation/)
- [Aligning Models: RLHF & DPO](https://flowbook-learn.vercel.app/lessons/rlhf-dpo/)
- [Knowledge Distillation](https://flowbook-learn.vercel.app/lessons/knowledge-distillation/)
- [Model Merging](https://flowbook-learn.vercel.app/lessons/model-merging/)
- [Mixture of Experts](https://flowbook-learn.vercel.app/lessons/mixture-of-experts/)

**2. Beyond text**
- [How Models See Images](https://flowbook-learn.vercel.app/lessons/multimodal-vision/)
- [Document AI: OCR & Layout Understanding](https://flowbook-learn.vercel.app/lessons/document-ai-ocr/)
- [Multimodal RAG](https://flowbook-learn.vercel.app/lessons/multimodal-rag/)
- [Speech: Recognition & Synthesis](https://flowbook-learn.vercel.app/lessons/speech-stt-tts/)
- [Real-Time Voice Agents](https://flowbook-learn.vercel.app/lessons/realtime-voice-agents/)
- [Video Understanding](https://flowbook-learn.vercel.app/lessons/video-understanding/)
- [Diffusion Models: From Noise to Image](https://flowbook-learn.vercel.app/lessons/diffusion-models/)

**3. Serving at scale**
- [Serving LLMs: KV Cache & Continuous Batching](https://flowbook-learn.vercel.app/lessons/llm-inference-serving/)
- [KV Cache & PagedAttention](https://flowbook-learn.vercel.app/lessons/kv-cache-pagedattention/)
- [Continuous Batching](https://flowbook-learn.vercel.app/lessons/continuous-batching/)
- [Quantization: Smaller, Faster Models](https://flowbook-learn.vercel.app/lessons/quantization/)
- [Speculative Decoding](https://flowbook-learn.vercel.app/lessons/speculative-decoding/)
- [GPU Parallelism: Data, Tensor & Pipeline](https://flowbook-learn.vercel.app/lessons/gpu-parallelism/)
- [Long Context: How Models Read 1M Tokens](https://flowbook-learn.vercel.app/lessons/long-context-architecture/)
- [Prompt Caching](https://flowbook-learn.vercel.app/lessons/prompt-caching/)
- [Semantic Caching, Model Routing & Fallbacks](https://flowbook-learn.vercel.app/lessons/semantic-cache-routing/)

**4. Building AI products**
- [Context Engineering](https://flowbook-learn.vercel.app/lessons/context-engineering/)
- [LLM Gateways & Model Routing](https://flowbook-learn.vercel.app/lessons/llm-gateway/)
- [LLM Cost Engineering](https://flowbook-learn.vercel.app/lessons/llm-cost-engineering/)
- [Deterministic Fallbacks for AI Features](https://flowbook-learn.vercel.app/lessons/deterministic-fallbacks/)
- [AI-Native Software Engineering](https://flowbook-learn.vercel.app/lessons/ai-native-engineering/)

---

## AI Quality & Safety (18 lessons)

Measure whether an AI system is right, grounded and hard to trick before users find out.

**1. Measuring quality**
- [Eval-Driven Development & CI Gates](https://flowbook-learn.vercel.app/lessons/eval-gates/)
- [Testing Non-Deterministic Systems: pass@k & pass^k](https://flowbook-learn.vercel.app/lessons/probabilistic-testing-passk/)
- [Prompt Regression Testing](https://flowbook-learn.vercel.app/lessons/prompt-regression-testing/)
- [LLM-as-a-Judge](https://flowbook-learn.vercel.app/lessons/llm-as-judge/)
- [Human Evaluation That Scales](https://flowbook-learn.vercel.app/lessons/human-evaluation/)
- [Evaluating RAG: The Three Checks](https://flowbook-learn.vercel.app/lessons/rag-evaluation/)
- [Hallucinations & Grounding Checks](https://flowbook-learn.vercel.app/lessons/hallucination-grounding/)

**2. Attacks and defence**
- [Prompt Injection: Attack & Defense](https://flowbook-learn.vercel.app/lessons/prompt-injection/)
- [Indirect Prompt Injection](https://flowbook-learn.vercel.app/lessons/indirect-prompt-injection/)
- [Jailbreaks & Layered Defences](https://flowbook-learn.vercel.app/lessons/jailbreak-defense/)
- [Red Teaming an AI System](https://flowbook-learn.vercel.app/lessons/red-teaming/)
- [AI Supply Chain Security](https://flowbook-learn.vercel.app/lessons/model-supply-chain/)
- [PII Redaction for AI Apps](https://flowbook-learn.vercel.app/lessons/pii-redaction/)

**3. In production**
- [Observability for LLM Apps](https://flowbook-learn.vercel.app/lessons/llm-observability/)
- [Online Evaluation & A/B Tests for AI](https://flowbook-learn.vercel.app/lessons/online-evals-ab/)

**4. Governance and privacy**
- [Privacy & Data Residency for AI](https://flowbook-learn.vercel.app/lessons/ai-privacy-data-residency/)
- [AI Governance: EU AI Act, NIST AI RMF & ISO 42001](https://flowbook-learn.vercel.app/lessons/ai-governance-frameworks/)
- [AI Risk Assessment in Practice](https://flowbook-learn.vercel.app/lessons/ai-risk-management/)

---

## System Design (42 lessons)

The building blocks behind apps that serve millions: caches, queues, replicas and failure handling.

**1. Foundations**
- [Requirements & Back-of-the-Envelope Estimates](https://flowbook-learn.vercel.app/lessons/back-of-envelope-estimation/)
- [Scaling Up vs Scaling Out](https://flowbook-learn.vercel.app/lessons/scaling-up-vs-out/)
- [Latency, Throughput & Percentiles](https://flowbook-learn.vercel.app/lessons/latency-percentiles/)
- [Availability, Redundancy & the Nines](https://flowbook-learn.vercel.app/lessons/availability-nines/)

**2. Scaling reads**
- [Load Balancing Algorithms](https://flowbook-learn.vercel.app/lessons/load-balancing/)
- [Cache-Aside (Lazy Loading)](https://flowbook-learn.vercel.app/lessons/cache-aside/)
- [CDNs & Edge Caching](https://flowbook-learn.vercel.app/lessons/cdn-edge-caching/)
- [Sharding with Consistent Hashing](https://flowbook-learn.vercel.app/lessons/consistent-hashing/)
- [Bloom Filters](https://flowbook-learn.vercel.app/lessons/bloom-filter/)
- [Caching Strategies: Write-Through, Write-Back & More](https://flowbook-learn.vercel.app/lessons/cache-write-strategies/)
- [Cache Invalidation & Stampedes](https://flowbook-learn.vercel.app/lessons/cache-stampede-invalidation/)

**3. Storing data**
- [SQL vs NoSQL: Choosing a Database](https://flowbook-learn.vercel.app/lessons/sql-vs-nosql/)
- [Sharding & Partitioning](https://flowbook-learn.vercel.app/lessons/database-sharding/)
- [Write-Ahead Logging](https://flowbook-learn.vercel.app/lessons/write-ahead-log/)
- [Replication, Lag & Quorums](https://flowbook-learn.vercel.app/lessons/replication-quorum/)
- [Storage Engines: B-Trees vs LSM Trees](https://flowbook-learn.vercel.app/lessons/btree-vs-lsm/)
- [How Search Engines Find Words](https://flowbook-learn.vercel.app/lessons/inverted-index-search/)
- [Design a URL Shortener](https://flowbook-learn.vercel.app/lessons/url-shortener/)

**4. Messaging and events**
- [Pub/Sub & Event Streams](https://flowbook-learn.vercel.app/lessons/pubsub-event-streams/)
- [Batch vs Stream Processing](https://flowbook-learn.vercel.app/lessons/batch-vs-stream/)
- [Kafka: Partitions & Consumer Groups](https://flowbook-learn.vercel.app/lessons/kafka-partitions/)
- [Message Delivery: At-Most, At-Least, Effectively Once](https://flowbook-learn.vercel.app/lessons/delivery-guarantees/)
- [The Transactional Outbox](https://flowbook-learn.vercel.app/lessons/transactional-outbox/)
- [The Saga Pattern](https://flowbook-learn.vercel.app/lessons/saga-orchestration/)
- [CQRS & Event Sourcing](https://flowbook-learn.vercel.app/lessons/cqrs-event-sourcing/)

**5. Staying up under stress**
- [Circuit Breakers & Bulkheads](https://flowbook-learn.vercel.app/lessons/circuit-breaker/)
- [Rate Limiting with a Token Bucket](https://flowbook-learn.vercel.app/lessons/token-bucket-rate-limit/)
- [Backpressure & Load Shedding](https://flowbook-learn.vercel.app/lessons/backpressure-load-shedding/)
- [Distributed Locks & Fencing Tokens](https://flowbook-learn.vercel.app/lessons/distributed-locks/)
- [Design a Payment System: Idempotency & Ledgers](https://flowbook-learn.vercel.app/lessons/payment-idempotency/)
- [Multi-Region & Disaster Recovery](https://flowbook-learn.vercel.app/lessons/multi-region-dr/)

**6. Distributed systems theory**
- [Consistency Models & CAP/PACELC](https://flowbook-learn.vercel.app/lessons/consistency-models/)
- [Raft Consensus](https://flowbook-learn.vercel.app/lessons/raft-consensus/)
- [Two-Phase Commit](https://flowbook-learn.vercel.app/lessons/two-phase-commit/)
- [Clocks & Unique IDs](https://flowbook-learn.vercel.app/lessons/clocks-unique-ids/)
- [Object Storage Design](https://flowbook-learn.vercel.app/lessons/object-storage-design/)

**7. Case studies**
- [Design a Real-Time Chat](https://flowbook-learn.vercel.app/lessons/chat-system/)
- [Design a News Feed: Push vs Pull](https://flowbook-learn.vercel.app/lessons/news-feed/)
- [Designing a Notification System](https://flowbook-learn.vercel.app/lessons/notification-system/)
- [Designing Video Upload & Streaming](https://flowbook-learn.vercel.app/lessons/video-streaming/)
- [Case Study: Design a Ride-Hailing Service](https://flowbook-learn.vercel.app/lessons/design-ride-sharing/)
- [Case Study: Design Search Autocomplete](https://flowbook-learn.vercel.app/lessons/design-search-autocomplete/)

---

## Networking & APIs (15 lessons)

Follow a request from DNS to TCP, TLS and HTTP, then design APIs that are pleasant to use.

**1. Making a connection**
- [IP Routing & NAT](https://flowbook-learn.vercel.app/lessons/nat-ip-routing/)
- [How DNS Resolution Works](https://flowbook-learn.vercel.app/lessons/dns-resolution/)
- [TCP: Handshake, Reliability & Teardown](https://flowbook-learn.vercel.app/lessons/tcp-handshake/)
- [TCP Reliability & Congestion Control](https://flowbook-learn.vercel.app/lessons/tcp-reliability-congestion/)
- [UDP, Ports & QUIC](https://flowbook-learn.vercel.app/lessons/udp-ports-quic/)
- [HTTPS & the TLS 1.3 Handshake](https://flowbook-learn.vercel.app/lessons/tls-13-handshake/)

**2. APIs on the wire**
- [HTTP/1.1 vs HTTP/2 vs HTTP/3](https://flowbook-learn.vercel.app/lessons/http-versions/)
- [HTTP Status Codes, Headers & Caching](https://flowbook-learn.vercel.app/lessons/http-status-headers-caching/)
- [Designing REST APIs](https://flowbook-learn.vercel.app/lessons/rest-api-design/)
- [API Pagination: Offset vs Cursor](https://flowbook-learn.vercel.app/lessons/api-pagination/)
- [GraphQL vs REST](https://flowbook-learn.vercel.app/lessons/graphql-vs-rest/)
- [gRPC & Protocol Buffers](https://flowbook-learn.vercel.app/lessons/grpc-protobuf/)
- [Reliable Webhooks](https://flowbook-learn.vercel.app/lessons/webhooks-delivery/)
- [Real-Time Updates: Polling vs WebSockets](https://flowbook-learn.vercel.app/lessons/realtime-polling-websockets/)

**3. Securing APIs**
- [API Security Essentials](https://flowbook-learn.vercel.app/lessons/api-security/)

---

## Identity & Security (11 lessons)

Who are you, what may you do, and how attackers try to bend those answers.

**1. Identity**
- [Storing Passwords Safely](https://flowbook-learn.vercel.app/lessons/password-hashing/)
- [Session Cookies vs Tokens](https://flowbook-learn.vercel.app/lessons/sessions-vs-tokens/)
- [OAuth 2.0 Login with PKCE](https://flowbook-learn.vercel.app/lessons/oauth-pkce/)
- [Validating JWTs Properly](https://flowbook-learn.vercel.app/lessons/jwt-validation/)
- [Passkeys & WebAuthn](https://flowbook-learn.vercel.app/lessons/webauthn-passkeys/)

**2. Web attacks and defences**
- [SQL Injection & Parameterized Queries](https://flowbook-learn.vercel.app/lessons/sql-injection/)
- [Cross-Site Scripting (XSS)](https://flowbook-learn.vercel.app/lessons/xss/)
- [Cross-Site Request Forgery (CSRF)](https://flowbook-learn.vercel.app/lessons/csrf/)
- [Server-Side Request Forgery (SSRF)](https://flowbook-learn.vercel.app/lessons/ssrf/)
- [CORS & Preflight Requests](https://flowbook-learn.vercel.app/lessons/cors-preflight/)

**3. Architecture**
- [Zero Trust & Mutual TLS](https://flowbook-learn.vercel.app/lessons/zero-trust-mtls/)

---

## Cybersecurity (22 lessons)

Defend an organisation end to end: cryptography and trust, identity, network defence, the SOC, offensive testing and governance.

**1. Cryptography and trust**
- [Symmetric vs Asymmetric Encryption](https://flowbook-learn.vercel.app/lessons/crypto-symmetric-asymmetric/)
- [Hashing, Salting & Digital Signatures](https://flowbook-learn.vercel.app/lessons/digital-signatures/)
- [PKI & Certificates](https://flowbook-learn.vercel.app/lessons/pki-certificates/)
- [End-to-End Encryption](https://flowbook-learn.vercel.app/lessons/end-to-end-encryption/)

**2. Identity and access**
- [Enterprise Federation: SAML & OpenID Connect](https://flowbook-learn.vercel.app/lessons/federation-saml-oidc/)
- [Privileged Access Management](https://flowbook-learn.vercel.app/lessons/privileged-access-management/)
- [Non-Human Identities & Workload Identity](https://flowbook-learn.vercel.app/lessons/non-human-identity/)

**3. Network defence**
- [Firewalls, WAFs & Reverse Proxies](https://flowbook-learn.vercel.app/lessons/firewall-waf/)
- [IDS, IPS & Network Detection](https://flowbook-learn.vercel.app/lessons/ids-ips-ndr/)
- [DDoS Attacks & Mitigation](https://flowbook-learn.vercel.app/lessons/ddos-mitigation/)
- [DNS Security & Email Authentication](https://flowbook-learn.vercel.app/lessons/email-auth-spf-dkim-dmarc/)

**4. Security operations**
- [SOC Architecture: SIEM & SOAR](https://flowbook-learn.vercel.app/lessons/siem-soar/)
- [Endpoint Detection & Response](https://flowbook-learn.vercel.app/lessons/edr-endpoint/)
- [Threat Intelligence & MITRE ATT&CK](https://flowbook-learn.vercel.app/lessons/mitre-attack-threat-intel/)
- [The Incident Response Lifecycle](https://flowbook-learn.vercel.app/lessons/incident-response-lifecycle/)

**5. Offensive security and vulnerabilities**
- [Vulnerability Management: CVSS, EPSS & KEV](https://flowbook-learn.vercel.app/lessons/vulnerability-management-cvss/)
- [Penetration Testing Methodology](https://flowbook-learn.vercel.app/lessons/penetration-testing/)
- [Social Engineering & Phishing](https://flowbook-learn.vercel.app/lessons/phishing-social-engineering/)
- [Ransomware: Attack Chain & Defence](https://flowbook-learn.vercel.app/lessons/ransomware-defense/)

**6. Governance, risk and compliance**
- [Security Frameworks: NIST CSF, ISO 27001 & SOC 2](https://flowbook-learn.vercel.app/lessons/security-frameworks-grc/)
- [Data Classification & DLP](https://flowbook-learn.vercel.app/lessons/data-classification-dlp/)
- [Third-Party & Vendor Risk](https://flowbook-learn.vercel.app/lessons/third-party-risk/)

---

## Architecture & Patterns (11 lessons)

How to shape a system: monoliths and services, communication styles, resilience patterns, compliance and open networking.

**1. Shaping the system**
- [Monoliths, Layers & Hexagonal Architecture](https://flowbook-learn.vercel.app/lessons/monolith-layered-hexagonal/)
- [Microservices Fundamentals](https://flowbook-learn.vercel.app/lessons/microservices-fundamentals/)
- [Synchronous vs Asynchronous Communication](https://flowbook-learn.vercel.app/lessons/sync-vs-async-communication/)
- [API Gateways & Service Discovery](https://flowbook-learn.vercel.app/lessons/service-discovery-gateway/)

**2. Architecture styles**
- [Event-Driven & Microkernel Architectures](https://flowbook-learn.vercel.app/lessons/event-driven-architecture/)
- [Backend for Frontend & the Strangler Fig](https://flowbook-learn.vercel.app/lessons/bff-strangler-fig/)

**3. Resilience patterns**
- [Circuit Breakers & Bulkheads](https://flowbook-learn.vercel.app/lessons/bulkhead-pattern/)
- [Timeouts, Retries, Backoff & Jitter](https://flowbook-learn.vercel.app/lessons/retries-backoff-jitter/)

**4. Compliance and infrastructure**
- [Compliance by Design: HIPAA Architecture](https://flowbook-learn.vercel.app/lessons/hipaa-compliance-architecture/)
- [Open Networking & SONiC](https://flowbook-learn.vercel.app/lessons/open-networking-sonic/)
- [The Switch Abstraction Interface (SAI)](https://flowbook-learn.vercel.app/lessons/sonic-sai/)

---

## DevOps (28 lessons)

From a commit to a safe release and a healthy system: Git workflows, pipelines, infrastructure as code, Kubernetes, security and operations.

**1. Code and review**
- [Branching: Trunk-Based vs GitFlow](https://flowbook-learn.vercel.app/lessons/git-branching/)
- [Branch Protection & Pull Request Reviews](https://flowbook-learn.vercel.app/lessons/branch-protection-reviews/)
- [A CI/CD Pipeline, End to End](https://flowbook-learn.vercel.app/lessons/ci-cd-pipeline/)
- [Build Once, Promote Everywhere](https://flowbook-learn.vercel.app/lessons/artifacts-environments/)
- [DevSecOps: Security Gates in the Pipeline](https://flowbook-learn.vercel.app/lessons/devsecops-gates/)

**2. Containers and Kubernetes**
- [Containers vs Virtual Machines](https://flowbook-learn.vercel.app/lessons/containers-vs-vms/)
- [Docker Images & Layer Caching](https://flowbook-learn.vercel.app/lessons/docker-image-layers/)
- [Kubernetes Fundamentals: Pods, Deployments & Services](https://flowbook-learn.vercel.app/lessons/kubernetes-fundamentals/)
- [Kubernetes: From kubectl apply to Running Pods](https://flowbook-learn.vercel.app/lessons/kubernetes-scheduling/)
- [Kubernetes Networking: Services & Ingress](https://flowbook-learn.vercel.app/lessons/k8s-services-ingress/)
- [Service Mesh](https://flowbook-learn.vercel.app/lessons/service-mesh/)

**3. Releasing safely**
- [Feature Flags](https://flowbook-learn.vercel.app/lessons/feature-flags/)
- [Canary vs Blue-Green Releases](https://flowbook-learn.vercel.app/lessons/canary-release/)
- [Blue-Green Deployment](https://flowbook-learn.vercel.app/lessons/blue-green-deployment/)
- [Software Supply Chain Security](https://flowbook-learn.vercel.app/lessons/supply-chain-sbom/)

**4. Infrastructure as code**
- [Terraform: Plan, Apply & State](https://flowbook-learn.vercel.app/lessons/terraform-plan-apply/)
- [Terraform State, Locking & Drift](https://flowbook-learn.vercel.app/lessons/terraform-state-drift/)
- [Configuration Management with Ansible](https://flowbook-learn.vercel.app/lessons/ansible-configuration/)
- [GitOps: Git as the Source of Truth](https://flowbook-learn.vercel.app/lessons/gitops-reconcile/)
- [Cloud Networking: VPCs, Subnets & Routing](https://flowbook-learn.vercel.app/lessons/cloud-vpc-subnets/)
- [Cloud IAM: Least Privilege in Practice](https://flowbook-learn.vercel.app/lessons/cloud-iam/)
- [Secrets Management](https://flowbook-learn.vercel.app/lessons/secrets-management/)

**5. Running in production**
- [Observability: Metrics, Logs & Traces](https://flowbook-learn.vercel.app/lessons/observability-traces/)
- [SLOs, Error Budgets & Incidents](https://flowbook-learn.vercel.app/lessons/slo-error-budget/)
- [Incident Management & Blameless Postmortems](https://flowbook-learn.vercel.app/lessons/incident-management-postmortems/)
- [Chaos Engineering](https://flowbook-learn.vercel.app/lessons/chaos-engineering/)

**6. Platforms and AI**
- [Platform Engineering & Internal Developer Platforms](https://flowbook-learn.vercel.app/lessons/platform-engineering-idp/)
- [AI-Assisted DevOps](https://flowbook-learn.vercel.app/lessons/ai-assisted-devops/)

---

## Cloud (Azure) (26 lessons)

Azure from the ground up: compute, storage, databases, networking, identity, security, data platforms, governance and cost.

**1. Compute**
- [Virtual Machines & Scale Sets](https://flowbook-learn.vercel.app/lessons/azure-vms-scale-sets/)
- [App Service: Web Apps without Servers to Manage](https://flowbook-learn.vercel.app/lessons/azure-app-service/)
- [Azure Container Apps](https://flowbook-learn.vercel.app/lessons/azure-container-apps/)
- [AKS Autoscaling: Pods and Nodes](https://flowbook-learn.vercel.app/lessons/aks-autoscaling/)
- [Event-Driven Serverless on Azure](https://flowbook-learn.vercel.app/lessons/azure-serverless-pipeline/)

**2. Storage and databases**
- [Managed Disks & Azure Files](https://flowbook-learn.vercel.app/lessons/azure-files-disks/)
- [Azure Blob Storage Tiers & Lifecycle](https://flowbook-learn.vercel.app/lessons/azure-blob-tiers/)
- [Azure Data Lake Storage Gen2](https://flowbook-learn.vercel.app/lessons/azure-data-lake/)
- [Azure SQL Database](https://flowbook-learn.vercel.app/lessons/azure-sql-database/)
- [Azure Database for PostgreSQL](https://flowbook-learn.vercel.app/lessons/azure-postgresql/)
- [Cosmos DB: Partition Keys & RUs](https://flowbook-learn.vercel.app/lessons/cosmos-partitioning/)
- [Azure Managed Redis](https://flowbook-learn.vercel.app/lessons/azure-cache-redis/)

**3. Networking and traffic**
- [Virtual Networks, Subnets & NSGs](https://flowbook-learn.vercel.app/lessons/azure-vnet-nsg/)
- [Azure VNets & Private Endpoints](https://flowbook-learn.vercel.app/lessons/azure-private-endpoints/)
- [Load Balancer vs Application Gateway vs Front Door](https://flowbook-learn.vercel.app/lessons/azure-load-balancer-app-gateway/)
- [Azure Front Door: Global Routing & Failover](https://flowbook-learn.vercel.app/lessons/azure-front-door-failover/)
- [Azure Service Bus Queues & Topics](https://flowbook-learn.vercel.app/lessons/azure-service-bus/)

**4. Identity and security**
- [Microsoft Entra ID: Identity for Azure](https://flowbook-learn.vercel.app/lessons/azure-entra-id/)
- [Managed Identities & Key Vault](https://flowbook-learn.vercel.app/lessons/azure-managed-identity/)
- [Azure Key Vault](https://flowbook-learn.vercel.app/lessons/azure-key-vault/)
- [Defender for Cloud & Microsoft Sentinel](https://flowbook-learn.vercel.app/lessons/azure-defender-sentinel/)

**5. Data and analytics**
- [Azure Data Factory Pipelines](https://flowbook-learn.vercel.app/lessons/azure-data-factory/)
- [Lakehouse Analytics: Databricks & Microsoft Fabric](https://flowbook-learn.vercel.app/lessons/azure-databricks-fabric/)

**6. Governance and operations**
- [Azure Monitor, Policy & Backup](https://flowbook-learn.vercel.app/lessons/azure-monitor-policy-backup/)
- [Azure Landing Zones](https://flowbook-learn.vercel.app/lessons/azure-landing-zone/)
- [Cloud Cost Management (FinOps)](https://flowbook-learn.vercel.app/lessons/azure-cost-management/)

---

## AIOps & MLOps (17 lessons)

Ship models like software and let machines help run the machines: data and experiments, pipelines, serving, and AI-assisted operations.

**1. Data and experiments**
- [The MLOps Lifecycle: CI/CD/CT](https://flowbook-learn.vercel.app/lessons/mlops-lifecycle/)
- [Data Versioning for ML](https://flowbook-learn.vercel.app/lessons/data-versioning/)
- [Experiment Tracking](https://flowbook-learn.vercel.app/lessons/experiment-tracking/)
- [Feature Stores](https://flowbook-learn.vercel.app/lessons/feature-store/)

**2. Pipelines and releases**
- [Model Registry & Promotion](https://flowbook-learn.vercel.app/lessons/model-registry/)
- [ML Pipelines: CI, CD & Continuous Training](https://flowbook-learn.vercel.app/lessons/ml-cicd-ct/)
- [Shadow & Canary Model Rollouts](https://flowbook-learn.vercel.app/lessons/shadow-model-rollout/)
- [A/B Tests vs Multi-Armed Bandits](https://flowbook-learn.vercel.app/lessons/ab-tests-bandits/)

**3. Serving and monitoring**
- [Model Serving: Batch vs Real-Time](https://flowbook-learn.vercel.app/lessons/model-serving-batch-realtime/)
- [Detecting Data & Concept Drift](https://flowbook-learn.vercel.app/lessons/data-drift/)
- [Predictive Models as Agent Tools](https://flowbook-learn.vercel.app/lessons/predictive-ml-agent-tools/)

**4. AI for operations**
- [AIOps: Ingesting & Normalising Signals](https://flowbook-learn.vercel.app/lessons/aiops-ingestion-normalization/)
- [Dynamic Baselines & Anomaly Detection](https://flowbook-learn.vercel.app/lessons/anomaly-detection/)
- [Event Correlation & Noise Reduction](https://flowbook-learn.vercel.app/lessons/aiops-event-correlation/)
- [Automated Root Cause Analysis](https://flowbook-learn.vercel.app/lessons/aiops-root-cause-analysis/)
- [Capacity Forecasting](https://flowbook-learn.vercel.app/lessons/aiops-capacity-forecast/)
- [AIOps: From Alert Storm to Auto-Fix](https://flowbook-learn.vercel.app/lessons/aiops-alert-to-fix/)

---

## Data Engineering (9 lessons)

Build the pipelines every analytics and AI system depends on: ingestion, CDC, modelling, transformations, orchestration, quality, streaming and governance.

**1. Pipeline foundations**
- [Anatomy of a Data Pipeline](https://flowbook-learn.vercel.app/lessons/data-pipeline-anatomy/)
- [Change Data Capture (CDC)](https://flowbook-learn.vercel.app/lessons/change-data-capture/)
- [Orchestration with DAGs](https://flowbook-learn.vercel.app/lessons/orchestration-dags/)

**2. Modelling and transformation**
- [Dimensional Modelling: Facts & Dimensions](https://flowbook-learn.vercel.app/lessons/dimensional-modeling/)
- [SQL Transformations as Code (dbt-style)](https://flowbook-learn.vercel.app/lessons/dbt-transformations/)
- [Lakehouse Table Formats: Delta, Iceberg & Hudi](https://flowbook-learn.vercel.app/lessons/lakehouse-table-formats/)

**3. Quality, streaming and governance**
- [Data Quality & Data Contracts](https://flowbook-learn.vercel.app/lessons/data-quality-contracts/)
- [Streaming Pipelines & Windowed Aggregations](https://flowbook-learn.vercel.app/lessons/streaming-pipelines/)
- [Data Catalogs, Lineage & Governance](https://flowbook-learn.vercel.app/lessons/data-governance-catalog/)

---

## Forward Deployed Engineering (10 lessons)

Work inside a customer's world: discover the real problem, integrate with their systems, ship to production, drive adoption and prove the value.

**1. The role and discovery**
- [What a Forward Deployed Engineer Does](https://flowbook-learn.vercel.app/lessons/fde-role/)
- [Discovery: Finding the Real Problem](https://flowbook-learn.vercel.app/lessons/fde-discovery/)
- [Scoping a Deployment & Success Criteria](https://flowbook-learn.vercel.app/lessons/fde-scoping-success/)

**2. Building in the field**
- [Integrating with Customer Data & Systems](https://flowbook-learn.vercel.app/lessons/fde-data-integration/)
- [From Prototype to Production](https://flowbook-learn.vercel.app/lessons/fde-prototype-to-production/)
- [Deploying AI at a Customer: Patterns](https://flowbook-learn.vercel.app/lessons/fde-ai-deployment-patterns/)

**3. Adoption and impact**
- [Driving Adoption & Change](https://flowbook-learn.vercel.app/lessons/fde-change-management/)
- [Measuring Impact & ROI](https://flowbook-learn.vercel.app/lessons/fde-measuring-impact/)
- [Stakeholder Communication in the Field](https://flowbook-learn.vercel.app/lessons/fde-stakeholder-communication/)
- [From Field Work to Product](https://flowbook-learn.vercel.app/lessons/fde-field-to-product/)

---

## AI Product & Strategy (6 lessons)

Decide what AI to build and how to ship it well: use cases, build or buy, metrics, UX, unit economics and responsible launch.

**1. Choosing what to build**
- [Choosing AI Use Cases Worth Building](https://flowbook-learn.vercel.app/lessons/ai-use-case-selection/)
- [Build, Buy or Partner for AI](https://flowbook-learn.vercel.app/lessons/build-buy-partner/)

**2. Designing and measuring**
- [Metrics for AI Products](https://flowbook-learn.vercel.app/lessons/ai-product-metrics/)
- [UX Patterns for AI Features](https://flowbook-learn.vercel.app/lessons/ai-ux-patterns/)
- [Unit Economics of AI Features](https://flowbook-learn.vercel.app/lessons/ai-unit-economics/)

**3. Launching responsibly**
- [Responsible AI Launch Checklist](https://flowbook-learn.vercel.app/lessons/responsible-ai-launch/)

---

## Algorithms (39 lessons)

Data structures and algorithms step by step, with every value visible: from arrays and bits to graphs, trees and dynamic programming.

**1. Foundations**
- [Big-O: How Code Scales](https://flowbook-learn.vercel.app/lessons/big-o-complexity/)
- [Number Toolkit: GCD, Primes & Modular Arithmetic](https://flowbook-learn.vercel.app/lessons/number-toolkit/)
- [Bit Manipulation](https://flowbook-learn.vercel.app/lessons/bit-manipulation/)
- [Recursion & the Call Stack](https://flowbook-learn.vercel.app/lessons/recursion-call-stack/)

**2. Linear structures**
- [Arrays & Dynamic Arrays](https://flowbook-learn.vercel.app/lessons/dynamic-arrays/)
- [Prefix Sums & Difference Arrays](https://flowbook-learn.vercel.app/lessons/prefix-sums/)
- [Linked Lists](https://flowbook-learn.vercel.app/lessons/linked-lists/)
- [Fast & Slow Pointers](https://flowbook-learn.vercel.app/lessons/fast-slow-pointers/)
- [Stacks: Brackets & Expression Evaluation](https://flowbook-learn.vercel.app/lessons/stack-expressions/)
- [Queues, Deques & Ring Buffers](https://flowbook-learn.vercel.app/lessons/queues-ring-buffers/)
- [Hash Tables & Collisions](https://flowbook-learn.vercel.app/lessons/hash-table/)
- [Design an LRU Cache](https://flowbook-learn.vercel.app/lessons/lru-cache/)

**3. Strings**
- [String Basics: Palindromes, Anagrams & Hashing](https://flowbook-learn.vercel.app/lessons/string-algorithms/)
- [KMP Pattern Matching](https://flowbook-learn.vercel.app/lessons/kmp-pattern-matching/)
- [Tries & Autocomplete](https://flowbook-learn.vercel.app/lessons/trie-autocomplete/)

**4. Trees and heaps**
- [Tree Traversals](https://flowbook-learn.vercel.app/lessons/tree-traversals/)
- [Binary Search Trees](https://flowbook-learn.vercel.app/lessons/bst-search/)
- [Balanced Search Trees: AVL & Red-Black](https://flowbook-learn.vercel.app/lessons/balanced-trees-avl/)
- [Heaps & Priority Queues](https://flowbook-learn.vercel.app/lessons/heap-priority-queue/)
- [Segment Trees & Fenwick Trees](https://flowbook-learn.vercel.app/lessons/segment-fenwick-trees/)

**5. Searching and sorting**
- [Binary Search](https://flowbook-learn.vercel.app/lessons/binary-search/)
- [Merge Sort](https://flowbook-learn.vercel.app/lessons/merge-sort/)
- [Quicksort](https://flowbook-learn.vercel.app/lessons/quick-sort/)
- [Counting Sort & Radix Sort](https://flowbook-learn.vercel.app/lessons/counting-radix-sort/)

**6. Graphs**
- [Graph Representations](https://flowbook-learn.vercel.app/lessons/graph-representations/)
- [Graph Search: BFS vs DFS](https://flowbook-learn.vercel.app/lessons/graph-bfs-dfs/)
- [Topological Sort: Ordering with Dependencies](https://flowbook-learn.vercel.app/lessons/topological-sort/)
- [Dijkstra's Shortest Path](https://flowbook-learn.vercel.app/lessons/dijkstra-shortest-path/)
- [Bellman–Ford: Shortest Paths with Negative Edges](https://flowbook-learn.vercel.app/lessons/bellman-ford/)
- [Union-Find (Disjoint Sets)](https://flowbook-learn.vercel.app/lessons/union-find/)
- [Minimum Spanning Trees: Kruskal & Prim](https://flowbook-learn.vercel.app/lessons/minimum-spanning-tree/)

**7. Techniques**
- [The Two-Pointer Technique](https://flowbook-learn.vercel.app/lessons/two-pointers/)
- [Two Pointers & Sliding Windows](https://flowbook-learn.vercel.app/lessons/sliding-window/)
- [Backtracking](https://flowbook-learn.vercel.app/lessons/backtracking/)
- [Greedy Algorithms](https://flowbook-learn.vercel.app/lessons/greedy-algorithms/)
- [Divide & Conquer](https://flowbook-learn.vercel.app/lessons/divide-and-conquer/)

**8. Dynamic programming**
- [Dynamic Programming](https://flowbook-learn.vercel.app/lessons/dynamic-programming/)
- [Dynamic Programming: Knapsack & LCS](https://flowbook-learn.vercel.app/lessons/knapsack-lcs/)
- [Dynamic Programming on Grids & Intervals](https://flowbook-learn.vercel.app/lessons/dp-grid-interval/)

---

## SDLC & ADLC (11 lessons)

How classic software and AI agents are planned, built, tested, released and operated, side by side.

**1. The software lifecycle**
- [The Software Development Life Cycle](https://flowbook-learn.vercel.app/lessons/sdlc-phases/)
- [Requirements Engineering](https://flowbook-learn.vercel.app/lessons/requirements-engineering/)
- [Design & Architecture in the SDLC](https://flowbook-learn.vercel.app/lessons/software-design-architecture/)
- [An Agile Sprint, End to End](https://flowbook-learn.vercel.app/lessons/agile-sprint/)

**2. Quality habits**
- [Effective Code Review](https://flowbook-learn.vercel.app/lessons/code-review/)
- [The Testing Pyramid](https://flowbook-learn.vercel.app/lessons/testing-pyramid/)

**3. The agent lifecycle**
- [SDLC vs ADLC: Building AI Agents](https://flowbook-learn.vercel.app/lessons/agent-development-lifecycle/)
- [ADLC: Framing an Agent Problem](https://flowbook-learn.vercel.app/lessons/adlc-problem-framing/)
- [Agent Cognitive Architecture](https://flowbook-learn.vercel.app/lessons/agent-cognitive-architecture/)
- [AgentOps: Operating Agents in Production](https://flowbook-learn.vercel.app/lessons/agentops/)
- [SDLC vs ADLC Side by Side](https://flowbook-learn.vercel.app/lessons/sdlc-vs-adlc/)

---

## Project Management (17 lessons)

Run a project from idea to handover: charter, scope, estimates, schedule, money, risk, quality, people and communication.

**1. Starting a project**
- [What Makes Something a Project](https://flowbook-learn.vercel.app/lessons/what-is-a-project/)
- [Project Phases: Initiate to Close](https://flowbook-learn.vercel.app/lessons/project-phases/)
- [The Project Charter](https://flowbook-learn.vercel.app/lessons/project-charter/)
- [Stakeholders & RACI](https://flowbook-learn.vercel.app/lessons/raci-stakeholders/)

**2. Planning**
- [Scope & the Work Breakdown Structure](https://flowbook-learn.vercel.app/lessons/scope-wbs/)
- [Estimating Techniques](https://flowbook-learn.vercel.app/lessons/estimating-techniques/)
- [Network Diagrams & the Critical Path](https://flowbook-learn.vercel.app/lessons/critical-path/)
- [Resource Allocation & Levelling](https://flowbook-learn.vercel.app/lessons/resource-levelling/)

**3. Control and change**
- [Budgets & Earned Value](https://flowbook-learn.vercel.app/lessons/earned-value/)
- [Change Requests & Scope Creep](https://flowbook-learn.vercel.app/lessons/change-control/)
- [Scope Creep & How to Stop It](https://flowbook-learn.vercel.app/lessons/scope-creep/)
- [Quality Management](https://flowbook-learn.vercel.app/lessons/quality-management/)

**4. Risk and people**
- [Identifying & Responding to Risks](https://flowbook-learn.vercel.app/lessons/risk-register/)
- [Risk Responses: Avoid, Transfer, Mitigate, Accept](https://flowbook-learn.vercel.app/lessons/risk-responses/)
- [Communication Planning](https://flowbook-learn.vercel.app/lessons/communication-planning/)
- [Kanban & WIP Limits](https://flowbook-learn.vercel.app/lessons/kanban-wip/)

**5. Finishing**
- [Closing a Project Well](https://flowbook-learn.vercel.app/lessons/project-closure/)

---

## Stories (12 lessons)

Whole systems told as short stories with characters you can follow from start to finish.

**1. Story mode**
- [The Journey of an API Request](https://flowbook-learn.vercel.app/lessons/story-api-journey/)
- [Caching, Explained in a Library](https://flowbook-learn.vercel.app/lessons/story-library-cache/)
- [Event-Driven Systems: The Bakery Morning Rush](https://flowbook-learn.vercel.app/lessons/story-bakery-events/)
- [Authentication vs Authorization: A Night at the Hotel](https://flowbook-learn.vercel.app/lessons/story-hotel-auth/)
- [Consensus: The Three Lighthouse Keepers](https://flowbook-learn.vercel.app/lessons/story-lighthouse-raft/)
- [AI Agents, Explained in a Newsroom](https://flowbook-learn.vercel.app/lessons/story-newsroom-agents/)
- [Message Queues, Explained in a Restaurant](https://flowbook-learn.vercel.app/lessons/story-restaurant-queues/)
- [DNS, Explained at the Post Office](https://flowbook-learn.vercel.app/lessons/story-post-office-dns/)
- [Kubernetes, Explained by an Orchestra](https://flowbook-learn.vercel.app/lessons/story-orchestra-kubernetes/)
- [Load Balancing: The Airport Check-In Hall](https://flowbook-learn.vercel.app/lessons/story-airport-load-balancing/)
- [Access Control: A Night at the Museum](https://flowbook-learn.vercel.app/lessons/story-museum-access/)
- [Parallel Processing: The Apple Orchard Harvest](https://flowbook-learn.vercel.app/lessons/story-orchard-mapreduce/)

---

## Ideas for future lessons

- Vector database internals (HNSW, IVF, product quantization)
- Evaluating multi-turn agents with simulated users
- Kubernetes networking deep dive (CNI, eBPF)
- GPU kernels and FlashAttention, step by step
- Event storming and domain-driven design workshops
- Privacy-preserving ML (federated learning, differential privacy)
