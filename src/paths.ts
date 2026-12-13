// Learning paths: each track is split into numbered modules, in teaching order.
// A lesson whose id is not listed here lands in a final "More lessons" module of its track,
// so adding a lesson file never breaks the course outline.
import type { LessonMeta } from './types';

export interface ModuleDef {
  title: string;
  lessons: string[];
}

export interface PathDef {
  track: string;
  blurb: string;
  modules: ModuleDef[];
}

export const PATHS: PathDef[] = [
  {
    track: 'Machine Learning',
    blurb: 'How machines learn from data: training, gradient descent, overfitting, metrics, trees, clustering and neural networks.',
    modules: [
      { title: 'Learning from data', lessons: ['what-is-ml', 'linear-regression-gradient-descent', 'overfitting-train-test', 'classification-metrics'] },
      { title: 'Classic algorithms', lessons: ['decision-trees-forests', 'k-means-clustering', 'feature-engineering'] },
      { title: 'Deep learning and applications', lessons: ['neural-network-backprop', 'cnn-image-classification', 'recommender-systems'] },
    ],
  },
  {
    track: 'LLM Foundations',
    blurb: 'What a language model actually does with your words: tokens, context, embeddings and retrieval.',
    modules: [
      { title: 'Inside the model', lessons: ['tokenization-bpe', 'how-llm-generates', 'attention-mechanism', 'temperature-sampling', 'context-window'] },
      { title: 'Talking to models', lessons: ['prompt-engineering', 'structured-output'] },
      { title: 'Knowledge and retrieval', lessons: ['embeddings-vector-search', 'rag-pipeline', 'chunking-strategies', 'hybrid-search-reranking'] },
    ],
  },
  {
    track: 'AI Agents',
    blurb: 'Models that plan, call tools, remember and work in teams, and the guardrails that keep them safe.',
    modules: [
      { title: 'Agent basics', lessons: ['agent-loop', 'tool-calling', 'react-planning', 'agent-reflection', 'agent-memory', 'agent-memory-pipeline'] },
      { title: 'Protocols', lessons: ['mcp-architecture', 'mcp-session-lifecycle', 'mcp-tools-resources-prompts', 'a2a-protocol'] },
      { title: 'Agent teams and long tasks', lessons: ['multi-agent-orchestration', 'agent-routing-fanout', 'agent-handoffs', 'long-running-agents', 'coding-agent', 'computer-use-agent'] },
      { title: 'Staying in control', lessons: ['guardrails-human-approval', 'agent-identity', 'agent-sandboxing', 'agent-evaluation'] },
      { title: 'Agents on Azure', lessons: ['azure-openai-foundry', 'azure-ai-search-rag', 'azure-ai-agent-service', 'azure-content-safety', 'production-agent-on-azure'] },
    ],
  },
  {
    track: 'Advanced AI',
    blurb: 'Tuning models to your data and serving them fast and cheaply in production.',
    modules: [
      { title: 'Training and tuning', lessons: ['full-fine-tuning', 'lora-fine-tuning', 'qlora-peft', 'synthetic-data-generation', 'rlhf-dpo', 'knowledge-distillation', 'model-merging', 'mixture-of-experts'] },
      { title: 'Beyond text', lessons: ['multimodal-vision', 'document-ai-ocr', 'multimodal-rag', 'speech-stt-tts', 'realtime-voice-agents', 'video-understanding', 'diffusion-models'] },
      { title: 'Serving at scale', lessons: ['llm-inference-serving', 'kv-cache-pagedattention', 'continuous-batching', 'quantization', 'speculative-decoding', 'gpu-parallelism', 'long-context-architecture', 'prompt-caching', 'semantic-cache-routing'] },
      { title: 'Building AI products', lessons: ['context-engineering', 'llm-gateway', 'llm-cost-engineering', 'deterministic-fallbacks', 'ai-native-engineering'] },
    ],
  },
  {
    track: 'AI Quality & Safety',
    blurb: 'Measure whether an AI system is right, grounded and hard to trick before users find out.',
    modules: [
      { title: 'Measuring quality', lessons: ['eval-gates', 'probabilistic-testing-passk', 'prompt-regression-testing', 'llm-as-judge', 'human-evaluation', 'rag-evaluation', 'hallucination-grounding'] },
      { title: 'Attacks and defence', lessons: ['prompt-injection', 'indirect-prompt-injection', 'jailbreak-defense', 'red-teaming', 'model-supply-chain', 'pii-redaction'] },
      { title: 'In production', lessons: ['llm-observability', 'online-evals-ab'] },
      { title: 'Governance and privacy', lessons: ['ai-privacy-data-residency', 'ai-governance-frameworks', 'ai-risk-management'] },
    ],
  },
  {
    track: 'System Design',
    blurb: 'The building blocks behind apps that serve millions: caches, queues, replicas and failure handling.',
    modules: [
      { title: 'Foundations', lessons: ['back-of-envelope-estimation', 'scaling-up-vs-out', 'latency-percentiles', 'availability-nines'] },
      { title: 'Scaling reads', lessons: ['load-balancing', 'cache-aside', 'cdn-edge-caching', 'consistent-hashing', 'bloom-filter', 'cache-write-strategies', 'cache-stampede-invalidation'] },
      { title: 'Storing data', lessons: ['sql-vs-nosql', 'database-sharding', 'write-ahead-log', 'replication-quorum', 'btree-vs-lsm', 'inverted-index-search', 'url-shortener'] },
      { title: 'Messaging and events', lessons: ['pubsub-event-streams', 'batch-vs-stream', 'kafka-partitions', 'delivery-guarantees', 'transactional-outbox', 'saga-orchestration', 'cqrs-event-sourcing'] },
      { title: 'Staying up under stress', lessons: ['circuit-breaker', 'token-bucket-rate-limit', 'backpressure-load-shedding', 'distributed-locks', 'payment-idempotency', 'multi-region-dr'] },
      { title: 'Distributed systems theory', lessons: ['consistency-models', 'raft-consensus', 'two-phase-commit', 'clocks-unique-ids', 'object-storage-design'] },
      { title: 'Case studies', lessons: ['chat-system', 'news-feed', 'notification-system', 'video-streaming', 'design-ride-sharing', 'design-search-autocomplete'] },
    ],
  },
  {
    track: 'Networking & APIs',
    blurb: 'Follow a request from DNS to TCP, TLS and HTTP, then design APIs that are pleasant to use.',
    modules: [
      { title: 'Making a connection', lessons: ['nat-ip-routing', 'dns-resolution', 'tcp-handshake', 'tcp-reliability-congestion', 'udp-ports-quic', 'tls-13-handshake'] },
      { title: 'APIs on the wire', lessons: ['http-versions', 'http-status-headers-caching', 'rest-api-design', 'api-pagination', 'graphql-vs-rest', 'grpc-protobuf', 'webhooks-delivery', 'realtime-polling-websockets'] },
      { title: 'Securing APIs', lessons: ['api-security'] },
    ],
  },
  {
    track: 'Identity & Security',
    blurb: 'Who are you, what may you do, and how attackers try to bend those answers.',
    modules: [
      { title: 'Identity', lessons: ['password-hashing', 'sessions-vs-tokens', 'oauth-pkce', 'jwt-validation', 'webauthn-passkeys'] },
      { title: 'Web attacks and defences', lessons: ['sql-injection', 'xss', 'csrf', 'ssrf', 'cors-preflight'] },
      { title: 'Architecture', lessons: ['zero-trust-mtls'] },
    ],
  },
  {
    track: 'Cybersecurity',
    blurb: 'Defend an organisation end to end: cryptography and trust, identity, network defence, the SOC, offensive testing and governance.',
    modules: [
      { title: 'Cryptography and trust', lessons: ['crypto-symmetric-asymmetric', 'digital-signatures', 'pki-certificates', 'end-to-end-encryption'] },
      { title: 'Identity and access', lessons: ['federation-saml-oidc', 'privileged-access-management', 'non-human-identity'] },
      { title: 'Network defence', lessons: ['firewall-waf', 'ids-ips-ndr', 'ddos-mitigation', 'email-auth-spf-dkim-dmarc'] },
      { title: 'Security operations', lessons: ['siem-soar', 'edr-endpoint', 'mitre-attack-threat-intel', 'incident-response-lifecycle'] },
      { title: 'Offensive security and vulnerabilities', lessons: ['vulnerability-management-cvss', 'penetration-testing', 'phishing-social-engineering', 'ransomware-defense'] },
      { title: 'Governance, risk and compliance', lessons: ['security-frameworks-grc', 'data-classification-dlp', 'third-party-risk'] },
    ],
  },
  {
    track: 'Architecture & Patterns',
    blurb: 'How to shape a system: monoliths and services, communication styles, resilience patterns, compliance and open networking.',
    modules: [
      { title: 'Shaping the system', lessons: ['monolith-layered-hexagonal', 'microservices-fundamentals', 'sync-vs-async-communication', 'service-discovery-gateway'] },
      { title: 'Architecture styles', lessons: ['event-driven-architecture', 'bff-strangler-fig'] },
      { title: 'Resilience patterns', lessons: ['bulkhead-pattern', 'retries-backoff-jitter'] },
      { title: 'Compliance and infrastructure', lessons: ['hipaa-compliance-architecture', 'open-networking-sonic', 'sonic-sai'] },
    ],
  },
  {
    track: 'DevOps',
    blurb: 'From a commit to a safe release and a healthy system: Git workflows, pipelines, infrastructure as code, Kubernetes, security and operations.',
    modules: [
      { title: 'Code and review', lessons: ['git-branching', 'branch-protection-reviews', 'ci-cd-pipeline', 'artifacts-environments', 'devsecops-gates'] },
      { title: 'Containers and Kubernetes', lessons: ['containers-vs-vms', 'docker-image-layers', 'kubernetes-fundamentals', 'kubernetes-scheduling', 'k8s-services-ingress', 'service-mesh'] },
      { title: 'Releasing safely', lessons: ['feature-flags', 'canary-release', 'blue-green-deployment', 'supply-chain-sbom'] },
      { title: 'Infrastructure as code', lessons: ['terraform-plan-apply', 'terraform-state-drift', 'ansible-configuration', 'gitops-reconcile', 'cloud-vpc-subnets', 'cloud-iam', 'secrets-management'] },
      { title: 'Running in production', lessons: ['observability-traces', 'slo-error-budget', 'incident-management-postmortems', 'chaos-engineering'] },
      { title: 'Platforms and AI', lessons: ['platform-engineering-idp', 'ai-assisted-devops'] },
    ],
  },
  {
    track: 'Cloud (Azure)',
    blurb: 'Azure from the ground up: compute, storage, databases, networking, identity, security, data platforms, governance and cost.',
    modules: [
      { title: 'Compute', lessons: ['azure-vms-scale-sets', 'azure-app-service', 'azure-container-apps', 'aks-autoscaling', 'azure-serverless-pipeline'] },
      { title: 'Storage and databases', lessons: ['azure-files-disks', 'azure-blob-tiers', 'azure-data-lake', 'azure-sql-database', 'azure-postgresql', 'cosmos-partitioning', 'azure-cache-redis'] },
      { title: 'Networking and traffic', lessons: ['azure-vnet-nsg', 'azure-private-endpoints', 'azure-load-balancer-app-gateway', 'azure-front-door-failover', 'azure-service-bus'] },
      { title: 'Identity and security', lessons: ['azure-entra-id', 'azure-managed-identity', 'azure-key-vault', 'azure-defender-sentinel'] },
      { title: 'Data and analytics', lessons: ['azure-data-factory', 'azure-databricks-fabric'] },
      { title: 'Governance and operations', lessons: ['azure-monitor-policy-backup', 'azure-landing-zone', 'azure-cost-management'] },
    ],
  },
  {
    track: 'AIOps & MLOps',
    blurb: 'Ship models like software and let machines help run the machines: data and experiments, pipelines, serving, and AI-assisted operations.',
    modules: [
      { title: 'Data and experiments', lessons: ['mlops-lifecycle', 'data-versioning', 'experiment-tracking', 'feature-store'] },
      { title: 'Pipelines and releases', lessons: ['model-registry', 'ml-cicd-ct', 'shadow-model-rollout', 'ab-tests-bandits'] },
      { title: 'Serving and monitoring', lessons: ['model-serving-batch-realtime', 'data-drift', 'predictive-ml-agent-tools'] },
      { title: 'AI for operations', lessons: ['aiops-ingestion-normalization', 'anomaly-detection', 'aiops-event-correlation', 'aiops-root-cause-analysis', 'aiops-capacity-forecast', 'aiops-alert-to-fix'] },
    ],
  },
  {
    track: 'Data Engineering',
    blurb: 'Build the pipelines every analytics and AI system depends on: ingestion, CDC, modelling, transformations, orchestration, quality, streaming and governance.',
    modules: [
      { title: 'Pipeline foundations', lessons: ['data-pipeline-anatomy', 'change-data-capture', 'orchestration-dags'] },
      { title: 'Modelling and transformation', lessons: ['dimensional-modeling', 'dbt-transformations', 'lakehouse-table-formats'] },
      { title: 'Quality, streaming and governance', lessons: ['data-quality-contracts', 'streaming-pipelines', 'data-governance-catalog'] },
    ],
  },
  {
    track: 'Forward Deployed Engineering',
    blurb: 'Work inside a customer\'s world: discover the real problem, integrate with their systems, ship to production, drive adoption and prove the value.',
    modules: [
      { title: 'The role and discovery', lessons: ['fde-role', 'fde-discovery', 'fde-scoping-success'] },
      { title: 'Building in the field', lessons: ['fde-data-integration', 'fde-prototype-to-production', 'fde-ai-deployment-patterns'] },
      { title: 'Adoption and impact', lessons: ['fde-change-management', 'fde-measuring-impact', 'fde-stakeholder-communication', 'fde-field-to-product'] },
    ],
  },
  {
    track: 'AI Product & Strategy',
    blurb: 'Decide what AI to build and how to ship it well: use cases, build or buy, metrics, UX, unit economics and responsible launch.',
    modules: [
      { title: 'Choosing what to build', lessons: ['ai-use-case-selection', 'build-buy-partner'] },
      { title: 'Designing and measuring', lessons: ['ai-product-metrics', 'ai-ux-patterns', 'ai-unit-economics'] },
      { title: 'Launching responsibly', lessons: ['responsible-ai-launch'] },
    ],
  },
  {
    track: 'Algorithms',
    blurb: 'Data structures and algorithms step by step, with every value visible: from arrays and bits to graphs, trees and dynamic programming.',
    modules: [
      { title: 'Foundations', lessons: ['big-o-complexity', 'number-toolkit', 'bit-manipulation', 'recursion-call-stack'] },
      { title: 'Linear structures', lessons: ['dynamic-arrays', 'prefix-sums', 'linked-lists', 'fast-slow-pointers', 'stack-expressions', 'queues-ring-buffers', 'hash-table', 'lru-cache'] },
      { title: 'Strings', lessons: ['string-algorithms', 'kmp-pattern-matching', 'trie-autocomplete'] },
      { title: 'Trees and heaps', lessons: ['tree-traversals', 'bst-search', 'balanced-trees-avl', 'heap-priority-queue', 'segment-fenwick-trees'] },
      { title: 'Searching and sorting', lessons: ['binary-search', 'merge-sort', 'quick-sort', 'counting-radix-sort'] },
      { title: 'Graphs', lessons: ['graph-representations', 'graph-bfs-dfs', 'topological-sort', 'dijkstra-shortest-path', 'bellman-ford', 'union-find', 'minimum-spanning-tree'] },
      { title: 'Techniques', lessons: ['two-pointers', 'sliding-window', 'backtracking', 'greedy-algorithms', 'divide-and-conquer'] },
      { title: 'Dynamic programming', lessons: ['dynamic-programming', 'knapsack-lcs', 'dp-grid-interval'] },
    ],
  },
  {
    track: 'SDLC & ADLC',
    blurb: 'How classic software and AI agents are planned, built, tested, released and operated, side by side.',
    modules: [
      { title: 'The software lifecycle', lessons: ['sdlc-phases', 'requirements-engineering', 'software-design-architecture', 'agile-sprint'] },
      { title: 'Quality habits', lessons: ['code-review', 'testing-pyramid'] },
      { title: 'The agent lifecycle', lessons: ['agent-development-lifecycle', 'adlc-problem-framing', 'agent-cognitive-architecture', 'agentops', 'sdlc-vs-adlc'] },
    ],
  },
  {
    track: 'Project Management',
    blurb: 'Run a project from idea to handover: charter, scope, estimates, schedule, money, risk, quality, people and communication.',
    modules: [
      { title: 'Starting a project', lessons: ['what-is-a-project', 'project-phases', 'project-charter', 'raci-stakeholders'] },
      { title: 'Planning', lessons: ['scope-wbs', 'estimating-techniques', 'critical-path', 'resource-levelling'] },
      { title: 'Control and change', lessons: ['earned-value', 'change-control', 'scope-creep', 'quality-management'] },
      { title: 'Risk and people', lessons: ['risk-register', 'risk-responses', 'communication-planning', 'kanban-wip'] },
      { title: 'Finishing', lessons: ['project-closure'] },
    ],
  },
  {
    track: 'Stories',
    blurb: 'Whole systems told as short stories with characters you can follow from start to finish.',
    modules: [{ title: 'Story mode', lessons: ['story-api-journey', 'story-library-cache', 'story-bakery-events', 'story-hotel-auth', 'story-lighthouse-raft', 'story-newsroom-agents', 'story-restaurant-queues', 'story-post-office-dns', 'story-orchestra-kubernetes', 'story-airport-load-balancing', 'story-museum-access', 'story-orchard-mapreduce'] }],
  },
];

