import type { DayContent } from "../types";

/**
 * Day 38 — Capstone 2 — design a rate limiter and cache layer.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday38: DayContent = {
  day: 38,
  phase: 2,
  kind: "capstone",
  title: "Capstone 2 \u2014 design a rate limiter and cache layer",
  concept: "Design doc and Python simulator",
  minutes: 80,
  brief: "Capstone 2 \u2014 design a rate limiter and cache layer: a full design doc plus a working Python simulator. The system sits in front of an API: every request passes the rate limiter, then the cache, then the origin. The limiter protects the origin; the cache absorbs the reads. Portfolio artifact #2.\n\nAcceptance criteria: the design doc covers requirements, the limiter algorithm and its parameters, the cache placement and eviction policy, the stampede protection, and the failure modes; the simulator enforces a token bucket limit and serves cached reads with LRU eviction; the estimation shows QPS, hit rate and origin load at peak; the doc names what breaks first at 10x scale.",
  sections: [
    {
      heading: "What you are building today",
      text: `Capstone 2 is a rate limiter and cache layer: a full design doc plus a working Python simulator. The system sits in front of an API: every request passes the rate limiter, then the cache, then the origin. The limiter protects the origin; the cache absorbs the reads. This is portfolio artifact #2 — the layer that stands between your users and your database.

Today is the design day. The method is the one from the whole phase: requirements first, then the algorithm choice, then the numbers, then the failure modes. The simulator is the proof that the core works: the limiter must actually limit, and the cache must actually hit.

Acceptance criteria, written as tests that must pass: the design doc covers requirements, the limiter algorithm and its parameters, the cache placement and eviction policy, the stampede protection, and the failure modes; the simulator enforces a token bucket limit and serves cached reads with LRU eviction; the estimation shows QPS, hit rate and origin load at peak; the doc names what breaks first at 10x scale.`,
      examples: [
        {
          title: "The layer's shape",
          code: String.raw`# request -> rate limiter -> cache -> origin
# limiter: token bucket, 100 req/s per client, burst 200
# cache: LRU, 10,000 entries, 300s TTL, single-flight on miss
print("limiter first: a flood never reaches the cache")
print("cache second: a hit never reaches the origin")`,
          expectedOutput: "limiter first: a flood never reaches the cache\ncache second: a hit never reaches the origin",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `Work in this order, and do not skip ahead — each milestone is a finished piece of the doc, not a half-written file.

1. **Requirements.** Functional: per-client limits, per-endpoint limits, cached reads with a 300s TTL, a 429 with Retry-After when limited. Non-functional: 10,000 QPS at peak, p99 under 50ms, the origin never sees more than 1,000 QPS. Out of scope: per-user quotas, billing.
2. **The limiter.** Token bucket, per client key, capacity 200 for bursts, refill 100 per second. Say where the bucket lives: in Redis, shared across the API servers, so a client cannot dodge the limit by hitting a different server.
3. **The cache.** LRU with 10,000 entries in front of the origin, 300s TTL, single-flight on a miss so an expired hot key does not stampede the origin. Name the invalidation rule: versioned keys, no purge.
4. **The simulator.** A Python class that chains the Day 12 token bucket and the Day 8 LRU cache: a request is allowed or 429'd, a cache hit returns without touching the origin, a miss fetches and stores. Prove the limit holds over 1,000 simulated requests and the hit rate beats 80% on a skewed trace.

Stop at the end of milestone 4 with a doc and a simulator that run. Tests and the demo are tomorrow.`,
      examples: [
      ],
    },
    {
      heading: "What to deliver by the end of the day",
      text: `A design doc with the five sections — requirements, limiter, cache, estimation, failure modes — and a \`limiter_cache.py\` simulator with its limit and hit-rate tests. Run it once yourself on a skewed trace and check the origin load stays under the cap and the hit rate clears 80%.

Do not add per-user quotas, do not add billing, and do not build a distributed Redis cluster today. The capstone is judged on the acceptance criteria, and every extra feature is time taken from the tests and demo tomorrow.`,
      examples: [
      ],
    },
  ],
};
