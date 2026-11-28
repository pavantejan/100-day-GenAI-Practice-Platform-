import type { DayContent } from "../types";

/**
 * Interview Day 59 — Capstone 3, part 2: the timed mock write-up.
 * Sit the 45-minute mock (one DP problem, one backtracking problem),
 * then write the self-review (see scripts/verify-content.mjs).
 */
export const iday59: DayContent = {
  day: 59,
  phase: 3,
  kind: "capstone",
  title: "Capstone 3 — DP problem bank + timed mock",
  concept: "Mock write-up",
  minutes: 80,
  brief: `Capstone 3 — DP problem bank + timed mock. Sit the timed 45-minute mock: one DP problem (house robber II, or word break) and one backtracking problem (permutations II, or combination sum). Think aloud, no hints, no AI help. Then write the mock write-up: the problem statements, your state and recurrence for the DP problem, the code you wrote, the tests it passed and failed, where you hesitated, and what you would do differently. The bank from Day 58 plus this write-up is portfolio artifact #3.`,
  sections: [
    {
      heading: "Capstone 3 — DP problem bank + timed mock: the mock write-up",
      text: `Capstone 3 — DP problem bank + timed mock. Sit the timed 45-minute mock: one DP problem (house robber II, or word break) and one backtracking problem (permutations II, or combination sum). Think aloud, no hints, no AI help. Then write the mock write-up: the problem statements, your state and recurrence for the DP problem, the code you wrote, the tests it passed and failed, where you hesitated, and what you would do differently. The bank from Day 58 plus this write-up is portfolio artifact #3.

Today you sit the mock and write it up. The bank from Day 58 is your revision; this write-up is the evidence. A mock without a write-up is practice you cannot learn from — the write-up is where the learning happens.`,
      examples: [
        {
          title: "The mock plan, on a timer",
          code: String.raw`MOCK = [
    ("0:00 - 0:05", "Read both problems, pick the DP state and recurrence out loud"),
    ("0:05 - 0:25", "DP problem: code it, test the base cases and one trap"),
    ("0:25 - 0:40", "Backtracking problem: code it, test n = 1 and the no-solution case"),
    ("0:40 - 0:45", "Re-read both solutions, check edge cases, stop"),
]
for when, what in MOCK:
    print(when, "->", what)`,
          expectedOutput: "0:00 - 0:05 -> Read both problems, pick the DP state and recurrence out loud\n0:05 - 0:25 -> DP problem: code it, test the base cases and one trap\n0:25 - 0:40 -> Backtracking problem: code it, test n = 1 and the no-solution case\n0:40 - 0:45 -> Re-read both solutions, check edge cases, stop",
        },
      ],
    },
    {
      heading: "The two mock problems",
      text: `Problem 1 — DP: **house robber II**. Houses in a circle; robbing two adjacent houses triggers the alarm, and the first and last houses are adjacent. The state is the same as house robber — \`dp[i]\` is the best you can do from the first \`i\` houses — but the circle forces a split: solve it twice, once excluding the first house and once excluding the last, and take the better answer. If you recognise it as "house robber, run twice", you have the design in the first minute. Test it on \`[2, 3, 2]\` (answer 3) and \`[1, 2, 3, 1]\` (answer 4).

Problem 2 — backtracking: **permutations II**. Given a list that may contain duplicates, return all unique permutations. The state is the same as Day 15's permutations, plus one rule: skip a duplicate value when its previous identical twin has not been used yet in this branch. Test it on \`[1, 1, 2]\` (three permutations, not six) and \`[1, 2, 3]\` (six).

Alternatives if you have already done these: DP — word break (Day 43's second problem, solved fresh under time); backtracking — combination sum (choose numbers that sum to a target, reuse allowed). Either pair works — the point is one DP problem and one backtracking problem, both fresh, both timed.`,
      examples: [],
    },
    {
      heading: "The write-up: what to record, and the self-review",
      text: `Write the mock up immediately after the timer stops, while the decisions are fresh. The write-up has five parts:

1. **The problems**, in your own words — one line each.
2. **The design**: the state and recurrence you chose for the DP problem, and the prune-and-undo structure for the backtracking problem. Write them as the two sentences from Day 56, exactly as you said them aloud.
3. **The code**, as written under time — including the bugs, not a cleaned-up version. A write-up that hides the bugs is useless as a portfolio artifact; interviewers trust a candidate who can show a mistake and its fix.
4. **The tests**: which cases passed, which failed, and what the failures told you. Include the base cases and at least one trap case per problem.
5. **The self-review**: three honest lines — what you recognised fast, where you hesitated and why, and the one thing you will drill before the next mock. If you hesitated on the state, drill Day 56's map. If you hesitated on the undo step, drill N-queens. If you ran out of time, the fix is not speed — it is stating the two sentences before coding, which is faster than coding first and debugging later.

Deliverable: the Day 58 bank plus this write-up, kept together as portfolio artifact #3. The phase gate is the Day 57 exam at 80% and this mock completed — when both are done, Phase 3 is closed and Phase 4 (design) begins.`,
      examples: [],
    },
  ],
};
