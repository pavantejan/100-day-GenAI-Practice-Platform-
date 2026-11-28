import type { DayContent } from "../types";

/**
 * System Design Day 98 — Capstone 5 — full HLD write-up and diagram.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday98: DayContent = {
  day: 98,
  phase: 5,
  kind: "capstone",
  title: "Capstone 5 — full HLD write-up and diagram",
  concept: "RAG or agent platform, graded checklist",
  minutes: 80,
  brief: `Capstone 5 — full HLD write-up and diagram: pick the RAG platform or the agent platform and write the complete high-level design — requirements and numbers, API, data model, the deep dive (retrieval and eval for RAG, the loop and guardrails for the agent platform), scale and trade-offs — plus a diagram of the components and their data flows. Portfolio artifact #5.

Acceptance criteria: the write-up states the scale in numbers and the hardest part in one sentence; the diagram shows every component and the data that flows between them; the retrieval or agent-loop deep dive names its failure modes and its fixes; the trade-offs section names at least three things given up and why; the graded checklist at the end of day 99 is fully ticked.`,
  sections: [
    {
      heading: "What you are building today",
      text: `Capstone 5 is a full HLD write-up and diagram: pick the RAG platform or the agent platform and write the complete high-level design — requirements and numbers, API, data model, the deep dive (retrieval and eval for RAG, the loop and guardrails for the agent platform), scale and trade-offs — plus a diagram of the components and their data flows. This is portfolio artifact #5 — the first thing in the program that reads like a real design doc, not an exercise.

Today is the write-up day. Days 85 and 86 are the source material: the five-stage RAG pipeline or the agent loop with its registry, budget, and guardrail. The two mock rounds are the rehearsal: the write-up is the mock, written down, with the numbers checked and the trade-offs stated instead of gestured at.

Acceptance criteria, written as a checklist that must be fully ticked by the end of day 99: the write-up states the scale in numbers and the hardest part in one sentence; the diagram shows every component and the data that flows between them; the retrieval or agent-loop deep dive names its failure modes and its fixes; the trade-offs section names at least three things given up and why; the graded checklist at the end of day 99 is fully ticked.`,
      examples: [
        {
          title: "The write-up skeleton",
          code: String.raw`sections = ["requirements and numbers", "API", "data model", "deep dive", "scale and trade-offs", "diagram"]
for i, s in enumerate(sections, start=1):
    print(i, "-", s)`,
          expectedOutput: "1 - requirements and numbers\n2 - API\n3 - data model\n4 - deep dive\n5 - scale and trade-offs\n6 - diagram",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `Work in this order, and do not skip ahead — each milestone is a finished section, not a half-written file.

1. **Requirements and numbers.** The scale in numbers — documents, queries a day, freshness, latency — and the hardest part in one sentence. If the hardest part takes a paragraph, you have not found it yet.
2. **API and data model.** The calls, the tables or indexes, and the contracts that break most often — the embedding dimension for RAG, the tool registry for the agent platform.
3. **The deep dive.** Retrieval and eval for RAG: hybrid search, RRF, per-user filtering, the golden set, the pass-rate gate. The loop and guardrails for the agent platform: the step budget, the retry cap, the review step for consequential calls.
4. **The diagram.** Every component and the data that flows between them, drawn so a reader can follow a single request from the user to the answer and back. A diagram with a box nobody can explain is a box to delete.

Stop at the end of milestone 4 with a complete draft. Trade-offs and the graded checklist are tomorrow.`,
      examples: [],
    },
    {
      heading: "What to deliver by the end of the day",
      text: `A single document with the four sections drafted and the diagram drawn — in any tool, as long as a reader can follow it without you in the room. Read it once as the interviewer: does the scale come first, is the hardest part one sentence, and does every component on the diagram appear in the text?

Do not polish the formatting, do not add a second case, and do not start the trade-offs section today. The capstone is judged on the acceptance criteria, and the checklist tomorrow is the judge.`,
      examples: [],
    },
  ],
};
