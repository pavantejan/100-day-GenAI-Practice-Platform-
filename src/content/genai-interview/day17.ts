import type { DayContent } from "../types";

/**
 * GenAI Interview Day 17 — Review and phase exam.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday17: DayContent = {
  day: 17,
  phase: 1,
  kind: "exam",
  title: "Review and phase exam",
  concept: "Timed, no AI help",
  minutes: 80,
  sections: [
    {
      heading: "Phase 1 recap: the ideas that matter most",
      text: `Sixteen days, five ideas that everything else hangs on:

1. **Numbers before vibes.** Tokens are the unit of everything — cost, context, latency. An answer with the token count, the price rows and the window budget is an engineer's answer; one without them is a student's.
2. **Retrieval is the foundation.** Embeddings, cosine ranking, HNSW, BM25 and RRF decide what the model gets to see. If retrieval is wrong, the answer is wrong, and no prompt fixes that.
3. **Name the failure before fixing it.** Retrieval miss, bad chunks, hallucination, stale context — each has its own fix in its own layer. Classifying first is what makes the fix land on the first try.
4. **Measure, or you are guessing.** Faithfulness, hallucination rate, eval sets, LLM-as-judge with human calibration. A change that drops the eval score is a regression, however good the demo looked.
5. **The boundary is code, not a prompt.** Guardrails, PII redaction, injection detection, least privilege — and the model choice, the latency budget and the pipeline freshness that hold the system together in production.

If you can answer each day's interview question in ninety seconds — question, model answer, follow-up, wrong answers — you are ready for the exam.`,
      examples: [
        {
          title: "The phase in five lines",
          code: String.raw`print("1. tokens: cost, context, latency")
print("2. retrieval: embeddings, HNSW, BM25, RRF")
print("3. failures: classify first, fix the right layer")
print("4. evals: faithfulness, hallucination rate, judge calibration")
print("5. boundary: guardrails, PII, injection, least privilege")`,
          expectedOutput: "1. tokens: cost, context, latency\n2. retrieval: embeddings, HNSW, BM25, RRF\n3. failures: classify first, fix the right layer\n4. evals: faithfulness, hallucination rate, judge calibration\n5. boundary: guardrails, PII, injection, least privilege",
        }
      ],
    },
    {
      heading: "How the exam works",
      text: `This is a timed exam: 80 minutes, no AI help, no notes beyond what you can recall. The questions below sample the phase's main themes — tokens and cost, retrieval, RAG failures, evaluation, and guardrails — one question per theme.

A pass is 4 out of 5. If you score below 4, do not move on and hope it fixes itself — go back to the day that covers the question you missed, redo its challenge and bug hunt, and retake the exam. The buffer day exists for exactly this.

Close the AI tools, set a timer for 80 minutes, and answer from what you know. The exam measures what stuck, and what stuck is what you can use on Monday.`,
      examples: [],
    },
  ],
  quiz: [
    {
      question: "A 1,000-word prompt is roughly how many tokens, and why does it matter?",
      options: [
        "About 100 — it barely matters",
        "About 1,300 — tokens decide the bill, the context budget and the latency",
        "About 10,000 — tokens are words",
        "It cannot be estimated",
      ],
      answer: 1,
      explain: "About 3/4 of a word per token, so 1,000 words is ~1,300 tokens. Tokens are the unit of cost, context and latency — the estimate comes before the call.",
    },
    {
      question: "The retrieved chunks never contained the answer. Which failure, and which fix?",
      options: [
        "Hallucination — fix the prompt",
        "Retrieval miss — fix the retrieval layer: chunking, hybrid search, reranker, query rewrite",
        "Stale context — re-index",
        "Bad chunks — use a bigger model",
      ],
      answer: 1,
      explain: "A missing answer in the context is a retrieval miss, fixed at the retrieval layer. Fixes do not transfer between layers.",
    },
    {
      question: "Why is an LLM-as-judge without human calibration not a measurement?",
      options: [
        "Judges are always wrong",
        "It is an opinion: no rubric, no fixed set, no agreement rate against human grades",
        "Judges are too slow",
        "Judges prefer short answers",
      ],
      answer: 1,
      explain: "A judge needs a written rubric, a fixed eval set and measured agreement with human graders. Without those it is an opinion with confidence.",
    },
    {
      question: "A user types an email address and a card number into the chat. What must happen before the model sees the text?",
      options: [
        "Nothing — the model can handle it",
        "Code redacts the PII; the model never sees raw PII and the logs never store it",
        "Warn the user in the system prompt",
        "Store it for later",
      ],
      answer: 1,
      explain: "PII is removed by code at the boundary, before the model and before the logs. A prompt instruction is not a control.",
    },
    {
      question: "Two models pass your eval. One scores 88 at $3 per million tokens, the other 94 at $12. Which do you pick, and why?",
      options: [
        "The 94 — quality first",
        "The 88, unless the questions it fails need the stronger model — smallest passing model wins, strong model for the hard slice",
        "The cheaper one always",
        "Neither — wait for a better model",
      ],
      answer: 1,
      explain: "Quality is a curve. The smallest model that passes the eval wins on latency and cost; the strong model is reserved for the slice the small one fails, ideally behind a router.",
    }
  ],
};
