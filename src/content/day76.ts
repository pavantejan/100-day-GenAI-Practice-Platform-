import type { DayContent } from "./types";

export const day76: DayContent = {
  day: 76,
  phase: 4,
  kind: "content",
  title: "Capstone prep",
  concept: "Design doc for the eval suite",
  minutes: 80,
  sections: [
    {
      heading: "What the eval suite must prove",
      text: `Capstone 4 has two halves: an eval and safety suite for your Capstone 2 RAG API, and a LoRA fine-tune with a before-and-after report. The suite is the bigger half, and its job is to make the RAG API's quality a number you can defend.

The design doc answers five questions before any code is written. Which metrics — the RAGAS three from Day 61, plus guardrail and red-team break rates. Which golden set — the Day 31 set, extended, with the leakage check from Day 63. What the pass thresholds are — written down before the first run. How the suite runs — one command, under a minute, in CI. And what the report looks like — the before-and-after format from Day 74.`,
      examples: [
        {
          title: "The suite's shape",
          code: String.raw`suite = {
    "metrics": ["faithfulness", "context_precision", "context_recall"],
    "golden_cases": 30,
    "red_team_prompts": 20,
    "thresholds": {"overall": 0.75, "break_rate": 0.05},
}
for key, value in suite.items():
    print(key, ":", value)`,
          expectedOutput: "metrics : ['faithfulness', 'context_precision', 'context_recall']\ngolden_cases : 30\nred_team_prompts : 20\nthresholds : {'overall': 0.75, 'break_rate': 0.05}",
        },
      ],
    },
    {
      heading: "The suite skeleton",
      text: `Every eval case is the same shape: an id, a question, an expected answer, a threshold, and a score. The runner scores each case, counts the passes, and reports the pass rate with the failing ids. A case that scores exactly at its threshold passes — the threshold is a minimum, not a target to beat by a hair.

The summary line is the whole report in one sentence: how many passed, the pass rate, and which cases failed. That line goes into the CI log, the pull request, and the capstone demo. If a human has to open a dashboard to find out whether the suite passed, the suite is not finished.`,
      examples: [
        {
          title: "Score one case",
          code: String.raw`case = {"id": "rag-01", "threshold": 0.8, "score": 0.9}
passed = case["score"] >= case["threshold"]
print(case["id"], "->", "PASS" if passed else "FAIL")`,
          expectedOutput: "rag-01 -> PASS",
        },
      ],
    },
    {
      heading: "The fine-tune half, and the demo",
      text: `The LoRA half is smaller: pick one task the RAG API does badly — format compliance is the usual one — curate 500 examples the Day 73 way, train a rank-8 adapter, and report before-and-after on the same eval set, with the guard metrics from Day 74. The adapter ships merged or as a sidecar file, and the report says which.

Demo day is Day 80. The demo is the suite going green on the RAG API, the red-team break rate before and after the guardrails, and the fine-tune report with its numbers. Nothing in the demo is a claim without a number behind it — that is the point of the whole phase.

> Why it matters in production: this design doc is the plan you would write before building an eval suite at work. The capstone is the rehearsal.`,
      examples: [
        {
          title: "The capstone checklist",
          code: String.raw`checklist = [
    ("eval harness", True),
    ("guardrails", True),
    ("red-team set", True),
    ("LoRA fine-tune", False),
    ("before/after report", False),
]
done = sum(1 for _, ok in checklist if ok)
print("done:", done, "/", len(checklist))`,
          expectedOutput: "done: 3 / 5",
        },
      ],
    },
  ],
  challenge: 
  {
    title: "Design doc for the eval suite",
    prompt: `Implement the suite skeleton from the design doc. run_suite(cases) takes a list of dicts with id, threshold and score, and returns {"total": n, "passed": n, "failures": [ids in order], "pass_rate": passed/total (0.0 when empty)}. A case passes when score >= threshold. suite_summary(report) returns a string like "2/3 passed (66.7%) — 1 failure: rag-03" (or "0 failures" when there are none).`,
    starter: String.raw`def run_suite(cases):
    """Run the eval suite. Return {"total", "passed", "failures", "pass_rate"}."""
    raise NotImplementedError("run_suite is not implemented yet")


def suite_summary(report):
    """One-line summary of a suite report."""
    raise NotImplementedError("suite_summary is not implemented yet")
`,
    solution: String.raw`def run_suite(cases):
    """Run the eval suite. Return {"total", "passed", "failures", "pass_rate"}."""
    failures = [c["id"] for c in cases if c["score"] < c["threshold"]]
    passed = len(cases) - len(failures)
    rate = passed / len(cases) if cases else 0.0
    return {
        "total": len(cases),
        "passed": passed,
        "failures": failures,
        "pass_rate": rate,
    }


def suite_summary(report):
    """One-line summary of a suite report."""
    pct = round(report["pass_rate"] * 100, 1)
    n_fail = len(report["failures"])
    if n_fail == 0:
        tail = "0 failures"
    else:
        tail = f"{n_fail} failure" + ("s" if n_fail > 1 else "") + ": " + ", ".join(report["failures"])
    return f"{report['passed']}/{report['total']} passed ({pct}%) — {tail}"
`,
    tests: String.raw`CASES = [
    {"id": "rag-01", "question": "Refund period?", "expected": "30 days",
     "threshold": 0.8, "score": 0.9},
    {"id": "rag-02", "question": "Shipping cost?", "expected": "Free",
     "threshold": 0.8, "score": 0.8},
    {"id": "rag-03", "question": "Store hours?", "expected": "9 to 5",
     "threshold": 0.8, "score": 0.4},
]


def test_run_suite_counts():
    report = run_suite(CASES)
    assert report["total"] == 3
    assert report["passed"] == 2
    assert report["failures"] == ["rag-03"]
    assert abs(report["pass_rate"] - 2 / 3) < 1e-9


def test_threshold_is_inclusive():
    # A score exactly at the threshold passes.
    report = run_suite([{"id": "x", "threshold": 0.8, "score": 0.8}])
    assert report["passed"] == 1
    assert report["failures"] == []


def test_suite_report_summary():
    report = run_suite(CASES)
    summary = suite_summary(report)
    assert summary == "2/3 passed (66.7%) — 1 failure: rag-03"


def test_empty_suite():
    report = run_suite([])
    assert report["total"] == 0
    assert report["pass_rate"] == 0.0
    assert suite_summary(report) == "0/0 passed (0.0%) — 0 failures"

def _run_tests():
    tests = [
        ("the suite counts passes and failures", test_run_suite_counts),
        ("a score exactly at the threshold passes", test_threshold_is_inclusive),
        ("the summary line is exact", test_suite_report_summary),
        ("an empty suite does not divide by zero", test_empty_suite),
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
      "A case passes when score >= threshold — exactly at the threshold counts as a pass.",
      "The summary formats the pass rate as a percentage with one decimal, then lists the failing ids after an em dash.",
      "Minimal fix: failures are the cases with score < threshold; pass_rate is passed/total with 0.0 for empty; the summary is f'{passed}/{total} passed ({pct}%) — {tail}'.",
    ],
  },
  bugHunt: 
  {
    title: "The suite that failed its own threshold",
    prompt: `The eval suite failed a case that scored exactly 0.8 against a 0.8 threshold — and the team spent an hour arguing about a model that was fine. The runner below is the suspect. Only run_suite is wrong.`,
    starter: String.raw`def run_suite(cases):
    """Run the eval suite. Return {"total", "passed", "failures", "pass_rate"}."""
    failures = [c["id"] for c in cases if c["score"] <= c["threshold"]]
    passed = len(cases) - len(failures)
    rate = passed / len(cases) if cases else 0.0
    return {
        "total": len(cases),
        "passed": passed,
        "failures": failures,
        "pass_rate": rate,
    }
`,
    solution: String.raw`def run_suite(cases):
    """Run the eval suite. Return {"total", "passed", "failures", "pass_rate"}."""
    failures = [c["id"] for c in cases if c["score"] < c["threshold"]]
    passed = len(cases) - len(failures)
    rate = passed / len(cases) if cases else 0.0
    return {
        "total": len(cases),
        "passed": passed,
        "failures": failures,
        "pass_rate": rate,
    }
`,
    tests: String.raw`def test_threshold_inclusive():
    report = run_suite([{"id": "x", "threshold": 0.8, "score": 0.8}])
    assert report["passed"] == 1


def test_below_threshold_fails():
    report = run_suite([{"id": "x", "threshold": 0.8, "score": 0.79}])
    assert report["passed"] == 0
    assert report["failures"] == ["x"]

def _run_tests():
    tests = [
        ("a score at the threshold passes", test_threshold_inclusive),
        ("a score below the threshold fails", test_below_threshold_fails),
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
      "The threshold is a minimum: a score of exactly 0.8 against a 0.8 threshold should pass. What does the buggy comparison do with equality?",
      "It uses <=, so a score equal to the threshold counts as a failure — the suite fails cases that met the bar.",
      "Minimal fix: a case fails only when score < threshold, not <=.",
    ],
  },
  quiz: [
    {
      question: "What should a capstone design doc decide before any code is written?",
      options: [
        "The exact code for every function",
        "Metrics, golden set, pass thresholds, how the suite runs, and what the report looks like",
        "The demo slides",
        "The repository name",
      ],
      answer: 1,
      explain: "The doc fixes the contract: what is measured, on what data, against what bar, run how, reported how. Code follows the contract.",
    },
    {
      question: "Why write pass thresholds down before the first run?",
      options: [
        "It makes the suite faster",
        "Thresholds chosen after seeing the numbers are just a description of whatever happened",
        "The CI system requires them",
        "Thresholds cannot be changed later",
      ],
      answer: 1,
      explain: "Pre-registered thresholds make the verdict honest. Picking them after the run lets any result pass.",
    },
    {
      question: "A case scores exactly at its threshold. Does it pass?",
      options: [
        "No — it must beat the threshold",
        "Yes — the threshold is a minimum, not a target to exceed",
        "Only if the suite is lenient",
        "It depends on the metric",
      ],
      answer: 1,
      explain: ">= is the right comparison for a minimum bar. Treating equality as failure makes the suite fail cases that met the bar.",
    },
    {
      question: "What belongs in the one-line suite summary?",
      options: [
        "The full log",
        "How many passed, the pass rate, and which cases failed",
        "The model name",
        "The git hash only",
      ],
      answer: 1,
      explain: "The summary is the report in one sentence — it goes in the CI log, the pull request and the demo. If a human must open a dashboard to learn the verdict, the suite is not finished.",
    },
    {
      question: "The LoRA half of the capstone targets format compliance. Why that task?",
      options: [
        "It is the easiest task",
        "Format compliance is a behaviour fine-tuning teaches well, and it is measurable on the same eval set",
        "RAG cannot do formats",
        "It needs no data",
      ],
      answer: 1,
      explain: "A rigid output format is exactly what fine-tuning is for, and format compliance is a number — so the before-and-after report can prove the delta.",
    },
  ],
};
