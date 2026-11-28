import type { DayContent } from "./types";

export const day79: DayContent = {
  day: 79,
  phase: 4,
  kind: "capstone",
  title: "Capstone 4 — eval and safety suite, LoRA fine-tune",
  concept: "Metrics report",
  minutes: 80,
  brief: `Capstone 4 — eval and safety suite, LoRA fine-tune.

Finish and report. Run the full eval suite on the base model and on the LoRA fine-tuned model: target metrics, guard metrics, and the red-team set. Write the before-and-after metrics report with the verdict — ship, iterate, or roll back — and the numbers behind it.

Deliverables: the metrics report (setup, target deltas, guard regression check, verdict), the updated red-team break-rate report after the guardrails, and a recorded demo of the suite going green on Capstone 2.`,
  sections: [
    {
      heading: "Capstone 4 — eval and safety suite, LoRA fine-tune",
      text: `Finish and report. Run the full eval suite on the base model and on the LoRA fine-tuned model: target metrics, guard metrics, and the red-team set. Write the before-and-after metrics report with the verdict — ship, iterate, or roll back — and the numbers behind it.

Deliverables: the metrics report (setup, target deltas, guard regression check, verdict), the updated red-team break-rate report after the guardrails, and a recorded demo of the suite going green on Capstone 2.`,
      examples: [
        {
          title: "The metrics report, computed",
          code: String.raw`before = {"accuracy": 0.62, "format_ok": 0.71, "general": 0.85}
after = {"accuracy": 0.68, "format_ok": 0.97, "general": 0.83}
for key in before:
    print(key, before[key], "->", after[key],
          "delta", round(after[key] - before[key], 2))
print("guard check:", "PASS" if before["general"] - after["general"] <= 0.02 else "FAIL")`,
          expectedOutput: "accuracy 0.62 -> 0.68 delta 0.06\nformat_ok 0.71 -> 0.97 delta 0.26\ngeneral 0.85 -> 0.83 delta -0.02\nguard check: FAIL",
        },
      ],
    },
    {
      heading: "Milestone 3 — measure, then write the report",
      text: `Run the full suite twice: once on the base model, once on the fine-tuned model, on the same golden set and the same red-team set. Same data, same thresholds, same scoring — the only thing that changes is the model. That is what makes the comparison honest.

Write the report in four parts. Setup: base model, adapter rank and alpha, dataset version, training steps. Target metrics: the deltas on the task the fine-tune was for, against the thresholds you set before training. Guard metrics: general knowledge and safety, with the regression check at the two-point threshold. Verdict: ship, iterate, or roll back — with the numbers that justify it.

Then re-run the red-team set with the guardrails in place and record the break rate per category, before and after. A guardrail that fixes the PII category but breaks the safe prompts has not fixed anything — the safe category must stay at zero breaks.`,
      examples: [
      ],
    },
    {
      heading: "Milestone 4 — the demo",
      text: `Record the demo for Day 80. Three scenes, no more. First, the suite going green on Capstone 2: one command, the metrics, the verdict. Second, the red-team set before and after the guardrails — the break-rate table, per category. Third, the fine-tune report: the before-and-after numbers and the verdict.

Keep the demo under five minutes and narrate the numbers, not the code. The audience is a hiring manager, not a code reviewer: what the suite proves, what the guardrails fixed, and what the fine-tune changed, each with a number. The harness, the adapter, and the report are the portfolio artifact — the demo is how someone finds out they exist.`,
      examples: [
      ],
    },
  ],
};
