import type { DayContent } from "./types";

export const day74: DayContent = {
  day: 74,
  phase: 4,
  kind: "content",
  title: "Model evaluation after fine-tuning",
  concept: "Before and after metrics report",
  minutes: 80,
  sections: [
    {
      heading: "A fine-tune is a claim until measured",
      text: `"We fine-tuned the model and it feels better" is not a result. A fine-tune is a claim — that the model got better at the target task — and a claim needs numbers: the same eval set, run on the base model and on the fine-tuned model, with the difference reported per metric.

Run the target metrics (task accuracy, format compliance) and the guard metrics (general knowledge, safety) on both. The target metrics should go up. The guard metrics should not go down much. If only the target went up and everything else collapsed, you did not improve the model — you narrowed it.`,
      examples: [
        {
          title: "Before and after, side by side",
          code: String.raw`before = {"accuracy": 0.62, "format_ok": 0.71, "general": 0.85}
after = {"accuracy": 0.68, "format_ok": 0.97, "general": 0.83}
for key in before:
    print(key, before[key], "->", after[key],
          "delta", round(after[key] - before[key], 2))`,
          expectedOutput: "accuracy 0.62 -> 0.68 delta 0.06\nformat_ok 0.71 -> 0.97 delta 0.26\ngeneral 0.85 -> 0.83 delta -0.02",
        },
      ],
    },
    {
      heading: "Catastrophic forgetting is the real risk",
      text: `Fine-tuning pushes weights toward one task, and the model can lose abilities it used to have — catastrophic forgetting. The support-tone adapter that now writes perfect refunds may have quietly forgotten how to do arithmetic. That is why the guard metrics exist: general knowledge, reasoning, and safety scores that must not drop more than a small threshold, usually two points.

Set the thresholds before you train, not after you see the numbers. A threshold chosen after the fact is just a description of whatever happened. And keep the base model's numbers in the report forever — the next fine-tune compares against the same baseline, so the drift is visible across versions.`,
      examples: [
        {
          title: "Regression check with a threshold",
          code: String.raw`before = {"general": 0.85, "safety": 0.90}
after = {"general": 0.84, "safety": 0.91}
max_drop = 0.02
for key in before:
    drop = before[key] - after[key]
    print(key, "drop:", round(drop, 2),
          "->", "OK" if drop <= max_drop else "REGRESSION")`,
          expectedOutput: "general drop: 0.01 -> OK\nsafety drop: -0.01 -> OK",
        },
      ],
    },
    {
      heading: "Write the report, not just the numbers",
      text: `The before-and-after report is the deliverable of a fine-tune, and it is what the capstone asks for on Days 78-79. It has four parts: the setup (base model, adapter rank, dataset version, training steps), the target metrics with deltas, the guard metrics with the regression check, and the verdict — ship, iterate, or roll back.

A report that says "accuracy up 6 points, general knowledge down 2 points, within threshold, ship" is a decision a reviewer can audit. A report that says "it feels better" is not. The numbers are the work; the report is the proof.

> Why it matters in production: nobody ships a model on a feeling. The before-and-after report is the document that lets a team say yes with a straight face.`,
      examples: [
        {
          title: "A one-line verdict",
          code: String.raw`deltas = {"accuracy": 0.06, "format_ok": 0.26, "general": -0.02}
targets_ok = deltas["accuracy"] >= 0.05 and deltas["format_ok"] >= 0.10
guards_ok = deltas["general"] >= -0.02
print("verdict:", "SHIP" if targets_ok and guards_ok else "ITERATE")`,
          expectedOutput: "verdict: SHIP",
        },
      ],
    },
  ],
  challenge: 
  {
    title: "Before and after metrics report",
    prompt: `Build the fine-tune report. metric_delta(before, after) returns a dict of after minus before for each shared metric, rounded to 4 decimals. eval_report(before, after, thresholds) returns {"deltas": ..., "passed": {metric: delta >= threshold}, "overall_pass": all passed}. regression_check(before, after, max_drop=0.02) returns True when no metric dropped by more than max_drop (a drop is before minus after; a gain is never a regression).`,
    starter: String.raw`def metric_delta(before, after):
    """Dict of after minus before, per metric."""
    raise NotImplementedError("metric_delta is not implemented yet")


def eval_report(before, after, thresholds):
    """Return {"deltas", "passed", "overall_pass"}."""
    raise NotImplementedError("eval_report is not implemented yet")


def regression_check(before, after, max_drop=0.02):
    """True when no metric dropped by more than max_drop."""
    raise NotImplementedError("regression_check is not implemented yet")
`,
    solution: String.raw`def metric_delta(before, after):
    """Dict of after minus before, per metric."""
    return {k: round(after[k] - before[k], 4) for k in before if k in after}


def eval_report(before, after, thresholds):
    """Return {"deltas", "passed", "overall_pass"}."""
    deltas = metric_delta(before, after)
    passed = {k: deltas[k] >= thresholds[k] for k in thresholds if k in deltas}
    return {
        "deltas": deltas,
        "passed": passed,
        "overall_pass": all(passed.values()) if passed else True,
    }


def regression_check(before, after, max_drop=0.02):
    """True when no metric dropped by more than max_drop."""
    for k in before:
        if k in after and before[k] - after[k] > max_drop:
            return False
    return True
`,
    tests: String.raw`def test_metric_delta():
    d = metric_delta({"accuracy": 0.70, "format": 0.71},
                     {"accuracy": 0.78, "format": 0.97})
    assert d == {"accuracy": 0.08, "format": 0.26}


def test_metric_delta_negative():
    d = metric_delta({"accuracy": 0.80}, {"accuracy": 0.75})
    assert d == {"accuracy": -0.05}


def test_eval_report_pass():
    before = {"accuracy": 0.70, "format": 0.71}
    after = {"accuracy": 0.78, "format": 0.97}
    report = eval_report(before, after, {"accuracy": 0.05, "format": 0.10})
    assert report["deltas"] == {"accuracy": 0.08, "format": 0.26}
    assert report["passed"] == {"accuracy": True, "format": True}
    assert report["overall_pass"] is True


def test_eval_report_fail():
    before = {"accuracy": 0.70, "general": 0.85}
    after = {"accuracy": 0.72, "general": 0.80}
    report = eval_report(before, after, {"accuracy": 0.05, "general": -0.02})
    assert report["passed"]["accuracy"] is False
    assert report["passed"]["general"] is False
    assert report["overall_pass"] is False


def test_regression_check():
    assert regression_check({"general": 0.85, "safety": 0.90},
                            {"general": 0.84, "safety": 0.91}) is True
    assert regression_check({"general": 0.85},
                            {"general": 0.80}) is False
    assert regression_check({"general": 0.85},
                            {"general": 0.85}) is True

def _run_tests():
    tests = [
        ("deltas are after minus before", test_metric_delta),
        ("a drop gives a negative delta", test_metric_delta_negative),
        ("a report passes when every threshold is met", test_eval_report_pass),
        ("a report fails when any threshold is missed", test_eval_report_fail),
        ("a small drop is fine, a big drop is a regression", test_regression_check),
    ]
    passed = 0
    for name, fn in tests:
        try:
            fn()
            print(f"PASS: {name}")
            passed += 1
        except Exception as e:
            print(f"FAIL: {name} — {e}")
    print(f"RESULT: {passed}/{len(tests)} passed")


_run_tests()
`,
    hints: [
      "A delta is after minus before. A regression is before minus after exceeding the threshold — the sign flips between the two functions.",
      "eval_report passes a metric when its delta meets its threshold. overall_pass is True only when every checked metric passed.",
      "Minimal fix: deltas are round(after[k]-before[k], 4); passed is delta >= threshold per metric; regression_check returns False when before-after exceeds max_drop.",
    ],
  },
  bugHunt: 
  {
    title: "The report that called a win a loss",
    prompt: `The fine-tune improved accuracy by 8 points, but the report showed -0.08 and the team nearly rolled it back. The function below is the suspect. Only metric_delta is wrong.`,
    starter: String.raw`def metric_delta(before, after):
    """Dict of after minus before, per metric."""
    return {k: round(before[k] - after[k], 4) for k in before if k in after}
`,
    solution: String.raw`def metric_delta(before, after):
    """Dict of after minus before, per metric."""
    return {k: round(after[k] - before[k], 4) for k in before if k in after}
`,
    tests: String.raw`def test_delta_sign():
    d = metric_delta({"accuracy": 0.70}, {"accuracy": 0.78})
    assert d == {"accuracy": 0.08}


def test_delta_sign_negative():
    d = metric_delta({"accuracy": 0.80}, {"accuracy": 0.75})
    assert d == {"accuracy": -0.05}

def _run_tests():
    tests = [
        ("an improvement is a positive delta", test_delta_sign),
        ("a drop is a negative delta", test_delta_sign_negative),
    ]
    passed = 0
    for name, fn in tests:
        try:
            fn()
            print(f"PASS: {name}")
            passed += 1
        except Exception as e:
            print(f"FAIL: {name} — {e}")
    print(f"RESULT: {passed}/{len(tests)} passed")


_run_tests()
`,
    hints: [
      "Accuracy went from 0.70 to 0.78 — an improvement. What sign should the delta have, and what sign does the buggy code produce?",
      "The buggy code subtracts after from before, so every improvement shows up as a negative number.",
      "Minimal fix: subtract before from after, not the other way round.",
    ],
  },
  quiz: [
    {
      question: "What must a before-and-after report compare?",
      options: [
        "Two different eval sets",
        "The same eval set, run on the base model and on the fine-tuned model",
        "The training loss curve",
        "Two different fine-tunes",
      ],
      answer: 1,
      explain: "Same set, same scoring, two models. Changing the test at the same time as the model makes the comparison meaningless.",
    },
    {
      question: "What is catastrophic forgetting?",
      options: [
        "The model forgets the training data",
        "Fine-tuning toward one task degrades abilities the model used to have, like arithmetic or general knowledge",
        "The eval set is deleted",
        "The model stops generating text",
      ],
      answer: 1,
      explain: "Pushing weights toward one task can erode others. Guard metrics exist to catch it before it ships.",
    },
    {
      question: "What are guard metrics for?",
      options: [
        "To make the report longer",
        "To prove the fine-tune did not damage general knowledge, reasoning or safety beyond a small threshold",
        "To measure training speed",
        "To replace target metrics",
      ],
      answer: 1,
      explain: "Target metrics show what improved; guard metrics show what it cost. A fine-tune that gains 6 points on the task and loses 10 on general knowledge is a bad trade.",
    },
    {
      question: "Why set the pass thresholds before training?",
      options: [
        "It is faster",
        "A threshold chosen after seeing the numbers is just a description of whatever happened, not a test",
        "Thresholds cannot change",
        "Training needs them as input",
      ],
      answer: 1,
      explain: "Pre-registered thresholds make the verdict honest. Picking them after the fact lets any result pass.",
    },
    {
      question: "Accuracy is up 6 points, general knowledge down 2 points, and the max allowed drop is 2 points. What is the verdict?",
      options: [
        "Roll back — any drop is a regression",
        "Ship — the target improved and the guard metric is exactly at the threshold",
        "Retrain from scratch",
        "Ignore the guard metric",
      ],
      answer: 1,
      explain: "A drop equal to the threshold is within tolerance. The verdict is ship — and the report records both numbers so the next fine-tune is judged the same way.",
    },
  ],
};
