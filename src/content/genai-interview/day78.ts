import type { DayContent } from "../types";

/**
 * GenAI Interview Day 78 — Capstone 4 — recorded advanced round.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday78: DayContent = {
  day: 78,
  phase: 4,
  kind: "capstone",
  title: "Capstone 4 — recorded advanced round",
  concept: "Recorded answers, self-graded vs rubric",
  minutes: 80,
  brief: `Capstone 4 — recorded advanced round: answer six advanced questions on camera, no AI help, self-graded against a rubric. The questions cover GraphRAG, serving with vLLM and the KV cache, the LLM gateway, OWASP LLM Top 10, data poisoning, and Kubernetes for GenAI. Two minutes per answer, thinking aloud.

Acceptance criteria: all six answers recorded; each answer inside its two-minute timebox; every answer has a rubric score; the two weakest answers are named in writing; no answer invents a number, a benchmark or a paper that does not exist.`,
  sections: [
    {
      heading: "What you are building today",
      text: `Capstone 4 is a recorded advanced round: answer six advanced questions on camera, no AI help, self-graded against a rubric. The questions cover GraphRAG, serving with vLLM and the KV cache, the LLM gateway, OWASP LLM Top 10, data poisoning, and Kubernetes for GenAI. Two minutes per answer, thinking aloud.

Today is the performance day. Pick the six questions in advance and write them down. Two minutes per answer, camera on, no notes beyond a blank page. Each answer needs the structure the phase drilled: the idea in one sentence, the trade-off, and the production number or example that proves you have run it.

Acceptance criteria, written so they can be checked: all six answers recorded; each answer inside its two-minute timebox; every answer has a rubric score; the two weakest answers are named in writing; no answer invents a number, a benchmark or a paper that does not exist.`,
      examples: [
        {
          title: "The six questions",
          code: String.raw`questions = ["GraphRAG", "vLLM + KV cache", "gateway", "OWASP", "poisoning", "Kubernetes"]
print(len(questions), "answers, 2 minutes each")`,
          expectedOutput: "6 answers, 2 minutes each",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `Work in this order, and do not skip ahead.

1. Set up. Camera on, timer visible, the six questions written down in order: GraphRAG, vLLM and KV cache, gateway, OWASP, data poisoning, Kubernetes.
2. Record the round. Two minutes per answer, thinking aloud, no second takes. If you stall, stall gracefully the way day 51 drilled — say so, and reason out loud.
3. Self-grade immediately. Score each answer against the rubric: correct idea, trade-off named, production example given, inside the timebox. Write the two weakest answers down.

Stop at the end of milestone 3 with six recordings, six rubric scores, and two named weak answers. The review and the fixes are tomorrow.`,
      examples: [],
    },
    {
      heading: "What to deliver by the end of the day",
      text: `Six recordings, a one-page score sheet with a rubric score per answer, and a written list of the two weakest answers.

Do not re-record to hide a weak answer. A weak answer you can name is the input to tomorrow's fix; a perfect take you faked teaches nothing.`,
      examples: [],
    },
  ],
};
