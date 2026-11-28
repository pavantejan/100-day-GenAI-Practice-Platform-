import type { DayContent } from "./types";

/** Day 39 — Capstone 2 — production RAG API. */
export const day39: DayContent = {
  day: 39,
  phase: 2,
  kind: "capstone",
  title: "Capstone 2 — production RAG API",
  concept: "Measured precision, recall and faithfulness",
  minutes: 80,
  brief: `Capstone 2 — Production RAG API (measure and report day).

Finish Capstone 2: run the golden set through the eval harness, measure precision, recall and faithfulness, and report the numbers in the README. Diagnose the failures with the Day 30 taxonomy, fix the biggest one, and re-measure. Record a demo of the API answering questions with citations.

Deliverables: the measured metrics (precision, recall, faithfulness — numbers, not vibes), the failure analysis, the README with the numbers, and a recorded demo. Phase gate: exam >= 80% plus these metrics reported.`,
  sections: [
    {
      heading: "Capstone 2 — production RAG API: measure, report, demo",
      text: `Finish Capstone 2: run the golden set through the eval harness, measure precision, recall and faithfulness, and report the numbers in the README. Diagnose the failures with the Day 30 taxonomy, fix the biggest one, and re-measure. Record a demo of the API answering questions with citations.

Today is measurement day. Run GET /eval on the frozen golden set and write down the three numbers: precision, recall and faithfulness. Do not tune the system to the eval set — tune on the aggregate score, and record every change you make between runs so the improvement is attributable.

Then classify the failures. For each wrong answer, name the root cause from the Day 30 taxonomy — retrieval, chunking, query, generation or evaluation — and count them. The biggest bucket is the next fix; fix one thing, re-run the eval, and record the before and after.`,
      examples: [
        {
          title: "Measure, diagnose, fix, re-measure",
          code: String.raw`runs = ["baseline: P=0.62 R=0.55 F=0.80", "after fix: P=0.71 R=0.68 F=0.85"]
for run in runs:
    print(run)`,
          expectedOutput: "baseline: P=0.62 R=0.55 F=0.80\nafter fix: P=0.71 R=0.68 F=0.85",
        },
      ],
    },
    {
      heading: "What to deliver",
      text: `Deliverables: the measured metrics (precision, recall, faithfulness — numbers, not vibes), the failure analysis with counts by root cause, the README with the numbers and the architecture, and a recorded demo of the API answering questions with citations.

The phase gate is exam ≥ 80% plus these metrics reported. A mediocre metric, honestly reported with a diagnosis, passes the gate; a good metric with no measurement does not.

When the demo is recorded and the README carries the numbers, Capstone 2 is done — portfolio artifact #2, and the system that Capstone 4's eval suite will be run against.`,
      examples: [
      ],
    },
  ],
};
