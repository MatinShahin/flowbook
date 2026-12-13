# Flowbook curriculum roadmap

This is the full map of what Flowbook aims to cover: **14 tracks and 230 lessons**.
✅ means published; ⬜ means open for contribution.
Want one? Open a "Lesson request" issue with the topic, or comment "I'll take it" on an existing one, so two people don't write the same lesson.

> Every lesson must be original work. Use your own scenarios, wording and diagrams; don't copy them from courses, books or other sites.

Progress: **95 / 230**

---

## 1. LLM Foundations
- ✅ How an LLM writes, one token at a time
- ✅ Retrieval-augmented generation (RAG)
- ✅ The context window and what happens when it overflows
- ✅ Embeddings and vector similarity, visualised
- ⬜ Prompt anatomy: system, user, assistant, tool messages
- ✅ Structured output and JSON schemas
- ⬜ Chunking strategies and hybrid search with re-ranking

## 2. AI Agents
- ✅ The agent loop
- ✅ Model Context Protocol (MCP)
- ✅ Multi-agent orchestration
- ✅ Guardrails and human approval
- ✅ Tool calling in detail: schemas, validation, errors
- ⬜ MCP session lifecycle and transports
- ✅ Agent memory: short-term, long-term and episodic
- ⬜ The memory pipeline: extract, store, recall, forget
- ✅ ReAct and plan-and-execute
- ⬜ Reflection, routing and parallel fan-out
- ⬜ Long-running agents and checkpointing
- ✅ Coding agents: plan, edit, test, repeat
- ⬜ Browser and computer-use agents
- ⬜ Voice agents: streaming speech in and out
- ⬜ Agent identity, delegation and least privilege
- ⬜ Sandboxed code execution
- ⬜ Agent-to-agent protocols and negotiation
- ⬜ A production agent end to end

## 3. Advanced AI
- ✅ Fine-tuning with LoRA
- ✅ Serving LLMs: KV cache and continuous batching
- ⬜ The full fine-tuning workflow (data → train → eval → release)
- ✅ Preference tuning: RLHF, RLAIF and DPO
- ⬜ Synthetic training data
- ⬜ Knowledge distillation
- ✅ Quantization: from 16-bit to 4-bit
- ⬜ GPUs, memory hierarchy and parallelism
- ⬜ Distributed training: data, tensor and pipeline parallel
- ✅ Speculative decoding
- ⬜ Long-context techniques
- ⬜ Vision-language models
- ⬜ Speech-to-text and text-to-speech pipelines
- ✅ Diffusion models: from noise to image
- ⬜ Video understanding and generation
- ⬜ Real-time multimodal pipelines

## 4. AI Quality & Safety
- ✅ Prompt injection: attack and defense
- ✅ Eval-driven development and CI gates
- ⬜ Deterministic vs probabilistic testing
- ✅ Evaluating RAG: context relevance, groundedness, answer relevance
- ✅ Hallucination and grounding checks
- ⬜ Testing agent trajectories and tool calls
- ⬜ Golden sets and synthetic test data
- ⬜ Bias, toxicity and safety testing
- ✅ Red teaming an AI system
- ⬜ Model supply-chain security
- ⬜ Privacy and differential privacy
- ⬜ AI governance, risk assessment and audits
- ⬜ Data lineage and provenance
- ✅ Semantic caching, fallbacks and model routing

