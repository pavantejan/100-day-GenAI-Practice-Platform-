import type { DayContent } from "../types";

/**
 * GenAI Interview Day 58 — Capstone 3 — recorded full mock interview.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday58: DayContent = {
  day: 58,
  phase: 3,
  kind: "capstone",
  title: "Capstone 3 — recorded full mock interview",
  concept: "Recorded, self-graded",
  minutes: 80,
  brief: `Capstone 3 — recorded full mock interview: run the full 90-minute loop from day 45, on camera, with no AI help. Concepts, system design, a coding drill and an incident scenario, in that order, against the clock. Record it, then self-grade every section against the rubrics from days 41 to 45 and write down the three weakest answers.

Acceptance criteria: the full loop runs inside 90 minutes; the recording exists and is watchable end to end; every section has a rubric score; the three weakest answers are named in writing; the two-minute introduction from day 48 is delivered without notes.`,
  sections: [
    {
      heading: "What you are building today",
      text: `Capstone 3 is a recorded full mock interview: run the full 90-minute loop from day 45, on camera, with no AI help. Concepts, system design, a coding drill and an incident scenario, in that order, against the clock. Record it, then self-grade every section against the rubrics from days 41 to 45 and write down the three weakest answers.

Today is the performance day. Set up the camera, set the 90-minute timer, and run the loop exactly as a real interview would run it: no pausing to look things up, no second takes, no notes beyond a blank page. The two-minute introduction from day 48 opens the session, delivered without notes.

Acceptance criteria, written so they can be checked: the full loop runs inside 90 minutes; the recording exists and is watchable end to end; every section has a rubric score; the three weakest answers are named in writing; the two-minute introduction is delivered without notes.`,
      examples: [
        {
          title: "The capstone checklist",
          code: String.raw`sections = ["intro", "concepts", "design", "coding", "incident"]
print(len(sections), "sections, 90 minutes")`,
          expectedOutput: "5 sections, 90 minutes",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `Work in this order, and do not skip ahead.

1. Set up. Camera on, microphone checked, timer visible, blank page ready. Pick the four questions in advance — one concept question, one design question, one coding drill, one incident — and write them on the page.
2. Run the loop. 90 minutes, in order: introduction (2 minutes), concepts (20), design (25), coding (25), incident (15), questions for the interviewer (3). Speak your thinking aloud the whole way, the way day 52 drilled.
3. Self-grade immediately. Score every section against the day 41 to 45 rubrics while the session is fresh. Write the three weakest answers down, word for word as you remember them.

Stop at the end of milestone 3 with a recording, a full set of rubric scores, and three named weak answers. The review and the fixes are tomorrow.`,
      examples: [],
    },
    {
      heading: "What to deliver by the end of the day",
      text: `A recording of the full 90-minute mock, a one-page score sheet with a rubric score per section, and a written list of the three weakest answers.

Do not re-record to hide a weak answer, and do not edit the recording. The capstone is judged on honest grading, not on a flawless performance — a weak answer you can name is worth more than a perfect take you faked.`,
      examples: [],
    },
  ],
};
