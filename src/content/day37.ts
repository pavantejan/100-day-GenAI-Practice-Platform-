import type { DayContent } from "./types";

/** Day 37 — Review and phase exam. Verified with scripts/verify-content.mjs. */
export const day37: DayContent = {
  day: 37,
  phase: 2,
  kind: "exam",
  title: "Review and phase exam",
  concept: "Timed, no AI help",
  minutes: 80,
  sections: [
    {
      heading: "Phase 2 recap \u2014 the ideas that matter most",
      text: `Phase 2 was retrieval engineering, end to end. Four ideas carry the whole phase.

First, retrieval quality is decided at index time: chunking (Day 21) and embeddings (Day 22) shape everything downstream, and no reranker can recover information a bad chunker destroyed.

Second, no single retriever is enough: hybrid search (Day 24) fuses BM25 and vectors with RRF because keyword and vector search fail differently, and the reranker (Day 25) spends compute where it matters — on the top 50, not the whole corpus.

Third, a RAG system is a pipeline with budgets everywhere: the context packer (Day 28) budgets tokens, conversation memory (Day 29) budgets history, the semantic cache (Day 33) budgets model calls, and streaming (Day 34) budgets the user's patience.

Fourth, measurement is the job: golden sets (Day 31), faithfulness, precision and recall (Day 32), and failure classification (Day 30) are how you know whether a change helped. A RAG system without an eval harness is a guess.`,
      examples: [
        {
          title: "The phase in one pipeline",
          code: String.raw`steps = ["chunk", "embed", "retrieve", "rerank", "pack", "generate", "measure"]
print(" -> ".join(steps))`,
          expectedOutput: "chunk -> embed -> retrieve -> rerank -> pack -> generate -> measure",
        },
      ],
    },
    {
      heading: "How the exam works",
      text: `This exam is timed and closed-book: no AI help, no notes from the phase, no peeking at the lesson pages. Eighty minutes, five questions, and the phase gate is a score of at least 80% — four out of five.

The questions sample the phase's main themes, one per theme: chunking and retrieval, hybrid search and reranking, prompt construction and memory, caching and streaming, and evaluation. A pass means you can reason about the whole pipeline, not just one layer of it.

If you do not pass, the fix is targeted: the question you missed names the day to revisit. Re-read that day, redo its challenge, and retake the exam.`,
      examples: [
      ],
    },
  ],
  quiz: [
    {
      question: "A RAG answer's key sentence is split across two chunks, so no chunk answers the question. What failed, and what fixes it?",
      options: [
        "Retrieval \u2014 a bigger embedding model",
        "Chunking \u2014 use boundary-aware splitting or overlap so the sentence stays whole in one chunk",
        "Generation \u2014 rewrite the prompt",
        "Evaluation \u2014 fix the golden set",
      ],
      answer: 1,
      explain: "The information exists but was split; the chunker is the layer to fix.",
    },
    {
      question: "Why fuse BM25 and vector search with RRF instead of adding their scores?",
      options: [
        "RRF is faster",
        "The scores live on different scales and cannot be added; RRF fuses ranks, which are comparable",
        "BM25 scores are secret",
        "Vector scores are always larger",
      ],
      answer: 1,
      explain: "Adding incomparable scores lets the larger scale silently win every query.",
    },
    {
      question: "The context packer has a token budget and three chunks that do not all fit. What should it do?",
      options: [
        "Cut the third chunk in half to fit",
        "Keep chunks in rank order while they fit, skip what does not fit, and number the kept chunks from 1",
        "Drop the first chunk",
        "Shrink the budget",
      ],
      answer: 1,
      explain: "Never cut a chunk in half \u2014 a partial chunk is a broken citation; numbering restarts among kept chunks.",
    },
    {
      question: "A semantic cache returns the refund answer for a password question. What is wrong?",
      options: [
        "The cache is too small",
        "The similarity threshold is too low \u2014 or never applied \u2014 so an unrelated question steals a cached answer",
        "The exact cache is broken",
        "The corpus changed",
      ],
      answer: 1,
      explain: "Only matches at or above the threshold may hit; below it, the query must generate fresh.",
    },
    {
      question: "Context precision is 0.9, context recall is 0.4, faithfulness is 0.95. What is the diagnosis?",
      options: [
        "The model is hallucinating",
        "The system is honest but under-informed \u2014 retrieval missed relevant chunks, so fix retrieval",
        "The reranker is broken",
        "The eval set is stale",
      ],
      answer: 1,
      explain: "High faithfulness means it answers only from context; low recall means the context was incomplete.",
    },
  ],
};
