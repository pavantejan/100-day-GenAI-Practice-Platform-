import type { DayContent } from "../types";

/**
 * Interview Day 39 — Capstone 2, day 2: the timed mock and write-up.
 * Capstone day: brief + guiding sections, no challenge, no bug hunt,
 * no quiz, per the frozen spec.
 */
export const iday39: DayContent = {
  day: 39,
  phase: 2,
  kind: "capstone",
  title: "Capstone 2 — graph library + timed mock",
  concept: "Mock write-up",
  minutes: 80,
  brief: `Sit the timed 45-minute mock — one graph problem, one heap problem, no AI help — then write it up: what you solved, where you got stuck, which tool you reached for first and whether it was the right one. The write-up turns one mock into a diagnosis for the next phase.`,
  sections: [
    {
      heading: "The mock: 45 minutes, two problems, no help",
      text: `Sit the timed 45-minute mock — one graph problem, one heap problem, no AI help — then write it up: what you solved, where you got stuck, which tool you reached for first and whether it was the right one. The write-up turns one mock into a diagnosis for the next phase.

Set a timer for 45 minutes and work the two problems you picked yesterday, in order: the graph problem first, then the heap problem. No AI help, no solutions, no notes from Days 21–36 — the point is to find out what you can do cold, under pressure, because that is what an interview measures.

Work the way the phase taught you to work. For each problem, before writing code: name the question in one sentence, pick the tool from the Day 36 map and say why, state the time and space complexity out loud. Then write the code, and test the edges: empty input, a single node, a cycle where one is possible, a tie where one is possible. If you get stuck for more than ten minutes on one problem, write down where you are stuck, move to the other problem, and come back — a stuck ten minutes is the most expensive thing in a timed round.

When the timer ends, stop coding. A half-finished solution with a clear write-up is worth more than a finished one with no reflection.`,
      examples: [],
    },
    {
      heading: "The write-up: turn the mock into a diagnosis",
      text: `Write the mock up in your own notes, under these five headings. Be honest — the write-up is for you, and flattering it wastes the diagnosis.

**1. What happened.** Which problem did you solve, which did you not, and how far did you get on each? Times per problem, not just the total.

**2. First tool reached for.** For each problem, which tool did you pick first — BFS, DFS, Dijkstra, union-find, topological sort, heap — and was it the right one? If you switched tools mid-problem, say when and why.

**3. Where you got stuck.** The exact moment: was it picking the tool, the edge cases, the implementation detail (a heap tiebreaker, a visited set, a bounds check)? Name it precisely; "I got stuck on graphs" is not a diagnosis.

**4. What the library gave you.** Did you reuse anything from \`graphlib.py\`, or did you rewrite from scratch under pressure? If you rewrote, which function should you have imported — that is a gap in how you think about your own tools.

**5. The next drill.** One concrete thing to practise before Phase 3, drawn from sections 2–3: a named problem type, not a vague topic. For example, "Dijkstra where the cheapest path is not the fewest edges" or "DFS cycle checks on diamonds".

Keep the write-up with the library. Together they are portfolio artifact #2: the code proves you can build the tools, and the write-up proves you know when to reach for them.`,
      examples: [],
    },
    {
      heading: "What to deliver, and what Phase 3 needs from you",
      text: `By the end of today, deliver two things:

1. **The mock write-up** — the five headings above, filled in honestly, kept with \`graphlib.py\` and \`test_graphlib.py\`.
2. **One named drill for Phase 3** — the single weakest moment from the mock, turned into a concrete practice item. Phase 3 is dynamic programming; the graph tools do not go away, they become the substrate — DP on trees (Day 49) is the diameter pair-DP with values, and state-machine DP is Dijkstra's relaxation with a different cost.

Day 40 is a buffer: catch up on anything unfinished, demo the library to yourself out loud, and rest. Phase 3 starts on Day 41.`,
      examples: [],
    },
  ],
};
