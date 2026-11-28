import type { DayContent } from "../types";

/**
 * Day 19 — Capstone 1 — design a URL shortener.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday19: DayContent = {
  day: 19,
  phase: 1,
  kind: "capstone",
  title: "Capstone 1 \u2014 design a URL shortener",
  concept: "Estimation drills and the finished doc",
  minutes: 80,
  brief: "Capstone 1, day 2 \u2014 estimation drills and the finished doc: prove the URL shortener design holds up and show it working. Run the estimation drills (what changes at 10x and 100x scale), run the simulator's test suite until it passes, then demo the shortener end to end.\n\nAcceptance criteria: every acceptance test from Day 18 passes; the estimation drills show QPS, storage and bandwidth at 1x, 10x and 100x with the bottleneck named at each step; the demo shortens five URLs and resolves them back; the finished doc is written up so it can be shown.",
  sections: [
    {
      heading: "What you are finishing today",
      text: `Capstone 1, day 2 is estimation drills and the finished doc: prove the URL shortener design holds up and show it working. Yesterday designed it; today proves it and demos it. Run the estimation drills — what changes at 10x and 100x scale — run the simulator's test suite until it passes, then demo the shortener end to end.

The acceptance criteria are the same as yesterday, and today they are checked, not just written: every acceptance test passes; the estimation drills show QPS, storage and bandwidth at 1x, 10x and 100x with the bottleneck named at each step; the demo shortens five URLs and resolves them back; the finished doc is written up so it can be shown.`,
      examples: [
        {
          title: "The acceptance tests, as a checklist",
          code: String.raw`acceptance = [
    "doc covers requirements, API, data, estimation, trade-offs",
    "10,000 codes generated with zero collisions",
    "every code resolves back to its URL",
    "estimation shows 1x, 10x, 100x with the bottleneck named",
    "demo shortens and resolves five URLs",
]
for i, item in enumerate(acceptance, start=1):
    print(i, item)`,
          expectedOutput: "1 doc covers requirements, API, data, estimation, trade-offs\n2 10,000 codes generated with zero collisions\n3 every code resolves back to its URL\n4 estimation shows 1x, 10x, 100x with the bottleneck named\n5 demo shortens and resolves five URLs",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `1. **Estimation drills.** Recompute QPS, storage and bandwidth at 10x and 100x. At each step, name the thing that breaks first: at 10x it is usually the single database's write throughput; at 100x it is the redirect read path and the storage growth. Write the bottleneck down, with the number that proves it.
2. **The test suite.** Uniqueness across 10,000 generated codes, reversibility for every code, a custom alias that collides and is rejected, and an expired code that no longer resolves. The suite must pass on the real simulator.
3. **The demo.** Five URLs, shortened and resolved, shown with their codes and redirect targets. Include one custom alias and one expired link, so the demo shows the edges, not just the happy path.
4. **The write-up.** One short paragraph: what the shortener does, what it cannot do yet (no analytics, no auth), and what Phase 2 changes — sharding the code space, caching hot redirects, replicating reads. Honest limits are part of the artifact.`,
      examples: [
      ],
    },
    {
      heading: "Phase gate",
      text: `The phase gate is the exam at 80% or above plus a working capstone. If the doc is complete, the tests pass and the demo shows the codes resolving, the gate is met and Phase 2 starts tomorrow with scalability, availability and consistency — the principles that decide whether a design survives real load.

If something is not working, use the buffer day. The buffer is structural, not a failure: it exists so a missed step does not kill the program. Fix it, demo it, and then move on.`,
      examples: [
      ],
    },
  ],
};
