import type { DayContent } from "../types";

/**
 * GenAI Interview Day 36 — Coding: eval harness.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday36: DayContent = {
  day: 36,
  phase: 2,
  kind: "content",
  title: "Coding: eval harness",
  concept: "The smallest useful one",
  minutes: 80,
  sections: [
    {
      heading: "The drill: the smallest useful eval harness",
      text: `The interviewer asks you to write an eval harness — the smallest one that is still useful. The spec is small: a list of cases, each with a question, an expected answer and a category; a model function that takes a question and returns an answer; and a report.

A case passes when the expected answer appears in the model's answer (case-insensitive containment, not exact match — day 5's lesson). The report gives the total, the passed count, the overall rate, and the rate per category, because an overall 85% can hide a 40% in refunds. That per-category breakdown is what makes the harness useful instead of decorative.

The harness takes the model as a function argument, so the same harness grades the old model, the new model, a prompt change, or a stub in a test. That is the design decision the interviewer is looking for: the harness does not know what a model is, only that it answers questions.`,
      examples: [
        {
          title: "Three cases, one stub model",
          code: String.raw`def stub_model(question):
    return "The buffet opens at 6pm."

CASES = [("When does the buffet open?", "6pm", "dining"),
         ("When does the show start?", "9pm", "shows")]
for q, expected, cat in CASES:
    answer = stub_model(q)
    print(q, "->", "PASS" if expected.lower() in answer.lower() else "FAIL")`,
          expectedOutput: "When does the buffet open? -> PASS\nWhen does the show start? -> FAIL",
        }
      ],
    },
    {
      heading: "Per-category rates are the report",
      text: `The overall rate answers "is it good?" The per-category rates answer "where is it bad?" — and "where" is the question that decides what to fix. A harness that reports only the overall rate will be quoted in a meeting and will change nothing; a harness that reports refunds at 40% and general at 95% sends someone to fix refunds on Monday.

Two rules for the cases themselves. First, the expected answers are short and checkable — a time, a name, a number — because a case whose expected answer is a paragraph cannot be graded by containment. Second, the cases come from real user questions, and every production failure becomes a new case: the eval set grows with the failures, so the same failure cannot recur silently.

The follow-up is usually "how do you grade answers that are right but phrased differently?" Containment is the cheap answer; the real answer is the judge from day 5 — an LLM grading against a rubric, calibrated against humans. The harness stays the same shape; only the grader changes.`,
      examples: [
        {
          title: "Per-category rates",
          code: String.raw`results = [("dining", True), ("dining", True), ("shows", False), ("shows", True)]
from collections import defaultdict
totals = defaultdict(lambda: [0, 0])
for cat, ok in results:
    totals[cat][0] += 1
    totals[cat][1] += 1 if ok else 0
for cat in sorted(totals):
    n, passed = totals[cat]
    print(cat, str(passed) + "/" + str(n))`,
          expectedOutput: "dining 2/2\nshows 1/2",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three mistakes that fail the drill:

- **Exact-match grading.** A correct answer phrased differently fails, and the harness reports a good model as bad. Containment — or a judge — grades meaning, not strings.
- **Only an overall rate.** The overall rate hides the category that is failing. Per-category rates are the report; the overall is the headline.
- **A harness that knows about the model.** If the harness imports the model, it cannot grade a different one. The model is a function argument — that is what makes the harness reusable across swaps, prompts and stubs.

> Why it matters in production: the eval harness is the instrument every other decision in this track depends on — model swaps, prompt changes, retrieval fixes. A broken harness means broken decisions, quietly, for months.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "The smallest useful eval harness",
    prompt: `Implement \`run_eval(cases, model_fn)\`. Each case is a (question, expected, category) tuple. A case passes when the expected string appears in the model's answer (case-insensitive). Return a dict with "total" (number of cases), "passed", "rate" (passed / total, 0.0 when empty) and "per_category" (dict of category -> pass rate, 0.0 when a category has no cases — which cannot happen, but keep the shape).`,
    starter: String.raw`def run_eval(cases, model_fn):
    """Run the eval set against a model function. Returns a report dict."""
    raise NotImplementedError("run_eval is not implemented yet")
`,
    solution: String.raw`def run_eval(cases, model_fn):
    """Run the eval set against a model function. Returns a report dict."""
    total = len(cases)
    passed = 0
    per_category = {}
    for question, expected, category in cases:
        answer = model_fn(question)
        ok = expected.lower() in answer.lower()
        if ok:
            passed += 1
        if category not in per_category:
            per_category[category] = [0, 0]
        per_category[category][0] += 1
        per_category[category][1] += 1 if ok else 0
    rates = {cat: (p / n if n else 0.0) for cat, (n, p) in per_category.items()}
    return {"total": total, "passed": passed, "rate": (passed / total if total else 0.0), "per_category": rates}
`,
    tests: String.raw`def test_passes():
    cases = [("When does the buffet open?", "6pm", "dining"),
             ("When does the show start?", "9pm", "shows")]
    def model(q):
        return "The buffet opens at 6pm."
    report = run_eval(cases, model)
    assert report["total"] == 2
    assert report["passed"] == 1
    assert report["rate"] == 0.5
def test_categories():
    cases = [("q1", "yes", "a"), ("q2", "yes", "a"), ("q3", "yes", "b")]
    report = run_eval(cases, lambda q: "yes")
    assert report["per_category"] == {"a": 1.0, "b": 1.0}
    report = run_eval(cases, lambda q: "no")
    assert report["per_category"] == {"a": 0.0, "b": 0.0}
def test_empty():
    report = run_eval([], lambda q: "x")
    assert report == {"total": 0, "passed": 0, "rate": 0.0, "per_category": {}}
def test_case():
    cases = [("q", "PARIS", "geo")]
    assert run_eval(cases, lambda q: "paris is the capital")["passed"] == 1
def _run_tests():
    tests = [
        ("counts passes by containment", test_passes),
        ("per-category rates are separate", test_categories),
        ("empty eval set is zero", test_empty),
        ("matching is case-insensitive", test_case),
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
      "A case passes when the expected string appears in the answer, lowercased on both sides.",
      "Track passes per category as well as overall — the per-category rates are the report.",
      "Minimal fix: count passes overall and per category; rate is passed/total, 0.0 when empty.",
    ],
  },
  bugHunt:   {
    title: "The harness that passes everything",
    prompt: `This harness reports 100% on a model that answers every question wrong — the team shipped a regression because the harness said it was fine. The report shape is right — only the pass condition is wrong. Find the bug and fix it.`,
    starter: String.raw`def run_eval(cases, model_fn):
    total = len(cases)
    passed = 0
    per_category = {}
    for question, expected, category in cases:
        answer = model_fn(question)
        ok = len(answer) > 0
        if ok:
            passed += 1
        if category not in per_category:
            per_category[category] = [0, 0]
        per_category[category][0] += 1
        per_category[category][1] += 1 if ok else 0
    rates = {cat: (p / n if n else 0.0) for cat, (n, p) in per_category.items()}
    return {"total": total, "passed": passed, "rate": (passed / total if total else 0.0), "per_category": rates}
`,
    solution: String.raw`def run_eval(cases, model_fn):
    total = len(cases)
    passed = 0
    per_category = {}
    for question, expected, category in cases:
        answer = model_fn(question)
        ok = expected.lower() in answer.lower()
        if ok:
            passed += 1
        if category not in per_category:
            per_category[category] = [0, 0]
        per_category[category][0] += 1
        per_category[category][1] += 1 if ok else 0
    rates = {cat: (p / n if n else 0.0) for cat, (n, p) in per_category.items()}
    return {"total": total, "passed": passed, "rate": (passed / total if total else 0.0), "per_category": rates}
`,
    tests: String.raw`def test_wrong():
    cases = [("q1", "6pm", "dining"), ("q2", "9pm", "shows")]
    report = run_eval(cases, lambda q: "I don't know.")
    assert report["passed"] == 0
    assert report["rate"] == 0.0
def test_right():
    cases = [("q1", "6pm", "dining")]
    report = run_eval(cases, lambda q: "The buffet opens at 6pm.")
    assert report["passed"] == 1
def test_empty_answer():
    cases = [("q1", "6pm", "dining")]
    report = run_eval(cases, lambda q: "")
    assert report["passed"] == 0
def _run_tests():
    tests = [
        ("wrong answers fail", test_wrong),
        ("right answers still pass", test_right),
        ("empty answer fails", test_empty_answer),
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
      "A model answering 'I don't know' to everything scores 100% — what is the pass condition checking?",
      "It checks that the answer is non-empty, not that it contains the expected answer.",
      "Minimal fix: ok = expected.lower() in answer.lower().",
    ],
  },
  quiz: [
    {
      question: "How does the smallest useful eval harness grade a case?",
      options: [
        "Exact match",
        "Containment — the expected answer appears in the model's answer, case-insensitive",
        "Length of the answer",
        "The model's confidence",
      ],
      answer: 1,
      explain: "Containment grades meaning, not strings. Exact match punishes correct answers phrased differently.",
    },
    {
      question: "Why does the report need per-category rates, not just an overall rate?",
      options: [
        "They look better",
        "An overall 85% can hide a 40% in refunds — the category rates say where to fix",
        "Categories are required",
        "Overall rates are wrong",
      ],
      answer: 1,
      explain: "The overall rate answers 'is it good?' The per-category rates answer 'where is it bad?' — and 'where' decides what to fix.",
    },
    {
      question: "Why does the harness take the model as a function argument?",
      options: [
        "To save memory",
        "So the same harness grades the old model, the new model, a prompt change or a stub",
        "To make it slower",
        "It is a convention",
      ],
      answer: 1,
      explain: "The harness does not know what a model is, only that it answers questions. That is what makes it reusable across swaps.",
    },
    {
      question: "Where should new eval cases come from?",
      options: [
        "Invented by the team",
        "Real user questions, plus every production failure as a new case",
        "Public benchmarks",
        "The model itself",
      ],
      answer: 1,
      explain: "Real questions test the product; invented ones test the demo. Every production failure becomes a case, so it cannot recur silently.",
    },
    {
      question: "What makes an expected answer gradable by containment?",
      options: [
        "It is long",
        "It is short and checkable — a time, a name, a number",
        "It is in English",
        "It is unique",
      ],
      answer: 1,
      explain: "A case whose expected answer is a paragraph cannot be graded by containment. Short, checkable expectations are what make the harness work.",
    }
  ],
};
