import type { DayContent } from "../types";

/**
 * Day 79 — Capstone 4 — microservices migration plan.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday79: DayContent = {
  day: 79,
  phase: 4,
  kind: "capstone",
  title: "Capstone 4 \u2014 microservices migration plan",
  concept: "Cutover plan and the finished doc",
  minutes: 80,
  brief: `Capstone 4, day 2 — cutover plan and the finished doc: the per-step cutover runbooks are written, the rollback for each step is rehearsed on paper, and the migration plan is finished and presentable. The demo walks through the first extraction end to end: the boundary, the dual-write, the verification, and the switch.

Acceptance criteria: the cutover plan covers each extraction step with a rollback; the design doc is finished with the five steps and the estimation drills; the plan is presentable — a reviewer can follow it without asking for missing pieces.`,
  sections: [
    {
      heading: "What you are finishing today",
      text: `Capstone 4, day 2 — cutover plan and the finished doc: the per-step cutover runbooks are written, the rollback for each step is rehearsed on paper, and the migration plan is finished and presentable. The demo walks through the first extraction end to end: the boundary, the dual-write, the verification, and the switch.

Today is the proof day. Yesterday's plan made promises; today's cutover runbooks are what the team would actually follow at 2am. A rollback that exists only as a sentence is not a rollback — it is a hope, and the runbook is where it becomes a procedure.`,
      examples: [
        {
          title: "A cutover runbook, in five lines",
          code: String.raw`runbook = ["freeze writes to the old path",
           "drain in-flight requests",
           "switch traffic to the new service",
           "verify health, error rate and data parity",
           "rollback: switch traffic back, old path still live"]
for i, step in enumerate(runbook, 1):
    print(f"{i}. {step}")`,
          expectedOutput: "1. freeze writes to the old path\n2. drain in-flight requests\n3. switch traffic to the new service\n4. verify health, error rate and data parity\n5. rollback: switch traffic back, old path still live",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `Work in this order.

1. **Cutover runbooks.** One per extraction step: freeze, drain, switch, verify, rollback. Each step names who runs it, what they check, and the exact condition that triggers the rollback.
2. **Estimation drills.** Run the numbers in the doc: traffic per service after the split, storage per service, the cost of the extra infrastructure, and the migration's own timeline. If a number does not fit, say so and change the plan.
3. **Demo.** Walk the first extraction end to end for a reviewer: the boundary, the dual-write, the verification, the switch, and the rollback. The reviewer should be able to follow it without asking for a missing piece.

Stop when the doc is finished and the runbooks are written. The buffer day is for the demo and for fixing whatever the review found.`,
      examples: [],
    },
    {
      heading: "What to deliver by the end of the day",
      text: `A finished migration plan with cutover runbooks, a finished design doc with estimation drills, and a demo walkthrough of the first extraction. If a step has no rollback, the plan is not finished — write the rollback before you present it.`,
      examples: [],
    },
  ],
};
