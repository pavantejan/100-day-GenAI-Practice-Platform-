import type { DayContent } from "../types";

/**
 * GenAI Interview Day 18 — Capstone 1 — recorded concept round.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday18: DayContent = {
  day: 18,
  phase: 1,
  kind: "capstone",
  title: "Capstone 1 — recorded concept round",
  concept: "Recorded answers, self-graded vs rubric",
  minutes: 80,
  brief: `Capstone 1 — recorded concept round: answer five interview questions on camera, one per Phase 1 theme (tokens and cost, retrieval, RAG failures, evaluation, guardrails). Record each answer in one take, at most 90 seconds, no notes and no AI help. Then self-grade every answer against the rubric: question answered directly, numbers named, a follow-up anticipated, a wrong answer named. A pass is 4 out of 5 answers scoring 3 or better on the rubric.`,
  sections: [
    {
      heading: "What you are recording today",
      text: `Capstone 1 — recorded concept round: answer five interview questions on camera, one per Phase 1 theme (tokens and cost, retrieval, RAG failures, evaluation, guardrails). Record each answer in one take, at most 90 seconds, no notes and no AI help. Then self-grade every answer against the rubric: question answered directly, numbers named, a follow-up anticipated, a wrong answer named. A pass is 4 out of 5 answers scoring 3 or better on the rubric.

Today is the recording day. Pick one question per theme — the day titles are the question list: "How do tokens work and what does a long prompt cost?", "How does retrieval work end to end?", "The RAG system gives a wrong answer — how do you find out why?", "How do you know the system works?", "How do you stop the system leaking private data?" Set a timer for 90 seconds per answer, press record, and answer in one take. Do not re-record a wobble; the recording is evidence of where you are, not a performance.

Acceptance criteria: five recordings, each under 90 seconds, each answering its question directly; a written self-grade per answer against the rubric; at least 4 of 5 scoring 3 or better. The review and the fixes are tomorrow.`,
      examples: [
        {
          title: "The five questions, in order",
          code: String.raw`QUESTIONS = [
    "Tokens, context windows and cost math",
    "Embeddings and retrieval, end to end",
    "RAG failure modes and fixes",
    "Evaluation: faithfulness, hallucination metrics, LLM-as-judge",
    "Guardrails, PII and prompt injection",
]
for i, q in enumerate(QUESTIONS, start=1):
    print(str(i) + ".", q, "— 90 seconds, one take")`,
          expectedOutput: "1. Tokens, context windows and cost math — 90 seconds, one take\n2. Embeddings and retrieval, end to end — 90 seconds, one take\n3. RAG failure modes and fixes — 90 seconds, one take\n4. Evaluation: faithfulness, hallucination metrics, LLM-as-judge — 90 seconds, one take\n5. Guardrails, PII and prompt injection — 90 seconds, one take",
        }
      ],
    },
    {
      heading: "Milestones for today",
      text: `Work in this order, and do not skip ahead.

1. **Questions.** Write the five questions down, one per theme, in the order above. A question you can read in one breath is a question you can answer in ninety seconds.
2. **Rubric.** Write the rubric on paper before you record: answered directly (0–1), numbers named (0–1), a follow-up anticipated (0–1), a wrong answer named (0–1). Four points per answer; 3 or better is a pass.
3. **Record.** One take per question, 90 seconds, no notes. If you freeze, keep going — a recovered answer teaches you more than a clean re-take.
4. **Self-grade.** Watch each recording once and score it against the rubric, writing one line per answer on what was missing. Do not fix anything today; the fixes are tomorrow.`,
      examples: [],
    },
    {
      heading: "What to deliver by the end of the day",
      text: `Five recordings and five one-line self-grades, saved together with the date. Note the pattern, not just the scores: if three answers missed the numbers, the gap is "answer with numbers" and tomorrow's work is re-answering those three with the numbers in the first sentence.

Do not polish the recordings, do not re-record the weak ones today, and do not add a sixth question. The capstone is judged on the acceptance criteria, and the review tomorrow is where the weak answers get fixed.`,
      examples: [],
    },
  ],
};
