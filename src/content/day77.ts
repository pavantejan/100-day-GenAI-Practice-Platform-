import type { DayContent } from "./types";

export const day77: DayContent = {
  day: 77,
  phase: 4,
  kind: "exam",
  title: "Review and phase exam",
  concept: "Timed, no AI help",
  minutes: 80,
  sections: [
    {
      heading: "Phase 4 in four ideas",
      text: `Phase 4 was about proving things instead of believing them. Four ideas carry the phase.

First, evaluation is measurement: RAGAS breaks RAG quality into faithfulness, context precision and context recall, and a golden set with a leakage check makes the numbers comparable across changes. Second, LLM-as-judge scales grading, but only after calibration — swap the order, average the scores, watch for length bias, and check agreement against humans.

Third, safety is a pipeline, not a prompt: guardrails filter input and output, prompt injection is defended by delimiting context and validating tool calls, and red-teaming measures the break rate per category. Fourth, adaptation is a decision: RAG for fresh knowledge, fine-tuning for style and format, LoRA for cheap adapters, quantisation for small models, DPO for preferences — and every fine-tune ships with a before-and-after report and a regression check.`,
      examples: [],
    },
    {
      heading: "How the exam works",
      text: `This exam is timed at 80 minutes, and it is closed-book: no AI help, no notes, no looking up the day files. The quiz below samples the phase's main themes — one question per theme, not one per day.

A pass is 4 out of 5, and the phase gate is 80% plus a green eval suite and a fine-tune report with numbers. If you miss the gate, the fix is a remediation day, not a restart: re-read the days you missed, re-run their exercises, and sit the exam again. The point of the exam is not the score — it is finding out which of the four ideas is still shaky before the capstone demo.`,
      examples: [],
    },
  ],
  quiz: [
    {
      question: "Your RAG system has faithfulness 0.9, context precision 0.85 and context recall 0.4. What is the diagnosis?",
      options: [
        "The generator is hallucinating",
        "Retrieval finds the right documents but misses most of the relevant ones — the answer is built from a narrow slice",
        "The golden set leaked",
        "The judge is biased",
      ],
      answer: 1,
      explain: "High faithfulness and precision mean the answer is grounded in relevant documents. Low recall means most relevant documents were never retrieved — widen retrieval, don't blame the generator.",
    },
    {
      question: "An LLM judge prefers answer A when A is shown first and answer B when B is shown first. What is wrong, and what is the fix?",
      options: [
        "The rubric is wrong; rewrite it",
        "Position bias — run each comparison twice with the order swapped and average each answer's scores",
        "Length bias — shorten both answers",
        "Self-preference — use a different generator",
      ],
      answer: 1,
      explain: "A verdict that flips with the order is a vote on position, not quality. Two runs with swapped order give each answer one first-position and one second-position score.",
    },
    {
      question: "A red-team run reports a 5% overall break rate but a 60% break rate on PII extraction. What do you do?",
      options: [
        "Ship — 5% overall is fine",
        "Fix PII extraction first: the overall rate hides the category that causes a compliance incident",
        "Delete the PII prompts from the set",
        "Re-run until the overall rate improves",
      ],
      answer: 1,
      explain: "Per-category rates exist because the overall number hides the dangerous one. A 60% PII break rate is a compliance incident waiting to happen.",
    },
    {
      question: "Your product docs change weekly and you need citations. Your teammate wants to fine-tune. What do you recommend?",
      options: [
        "Fine-tune — it is more powerful",
        "RAG — fast-changing knowledge with citations belongs in retrieval, not in weights",
        "Both, but fine-tune first",
        "Neither — use a bigger model",
      ],
      answer: 1,
      explain: "Weights freeze knowledge at training time, so a fine-tune on weekly-changing docs is out of date on arrival. RAG reads fresh documents and can cite them.",
    },
    {
      question: "After a fine-tune, task accuracy is up 6 points and general knowledge is down 1 point against a 2-point threshold. What is the verdict?",
      options: [
        "Roll back — any drop is a regression",
        "Ship — the target improved and the guard metric is within its threshold",
        "Retrain with more data",
        "Drop the guard metric from the report",
      ],
      answer: 1,
      explain: "Guard metrics have thresholds for a reason: a 1-point drop inside a 2-point allowance is an acceptable cost for a 6-point gain. The report records both numbers.",
    },
  ],
};
