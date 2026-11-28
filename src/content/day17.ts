import type { DayContent } from "./types";

/**
 * Day 17 — Review and phase exam (Phase 1).
 * Verified: see scripts/verify-content.mjs.
 */
export const day17: DayContent = {
  day: 17,
  phase: 1,
  kind: "exam",
  title: "Review and phase exam",
  concept: "Timed, no AI help",
  minutes: 80,
  sections: [
    {
      heading: "Phase 1 recap: the four ideas that matter most",
      text: `Sixteen days, four ideas that everything else hangs on:

1. **Tokens are the unit of everything.** BPE turns text into ids, the ids decide the bill and the context budget, and truncating by characters instead of tokens is wrong in both directions. Count tokens before the call, and price prompt and completion tokens separately.
2. **Embeddings turn meaning into geometry.** A vector is a list of numbers, cosine similarity measures the angle between two vectors, and search is just ranking by that angle. The interface — \`embed\` returns floats, \`search\` ranks by cosine — is what lets the model change without the search code changing.
3. **Python depth is production depth.** Decorators with backoff, generators that stream, async with a semaphore, dataclasses that validate, tests that guard a contract, logs that name the failing stage. Each one exists because a production system breaks without it.
4. **Resilience is a design choice, not luck.** Timeouts, bounded retries, a fallback model, a clear error when everything fails, and a cost estimate before the call. A service that does these degrades gracefully; one that does not is down because of someone else's bad five minutes.

If you can explain each of those in two sentences and write the code for the chunker, the cost estimator, the resilient client and the cosine search from memory, you are ready for the exam.`,
      examples: [
        {
          title: "The phase in four lines",
          code: String.raw`# Day 1:  text -> token ids -> cost and context budget
# Day 2:  text -> vectors -> cosine similarity -> search
# Day 7-11: retry, stream, validate, test — the Python that holds it up
# Day 12-16: price it, harden it, debug it, review it, design it
print("tokens, vectors, Python depth, resilience")`,
          expectedOutput: "tokens, vectors, Python depth, resilience",
        },
      ],
    },
    {
      heading: "How the exam works",
      text: `This is a timed exam: 80 minutes, no AI help, no notes beyond what you can recall. The questions below sample the phase's main themes — tokenization, embeddings, Python depth, cost and latency, and production resilience — one question per theme.

A pass is 4 out of 5. That is the bar because the phase gate is real: exam at 80% or above plus a working capstone. If you score below 4, do not move on and hope it fixes itself — go back to the day that covers the question you missed, redo its challenge and bug hunt, and retake the exam. The buffer day exists for exactly this.

Close the AI tools, set a timer for 80 minutes, and answer from what you know. The exam measures what stuck, and what stuck is what you can use on Monday.`,
      examples: [],
    },
  ],
  quiz: [
    {
      question: "A document is cut at 16,000 characters to fit a 4,000-token window. Why is this wrong?",
      options: [
        "Characters are always more numerous than tokens, so it always overflows",
        "Characters are not tokens — you can cut mid-token and still overflow, or throw away space you could have used",
        "The model refuses character-truncated text",
        "It is not wrong; 4 characters are always 1 token",
      ],
      answer: 1,
      explain: "Token counts depend on the merges learned in training. Only counting tokens with the tokenizer tells you what fits; character counts are wrong in both directions.",
    },
    {
      question: "Two vectors point in exactly the same direction but one is three times as long. What is their cosine similarity?",
      options: ["3.0", "1.0", "0.33", "0.0"],
      answer: 1,
      explain: "Cosine similarity measures the angle, not the length. Identical direction always scores 1, however long the vectors are — that is why it divides by the lengths.",
    },
    {
      question: "A chunker drops the last partial chunk of every document. Which test catches it?",
      options: [
        "A test with text exactly a multiple of the chunk size",
        "A test with text shorter than the chunk size, and a test whose length is not a multiple of the chunk size",
        "A test with empty text only",
        "A test with overlap equal to the chunk size",
      ],
      answer: 1,
      explain: "The bug only shows when the final chunk is short: text shorter than the chunk size, or a length that is not an exact multiple. Exact multiples and empty text both pass with the bug in place.",
    },
    {
      question: "Your primary model times out twice, then the fallback answers. What should the caller receive?",
      options: [
        "Just the answer — which model answered does not matter",
        "The answer plus which model answered, so cost reporting and confidence labels use the right model",
        "An error, because the primary failed",
        "Nothing — the request should be retried from the start",
      ],
      answer: 1,
      explain: "Cost reporting needs the right price row and a fallback answer may deserve a different confidence label. The caller needs the model name, not just the text.",
    },
    {
      question: "A PR adds api_key = \"sk-live-12345\" and a function with a mutable default argument. What should the reviewer do?",
      options: [
        "Approve it — the key can be removed later and the default is a style choice",
        "Block it: the key is in git history forever and must be revoked, and the mutable default shares state across calls",
        "Approve the key but block the default argument",
        "Block the key but approve the default argument",
      ],
      answer: 1,
      explain: "Both are real issues. A leaked key stays in history even after removal and must be revoked; a mutable default is created once and shared across every call.",
    },
  ],
};
