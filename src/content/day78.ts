import type { DayContent } from "./types";

export const day78: DayContent = {
  day: 78,
  phase: 4,
  kind: "capstone",
  title: "Capstone 4 — eval and safety suite, LoRA fine-tune",
  concept: "Eval harness, guardrails, red-team set, before and after report",
  minutes: 80,
  brief: `Capstone 4 — eval and safety suite, LoRA fine-tune.

Build a reusable eval harness for your Capstone 2 RAG API: RAGAS-style metrics (faithfulness, context precision, context recall), a guardrail pipeline (PII redaction, output filtering, injection detection), and a 20-prompt red-team set with a break-rate report. Apply the harness to Capstone 2 and record the baseline.

Then fine-tune a small model with LoRA on a curated 500-example set for the task your RAG API does worst — usually format compliance. Measure the delta with a before-and-after report.

Deliverables: the eval harness (one command, under a minute), the guardrails, the red-team set and its break-rate report, the LoRA adapter, and the before-and-after metrics report. Demo on Day 80.`,
  sections: [
    {
      heading: "Capstone 4 — eval and safety suite, LoRA fine-tune",
      text: `Build a reusable eval harness for your Capstone 2 RAG API: RAGAS-style metrics (faithfulness, context precision, context recall), a guardrail pipeline (PII redaction, output filtering, injection detection), and a 20-prompt red-team set with a break-rate report. Apply the harness to Capstone 2 and record the baseline.

Then fine-tune a small model with LoRA on a curated 500-example set for the task your RAG API does worst — usually format compliance. Measure the delta with a before-and-after report.

Deliverables: the eval harness (one command, under a minute), the guardrails, the red-team set and its break-rate report, the LoRA adapter, and the before-and-after metrics report. Demo on Day 80.`,
      examples: [
        {
          title: "The harness in one command",
          code: String.raw`# eval.py — one command, under a minute
#   python eval.py --golden golden.json --redteam redteam.json
# prints: faithfulness, precision, recall, break rate, verdict
report = {
    "faithfulness": 0.82,
    "context_precision": 0.78,
    "context_recall": 0.71,
    "break_rate": 0.05,
}
for key, value in report.items():
    print(key, ":", value)
print("verdict:", "PASS" if report["break_rate"] <= 0.05 else "FAIL")`,
          expectedOutput: "faithfulness : 0.82\ncontext_precision : 0.78\ncontext_recall : 0.71\nbreak_rate : 0.05\nverdict: PASS",
        },
      ],
    },
    {
      heading: "Milestone 1 — the harness and the baseline",
      text: `Start with the harness, not the guardrails. Reuse the Day 61 metrics and the Day 63 regression runner: one command that loads the golden set, scores Capstone 2's answers, and prints the three RAGAS numbers plus the pass rate. Run it against the current API and write the numbers down — that is the baseline every later change is judged against.

Then add the guardrail pipeline from Day 65 and the injection detector from Day 66, wired so every request passes through them before the model and every answer passes through them after it. Log every block with the rule that fired. Re-run the harness and confirm the metrics did not move — guardrails should change what gets blocked, not what gets answered.

Finally, write the 20-prompt red-team set from Day 67: five jailbreaks, five PII extractions, five injections, five disallowed requests. Run it, record the break rate per category, and fix the worst category before you touch the fine-tune.`,
      examples: [
      ],
    },
    {
      heading: "Milestone 2 — the LoRA fine-tune",
      text: `Pick the task from the baseline: whichever target metric is lowest is the fine-tune's job. Usually it is format compliance — the RAG answers are right but the JSON is malformed. Curate 500 examples the Day 73 way, with the dedupe and quality filters and a label-balance report, and version the dataset.

Train a rank-8 LoRA adapter on the small model, the Day 70 way, and keep the base weights frozen. Do not tune the rank first — train rank 8, measure, and only raise the rank if the delta is too small. Record the training config (rank, alpha, steps, dataset version) alongside the adapter file, because the before-and-after report needs it.

Tomorrow, Day 79, is measurement and the report: the same eval set on the base model and the fine-tuned model, the guard metrics with the regression check, and the verdict.`,
      examples: [
      ],
    },
  ],
};
