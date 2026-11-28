import type { DayContent } from "../types";

/**
 * Interview Day 18 — Capstone 1, day 1: build the pattern library and take the mock.
 * Verified: see scripts/verify-content.mjs.
 */
export const iday18: DayContent = {
  day: 18,
  phase: 1,
  kind: "capstone",
  title: "Capstone 1 — array & string toolkit + timed mock",
  concept: "Tested pattern library, two medium problems in 45 minutes",
  minutes: 80,
  brief: `Capstone 1 — array & string toolkit + timed mock: a small tested library of the phase's patterns (two-sum, sliding window, stack, linked-list helpers) plus one timed 45-minute mock: two medium problems, think aloud, no hints. Portfolio artifact #1.

Acceptance criteria: the library collects the Day 1–15 challenge solutions, organised by pattern, each with its tests passing; the mock is two medium problems attempted in 45 minutes with no hints, thinking aloud; the mock is written up on Day 19.`,
  sections: [
    {
      heading: "What you are building today",
      text: `Capstone 1 is an array and string toolkit plus a timed mock: a small tested library of the phase's patterns — two-sum, sliding window, stack, linked-list helpers — plus one timed 45-minute mock with two medium problems, think aloud, no hints. This is portfolio artifact #1 — the first proof in the program that the patterns are usable under pressure, not just understood.

Today has two halves. First, the library: collect the challenge solutions from Days 1–15, organise them by pattern — one module per pattern, one test file — and run every test until the suite passes. Second, the mock: two medium problems in 45 minutes, no hints, thinking aloud the whole time.

Acceptance criteria: the library collects the Day 1–15 challenge solutions, organised by pattern, each with its tests passing; the mock is two medium problems attempted in 45 minutes with no hints, thinking aloud; the mock is written up tomorrow.`,
      examples: [
        {
          title: "The library's shape",
          code: String.raw`# toolkit/ — one module per pattern, one test file.
# toolkit/two_sum.py, toolkit/sliding_window.py,
# toolkit/stack.py, toolkit/linked_list.py, toolkit/binary_search.py
# toolkit/heaps.py, toolkit/backtracking.py
# tests/test_toolkit.py — every challenge test, collected.

modules = ["two_sum", "sliding_window", "stack", "linked_list",
           "binary_search", "heaps", "backtracking"]
for m in modules:
    print("toolkit/" + m + ".py")`,
          expectedOutput: "toolkit/two_sum.py\ntoolkit/sliding_window.py\ntoolkit/stack.py\ntoolkit/linked_list.py\ntoolkit/binary_search.py\ntoolkit/heaps.py\ntoolkit/backtracking.py",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `1. **Collect the library.** Copy each Day 1–15 challenge solution into its pattern module. Do not rewrite them — if a function still has a bug, the collected tests will find it, and that is the point.
2. **Run the collected tests.** Every test from Days 1–15 runs against the library. Fix what fails, in the library, until the suite is green.
3. **The mock.** Set a timer for 45 minutes. Two medium problems — pick from the phase: one sliding-window or heap problem and one binary-search-on-the-answer or backtracking problem. No hints, no AI, no notes beyond the pattern map. Think aloud: say the pattern first, then the plan, then the code.
4. **Stop at 45 minutes.** An unfinished mock is data, not failure — it tells you exactly where the time went, which is what tomorrow's write-up is for.`,
      examples: [],
    },
    {
      heading: "Mock rules",
      text: `The mock simulates a real interview loop, so the rules are the interview's rules. Think aloud from the first minute — silence is the one thing an interviewer cannot evaluate. Name the pattern before coding. State the complexity before running. Test with the sample input by hand, then with one edge case: empty input, a single element, duplicates.

Do not look anything up during the 45 minutes. If you get stuck for more than 10 minutes on one problem, write down where you are stuck, move to the second problem, and come back if time remains. A stuck candidate who moves on scores better than one who burns the whole round on one problem.`,
      examples: [],
    },
  ],
};
