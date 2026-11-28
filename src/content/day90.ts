import type { DayContent } from "./types";

export const day90: DayContent = {
  day: 90,
  phase: 5,
  kind: "content",
  title: "CI/CD for GenAI",
  concept: "Pipeline that blocks deploy on eval regression",
  minutes: 80,
  sections: [
    {
      heading: "Evals are the tests that matter most",
      text: `Unit tests prove the code runs; evals prove the product still answers well. A prompt change, a model swap or a retrieval tweak can pass every unit test and still make answers worse — silently, in production, for every user. So the pipeline runs an eval suite on a fixed question set and compares the average score against the baseline from the last good deploy. The eval set is versioned and frozen: a gate that runs on a different dataset every time measures nothing.`,
      examples: [
        {
          title: "Baseline vs current averages",
          code: String.raw`baseline = {"q1": 0.9, "q2": 0.8, "q3": 0.85}
current = {"q1": 0.88, "q2": 0.79, "q3": 0.86}

def avg(scores):
    return sum(scores.values()) / len(scores)

print("baseline:", round(avg(baseline), 3))
print("current:", round(avg(current), 3))`,
          expectedOutput: "baseline: 0.85\ncurrent: 0.843",
        },
      ],
    },
    {
      heading: "The gate: pass, block, and tolerance",
      text: `The gate is a comparison with a tolerance: block when the current average drops more than, say, 0.05 below baseline. Tolerance exists because eval scores wobble — an LLM judge is not deterministic, and a 0.01 dip is noise, not a regression. But the gate must fail closed: no results, no baseline, or a crashed eval run all mean BLOCK, never PASS. A gate that passes when it cannot measure is a gate that waves regressions through.`,
      examples: [
        {
          title: "Block or pass",
          code: String.raw`def gate(current_avg, baseline_avg, tolerance=0.05):
    if current_avg < baseline_avg - tolerance:
        return "BLOCK"
    return "PASS"

print(gate(0.84, 0.85))
print(gate(0.70, 0.85))`,
          expectedOutput: "PASS\nBLOCK",
        },
      ],
    },
    {
      heading: "The pipeline order",
      text: `Lint, then unit tests, then evals, then deploy — each step only runs if the previous one passed. Evals run before deploy, never after, because the point is to stop the bad version reaching users. The pipeline also records the eval results (Day 88's evals table) so the baseline for the next run is the last deployed version's score, not a number copied into a config file six months ago.`,
      examples: [
        {
          title: "Pipeline stages in order",
          code: String.raw`pipeline = ["lint", "unit tests", "evals", "deploy"]

for step in pipeline:
    print("running:", step)`,
          expectedOutput: "running: lint\nrunning: unit tests\nrunning: evals\nrunning: deploy",
        },
      ],
    },
  ],
  challenge: {
    title: "Eval gate that blocks regressions",
    prompt: `Implement EvalGate: run_evals(results) stores a copy of the question->score dict; compare(baseline) returns 'BLOCK' when there are no results or no baseline, otherwise 'PASS' when the current average >= baseline average - tolerance, else 'BLOCK'. Compare against the baseline argument passed in, not any stored snapshot.`,
    starter: String.raw`class EvalGate:
    """CI gate: block a deploy when evals regress.
    run_evals(results): results is a dict of question -> score.
    compare(baseline): average current vs baseline; return
    'PASS' when current >= baseline - tolerance, else 'BLOCK'.
    The gate must compare against the CURRENT baseline, never
    a stale snapshot, and must fail when there are no results."""

    def __init__(self, tolerance=0.05):
        self.tolerance = tolerance
        self.results = {}

    def run_evals(self, results):
        raise NotImplementedError("run_evals is not implemented yet")

    def compare(self, baseline):
        raise NotImplementedError("compare is not implemented yet")
`,
    solution: String.raw`class EvalGate:
    """CI gate: block a deploy when evals regress.
    run_evals(results): results is a dict of question -> score.
    compare(baseline): average current vs baseline; return
    'PASS' when current >= baseline - tolerance, else 'BLOCK'.
    The gate must compare against the CURRENT baseline, never
    a stale snapshot, and must fail when there are no results."""

    def __init__(self, tolerance=0.05):
        self.tolerance = tolerance
        self.results = {}

    def run_evals(self, results):
        self.results = dict(results)

    def compare(self, baseline):
        if not self.results or not baseline:
            return "BLOCK"
        current_avg = sum(self.results.values()) / len(self.results)
        baseline_avg = sum(baseline.values()) / len(baseline)
        if current_avg < baseline_avg - self.tolerance:
            return "BLOCK"
        return "PASS"
`,
    tests: String.raw`def test_no_regression_passes():
    g = EvalGate()
    g.run_evals({"q1": 0.88, "q2": 0.79})
    assert g.compare({"q1": 0.9, "q2": 0.8}) == "PASS"


def test_big_regression_blocks():
    g = EvalGate()
    g.run_evals({"q1": 0.5, "q2": 0.5})
    assert g.compare({"q1": 0.9, "q2": 0.8}) == "BLOCK"


def test_small_dip_within_tolerance_passes():
    g = EvalGate(tolerance=0.05)
    g.run_evals({"q1": 0.87, "q2": 0.77})
    assert g.compare({"q1": 0.9, "q2": 0.8}) == "PASS"


def test_no_results_blocks():
    g = EvalGate()
    assert g.compare({"q1": 0.9}) == "BLOCK"


def test_improvement_passes():
    g = EvalGate()
    g.run_evals({"q1": 0.95, "q2": 0.9})
    assert g.compare({"q1": 0.9, "q2": 0.8}) == "PASS"

def _run_tests():
    tests = [
        ("no regression passes", test_no_regression_passes),
        ("big regression blocks", test_big_regression_blocks),
        ("small dip within tolerance passes", test_small_dip_within_tolerance_passes),
        ("no results blocks", test_no_results_blocks),
        ("improvement passes", test_improvement_passes),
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
      "Averages are sum / count \u2014 compute both, then compare with the tolerance.",
      "Fail closed: empty results or empty baseline must BLOCK, not pass.",
      "Minimal fix: BLOCK when not self.results or not baseline; PASS when current_avg >= baseline_avg - tolerance.",
    ],
  },
  bugHunt: {
    title: "The gate that waved a regression through",
    prompt: `A bad prompt shipped: eval scores fell from 0.85 to 0.50, yet the pipeline deployed it. The gate ran and returned PASS. The baseline in the pipeline config was 0.85. Find the bug.`,
    starter: String.raw`class EvalGate:
    def __init__(self, tolerance=0.05):
        self.tolerance = tolerance
        self.results = {}
        self.stale_baseline = {"q1": 0.4, "q2": 0.4}

    def run_evals(self, results):
        self.results = dict(results)

    def compare(self, baseline):
        if not self.results:
            return "BLOCK"
        current_avg = sum(self.results.values()) / len(self.results)
        baseline_avg = sum(self.stale_baseline.values()) / len(self.stale_baseline)
        if current_avg < baseline_avg - self.tolerance:
            return "BLOCK"
        return "PASS"
`,
    solution: String.raw`class EvalGate:
    """CI gate: block a deploy when evals regress.
    run_evals(results): results is a dict of question -> score.
    compare(baseline): average current vs baseline; return
    'PASS' when current >= baseline - tolerance, else 'BLOCK'.
    The gate must compare against the CURRENT baseline, never
    a stale snapshot, and must fail when there are no results."""

    def __init__(self, tolerance=0.05):
        self.tolerance = tolerance
        self.results = {}

    def run_evals(self, results):
        self.results = dict(results)

    def compare(self, baseline):
        if not self.results or not baseline:
            return "BLOCK"
        current_avg = sum(self.results.values()) / len(self.results)
        baseline_avg = sum(baseline.values()) / len(baseline)
        if current_avg < baseline_avg - self.tolerance:
            return "BLOCK"
        return "PASS"
`,
    tests: String.raw`def test_regression_against_current_baseline_blocks():
    g = EvalGate()
    g.run_evals({"q1": 0.5, "q2": 0.5})
    assert g.compare({"q1": 0.9, "q2": 0.8}) == "BLOCK"


def test_pass_against_current_baseline():
    g = EvalGate()
    g.run_evals({"q1": 0.88, "q2": 0.79})
    assert g.compare({"q1": 0.9, "q2": 0.8}) == "PASS"

def _run_tests():
    tests = [
        ("regression against current baseline blocks", test_regression_against_current_baseline_blocks),
        ("pass against current baseline", test_pass_against_current_baseline),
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
      "The gate compares against something \u2014 but is it the baseline the caller passed in, or a different one?",
      "compare ignores its baseline argument and uses self.stale_baseline, an old 0.4 snapshot that any score beats.",
      "Minimal fix: compute baseline_avg from the baseline argument, and BLOCK when it is empty.",
    ],
  },
  quiz: [
    {
      question: "Why do GenAI pipelines need eval gates in addition to unit tests?",
      options: [
        "Unit tests are slow",
        "Unit tests prove the code runs; only evals prove the answers are still good after a prompt or model change",
        "Evals replace unit tests",
        "CI requires both",
      ],
      answer: 1,
      explain: "A prompt change passes every unit test and can still make every answer worse. Evals catch what unit tests cannot see.",
    },
    {
      question: "What should the gate do when the eval run crashes and produces no results?",
      options: [
        "PASS \u2014 assume it was fine",
        "BLOCK \u2014 a gate that cannot measure must fail closed",
        "Skip the gate",
        "Retry forever",
      ],
      answer: 1,
      explain: "Fail closed: no measurement means no deploy. Passing on missing data waves regressions through.",
    },
    {
      question: "Why does the eval question set need to be frozen and versioned?",
      options: [
        "To save disk",
        "A gate that runs on a different dataset each time measures nothing \u2014 scores are only comparable on the same questions",
        "Frozen sets run faster",
        "Versioning is required by law",
      ],
      answer: 1,
      explain: "Comparability is the whole point of a baseline. Change the questions and the numbers stop meaning anything.",
    },
    {
      question: "What is the tolerance in the gate for?",
      options: [
        "To let regressions through",
        "Eval scores wobble, so a tiny dip is noise; tolerance separates noise from a real regression",
        "To speed up the pipeline",
        "To save money",
      ],
      answer: 1,
      explain: "An LLM judge is not deterministic. Without tolerance, noise blocks every deploy; with too much, regressions pass.",
    },
    {
      question: "Where in the pipeline do evals run?",
      options: [
        "After deploy, to check production",
        "Before deploy, so a regression stops the bad version reaching users",
        "Only on Fridays",
        "Instead of linting",
      ],
      answer: 1,
      explain: "A gate after deploy is a post-mortem. The gate's job is to stop the deploy, so it runs before it.",
    },
  ],
};
