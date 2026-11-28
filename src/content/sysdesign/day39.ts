import type { DayContent } from "../types";

/**
 * Day 39 — Capstone 2 — design a rate limiter and cache layer.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday39: DayContent = {
  day: 39,
  phase: 2,
  kind: "capstone",
  title: "Capstone 2 \u2014 design a rate limiter and cache layer",
  concept: "Estimation drills and the finished doc",
  minutes: 80,
  brief: "Capstone 2, day 2 \u2014 estimation drills and the finished doc: prove the rate limiter and cache layer hold up and show them working. Run the estimation drills (what changes at 10x scale, and what happens when the cache is cold), run the simulator's test suite until it passes, then demo the layer end to end.\n\nAcceptance criteria: every acceptance test from Day 38 passes; the estimation drills show QPS, hit rate and origin load at 1x and 10x with the bottleneck named; the demo shows a burst being limited to 429s, a hot key being served from cache, and a cold cache warming without a stampede; the finished doc is written up so it can be shown.",
  sections: [
    {
      heading: "What you are finishing today",
      text: `Capstone 2, day 2 is estimation drills and the finished doc: prove the rate limiter and cache layer hold up and show them working. Yesterday designed them; today proves them and demos them. Run the estimation drills — what changes at 10x scale, and what happens when the cache is cold — run the simulator's test suite until it passes, then demo the layer end to end.

The acceptance criteria are the same as yesterday, and today they are checked, not just written: every acceptance test passes; the estimation drills show QPS, hit rate and origin load at 1x and 10x with the bottleneck named; the demo shows a burst being limited to 429s, a hot key being served from cache, and a cold cache warming without a stampede; the finished doc is written up so it can be shown.`,
      examples: [
        {
          title: "The acceptance tests, as a checklist",
          code: String.raw`acceptance = [
    "doc covers requirements, limiter, cache, estimation, failure modes",
    "simulator enforces the token bucket over 1,000 requests",
    "hit rate beats 80% on a skewed trace",
    "burst demo shows 429s with Retry-After",
    "cold-cache demo warms without a stampede",
]
for i, item in enumerate(acceptance, start=1):
    print(i, item)`,
          expectedOutput: "1 doc covers requirements, limiter, cache, estimation, failure modes\n2 simulator enforces the token bucket over 1,000 requests\n3 hit rate beats 80% on a skewed trace\n4 burst demo shows 429s with Retry-After\n5 cold-cache demo warms without a stampede",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `1. **Estimation drills.** Recompute QPS, hit rate and origin load at 10x. Name the bottleneck: at 10x it is usually the shared bucket store — Redis round trips per request — and the answer is a local bucket per server plus a global one, or a coarser limit. Write the number that proves it.
2. **The cold-cache drill.** Flush the simulator's cache and replay the trace: the origin load must spike once and settle, not stay high. If it stays high, the single-flight is broken — fix it, do not excuse it.
3. **The demo.** Three scenes: a burst of 500 requests in one second showing 429s after the bucket empties; a hot key served from cache ten times with one origin fetch; a cold cache warming with one origin fetch per key. Record the numbers for each.
4. **The write-up.** One short paragraph: what the layer does, what it cannot do yet (no per-user quotas, no billing), and what Phase 3 changes — distributed rate limiting, cache warming on deploy, per-endpoint budgets. Honest limits are part of the artifact.`,
      examples: [
      ],
    },
    {
      heading: "Phase gate",
      text: `The phase gate is the exam at 80% or above plus a working capstone. If the doc is complete, the tests pass and the demo shows the limit holding and the cache hitting, the gate is met and Phase 3 starts tomorrow with distributed systems and resilience — the machinery that keeps a system alive when its parts fail.

If something is not working, use the buffer day. The buffer is structural, not a failure: it exists so a missed step does not kill the program. Fix it, demo it, and then move on.`,
      examples: [
      ],
    },
  ],
};
