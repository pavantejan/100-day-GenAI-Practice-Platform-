import type { DayContent } from "./types";

/**
 * Day 19 — Capstone 1, day 2: tests and demo.
 * Verified: see scripts/verify-content.mjs.
 */
export const day19: DayContent = {
  day: 19,
  phase: 1,
  kind: "capstone",
  title: "Capstone 1 — semantic search engine",
  concept: "Tests and demo",
  minutes: 80,
  brief: `Capstone 1, day 2 — tests and demo: prove the semantic search engine works and show it working. Write the test suite for the engine, run it until it passes, then record or perform a live demo: a folder of documents, three queries, the top results with scores.

Acceptance criteria: every acceptance test from Day 18 passes; the demo shows a query ranking a matching document above a non-matching one, and a no-match query returning score-0 results without crashing; the demo is recorded or written up so it can be shown.`,
  sections: [
    {
      heading: "What you are finishing today",
      text: `Capstone 1, day 2 is tests and demo: prove the semantic search engine works and show it working. Yesterday built the tool; today proves it and demos it. Write the test suite for the engine, run it until it passes, then record or perform a live demo: a folder of documents, three queries, the top results with scores.

The acceptance criteria are the same as yesterday, and today they are checked, not just written: every acceptance test passes; the demo shows a query ranking a matching document above a non-matching one, and a no-match query returning score-0 results without crashing; the demo is recorded or written up so it can be shown.`,
      examples: [
        {
          title: "The acceptance tests, as a checklist",
          code: String.raw`acceptance = [
    "CLI prints top 3 chunks with scores",
    "chunker keeps the last partial chunk",
    "query 'cat' ranks the cat document first",
    "no-match query returns score 0, no crash",
    "full test suite passes",
]
for i, item in enumerate(acceptance, start=1):
    print(i, item)`,
          expectedOutput: "1 CLI prints top 3 chunks with scores\n2 chunker keeps the last partial chunk\n3 query 'cat' ranks the cat document first\n4 no-match query returns score 0, no crash\n5 full test suite passes",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `1. **The test suite.** One test file, one test per acceptance criterion, using the Day 11 test-suite habits: a named test function per behaviour, edge cases first, and a run against a deliberately broken chunker to prove the suite catches the Day 11 bug. The suite must pass on the real engine.
2. **Fix what the tests find.** If a test fails, fix the engine, not the test — unless the test is wrong, in which case say why in a comment. A test changed to match a bug is a bug with paperwork.
3. **The demo.** Three queries on your sample documents: one that matches clearly, one that matches partially, one that matches nothing. For each, show the query, the top 3 chunks and their scores. Record it as a short screen capture or write it up as a demo script with the commands and the output.
4. **The write-up.** One short paragraph: what the engine does, what it cannot do yet (bag-of-words embeddings, no real model), and what Phase 2 changes — hybrid search, a real embedding model, a vector index. Honest limits are part of the artifact.`,
      examples: [],
    },
    {
      heading: "Phase gate",
      text: `The phase gate is the exam at 80% or above plus a working capstone. If the engine runs, the tests pass and the demo shows the ranking working, the gate is met and Phase 2 starts tomorrow with retrieval engineering — real chunking strategies, real embedding models, and hybrid search.

If something is not working, use the buffer day. The buffer is structural, not a failure: it exists so a missed step does not kill the program. Fix it, demo it, and then move on.`,
      examples: [],
    },
  ],
};
