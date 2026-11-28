import type { DayContent } from "../types";

export const iday98: DayContent = {
  day: 98,
  phase: 5,
  kind: "capstone",
  title: "Capstone 5 — full mock loop",
  concept: "Four rounds in one day: two coding, one design, one behavioural",
  minutes: 80,
  brief: `Capstone 5 — Full mock loop. Four rounds in one day: two coding, one design, one behavioural. Timed, with a written self-review afterwards (Day 99). This is the final portfolio artifact of the program, and the strongest interview asset it produces.

Round 1 — coding, 45 minutes: one medium problem from Phases 1-2, think aloud, no hints.
Round 2 — coding, 45 minutes: one medium problem from Phases 3-4, think aloud, no hints.
Round 3 — design, 45 minutes: design a cache service or a rate limiter, requirements first, then API, storage, and scale.
Round 4 — behavioural, 45 minutes: three STAR stories from your real work, two minutes each, with a number in the result where you have one.

Between rounds: 10 minutes of reset. When a round ends, it is over — stand up, water, no replay. The loop is graded as a whole: a strong finish counts, and recovery from a bad round counts more than the bad round itself.`,
  sections: [
    {
      heading: "Capstone 5 — full mock loop: four rounds in one day",
      text: `Capstone 5 is the full mock loop: four rounds in one day — two coding, one design, one behavioural — timed, with a written self-review afterwards on Day 99. This is the final portfolio artifact of the program, and the strongest interview asset it produces.

Round 1 is coding, 45 minutes: one medium problem from Phases 1-2, think aloud, no hints. Round 2 is coding, 45 minutes: one medium problem from Phases 3-4, think aloud, no hints. Round 3 is design, 45 minutes: design a cache service or a rate limiter, requirements first, then API, storage, and scale. Round 4 is behavioural, 45 minutes: three STAR stories from your real work, two minutes each, with a number in the result where you have one.

Between rounds: 10 minutes of reset. When a round ends, it is over — stand up, water, no replay. The loop is graded as a whole: a strong finish counts, and recovery from a bad round counts more than the bad round itself.`,
      examples: [
        {
          title: "The loop at a glance",
          code: String.raw`print("Round 1: coding, Phases 1-2 — 45 min")
print("Reset: 10 min")
print("Round 2: coding, Phases 3-4 — 45 min")
print("Reset: 10 min")
print("Round 3: design — 45 min")
print("Reset: 10 min")
print("Round 4: behavioural — 45 min")`,
          expectedOutput: "Round 1: coding, Phases 1-2 \u2014 45 min\nReset: 10 min\nRound 2: coding, Phases 3-4 \u2014 45 min\nReset: 10 min\nRound 3: design \u2014 45 min\nReset: 10 min\nRound 4: behavioural \u2014 45 min",
        },
      ],
    },
    {
      heading: "Milestones: what to deliver in each round",
      text: `Round 1 and 2: a working solution with tests, talked through out loud — restate, example, brute force, better approach, code, edge cases. A round counts as delivered when the code runs and the edge cases were named out loud, even if the optimal solution did not arrive.

Round 3: a design write-up in the order requirements, API, storage, scale, with one trade-off stated and defended. The write-up is the deliverable — a page of notes, not a diagram.

Round 4: three STAR stories, each under two minutes, each ending on a result with a number. Record them if you can — listening back is the fastest way to hear the rambling.

Keep a time log for every round: minutes spent clarifying, choosing, coding, debugging, and recovering. The log is the raw material for tomorrow's self-review, and without it the review is guesswork.`,
      examples: [
      ],
    },
    {
      heading: "Before you start: the setup checklist",
      text: `Set up the day before the first round starts. Timer visible, not on your phone where messages can interrupt. A blank page for the time log. The four round briefs written down — problem names for the coding rounds, design topic, and the three story prompts for the behavioural round.

Agree the rules with your mock partner, or write them down for yourself: no hints, no peeking at solutions, no pausing the timer, and the reset between rounds is real — ten minutes away from the problem, not ten minutes of extra coding. A loop run with soft rules is not a loop; it is practice, and you have already done the practice.

Start round 1 at your strongest pattern. That decision was made on Day 96 — today you follow the plan, not re-decide it.`,
      examples: [
        {
          title: "Setup checklist",
          code: String.raw`print("Timer visible, phone on silent")
print("Blank page for the time log")
print("Four round briefs written down")
print("Rules agreed: no hints, no pausing the timer")
print("Start at your strongest pattern")`,
          expectedOutput: "Timer visible, phone on silent\nBlank page for the time log\nFour round briefs written down\nRules agreed: no hints, no pausing the timer\nStart at your strongest pattern",
        },
      ],
    },
  ],
};
