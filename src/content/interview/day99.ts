import type { DayContent } from "../types";

export const iday99: DayContent = {
  day: 99,
  phase: 5,
  kind: "capstone",
  title: "Capstone 5 — full mock loop",
  concept: "Written self-review",
  minutes: 80,
  brief: `Capstone 5 — Full mock loop, written self-review. Yesterday you ran four rounds in one day: two coding, one design, one behavioural. Today you review them in writing, from the time log, not from memory.

For each round, write: what the problem was, how long each part took, where the time went, what worked, what broke, and the one thing you would change. Then write the loop-level verdict: which round was strongest and why, which was weakest and why, and the single drill that would fix the weakest round.

The self-review is the portfolio artifact. A candidate who can diagnose their own loop is a candidate who keeps improving after the program ends — and that is what the artifact proves.`,
  sections: [
    {
      heading: "Capstone 5 — written self-review of the full loop",
      text: `Yesterday you ran four rounds in one day: two coding, one design, one behavioural. Today you review them in writing, from the time log, not from memory.

For each round, write: what the problem was, how long each part took, where the time went, what worked, what broke, and the one thing you would change. Then write the loop-level verdict: which round was strongest and why, which was weakest and why, and the single drill that would fix the weakest round.

The self-review is the portfolio artifact. A candidate who can diagnose their own loop is a candidate who keeps improving after the program ends — and that is what the artifact proves. Write it from the log: memory flatters, the log does not.`,
      examples: [
        {
          title: "The review template, one round",
          code: String.raw`print("Problem: what was asked")
print("Time: clarifying / choosing / coding / debugging / recovering")
print("Worked: what went right")
print("Broke: what went wrong, and where the time went")
print("Change: the one thing to do differently next time")`,
          expectedOutput: "Problem: what was asked\nTime: clarifying / choosing / coding / debugging / recovering\nWorked: what went right\nBroke: what went wrong, and where the time went\nChange: the one thing to do differently next time",
        },
      ],
    },
    {
      heading: "How to grade each round honestly",
      text: `Grade each coding round on three things: did the code run, did you name the pattern before coding, and did you test the edge cases out loud? A round where the optimal solution never arrived but the brute force ran and the edges were named is a pass with a note, not a fail.

Grade the design round on order: requirements before API, API before storage, storage before scale, and one trade-off defended. Grade the behavioural round on time: every story under two minutes, ending on a result with a number.

Then the loop-level verdict. The strongest round tells you what to protect; the weakest tells you what to drill. Pick one drill — one, not five — that would fix the weakest round, and write it as tomorrow's first task. A review that ends with five action items ends with none.`,
      examples: [
      ],
    },
    {
      heading: "What to deliver, and what happens next",
      text: `Deliver one written page per round plus one page for the loop verdict — five pages total, in the same place you kept the time log. That is the portfolio artifact for Capstone 5, and the final deliverable of the 100-day program.

What happens next is Day 100: the final demo. Bring the five capstone artifacts — the pattern library, the graph library, the DP bank, the design write-ups, and this self-review — and demo the loop the way you would demo it to a hiring manager: what you built, what you can do now that you could not do on Day 1, and what you would still improve.

The program ends when you can say, with evidence, that you hold a 45-minute mock loop, think aloud, and recover from a wrong first approach. The self-review is that evidence, written down.`,
      examples: [
        {
          title: "Deliverable checklist",
          code: String.raw`print("Round 1 review: coding, Phases 1-2")
print("Round 2 review: coding, Phases 3-4")
print("Round 3 review: design")
print("Round 4 review: behavioural")
print("Loop verdict: strongest, weakest, one drill")`,
          expectedOutput: "Round 1 review: coding, Phases 1-2\nRound 2 review: coding, Phases 3-4\nRound 3 review: design\nRound 4 review: behavioural\nLoop verdict: strongest, weakest, one drill",
        },
      ],
    },
  ],
};
