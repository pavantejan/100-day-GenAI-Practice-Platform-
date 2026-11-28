import type { DayContent } from "./types";

export const day97: DayContent = {
  day: 97,
  phase: 5,
  kind: "exam",
  title: "Review and phase exam",
  concept: "Timed, no AI help",
  minutes: 80,
  sections: [
    {
      heading: "Phase 5 recap: the five ideas that matter",
      text: `Production is where GenAI stops being a demo. The five ideas this phase turned on: (1) structure the service properly — lifespan, dependency injection, middleware — so resources are opened once and requests are observable. (2) Never let one user, one request or one cache miss take the system down: rate limits, backpressure and single-flight caching are the same idea at three layers. (3) Route cheap first and measure everything — cost and latency are design inputs, not surprises. (4) Security is a filter that runs before ranking, and a token that is checked on every request. (5) Gates and rollbacks: evals block a bad deploy, health checks and a pre-agreed rollback trigger contain the one that slips through.`,
      examples: [
      ],
    },
    {
      heading: "How the exam works",
      text: `This is a timed exam: 80 minutes, no AI help, no notes from the phase. Five questions sample the phase's main themes — production patterns, caching and rate limiting, cost and observability, auth and security, deployment and incident response. A pass is 4 out of 5. If you score below that, the remediation is targeted: re-do the days behind the questions you missed, then re-take. The phase gate is exam at 80% or better plus the capstone platform live — both, not either.`,
      examples: [
      ],
    },
  ],
  quiz: [
    {
      question: "A popular cache entry expires and the backend falls over. What failed?",
      options: [
        "The TTL was too short",
        "Single-flight protection: every concurrent miss recomputed the expensive result at once \u2014 a stampede",
        "The cache was too big",
        "The model was too slow",
      ],
      answer: 1,
      explain: "The stampede is the load spike the cache was meant to absorb. One computation per key is the fix.",
    },
    {
      question: "Why route short queries to the cheap model and escalate only on low confidence?",
      options: [
        "Cheap models are smarter",
        "Model prices differ by 10x-60x, so most traffic cheap is most of the bill saved; escalation is the quality safety net",
        "Big models refuse short queries",
        "It is faster to route",
      ],
      answer: 1,
      explain: "Cheap-first with escalation is the cost/quality trade-off made explicit and measurable.",
    },
    {
      question: "A user's documents appear in another user's retrieval results. Where is the bug most likely?",
      options: [
        "The embedding model",
        "Retrieval filtered after ranking \u2014 or not at all \u2014 instead of filtering to the caller before taking top-k",
        "The cache TTL",
        "The rate limiter",
      ],
      answer: 1,
      explain: "Per-user filtering is the security boundary and it must run before ranking. After is too late.",
    },
    {
      question: "A deploy passes the eval gate, then error rates spike. What should happen next?",
      options: [
        "Wait for the post-mortem",
        "The pre-agreed rollback trigger fires \u2014 error rate above threshold means roll back, no meeting required",
        "Deploy again immediately",
        "Disable the eval gate",
      ],
      answer: 1,
      explain: "Gates catch what they can; rollbacks contain what slips through. The trigger is decided before the incident, not during it.",
    },
    {
      question: "p50 latency is fine but p95 is terrible. What does that tell you?",
      options: [
        "Every request is slow",
        "A small slice of requests hits something slow \u2014 a cold cache, a big document, a retry \u2014 and the average would have hidden it",
        "The dashboard is broken",
        "The service is healthy",
      ],
      answer: 1,
      explain: "A healthy median with a terrible tail is a tail problem. Find what the slow requests share.",
    },
  ],
};
