import type { DayContent } from "./types";

export const day63: DayContent = {
  day: 63,
  phase: 4,
  kind: "content",
  title: "Golden datasets and regression suites",
  concept: "A regression suite that fails on a known-bad change",
  minutes: 80,
  sections: [
    {
      heading: "A golden set is a contract",
      text: `A golden dataset is a small set of questions with known-good answers, frozen and versioned. It is the contract your system signs every time it changes: same questions, same expected answers, same scoring. If a change breaks a golden case, the change is wrong until proven otherwise.

Thirty good questions beat three hundred sloppy ones. Each case needs a question, the documents that answer it, and the expected answer — written by a human who checked the sources, not copied from a model's output. A golden set built from model outputs just certifies whatever the model already believed.`,
      examples: [
        {
          title: "One golden case",
          code: String.raw`case = {
    "id": "refund-policy-01",
    "question": "How many days do I have to return an item?",
    "expected": "30 days",
    "sources": ["returns-policy.pdf"],
}
print(case["id"], "->", case["expected"])`,
          expectedOutput: "refund-policy-01 -> 30 days",
        },
      ],
    },
    {
      heading: "Leakage: the silent eval killer",
      text: `Eval set leakage is when test data ends up in training data — a golden question, or a near-copy of it, inside the fine-tuning set or the retrieval corpus. The model then "passes" by memorisation, and the eval score is a lie.

Check for it mechanically: the overlap between train ids and test ids must be empty, and near-duplicates must be caught by normalised text comparison, not exact match. Run the leakage check every time either set changes, and fail the pipeline if it is non-empty. An eval you cannot trust is worse than no eval, because it gives you confidence you have not earned.`,
      examples: [
        {
          title: "Leakage check in three lines",
          code: String.raw`train_ids = {"ft-01", "ft-02", "gold-07"}
test_ids = {"gold-01", "gold-07", "gold-09"}
leak = sorted(set(train_ids) & set(test_ids))
print("leaked ids:", leak)`,
          expectedOutput: "leaked ids: ['gold-07']",
        },
      ],
    },
    {
      heading: "A regression suite that earns its keep",
      text: `A regression suite has one job: fail loudly when a known-bad change lands. So prove it works by landing a known-bad change on purpose — point the retriever at the wrong index, swap in a weaker prompt, truncate the context to one document — and watch the suite go red. A suite that never fails is not a suite; it is a decoration.

Keep the suite fast (under a minute) so it runs on every pull request, and keep it deterministic: same seed, same stub judge, same golden set version. Flaky evals get ignored, and an ignored eval is the same as no eval.

> Why it matters in production: this is the gate in your CI pipeline on Day 90. A deploy that drops golden pass rate below threshold does not ship — and the gate only works if the suite is proven to fail on bad changes.`,
      examples: [
        {
          title: "Pass rate of a suite run",
          code: String.raw`results = {"q1": True, "q2": True, "q3": False, "q4": True}
passed = sum(1 for v in results.values() if v)
print("passed:", passed, "/", len(results))
print("pass rate:", passed / len(results))
print("failures:", sorted(k for k, v in results.items() if not v))`,
          expectedOutput: "passed: 3 / 4\npass rate: 0.75\nfailures: ['q3']",
        },
      ],
    },
  ],
  challenge: 
  {
    title: "A regression suite that fails on a known-bad change",
    prompt: `Build the regression harness. check_leakage(train_ids, test_ids) returns the sorted list of ids present in both sets. run_regression(golden, predict) runs predict(question) for each golden case (a dict with id, question, expected) and returns a dict with passed (count), failures (list of failing case ids, in order) and pass_rate. regression_report(golden, predict, train_ids, test_ids) runs the regression and adds leakage (the shared ids) and leaked (True when leakage is non-empty).`,
    starter: String.raw`def check_leakage(train_ids, test_ids):
    """Sorted list of ids present in both the train and test sets."""
    raise NotImplementedError("check_leakage is not implemented yet")


def run_regression(golden, predict):
    """Run predict over the golden set.
    Return {"passed": n, "failures": [ids], "pass_rate": float}."""
    raise NotImplementedError("run_regression is not implemented yet")


def regression_report(golden, predict, train_ids, test_ids):
    """run_regression plus "leakage" (shared ids) and
    "leaked" (True when leakage is non-empty)."""
    raise NotImplementedError("regression_report is not implemented yet")
`,
    solution: String.raw`def check_leakage(train_ids, test_ids):
    """Sorted list of ids present in both the train and test sets."""
    return sorted(set(train_ids) & set(test_ids))


def run_regression(golden, predict):
    """Run predict over the golden set.
    Return {"passed": n, "failures": [ids], "pass_rate": float}."""
    failures = []
    for case in golden:
        if predict(case["question"]) != case["expected"]:
            failures.append(case["id"])
    passed = len(golden) - len(failures)
    rate = passed / len(golden) if golden else 0.0
    return {"passed": passed, "failures": failures, "pass_rate": rate}


def regression_report(golden, predict, train_ids, test_ids):
    """run_regression plus "leakage" (shared ids) and
    "leaked" (True when leakage is non-empty)."""
    report = run_regression(golden, predict)
    leak = check_leakage(train_ids, test_ids)
    report["leakage"] = leak
    report["leaked"] = len(leak) > 0
    return report
`,
    tests: String.raw`def test_check_leakage():
    assert check_leakage(["t1", "t2"], ["q1", "t2", "q3"]) == ["t2"]
    assert check_leakage(["t1"], ["q1", "q2"]) == []
    assert check_leakage([], ["q1"]) == []


def test_run_regression():
    golden = [
        {"id": "q1", "question": "capital?", "expected": "Paris"},
        {"id": "q2", "question": "2+2?", "expected": "4"},
        {"id": "q3", "question": "sky?", "expected": "blue"},
    ]

    def good(q):
        return {"capital?": "Paris", "2+2?": "4", "sky?": "blue"}[q]

    result = run_regression(golden, good)
    assert result["passed"] == 3
    assert result["failures"] == []
    assert result["pass_rate"] == 1.0


def test_run_regression_finds_failures():
    golden = [
        {"id": "q1", "question": "capital?", "expected": "Paris"},
        {"id": "q2", "question": "2+2?", "expected": "4"},
    ]

    def bad(q):
        return "London" if q == "capital?" else "4"

    result = run_regression(golden, bad)
    assert result["passed"] == 1
    assert result["failures"] == ["q1"]
    assert result["pass_rate"] == 0.5


def test_regression_report_flags_leakage():
    golden = [{"id": "q1", "question": "x?", "expected": "y"}]
    report = regression_report(golden, lambda q: "y",
                               train_ids=["q1"], test_ids=["q1"])
    assert report["leakage"] == ["q1"]
    assert report["leaked"] is True

def _run_tests():
    tests = [
        ("leakage finds shared ids", test_check_leakage),
        ("a good model passes every golden case", test_run_regression),
        ("a bad change fails exactly the broken case", test_run_regression_finds_failures),
        ("report flags a leaked eval set", test_regression_report_flags_leakage),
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
      "Leakage is a set intersection. Sorted, so the output is deterministic.",
      "run_regression compares predict(question) with case['expected'] exactly, and collects the ids that do not match.",
      "Minimal fix: check_leakage returns sorted(set(train_ids) & set(test_ids)); run_regression counts matches and divides by len(golden); the report adds the leakage list and a boolean.",
    ],
  },
  bugHunt: 
  {
    title: "The leakage check that never leaked",
    prompt: `The team fine-tuned on data that included golden questions, and the eval scores looked wonderful — because the leakage check below never reported anything. Only check_leakage is wrong.`,
    starter: String.raw`def check_leakage(train_ids, test_ids):
    """Sorted list of ids present in both the train and test sets."""
    leaked = []
    for t in test_ids:
        if t in test_ids and t not in train_ids:
            leaked.append(t)
    return sorted(leaked)
`,
    solution: String.raw`def check_leakage(train_ids, test_ids):
    """Sorted list of ids present in both the train and test sets."""
    leaked = []
    for t in test_ids:
        if t in train_ids:
            leaked.append(t)
    return sorted(leaked)
`,
    tests: String.raw`def test_leakage_found():
    assert check_leakage(["t1", "t2"], ["q1", "t2", "q3"]) == ["t2"]


def test_no_leakage():
    assert check_leakage(["t1"], ["q1", "q2"]) == []


def test_all_leaked():
    assert check_leakage(["q1", "q2"], ["q1", "q2"]) == ["q1", "q2"]

def _run_tests():
    tests = [
        ("one shared id is reported", test_leakage_found),
        ("disjoint sets report nothing", test_no_leakage),
        ("a fully leaked set is reported in full", test_all_leaked),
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
      "Read the condition out loud: it appends t when t is in test_ids and NOT in train_ids. Is that leakage?",
      "Leakage means the id is in both sets. The buggy condition reports the opposite — the clean ids.",
      "Minimal fix: append t when t is in train_ids.",
    ],
  },
  quiz: [
    {
      question: "What makes a dataset 'golden'?",
      options: [
        "It is large",
        "Its questions and expected answers are human-verified, frozen and versioned",
        "It was generated by the best available model",
        "It covers every possible question",
      ],
      answer: 1,
      explain: "Golden means trusted ground truth: human-checked answers, frozen so scores stay comparable, versioned so changes are traceable.",
    },
    {
      question: "What is eval set leakage?",
      options: [
        "Test questions appearing in the training data, so the model passes by memorisation",
        "The eval set being too small",
        "Answers leaking into the prompt",
        "The model refusing to answer test questions",
      ],
      answer: 0,
      explain: "When test data is in training data, the eval measures memory, not ability. The score looks great and means nothing.",
    },
    {
      question: "How do you prove a regression suite works?",
      options: [
        "Run it until it passes",
        "Land a known-bad change on purpose and confirm the suite goes red",
        "Add more test cases",
        "Run it on a faster machine",
      ],
      answer: 1,
      explain: "A suite that never fails is unproven. Deliberately breaking something and watching the suite catch it is the only proof it can catch anything.",
    },
    {
      question: "Why must a regression suite be deterministic?",
      options: [
        "Determinism makes it faster",
        "Flaky evals get ignored, and an ignored eval is the same as no eval",
        "Deterministic suites need no golden set",
        "It is a legal requirement",
      ],
      answer: 1,
      explain: "If the suite sometimes fails for no reason, the team learns to ignore red results — and then a real regression sails through unnoticed.",
    },
    {
      question: "Your golden pass rate drops from 0.9 to 0.7 after a prompt change. What is the right response?",
      options: [
        "Ship it — the new prompt reads better",
        "Block the change and look at exactly which cases broke before deciding anything",
        "Delete the failing cases from the golden set",
        "Re-run until the rate recovers",
      ],
      answer: 1,
      explain: "A pass-rate drop is the suite doing its job. The failing cases tell you what the change actually broke — read them before you argue about the change.",
    },
  ],
};
