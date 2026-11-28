import type { DayMeta } from "./types";

/**
 * The System Design track's 100-day index — every title and concept is
 * from the frozen v2 spec (content-build-spec-v2.md §2a). All 100 days
 * have full content in sysdesign/day01.ts … day99.ts (buffer days
 * 20/40/60/80/100 have no file, by design).
 * kind: content days 1–16 per phase, exam day 17, capstone 18–19,
 * buffer day 20. Phase 5 ends with the final demo on day 100.
 *
 * Further reading for Phase 5 (interview cases): the HLD resource
 * https://github.com/abhishekgoyal17/one-stop-system-design-resource
 * (Parts I–VIII, incl. AI and LLM systems + multi-tenancy) and the
 * "System Design Full Course by Microsoft SDE" playlist
 * https://youtube.com/playlist?list=PLtUBJBQF5VJgSzegWtlFiNTWehra8eSHU
 * (individual videos are linked as Watch resources in the matching days).
 */
export const SYSDESIGN_DAYS: DayMeta[] = [
  // Phase 1 — Foundations
  { day: 1, phase: 1, kind: "content", title: "How the internet works", concept: "DNS, TCP/IP, HTTP request lifecycle" },
  { day: 2, phase: 1, kind: "content", title: "Networking fundamentals", concept: "TCP vs UDP, sockets, HTTP/2" },
  { day: 3, phase: 1, kind: "content", title: "Operating systems fundamentals", concept: "Processes, threads, memory, files" },
  { day: 4, phase: 1, kind: "content", title: "Database fundamentals", concept: "SQL vs NoSQL, indexes, transactions" },
  { day: 5, phase: 1, kind: "content", title: "Backend architecture", concept: "REST, RPC, GraphQL" },
  { day: 6, phase: 1, kind: "content", title: "Performance fundamentals", concept: "Latency numbers every engineer knows" },
  { day: 7, phase: 1, kind: "content", title: "Load balancing", concept: "Algorithms, LB vs reverse proxy" },
  { day: 8, phase: 1, kind: "content", title: "Caching", concept: "Where caches live, eviction, stampede" },
  { day: 9, phase: 1, kind: "content", title: "Content delivery networks", concept: "Push vs pull, edge caching" },
  { day: 10, phase: 1, kind: "content", title: "Message queues and streams", concept: "Task queues, backpressure" },
  { day: 11, phase: 1, kind: "content", title: "API design in practice", concept: "Versioning, pagination, idempotency keys" },
  { day: 12, phase: 1, kind: "content", title: "Rate limiting", concept: "Token bucket, sliding window" },
  { day: 13, phase: 1, kind: "content", title: "Search systems", concept: "Inverted index, ranking basics" },
  { day: 14, phase: 1, kind: "content", title: "Real-time communication", concept: "Polling vs SSE vs WebSockets" },
  { day: 15, phase: 1, kind: "content", title: "IDs, location and time-series", concept: "UUIDs, snowflake IDs, geo indexes" },
  { day: 16, phase: 1, kind: "content", title: "Back-of-the-envelope estimation", concept: "The numbers cheat sheet" },
  { day: 17, phase: 1, kind: "exam", title: "Review and phase exam", concept: "Timed, no AI help" },
  { day: 18, phase: 1, kind: "capstone", title: "Capstone 1 — design a URL shortener", concept: "Design doc and estimation" },
  { day: 19, phase: 1, kind: "capstone", title: "Capstone 1 — design a URL shortener", concept: "Estimation drills and the finished doc" },
  { day: 20, phase: 1, kind: "buffer", title: "Buffer and demo", concept: "Catch-up and capstone demo" },
  // Phase 2 — Core principles
  { day: 21, phase: 2, kind: "content", title: "Scalability", concept: "Horizontal vs vertical, stateless services" },
  { day: 22, phase: 2, kind: "content", title: "Availability and reliability", concept: "Nines, SLOs, downtime math" },
  { day: 23, phase: 2, kind: "content", title: "Fault tolerance", concept: "Redundancy, graceful degradation" },
  { day: 24, phase: 2, kind: "content", title: "Consistency models", concept: "Weak, eventual, strong, read-your-writes" },
  { day: 25, phase: 2, kind: "content", title: "CAP and PACELC", concept: "CP vs AP in practice" },
  { day: 26, phase: 2, kind: "content", title: "Distributed systems fundamentals", concept: "Clocks, ordering, partial failure" },
  { day: 27, phase: 2, kind: "content", title: "System design trade-offs", concept: "The decision framework" },
  { day: 28, phase: 2, kind: "content", title: "Database scaling: replication", concept: "Leader-follower, multi-leader" },
  { day: 29, phase: 2, kind: "content", title: "Database scaling: sharding and federation", concept: "Choosing a shard key" },
  { day: 30, phase: 2, kind: "content", title: "Storage systems", concept: "Object, block, file; hot vs cold" },
  { day: 31, phase: 2, kind: "content", title: "Distributed scheduling and workflows", concept: "Cron at scale, job queues" },
  { day: 32, phase: 2, kind: "content", title: "Consistent hashing", concept: "Why so few keys move" },
  { day: 33, phase: 2, kind: "content", title: "Leader election", concept: "Bully vs Ring" },
  { day: 34, phase: 2, kind: "content", title: "Distributed locks", concept: "Fencing, leases, Redlock" },
  { day: 35, phase: 2, kind: "content", title: "Gossip protocols", concept: "Membership, failure detection" },
  { day: 36, phase: 2, kind: "content", title: "Consensus", concept: "Raft and Paxos, intuitively" },
  { day: 37, phase: 2, kind: "exam", title: "Review and phase exam", concept: "Timed, no AI help" },
  { day: 38, phase: 2, kind: "capstone", title: "Capstone 2 — design a rate limiter and cache layer", concept: "Design doc and Python simulator" },
  { day: 39, phase: 2, kind: "capstone", title: "Capstone 2 — design a rate limiter and cache layer", concept: "Estimation drills and the finished doc" },
  { day: 40, phase: 2, kind: "buffer", title: "Buffer and demo", concept: "Catch-up and capstone demo" },
  // Phase 3 — Distributed systems and resilience
  { day: 41, phase: 3, kind: "content", title: "Distributed coordination", concept: "ZooKeeper and etcd, configuration" },
  { day: 42, phase: 3, kind: "content", title: "Consensus deep dive", concept: "Log replication, leader leases" },
  { day: 43, phase: 3, kind: "content", title: "Distributed transactions", concept: "2PC, sagas step by step" },
  { day: 44, phase: 3, kind: "content", title: "Replication internals", concept: "WAL, snapshots, anti-entropy" },
  { day: 45, phase: 3, kind: "content", title: "Distributed consistency", concept: "Linearizability, quorum reads and writes" },
  { day: 46, phase: 3, kind: "content", title: "Partitioning strategies", concept: "Range, hash, consistent hashing revisited" },
  { day: 47, phase: 3, kind: "content", title: "Distributed computing", concept: "MapReduce, shuffle, stragglers" },
  { day: 48, phase: 3, kind: "content", title: "Stream processing", concept: "Windows, exactly-once, Kafka partitions" },
  { day: 49, phase: 3, kind: "content", title: "Storage engines and probabilistic structures", concept: "LSM, Bloom filters" },
  { day: 50, phase: 3, kind: "content", title: "Failure modes", concept: "The catalogue: what breaks and how it shows" },
  { day: 51, phase: 3, kind: "content", title: "Circuit breakers", concept: "States, thresholds, half-open" },
  { day: 52, phase: 3, kind: "content", title: "Retry engineering", concept: "Backoff with jitter" },
  { day: 53, phase: 3, kind: "content", title: "Bulkheads and isolation", concept: "Containing blast radius" },
  { day: 54, phase: 3, kind: "content", title: "Health checks done right", concept: "Liveness vs readiness" },
  { day: 55, phase: 3, kind: "content", title: "Disaster recovery", concept: "RPO and RTO, backups, failover drills" },
  { day: 56, phase: 3, kind: "content", title: "Multi-region and active-active", concept: "Replication lag, conflict resolution" },
  { day: 57, phase: 3, kind: "exam", title: "Review and phase exam", concept: "Timed, no AI help" },
  { day: 58, phase: 3, kind: "capstone", title: "Capstone 3 — design a distributed counter and leaderboard", concept: "Design doc and Python simulator" },
  { day: 59, phase: 3, kind: "capstone", title: "Capstone 3 — design a distributed counter and leaderboard", concept: "Estimation drills and the finished doc" },
  { day: 60, phase: 3, kind: "buffer", title: "Buffer and demo", concept: "Catch-up and capstone demo" },
  // Phase 4 — Production and patterns
  { day: 61, phase: 4, kind: "content", title: "Observability", concept: "Logging, tracing, metrics, Langfuse and OTel for GenAI" },
  { day: 62, phase: 4, kind: "content", title: "Capacity planning and autoscaling", concept: "Queues, Little's law" },
  { day: 63, phase: 4, kind: "content", title: "Security architecture", concept: "Auth, secrets, network segmentation" },
  { day: 64, phase: 4, kind: "content", title: "Deployment architecture", concept: "Blue-green, canary, rollbacks" },
  { day: 65, phase: 4, kind: "content", title: "Cell-based architecture", concept: "Blast-radius cells" },
  { day: 66, phase: 4, kind: "content", title: "Monolith and modular monolith", concept: "When one deployable wins" },
  { day: 67, phase: 4, kind: "content", title: "Microservices", concept: "Boundaries, ownership, versioning" },
  { day: 68, phase: 4, kind: "content", title: "Event-driven architecture", concept: "Events, consumers, ordering" },
  { day: 69, phase: 4, kind: "content", title: "CQRS and event sourcing", concept: "Read-write separation, replay" },
  { day: 70, phase: 4, kind: "content", title: "Serverless", concept: "Cold starts, limits, cost shape" },
  { day: 71, phase: 4, kind: "content", title: "Service mesh", concept: "Sidecars, mTLS, traffic control" },
  { day: 72, phase: 4, kind: "content", title: "Multi-tenancy", concept: "Isolation models, noisy neighbours" },
  { day: 73, phase: 4, kind: "content", title: "Caching architectures", concept: "Single-flight, stampede protection" },
  { day: 74, phase: 4, kind: "content", title: "Cost engineering", concept: "Model router, cheap-first, FinOps for systems" },
  { day: 75, phase: 4, kind: "content", title: "Data pipelines at scale", concept: "Ingestion, dedupe, freshness" },
  { day: 76, phase: 4, kind: "content", title: "The design method", concept: "Requirements, API, data, scale, trade-offs" },
  { day: 77, phase: 4, kind: "exam", title: "Review and phase exam", concept: "Timed, no AI help" },
  { day: 78, phase: 4, kind: "capstone", title: "Capstone 4 — microservices migration plan", concept: "Migration plan for a monolith, design doc" },
  { day: 79, phase: 4, kind: "capstone", title: "Capstone 4 — microservices migration plan", concept: "Cutover plan and the finished doc" },
  { day: 80, phase: 4, kind: "buffer", title: "Buffer and demo", concept: "Catch-up and capstone demo" },
  // Phase 5 — Interview cases and mocks
  { day: 81, phase: 5, kind: "content", title: "Design Uber", concept: "Ride matching at scale" },
  { day: 82, phase: 5, kind: "content", title: "Design Google Docs", concept: "Real-time collaboration" },
  { day: 83, phase: 5, kind: "content", title: "Design Instagram Reels", concept: "Feed and video delivery" },
  { day: 84, phase: 5, kind: "content", title: "Design Redis", concept: "RESP, event loop, storage" },
  { day: 85, phase: 5, kind: "content", title: "Design a RAG platform", concept: "GenAI case, builds on GenAI day 94" },
  { day: 86, phase: 5, kind: "content", title: "Design an agent platform", concept: "GenAI case, builds on GenAI day 95" },
  { day: 87, phase: 5, kind: "content", title: "Design an LLM gateway and semantic cache", concept: "GenAI case" },
  { day: 88, phase: 5, kind: "content", title: "Design a notification system", concept: "Fan-out, preferences, retries" },
  { day: 89, phase: 5, kind: "content", title: "Design a chat system", concept: "WhatsApp-style, ordering and delivery" },
  { day: 90, phase: 5, kind: "content", title: "Design a video platform", concept: "YouTube-style, upload, transcode, CDN" },
  { day: 91, phase: 5, kind: "content", title: "Design a payment system", concept: "Idempotency, ledger, double-entry" },
  { day: 92, phase: 5, kind: "content", title: "Design a multi-tenant SaaS", concept: "Tenancy, isolation, billing" },
  { day: 93, phase: 5, kind: "content", title: "Design a search autocomplete", concept: "Prefix index, ranking, freshness" },
  { day: 94, phase: 5, kind: "content", title: "Mock design round 1", concept: "Timed, rubric, any classic case" },
  { day: 95, phase: 5, kind: "content", title: "Mock design round 2", concept: "Timed, rubric, GenAI case" },
  { day: 96, phase: 5, kind: "content", title: "The 7-day pre-interview plan", concept: "Numbers cheat sheet and final drills" },
  { day: 97, phase: 5, kind: "exam", title: "Review and phase exam", concept: "Full design round, timed" },
  { day: 98, phase: 5, kind: "capstone", title: "Capstone 5 — full HLD write-up and diagram", concept: "RAG or agent platform, graded checklist" },
  { day: 99, phase: 5, kind: "capstone", title: "Capstone 5 — full HLD write-up and diagram", concept: "Diagram, trade-offs and the finished doc" },
  { day: 100, phase: 5, kind: "buffer", title: "Final demo and graduation", concept: "Demo day" },
];

export const SYSDESIGN_PHASES = [
  { phase: 1, name: "Foundations", days: [1, 20] as const },
  { phase: 2, name: "Core principles", days: [21, 40] as const },
  { phase: 3, name: "Distributed systems and resilience", days: [41, 60] as const },
  { phase: 4, name: "Production and patterns", days: [61, 80] as const },
  { phase: 5, name: "Interview cases and mocks", days: [81, 100] as const },
] as const;
