import type { DayContent } from "../types";

/**
 * GenAI Interview Day 79 — Capstone 4 — recorded advanced round.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday79: DayContent = {
  day: 79,
  phase: 4,
  kind: "capstone",
  title: "Capstone 4 — recorded advanced round",
  concept: "Review the recording, fix the weak answers",
  minutes: 80,
  brief: `Capstone 4, day 2 — review the recording and fix the weak answers: watch yesterday's advanced round end to end, score it honestly a second time, and rewrite the two weakest answers as model answers. Re-record each fixed answer once, short and clean.

Acceptance criteria: the recordings have been watched end to end; the second-pass scores are written down next to the first-pass scores; the two weakest answers are rewritten as model answers with a named trade-off and a production example; each fixed answer is re-recorded once.`,
  sections: [
    {
      heading: "What you are doing today",
      text: `Capstone 4, day 2 — review the recording and fix the weak answers: watch yesterday's advanced round end to end, score it honestly a second time, and rewrite the two weakest answers as model answers. Re-record each fixed answer once, short and clean.

Watch every answer before you write anything. The second-pass scores go next to the first-pass scores on the same sheet. Advanced answers fail in a specific way: they list features instead of naming the trade-off, or they quote a number they cannot source. Watch for both.`,
      examples: [
        {
          title: "The fix, measured",
          code: String.raw`first = [65, 80]
second = [85, 85]
print("weak answers fixed:", sum(s > f for f, s in zip(first, second)), "of", len(first))`,
          expectedOutput: "weak answers fixed: 2 of 2",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `Work in this order.

1. Watch and re-score. Play each recording, score it against the rubric — correct idea, trade-off named, production example given, inside the timebox — and write the second-pass score next to the first.
2. Rewrite the two weak answers. Each rewrite needs all three parts: the idea in one sentence, the trade-off, and a production example or number you can defend. Keep each rewrite under 150 words.
3. Re-record the fixes. One clean take per fixed answer, camera on, no notes.

Stop at the end of milestone 3 with a finished score sheet, two rewritten answers and two clean re-recordings.`,
      examples: [],
    },
    {
      heading: "What to deliver by the end of the day",
      text: `A score sheet with first-pass and second-pass scores side by side, two rewritten model answers, and two re-recorded answers.

This closes the GenAI Interview track. The buffer day is for the demo: one full mock, start to finish, the way an interviewer would run it.`,
      examples: [],
    },
  ],
};
