import type { DayContent } from "../types";

/**
 * GenAI Interview Day 37 — Review and phase exam.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday37: DayContent = {
  day: 37,
  phase: 2,
  kind: "exam",
  title: "Review and phase exam",
  concept: "Timed, no AI help",
  minutes: 80,
  sections: [
    {
      heading: "Phase 2 recap: the ideas that matter most",
      text: `Sixteen days, four ideas that everything else hangs on:

1. **Incidents are graded on the triage.** What happened, the evidence, the suspected layer, the mitigation, the fix and its proof — written before touching code. The engineer who names the layer in ten minutes is worth more than the one who fixes the wrong layer in a day.
2. **The numbers are per-something.** Per-stage latency, per-line-item cost, per-category eval scores, per-question overlap. Overall numbers hide the damage; per-category numbers show it.
3. **Contain before you fix.** Raise the grounding bar, roll back the index, pin the old model, cap the spend. A contained incident is a bad morning; an uncontained one is a week of damage.
4. **The drills are the primitives.** Chunker, BM25, token trimmer, retry with backoff, semantic cache, tool router, PDF extraction, eval harness — each one is a component the production system is built from, and each one has exactly one classic bug.

If you can write the triage for any of days 21–28 in five lines and implement any of days 29–36 from memory, you are ready for the exam.`,
      examples: [
        {
          title: "The phase in four lines",
          code: String.raw`print("1. triage: what, evidence, layer, mitigation, fix, proof")
print("2. per-stage, per-category, per-line-item numbers")
print("3. contain first, fix second")
print("4. drills: chunker, BM25, trimmer, retry, cache, router, extractor, harness")`,
          expectedOutput: "1. triage: what, evidence, layer, mitigation, fix, proof\n2. per-stage, per-category, per-line-item numbers\n3. contain first, fix second\n4. drills: chunker, BM25, trimmer, retry, cache, router, extractor, harness",
        }
      ],
    },
    {
      heading: "How the exam works",
      text: `This is a timed exam: 80 minutes, no AI help, no notes beyond what you can recall. The questions below sample the phase's main themes — incident triage, latency and cost leaks, retrieval drift, PII and injection, and the coding drills — one question per theme.

A pass is 4 out of 5. If you score below 4, do not move on and hope it fixes itself — go back to the day that covers the question you missed, redo its challenge and bug hunt, and retake the exam. The buffer day exists for exactly this.

Close the AI tools, set a timer for 80 minutes, and answer from what you know. The exam measures what stuck, and what stuck is what you can use on Monday.`,
      examples: [],
    },
  ],
  quiz: [
    {
      question: "Hallucination rate tripled overnight with no deploy. What is the first job?",
      options: [
        "Retrain the model",
        "Triage: what happened, the evidence, the suspected layer, the mitigation",
        "Turn the temperature down",
        "Wait and see",
      ],
      answer: 1,
      explain: "Triage first. The write-up names the layer before anyone touches code — it stops the team fixing the wrong layer.",
    },
    {
      question: "p95 latency doubled but p50 is flat. Retrieval went 10ms to 20ms, the model 900ms to 2,400ms. Which stage is the incident?",
      options: [
        "Retrieval — it doubled",
        "The model — it grew 1,500ms, and users wait for milliseconds",
        "Both equally",
        "Neither",
      ],
      answer: 1,
      explain: "Absolute milliseconds are what the user waits for. A 10ms increase is noise; a 1,500ms increase is the incident.",
    },
    {
      question: "A customer's phone number appears in an answer. What is the first action?",
      options: [
        "Fix the model",
        "Contain: stop serving from the source, purge the chunk, check the logs for other exposures",
        "Delete the screenshot",
        "Wait for more reports",
      ],
      answer: 1,
      explain: "Containment is immediate: purge the chunk, stop the source, check every other answer that cited the same document.",
    },
    {
      question: "A chunker drops the last partial chunk of every document. Which test catches it?",
      options: [
        "Text exactly a multiple of the chunk size",
        "Text shorter than the chunk size, and text whose length is not a multiple of it",
        "Empty text only",
        "Overlap equal to the chunk size",
      ],
      answer: 1,
      explain: "The bug only shows when the final chunk is short. Exact multiples and empty text both pass with the bug in place.",
    },
    {
      question: "Why does a semantic cache need cosine similarity, not a dot product?",
      options: [
        "Cosine is faster",
        "A dot product grows with vector length, so long vectors score high against everything",
        "Dot products cannot be compared",
        "Cosine is required by law",
      ],
      answer: 1,
      explain: "Dot product confuses length with similarity. Cosine divides by both lengths, so it measures the angle — the meaning — alone.",
    }
  ],
};
