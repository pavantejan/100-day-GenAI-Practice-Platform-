import type { DayContent } from "../types";

/**
 * Interview Day 79 — Capstone 4, day 2: mock write-up.
 * Capstone day: brief + guiding sections, 1 TryIt self-score,
 * no challenge, bug hunt or quiz.
 */
export const iday79: DayContent = {
  day: 79,
  phase: 4,
  kind: "capstone",
  title: "Capstone 4 — design-heavy mock loop",
  concept: "Mock write-up",
  minutes: 80,
  brief: `Capstone 4 — design-heavy mock loop, day 2: the mock write-up. Write up both design rounds from yesterday — the LRU-based cache service and the rate limiter — plus the timed mock: the prompt, the structure you chose and its invariant, the operations you walked through, the edges you named, where you got stuck, and what you would change. Portfolio artifact #4: two design write-ups plus the core data structures, tested.`,
  sections: [
    {
      heading: "The write-up: what happened in each round",
      text: `Today is the mock write-up for the design-heavy mock loop: write up both design rounds from yesterday — the LRU-based cache service and the rate limiter — plus the timed mock. The write-up is the artifact, not the afterthought: it is what a hiring loop actually reads, and it is portfolio artifact #4 alongside the tested core data structures.

For each round, write four things. The prompt, in one sentence, as you understood it after clarifying. The structure you chose and its invariant — the sentence you said before writing code. The operations you walked through, and the edges you named: capacity, expiry, concurrency, what breaks at scale. And where you got stuck: the minute you lost, the question you could not answer, the trade-off you waved past.

Be specific about the stuck points. "I forgot the capacity cap on the token bucket" is a write-up; "the rate limiter was hard" is not. Each stuck point becomes a drill for Phase 5: one bug hunt, one flashcard, one retry.`,
      examples: [],
    },
    {
      heading: "Grading yourself, honestly",
      text: `Score each round out of 10 on four axes, and write one line of evidence for each score. Structure: did you name the right structure first, before the boxes? Invariant: did you state it before coding? Operations: did you walk get, put, refill or lookup without prompting? Edges: did you name capacity, expiry, concurrency and scale unprompted?

A 10 means the interviewer did not have to prompt you. A 7 means you got there with one nudge. Below 7 means the structure is not yet yours — go back to its day, re-run the bug hunt, and redo the round tomorrow. The gate for this capstone is an honest average of 7 across both rounds plus the timed mock completed; a failed gate is a remediation day, not a restart.

Then demo the artifact: the two write-ups, the tested LRU cache and token bucket, and the one-line invariant for each. That is what the Day 80 buffer demo shows.`,
      examples: [
        {
          title: "A self-score that cannot lie",
          code: String.raw`scores = {
    "round 1 (cache service)": {"structure": 8, "invariant": 9, "operations": 7, "edges": 6},
    "round 2 (rate limiter)": {"structure": 9, "invariant": 8, "operations": 8, "edges": 7},
}

for round_name, axes in scores.items():
    total = sum(axes.values())
    print(round_name, "->", total, "/ 40, average", total / 4)`,
          expectedOutput: "round 1 (cache service) -> 30 / 40, average 7.5\nround 2 (rate limiter) -> 32 / 40, average 8.0",
        },
      ],
    },
    {
      heading: "What to carry into Phase 5",
      text: `Phase 5 is mock loops, not new patterns — so what you carry forward is the list of stuck points, not new material. Three things leave this capstone with you: the design-round map from Day 76, now annotated with the two rounds you actually did; the invariant list from the phase's bug hunts, which is the fastest revision sheet you own; and the two tested structures, LRU cache and token bucket, which are the most likely code to be asked for in a design-flavoured coding round.

File the write-ups where you can find them in a month. The mock loop in Phase 5 will ask for the same two structures again, and the difference between then and now should be visible in the scores: fewer prompts, faster invariants, edges named before the interviewer asks.`,
      examples: [],
    },
  ],
};