## 5. System Design
- ✅ Cache-aside
- ✅ Design a URL shortener
- ✅ Kafka: partitions and consumer groups
- ✅ Rate limiting with a token bucket
- ✅ Circuit breakers and bulkheads
- ✅ The saga pattern
- ⬜ Back-of-the-envelope estimation
- ⬜ Scaling up vs scaling out
- ⬜ Latency, throughput and percentiles
- ⬜ Availability, redundancy and CAP
- ✅ Load balancing algorithms
- ⬜ Reverse proxies, API gateways and service mesh
- ⬜ REST vs gRPC vs GraphQL vs WebSockets
- ⬜ SQL vs NoSQL
- ✅ Indexes: B-trees vs LSM trees
- ✅ Replication and quorums
- ✅ Sharding and consistent hashing
- ⬜ Cache invalidation pitfalls
- ✅ Message queues and delivery guarantees
- ⬜ Pub/sub and event streams
- ✅ CDNs and edge caching
- ✅ Real-time updates: polling vs WebSockets
- ⬜ Batch vs stream processing
- ⬜ RabbitMQ exchanges and routing
- ⬜ Serverless queues (SQS-style)
- ⬜ Choosing a message broker
- ⬜ Timeouts, retries, backoff and jitter
- ⬜ Multi-region and disaster recovery
- ⬜ Consistency models
- ⬜ Consensus and leader election (Raft)
- ⬜ Clocks, ordering and unique IDs
- ⬜ CQRS and event sourcing
- ✅ The transactional outbox
- ⬜ Backend-for-frontend and strangler fig
- ⬜ Object storage and media pipelines
- ⬜ Search systems and inverted indexes
- ✅ Case study: real-time chat
- ✅ Case study: news feed
- ⬜ Case study: video streaming
- ⬜ Case study: ride and courier matching
- ✅ Case study: payment system

## 6. Networking & APIs
- ✅ TCP: handshake, reliability and teardown
- ✅ HTTPS and the TLS 1.3 handshake
- ✅ How DNS resolution works
- ⬜ TCP congestion control
- ⬜ Ports, multiplexing and UDP
- ⬜ HTTP requests, methods and status codes
- ⬜ HTTP caching headers
- ✅ HTTP/1.1 vs HTTP/2 vs HTTP/3
- ✅ REST constraints and resource design
- ✅ Pagination and API versioning
- ⬜ Microservice communication: sync and async
- ⬜ Service discovery and service mesh
- ⬜ Monoliths, layers and hexagonal architecture
- ⬜ Event-driven and microkernel architectures
- ⬜ Data-centre networking and open switches

## 7. Identity & Security
- ✅ OAuth 2.0 login with PKCE
- ✅ SQL injection and parameterized queries
- ⬜ Sessions vs tokens
- ✅ Browser defenses: same-origin, CORS, CSP, cookies
- ✅ Cross-site request forgery (CSRF)
- ⬜ Broken access control
- ✅ Cross-site scripting (XSS)
- ✅ Server-side request forgery (SSRF)
- ⬜ Cryptography failures and key management
- ⬜ Securing APIs: keys, scopes, mTLS
- ⬜ Compliance architecture for health data

## 8. DevOps
- ✅ A CI/CD pipeline end to end
- ✅ Canary vs blue-green releases
- ✅ Kubernetes: from apply to running pods
- ✅ Terraform: plan, apply and state
- ✅ Branching: trunk-based vs GitFlow
- ⬜ Pull requests and code review
- ⬜ Branch protection and repository security
- ⬜ Artifacts, registries and environments
- ⬜ Configuration management with Ansible
- ✅ Docker images and layers
- ✅ Kubernetes networking, Services and Ingress
- ⬜ Helm charts
- ⬜ Cloud networking: VPCs, subnets, routing
- ⬜ Cloud IAM and least privilege
- ⬜ Shift-left security gates
- ⬜ Supply-chain security: SBOMs, signing, provenance
- ⬜ Secrets management and rotation
- ✅ Metrics, logs and traces
- ✅ SLOs, error budgets and incident response
- ⬜ Chaos engineering
- ⬜ Platform engineering and internal developer platforms
- ✅ GitOps with a reconciling controller
- ⬜ AI-assisted DevOps

