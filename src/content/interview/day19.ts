import type { DayContent } from "../types";

/**
 * Interview Day 19 — Capstone 1, day 2: mock write-up.
 * Verified: see scripts/verify-content.mjs.
 */
export const iday19: DayContent = {
  day: 19,
  phase: 1,
  kind: "capstone",
  title: "Capstone 1 — array & string toolkit + timed mock",
  concept: "Mock write-up",
  minutes: 80,
  brief: `Capstone 1, day 2 — mock write-up: write up the timed mock from Day 18. For each of the two problems: the problem statement, the pattern you named and when you named it, your approach, where the time went, what you got wrong, and what you would do differently. End with the two weakest patterns from the phase and a drill plan for each.

Acceptance criteria: the write-up covers both problems honestly, including the stuck points; the library's test suite passes; the write-up names two weak patterns with a concrete drill for each.`,
  sections: [
    {
      heading: "What you are finishing today",
      text: `Capstone 1, day 2 is the mock write-up: write up the timed mock from Day 18. For each of the two problems — the problem statement, the pattern you named and when you named it, your approach, where the time went, what you got wrong, and what you would do differently. End with the two weakest patterns from the phase and a drill plan for each.

The write-up is the artifact. The mock itself is gone the moment the timer ends; what remains — and what a future you, or an interviewer, can learn from — is the honest account of it. The acceptance criteria: the write-up covers both problems honestly, including the stuck points; the library's test suite passes; the write-up names two weak patterns with a concrete drill for each.`,
      examples: [
        {
          title: "The write-up template",
          code: String.raw`sections = [
    "Problem 1: statement, pattern named, approach, time spent",
    "Problem 1: what went wrong, what I would change",
    "Problem 2: statement, pattern named, approach, time spent",
    "Problem 2: what went wrong, what I would change",
    "Weakest patterns: two, with a drill plan for each",
]
for i, s in enumerate(sections, start=1):
    print(i, s)`,
          expectedOutput: "1 Problem 1: statement, pattern named, approach, time spent\n2 Problem 1: what went wrong, what I would change\n3 Problem 2: statement, pattern named, approach, time spent\n4 Problem 2: what went wrong, what I would change\n5 Weakest patterns: two, with a drill plan for each",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `1. **Write the mock up while it is fresh.** Do it before anything else today — memory of where the time went fades fast. Be specific: "I spent 12 minutes on the window shrink because I moved the left pointer on every step" is useful; "the window was hard" is not.
2. **Score the pattern recognition.** For each problem, when did you name the pattern — in the first minute, after 10 minutes, or never? The first minute is the goal. If a pattern took 10 minutes to recognise, that pattern goes on the weak list.
3. **Name the two weakest patterns.** Pick the two patterns where the mock was slowest or least certain, and write a drill for each: three problems per pattern, timed, from the phase's problem set. Weak topics resurface as drills — that is the program's spaced repetition, working as designed.
4. **Verify the library.** Run the collected test suite one last time. The library plus the write-up is the capstone deliverable; both must be green and complete before Phase 2.`,
      examples: [],
    },
    {
      heading: "Phase gate",
      text: `The phase gate is the exam at 80% or above plus a completed capstone mock. If the library's tests pass, the mock was attempted in 45 minutes, and the write-up is honest about what went wrong, the gate is met and Phase 2 starts tomorrow with trees, graphs and heaps.

If something is not done, use the buffer day. The buffer is structural, not a failure: it exists so a missed step does not kill the program. Finish the write-up, run the tests, and then move on.`,
      examples: [],
    },
  ],
};
