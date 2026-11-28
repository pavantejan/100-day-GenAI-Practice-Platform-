import type { DayContent } from "../types";

/**
 * Day 77 — Review and phase exam (Phase 4).
 * Verified: see scripts/verify-content.mjs.
 */
export const sday77: DayContent = {
  day: 77,
  phase: 4,
  kind: "exam",
  title: "Review and phase exam",
  concept: "Timed, no AI help",
  minutes: 80,
  sections: [
    {
      heading: "Phase 4 recap: the four ideas that matter most",
      text: `Sixteen days, four ideas that everything else hangs on:

1. **See the system before you fix it.** Observability is logs, metrics and traces together — metrics say something is wrong, traces say where, logs say why — and for GenAI systems the model call is a span, with its prompt, tokens and cost.
2. **Size from the numbers, not the feeling.** Little's law sizes pools and replicas; utilisation past 80% explodes the wait; autoscaling needs the right signal and a cooldown, or it flaps.
3. **Production is a set of named patterns.** Blue-green and canary deploys with a gate, cells that bound the blast radius, bulkheads, mTLS in the mesh, and per-tenant quotas against noisy neighbours. Each pattern is a defence against a specific failure.
4. **Cost and data are design constraints.** Cheap-first routing, attribution before optimisation, guardrails that alert at 50%; pipelines that dedupe on the latest timestamp and monitor freshness as a metric.

If you can explain each of those in two sentences and write the code for the trace analyser, the capacity planner, the canary gate and the single-flight cache from memory, you are ready for the exam.`,
      examples: [
        {
          title: "The phase in four lines",
          code: String.raw`# Day 61-62: observability, capacity — see it, size it
# Day 63-66: security, deploys, cells, monolith — production patterns
# Day 67-70: microservices, events, CQRS, serverless — architecture choices
# Day 71-76: mesh, tenancy, caching, cost, pipelines, method — the whole picture
print("see it, size it, ship it, pay for it")`,
          expectedOutput: "see it, size it, ship it, pay for it",
        },
      ],
    },
    {
      heading: "How the exam works",
      text: `This is a timed exam: 80 minutes, no AI help, no notes beyond what you can recall. The questions below sample the phase's main themes — observability, capacity planning, deployment and resilience patterns, and cost and data pipelines — one question per theme.

A pass is 4 out of 5. That is the bar because the phase gate is real: exam at 80% or above plus a working capstone. If you score below 4, do not move on and hope it fixes itself — go back to the day that covers the question you missed, redo its challenge and bug hunt, and retake the exam. The buffer day exists for exactly this.

Close the AI tools, set a timer for 80 minutes, and answer from what you know. The exam measures what stuck, and what stuck is what you can use on Monday.`,
      examples: [],
    },
  ],
  quiz: [
    {
      question: "A trace shows a request taking 61ms with a database span of 42ms and a model span of 12ms. Where is the time going?",
      options: [
        "The model call",
        "The database \u2014 the slowest span is usually the answer",
        "The network",
        "Nowhere \u2014 61ms is fast",
      ],
      answer: 1,
      explain: "The trace is a tree of spans and the slowest span names the bottleneck. Here the database span is 42 of the 61 milliseconds.",
    },
    {
      question: "Arrival rate is 1,005 requests per second and each takes 0.2 seconds. Each replica handles 50 concurrent requests. How many replicas?",
      options: [
        "4",
        "5",
        "20",
        "201",
      ],
      answer: 1,
      explain: "Little's law: 1,005 \u00d7 0.2 = 201 in flight. 201 / 50 = 4.02, and replicas round up \u2014 4 replicas hold only 200, so 5 are needed.",
    },
    {
      question: "A canary's error rate is 2% against a 0.5% baseline, tolerance 0.2%. What should the gate do?",
      options: [
        "Promote",
        "Hold",
        "Roll back \u2014 the delta exceeds the tolerance",
        "Ignore the baseline",
      ],
      answer: 2,
      explain: "The delta is 1.5 points against a 0.2-point tolerance. The gate compares canary to baseline, and a breach that size is a rollback.",
    },
    {
      question: "A cache entry expired and a thousand requests hit the database at once. What is this, and what prevents it?",
      options: [
        "A stampede; single-flight plus jittered TTLs and stale-while-revalidate",
        "A cold start; provisioned concurrency",
        "A retry storm; backoff",
        "A hot partition; consistent hashing",
      ],
      answer: 0,
      explain: "A stampede is a mass miss on expiry. Single-flight lets one request recompute while the rest wait, jitter spreads expiries, and stale-while-revalidate serves the old value during the refresh.",
    },
    {
      question: "A design doc lists all five sections but the trade-offs section is empty. Is it complete?",
      options: [
        "Yes \u2014 all five sections exist",
        "No \u2014 an empty section is a missing section, and trade-offs are what the review grades",
        "Yes, if the scale numbers are right",
        "Only for a small design",
      ],
      answer: 1,
      explain: "Completeness is content, not keys. A design with no named trade-offs has not weighed its choices \u2014 and the trade-offs are the point of the review.",
    },
  ],
};