## 9. Cloud (Azure)
- ✅ Front Door: global routing and failover
- ✅ Event-driven serverless pipeline
- ⬜ Virtual machines and scale sets
- ⬜ App Service
- ✅ AKS
- ⬜ Container Apps
- ⬜ Blob, Files, Disks and Data Lake
- ✅ Azure SQL and Cosmos DB
- ⬜ PostgreSQL, MySQL and Redis services
- ⬜ VNets, private endpoints and NSGs
- ⬜ Load Balancer vs Application Gateway vs Front Door
- ⬜ Firewall, VPN Gateway and ExpressRoute
- ⬜ Azure OpenAI and AI Foundry
- ⬜ Azure AI Search for RAG
- ⬜ Data Factory, Databricks and Fabric
- ⬜ Event Hubs and Service Bus
- ✅ Entra ID and managed identities
- ⬜ Key Vault
- ⬜ Defender for Cloud and Sentinel
- ⬜ Monitor, Policy and Backup
- ⬜ Observability for AI agents on Azure

## 10. AIOps & MLOps
- ✅ The MLOps lifecycle: CI/CD/CT
- ✅ AIOps: from alert storm to auto-fix
- ⬜ Data and feature versioning
- ⬜ Experiment tracking and reproducibility
- ⬜ Model registry and governance
- ⬜ Model serving patterns
- ⬜ Drift detection in depth
- ✅ Dynamic baselines and anomaly detection
- ⬜ Capacity forecasting

## 11. Algorithms
- ✅ Binary search trees
- ✅ Dijkstra's shortest path
- ✅ Hash tables and collisions
- ✅ Design an LRU cache
- ⬜ Big-O, Ω and Θ
- ⬜ Recursion and the call stack
- ⬜ Arrays and dynamic arrays
- ⬜ Prefix sums and Kadane's algorithm
- ⬜ String matching: KMP and Rabin-Karp
- ⬜ Linked lists and fast/slow pointers
- ⬜ Stacks, queues and monotonic stacks
- ⬜ Balanced trees: AVL, red-black, B-trees
- ✅ Heaps and priority queues
- ✅ Tries
- ⬜ Segment and Fenwick trees
- ✅ BFS and DFS
- ✅ Topological sort
- ✅ Union-find and minimum spanning trees
- ⬜ Comparison sorts
- ⬜ Counting and radix sort
- ✅ Binary search (and searching the answer space)
- ✅ Two pointers and sliding windows
- ⬜ Divide and conquer
- ⬜ Backtracking
- ⬜ Greedy algorithms
- ⬜ Dynamic programming: memoization vs tabulation
- ⬜ Classic DP: knapsack, LCS, LIS

## 12. SDLC & ADLC
- ✅ SDLC vs ADLC: building AI agents
- ✅ The SDLC phases
- ⬜ Requirements and feasibility
- ⬜ Testing and QA strategy
- ⬜ Release and maintenance
- ⬜ Context and knowledge engineering for agents
- ⬜ AgentOps and continuous learning
- ⬜ Combining SDLC and ADLC in one team

## 13. Project Management
- ✅ Network diagrams and the critical path
- ✅ Change requests and scope creep
- ⬜ What a project manager does
- ⬜ The five project phases
- ⬜ Charter and governance
- ⬜ Work breakdown structures
- ⬜ Estimating durations
- ⬜ RACI matrices
- ⬜ Resource levelling
- ✅ Budgets and earned value
- ✅ Risk registers and responses
- ⬜ Quality management
- ⬜ Stakeholder and communication planning
- ⬜ Closing a project

## 14. Stories
Short narrative lessons that explain one big idea through everyday characters. Stories can use `modes` to replay the same journey with one key difference.
- ✅ The journey of an API request (HTTPS vs HTTP)
- ✅ AI agents, explained in a newsroom
- ✅ Authentication vs authorization: a night at the hotel
- ✅ Event-driven systems: the bakery morning rush
- ✅ Caching: the library's front shelf
- ✅ Consensus: three lighthouse keepers
