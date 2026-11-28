import type { DayContent } from "../types";

/**
 * System Design Day 99 — Capstone 5 — full HLD write-up and diagram.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday99: DayContent = {
  day: 99,
  phase: 5,
  kind: "capstone",
  title: "Capstone 5 — full HLD write-up and diagram",
  concept: "Diagram, trade-offs and the finished doc",
  minutes: 80,
  brief: `Capstone 5, day 2 — diagram, trade-offs and the finished doc: finish the HLD write-up. Write the trade-offs section (at least three things given up and why), redraw the diagram against the finished text so every box is explained, and grade the whole document against the checklist below. Then present it: a five-minute walkthrough, out loud, as if to an interviewer.

Graded checklist: scale stated in numbers; hardest part in one sentence; every diagram component explained in the text; deep dive names failure modes and fixes; at least three trade-offs with reasons; eval or guardrail story present for the GenAI case; the document reads without the author in the room.`,
  sections: [
    {
      heading: "What you are finishing today",
      text: `Capstone 5, day 2 is diagram, trade-offs and the finished doc: finish the HLD write-up. Write the trade-offs section (at least three things given up and why), redraw the diagram against the finished text so every box is explained, and grade the whole document against the checklist below. Then present it: a five-minute walkthrough, out loud, as if to an interviewer.

Graded checklist: scale stated in numbers; hardest part in one sentence; every diagram component explained in the text; deep dive names failure modes and fixes; at least three trade-offs with reasons; eval or guardrail story present for the GenAI case; the document reads without the author in the room.

Yesterday drafted the doc; today proves it and presents it. The checklist is the judge — tick it honestly, and fix every unticked line before the walkthrough.`,
      examples: [
        {
          title: "The graded checklist, as data",
          code: String.raw`checklist = ["scale in numbers", "hardest part in one sentence", "every diagram box explained", "failure modes and fixes", "three trade-offs with reasons", "eval or guardrail story", "reads without the author"]
print("checklist items:", len(checklist))
for item in checklist:
    print("[ ]", item)`,
          expectedOutput: "checklist items: 7\n[ ] scale in numbers\n[ ] hardest part in one sentence\n[ ] every diagram box explained\n[ ] failure modes and fixes\n[ ] three trade-offs with reasons\n[ ] eval or guardrail story\n[ ] reads without the author",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `Work in this order.

1. **Trade-offs.** At least three, each with a reason: what you gave up, what you got, and what would change the decision. A trade-off without a reason is a shrug.
2. **Diagram against text.** Redraw the diagram from the finished text, not from memory. Every box must appear in the text, and every component in the text must appear as a box. Delete the orphans on both sides.
3. **Grade it.** Walk the checklist line by line and tick honestly. An unticked line is work, not a judgement — fix it, then tick it.
4. **Present it.** Five minutes, out loud, as if to an interviewer: the scale, the hardest part, the deep dive, the trade-offs. Record it if you can; the recording is the artifact that shows the design and the communication together.`,
      examples: [],
    },
    {
      heading: "What to deliver by the end of the day",
      text: `The finished HLD document with the diagram, the trade-offs section, and the fully ticked checklist — plus the five-minute walkthrough, recorded or written up so it can be shown. That is the capstone, and that is the end of the System Design module: 100 days, five phases, five capstones, and one document that proves the hundred days are still there when you need them.`,
      examples: [],
    },
  ],
};
