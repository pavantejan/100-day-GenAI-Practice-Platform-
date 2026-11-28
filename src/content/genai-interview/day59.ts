import type { DayContent } from "../types";

/**
 * GenAI Interview Day 59 — Capstone 3 — recorded full mock interview.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday59: DayContent = {
  day: 59,
  phase: 3,
  kind: "capstone",
  title: "Capstone 3 — recorded full mock interview",
  concept: "Review the recording, fix the weak answers",
  minutes: 80,
  brief: `Capstone 3, day 2 — review the recording and fix the weak answers: watch yesterday's full mock end to end, score it honestly a second time, and rewrite the three weakest answers from day 58 as model answers. Re-record each fixed answer once, short and clean.

Acceptance criteria: the recording has been watched end to end; the second-pass scores are written down next to the first-pass scores; the three weakest answers are rewritten as model answers; each fixed answer is re-recorded once; the readiness checklist from day 55 is ticked against the new scores.`,
  sections: [
    {
      heading: "What you are doing today",
      text: `Capstone 3, day 2 — review the recording and fix the weak answers: watch yesterday's full mock end to end, score it honestly a second time, and rewrite the three weakest answers from day 58 as model answers. Re-record each fixed answer once, short and clean.

Watch the whole recording before you write anything. The second-pass scores go next to the first-pass scores on the same sheet, so the gap between how it felt and how it looked is visible. Most people find at least one answer they thought was strong and was actually vague — that is the point of the exercise.`,
      examples: [
        {
          title: "First pass vs second pass",
          code: String.raw`first = [70, 60, 80, 55]
second = [75, 70, 80, 65]
print("improved:", sum(s > f for f, s in zip(first, second)), "of", len(first))`,
          expectedOutput: "improved: 3 of 4",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `Work in this order.

1. Watch and re-score. Play the recording end to end, section by section, and write the second-pass rubric score next to each first-pass score. Note every stall, every ramble, every answer that ran over its timebox.
2. Rewrite the three weak answers. For each one, write the model answer: the structure first, then the content, then the result or number that closes it. Keep each rewrite under 150 words.
3. Re-record the fixes. One clean take per fixed answer, camera on, no notes. Then tick the readiness checklist from day 55 against the new scores.

Stop at the end of milestone 3 with a finished score sheet, three rewritten answers and three clean re-recordings.`,
      examples: [],
    },
    {
      heading: "What to deliver by the end of the day",
      text: `A score sheet with first-pass and second-pass scores side by side, three rewritten model answers, three re-recorded answers, and the day 55 readiness checklist ticked against the new scores.

This is the last step before the buffer day. If any section still scores below 70 percent, that section — not the whole mock — is what the weak-topic pass on day 54 revisits.`,
      examples: [],
    },
  ],
};
