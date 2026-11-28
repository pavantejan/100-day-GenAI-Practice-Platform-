import type { DayContent } from "../types";

/**
 * GenAI Interview Day 19 — Capstone 1 — recorded concept round.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday19: DayContent = {
  day: 19,
  phase: 1,
  kind: "capstone",
  title: "Capstone 1 — recorded concept round",
  concept: "Review the recording, fix the weak answers",
  minutes: 80,
  brief: `Capstone 1, day 2 — review the recording, fix the weak answers: watch all five recordings from yesterday, score each against the rubric, and re-record every answer that scored below 3. The re-recorded answers must name the numbers in the first sentence and anticipate one follow-up. Deliverable: the five final recordings plus a one-page note listing what changed in each fixed answer and the final scores.`,
  sections: [
    {
      heading: "What you are fixing today",
      text: `Capstone 1, day 2 — review the recording, fix the weak answers: watch all five recordings from yesterday, score each against the rubric, and re-record every answer that scored below 3. The re-recorded answers must name the numbers in the first sentence and anticipate one follow-up. Deliverable: the five final recordings plus a one-page note listing what changed in each fixed answer and the final scores.

Today is the fix day. Yesterday's recordings are the diagnosis; today's re-recordings are the treatment. Watch each recording once, with the rubric in hand, and write the score and the one missing element per answer before you re-record anything — fixing without diagnosing is how the same weakness survives into the next round.`,
      examples: [
        {
          title: "The fix list, from yesterday's grades",
          code: String.raw`GRADES = {"tokens": 2, "retrieval": 3, "failures": 2, "evaluation": 4, "guardrails": 3}
for topic, score in GRADES.items():
    status = "re-record" if score < 3 else "keep"
    print(topic, "scored", score, "->", status)`,
          expectedOutput: "tokens scored 2 -> re-record\nretrieval scored 3 -> keep\nfailures scored 2 -> re-record\nevaluation scored 4 -> keep\nguardrails scored 3 -> keep",
        }
      ],
    },
    {
      heading: "Milestones for today",
      text: `Work in this order.

1. **Score.** Watch all five recordings and write the rubric score and the missing element for each. The pattern matters: if the numbers were missing in three answers, the fix is structural, not per-answer.
2. **Rewrite the openings.** For every answer below 3, rewrite the first sentence so it carries the number: "About 1,300 tokens", "four failure modes", "faithfulness is a fraction". An answer that opens with its number rarely loses the thread.
3. **Re-record.** One take per weak answer, 90 seconds, no notes. The re-recording must anticipate one follow-up out loud ("you might ask what breaks first when…").
4. **The note.** One page: per answer, the old score, what changed, the new score. Keep it with the recordings — it is the evidence that the round improved, and the template for the next capstone.`,
      examples: [],
    },
    {
      heading: "What to deliver by the end of the day",
      text: `Five final recordings — the kept ones plus the re-recorded ones — and the one-page note with old scores, changes and new scores. The pass bar is the same as yesterday: at least 4 of 5 answers scoring 3 or better on the rubric.

If an answer still scores below 3 after the re-record, do not re-record it a third time today. Write down exactly what is missing and carry it into the Phase 2 drills — the incident scenarios in days 21–28 are built to practise answering under pressure, and that is where the gap gets closed.`,
      examples: [],
    },
  ],
};
