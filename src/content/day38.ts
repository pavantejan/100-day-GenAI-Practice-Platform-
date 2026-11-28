import type { DayContent } from "./types";

/** Day 38 — Capstone 2 — production RAG API. */
export const day38: DayContent = {
  day: 38,
  phase: 2,
  kind: "capstone",
  title: "Capstone 2 — production RAG API",
  concept: "FastAPI, hybrid search, reranker, eval harness",
  minutes: 80,
  brief: `Capstone 2 — Production RAG API (build day).

Build a production RAG API: FastAPI service with hybrid search (BM25 + RRF), a reranker, role-based metadata filtering, a context packer with citations, a semantic cache, and SSE streaming — plus an eval harness that runs the golden set and reports precision, recall and faithfulness.

Deliverables: the API (ask / index / eval endpoints), the eval harness, and a README describing the architecture. Day 39 measures the system and reports the numbers.`,
  sections: [
    {
      heading: "Capstone 2 — production RAG API: what to build",
      text: `Build a production RAG API: a FastAPI service with hybrid search (BM25 + RRF), a reranker, role-based metadata filtering, a context packer with citations, a semantic cache, and SSE streaming — plus an eval harness that runs the golden set and reports precision, recall and faithfulness.

The API has three endpoints. POST /ask takes a question and a user role, runs filtered hybrid retrieval, reranks the top 50 to the top 5, packs context within the token budget, and returns an answer with citations — streamed over SSE. POST /index takes a document, chunks it, embeds it, and stores it with metadata and roles. GET /eval runs the golden set and returns precision, recall and faithfulness.

In this browser environment there is no real server, so the FastAPI layer is simulated as plain Python classes — the same pattern as the framework days: implement the behaviour, not the framework. The request and response shapes are the real contract; the transport is a stub.`,
      examples: [
        {
          title: "The ask pipeline, end to end",
          code: String.raw`steps = ["filter by role", "BM25 + vector search", "RRF fuse", "rerank 50 -> 5", "pack context", "generate + cite"]
print(" -> ".join(steps))
print("POST /ask returns the answer with citations")`,
          expectedOutput: "filter by role -> BM25 + vector search -> RRF fuse -> rerank 50 -> 5 -> pack context -> generate + cite\nPOST /ask returns the answer with citations",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `Milestone 1 — the skeleton: the three endpoints as plain classes with the request and response shapes from the design doc, and a toy in-memory store. Nothing retrieved yet, but the contract is fixed.

Milestone 2 — retrieval: chunking, the toy embedding, BM25, RRF fusion and the reranker, wired into /ask with role filtering applied before ranking.

Milestone 3 — the answer path: context packing with the token budget and citations, the semantic cache in front of generation, and the SSE stream that yields the answer in chunks and ends with [DONE].

Milestone 4 — the eval harness: GET /eval runs the golden set through /ask and returns precision, recall and faithfulness. Do not tune anything today — just make the harness run and report honestly.`,
      examples: [
      ],
    },
    {
      heading: "What to deliver today",
      text: `By the end of today: a working /ask that answers from indexed documents with citations, a working /index, a working /eval that reports numbers, and a README skeleton describing the architecture and how to run the eval.

What not to do today: do not chase the metrics. Day 39 is the measurement day — today is about a complete, honest pipeline, even if the first numbers are mediocre. A mediocre number you can see beats a good number you cannot measure.`,
      examples: [
      ],
    },
  ],
};
