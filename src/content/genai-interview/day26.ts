import type { DayContent } from "../types";

/**
 * GenAI Interview Day 26 — Eval regression after a model swap.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday26: DayContent = {
  day: 26,
  phase: 2,
  kind: "content",
  title: "Eval regression after a model swap",
  concept: "What changed, prove it",
  minutes: 80,
  sections: [
    {
      heading: "The incident: the new model is worse and nobody noticed for a week",
      text: `The model was swapped on Monday — a newer version, better on the benchmarks, same price. By the next Monday the support team is seeing odd answers, and the eval scores, when someone finally runs them, are down 8 points on the refund category and 5 on bookings. The swap shipped without an eval gate, so the regression lived in production for a week.

The triage write-up: what happened (scores dropped after the model swap), the evidence (per-category scores before and after, on the same eval set), the suspected layer (the model — it is the change on the timeline), the mitigation (pin the old version back), the fix and its proof (re-run the eval set on the old version, then gate the new one).

The key evidence is per-category, not overall. An overall drop of 3 points can hide a 15-point drop in one category that matters — refunds, bookings, safety. The report that matters is the delta per category, sorted worst first, with a threshold for what counts as a regression: a drop of more than 5 points in any category is a regression, whatever the overall says.`,
      examples: [
        {
          title: "Per-category deltas, worst first",
          code: String.raw`BEFORE = {"refunds": 0.88, "bookings": 0.85, "general": 0.90}
AFTER = {"refunds": 0.80, "bookings": 0.80, "general": 0.89}
deltas = sorted(((c, AFTER[c] - BEFORE[c]) for c in BEFORE), key=lambda d: d[1])
for category, delta in deltas:
    print(category, "delta:", round(delta, 2))`,
          expectedOutput: "refunds delta: -0.08\nbookings delta: -0.05\ngeneral delta: -0.01",
        }
      ],
    },
    {
      heading: "What changed, prove it, gate it",
      text: `"What changed" is answered by the timeline: the model version, the prompt, the retrieval, the data — one of them moved, and the eval scores moved with it. The proof is a controlled comparison: the same eval set, the same prompts, the same retrieval, two model versions. If the old version scores higher on the same set, the new model is the regression; if both score the same, the swap is innocent and the cause is elsewhere.

The mitigation is a rollback to the pinned version — the old model is still available, because a version you cannot roll back to is a version you should not have left. The fix is the gate that should have existed: no model swap ships without an eval run on the same set, per-category deltas, and a human sign-off when any category drops more than the threshold.

The follow-up interviewers ask: "The new model is better on public benchmarks but worse on your eval — which do you trust?" Your eval, always. Public benchmarks measure the model's general ability; your eval measures its ability on your questions, your documents, your users. A model that wins the benchmark and loses your eval loses in production.`,
      examples: [
        {
          title: "Your eval beats the public benchmark",
          code: String.raw`PUBLIC = {"old": 72, "new": 78}
YOURS = {"old": 0.88, "new": 0.80}
print("public benchmark:", PUBLIC)
print("your eval:", YOURS)
print("ship the new model?", YOURS["new"] > YOURS["old"])`,
          expectedOutput: "public benchmark: {'old': 72, 'new': 78}\nyour eval: {'old': 0.88, 'new': 0.8}\nship the new model? False",
        }
      ],
    },
    {
      heading: "The common wrong moves",
      text: `Three moves that make it worse:

- **"The overall score only dropped 3 points."** Overall scores hide category regressions. A 15-point drop in refunds is a real incident wearing a 3-point disguise.
- **"The new model is better on the benchmarks."** Benchmarks are not your users. Your eval set is the measurement that matters, and it says the new model is worse.
- **"We will re-eval next month."** A swap without a gate is how a regression lives for a week. The gate runs before the swap ships, every time, with no exceptions for "it is just a minor version".

> Why it matters in production: model swaps are the most common source of silent regressions. The eval gate is the only thing standing between a new version and your users.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Eval regression report after a model swap",
    prompt: `Implement \`regression_report(before, after, threshold=0.05)\`. Both are dicts of category -> score on the same eval set. Return a list of (category, delta) for categories whose score dropped by more than \`threshold\`, sorted by delta ascending (worst first). 30-minute timebox. Triage write-up: (1) what happened, in one sentence; (2) the evidence — the numbers and the trace; (3) the suspected layer; (4) the immediate mitigation; (5) the fix and how you will prove it. Write the triage before you touch any code.`,
    starter: String.raw`def regression_report(before, after, threshold=0.05):
    """Categories that regressed by more than threshold, worst first."""
    raise NotImplementedError("regression_report is not implemented yet")
`,
    solution: String.raw`def regression_report(before, after, threshold=0.05):
    """Categories that regressed by more than threshold, worst first."""
    regressed = [(c, after[c] - before[c]) for c in before
                 if c in after and after[c] - before[c] < -threshold]
    regressed.sort(key=lambda d: d[1])
    return regressed
`,
    tests: String.raw`def test_regressed():
    before = {"refunds": 88, "bookings": 85, "general": 90}
    after = {"refunds": 80, "bookings": 80, "general": 89}
    assert regression_report(before, after) == [("refunds", -8), ("bookings", -5), ("general", -1)]
def test_order():
    before = {"a": 90, "b": 90, "c": 90}
    after = {"a": 70, "b": 80, "c": 89}
    result = regression_report(before, after)
    assert [c for c, _ in result] == ["a", "b", "c"]
def test_improved():
    before = {"a": 80}
    after = {"a": 90}
    assert regression_report(before, after) == []
def test_threshold():
    before = {"a": 90}
    after = {"a": 85}
    assert regression_report(before, after, threshold=5) == []
    assert regression_report(before, after, threshold=4) == [("a", -5)]
def _run_tests():
    tests = [
        ("finds the regressed categories", test_regressed),
        ("worst first", test_order),
        ("improvements are not regressions", test_improved),
        ("threshold is strict", test_threshold),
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
      "Compare the same category before and after — the delta is what matters, not the absolute score.",
      "A drop counts only when it is strictly more than the threshold.",
      "Minimal fix: collect (category, after - before) where the delta is < -threshold, sorted ascending.",
    ],
  },
  bugHunt:   {
    title: "The report that flags the wrong categories",
    prompt: `This report flagged the general category (0.89, down 0.01) and missed refunds (down 0.08) — the team investigated the healthy category and shipped the regression. The sorting is right — only what counts as a regression is wrong. Find the bug and fix it.`,
    starter: String.raw`def regression_report(before, after, threshold=0.05):
    regressed = [(c, after[c] - before[c]) for c in before
                 if c in after and after[c] < 0.85]
    regressed.sort(key=lambda d: d[1])
    return regressed
`,
    solution: String.raw`def regression_report(before, after, threshold=0.05):
    regressed = [(c, after[c] - before[c]) for c in before
                 if c in after and after[c] - before[c] < -threshold]
    regressed.sort(key=lambda d: d[1])
    return regressed
`,
    tests: String.raw`def test_real():
    before = {"refunds": 0.88, "bookings": 0.85, "general": 0.90}
    after = {"refunds": 0.80, "bookings": 0.80, "general": 0.89}
    result = regression_report(before, after)
    assert [c for c, _ in result] == ["refunds"]
def test_absolute():
    before = {"a": 0.80}
    after = {"a": 0.80}
    assert regression_report(before, after) == []
def test_improved():
    before = {"a": 0.70}
    after = {"a": 0.84}
    assert regression_report(before, after) == []
def _run_tests():
    tests = [
        ("flags the real drop", test_real),
        ("low absolute score is not a regression", test_absolute),
        ("improvement is not flagged", test_improved),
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
      "Refunds dropped 0.08 but was not flagged, while a category at 0.89 was — what is the filter checking?",
      "The filter checks the absolute score, not the change. A regression is a drop, not a low number.",
      "Minimal fix: flag a category when after - before < -threshold.",
    ],
  },
  quiz: [
    {
      question: "Scores dropped after a model swap. What is the first evidence to gather?",
      options: [
        "The public benchmark",
        "Per-category scores before and after, on the same eval set",
        "User complaints",
        "The training loss",
      ],
      answer: 1,
      explain: "Per-category deltas on the same eval set show what regressed and by how much. An overall score hides category regressions.",
    },
    {
      question: "The new model wins the public benchmark but loses your eval. Which do you trust?",
      options: [
        "The public benchmark",
        "Your eval — it measures your questions, documents and users",
        "Neither",
        "The newer model",
      ],
      answer: 1,
      explain: "Public benchmarks measure general ability. Your eval measures the system your users actually use — it is the measurement that matters.",
    },
    {
      question: "What is the mitigation for a model-swap regression?",
      options: [
        "Retrain the model",
        "Roll back to the pinned version — a version you cannot roll back to is one you should not have left",
        "Wait for the next version",
        "Increase the temperature",
      ],
      answer: 1,
      explain: "Pin the old version back while you investigate. The lasting fix is the eval gate that should have run before the swap shipped.",
    },
    {
      question: "Why is an overall score drop of 3 points potentially a real incident?",
      options: [
        "It is not",
        "It can hide a 15-point drop in one category that matters — refunds, bookings, safety",
        "3 points is large",
        "Overall scores are wrong",
      ],
      answer: 1,
      explain: "Overall scores average away the damage. A 15-point drop in refunds is a real incident wearing a 3-point disguise.",
    },
    {
      question: "What gate should every model swap pass?",
      options: [
        "None for minor versions",
        "An eval run on the same set, per-category deltas, and sign-off when any category drops past the threshold",
        "A benchmark check",
        "A cost check",
      ],
      answer: 1,
      explain: "No swap ships without an eval run on the same set and per-category deltas. Minor versions regress too.",
    }
  ],
};