export interface ModuleView {
  /** 1-based number within the track. */
  n: number;
  title: string;
  lessons: LessonMeta[];
}

export interface PathView {
  track: string;
  blurb: string;
  modules: ModuleView[];
  lessons: LessonMeta[];
}

/** Groups lessons into paths and modules, in teaching order. Unknown tracks and lessons are kept. */
export function buildPaths(all: LessonMeta[]): PathView[] {
  const byId = new Map(all.map((l) => [l.id, l] as const));
  const used = new Set<string>();
  const views: PathView[] = [];
  const tracks = [...PATHS.map((p) => p.track), ...[...new Set(all.map((l) => l.track))].filter((t) => !PATHS.some((p) => p.track === t)).sort()];
  for (const track of tracks) {
    const def = PATHS.find((p) => p.track === track);
    const modules: ModuleView[] = [];
    for (const m of def?.modules ?? []) {
      const ls = m.lessons.map((id) => byId.get(id)).filter((l): l is LessonMeta => !!l && l.track === track);
      ls.forEach((l) => used.add(l.id));
      if (ls.length) modules.push({ n: modules.length + 1, title: m.title, lessons: ls });
    }
    const rest = all.filter((l) => l.track === track && !used.has(l.id));
    rest.forEach((l) => used.add(l.id));
    if (rest.length) modules.push({ n: modules.length + 1, title: modules.length ? 'More lessons' : track, lessons: rest });
    if (!modules.length) continue;
    views.push({ track, blurb: def?.blurb ?? '', modules, lessons: modules.flatMap((m) => m.lessons) });
  }
  return views;
}

/** Where a lesson sits: its track, module and position. */
export function locate(paths: PathView[], id: string) {
  for (const p of paths) {
    for (const m of p.modules) {
      const i = m.lessons.findIndex((l) => l.id === id);
      if (i >= 0) return { path: p, module: m, index: i };
    }
  }
  return undefined;
}
