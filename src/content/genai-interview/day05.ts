import type { DayContent } from "../types";

/**
 * GenAI Interview Day 5 — Evaluation: faithfulness, hallucination metrics, LLM-as-judge.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday05: DayContent = {
  day: 5,
  phase: 1,
  kind: "content",
  title: "Evaluation: faithfulness, hallucination metrics, LLM-as-judge",
  concept: "Prove it works, not just that it runs",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the answer in one breath",
      text: `The interviewer asks: "How do you know the system works — not that it runs, but that its answers are right?" The model answer names three measurements, not one.

**Faithfulness** asks whether every claim in the answer is supported by the retrieved context. A faithful answer can still be wrong if the context is wrong — but an unfaithful answer is inventing things, and that is measurable without a human in the loop.

**Hallucination rate** is the share of answers containing at least one unsupported claim, measured over an eval set of real questions with known answers. It is a rate over many runs, not a property of one answer.

**LLM-as-judge** is a second model grading answers against a rubric — grounded, complete, correct — with the rubric written down and the judge's own biases (it prefers long answers, and answers that sound like its own style) measured and corrected for. The judge is a measuring instrument, and like any instrument it needs calibration.`,
      examples: [
        {
          title: "Faithfulness is a fraction",
          code: String.raw`def faithfulness(answer_claims, context):
    ctx = context.lower()
    supported = sum(1 for c in answer_claims if c.lower() in ctx)
    return supported / len(answer_claims) if answer_claims else 1.0

ctx = "Paris is the capital of France. France is in Europe."
print(faithfulness(["Paris is the capital"], ctx))
print(faithfulness(["Paris is the capital", "Lyon is the capital"], ctx))
print(faithfulness([], ctx))`,
          expectedOutput: "1.0\n0.5\n1.0",
        }
      ],
    },
    {
      heading: "An eval set is the product",
      text: `None of these metrics works without an eval set: a fixed list of questions, the gold answers, and the contexts the system should have used. The eval set is built from real user questions, not from questions the team invented — invented questions test the demo, real ones test the product.

The routine is: run the eval set, record faithfulness and hallucination rate, change one thing, run it again. A change that improves the demo but drops the eval score is a regression, however good it looked. That is the whole discipline of evaluation in one paragraph, and interviewers want to hear the word "regression" — it signals you have shipped something and watched it get worse.

LLM-as-judge needs the same discipline: grade a sample by hand, compare the judge against the human grades, and report the agreement rate. A judge that agrees with humans 60% of the time is a coin flip with confidence.`,
      examples: [
        {
          title: "Judge agreement, measured",
          code: String.raw`human = [1, 0, 1, 1, 0, 1]
judge = [1, 0, 0, 1, 0, 1]
agree = sum(1 for h, j in zip(human, judge) if h == j)
print("agreement:", agree, "/", len(human))
print("agreement rate:", round(agree / len(human), 2))`,
          expectedOutput: "agreement: 5 / 6\nagreement rate: 0.83",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three answers that lose marks:

- **"We check exact match against the gold answer."** Exact match punishes correct answers phrased differently. A RAG answer can be right in five wordings; grading must be about claims and meaning, not strings.
- **"The judge model says it is good."** A judge without a rubric, without human calibration and without a fixed eval set is an opinion, not a measurement. Ask: judge agreement with humans, on what set, with what rubric.
- **"We tested it on ten questions."** Ten questions measure nothing — one lucky run swings the score by 10 points. Eval sets start at dozens of questions and grow with every failure found in production; every production failure becomes a new eval case.

> Why it matters in production: without evals you cannot tell a fix from a regression, and every model swap, prompt change and retrieval tweak becomes a gamble. Evals are what make the system improvable.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Faithfulness scorer and hallucination rate",
    prompt: `Implement \`faithfulness(answer_claims, context)\` and \`hallucination_rate(results)\`. A claim is supported when its lowercased text appears in the lowercased context. \`faithfulness\` returns supported / total, or 1.0 when there are no claims. \`results\` is a list of (claims, context) pairs; \`hallucination_rate\` is the fraction of results whose faithfulness is below 1.0 (0.0 for an empty list).`,
    starter: String.raw`def faithfulness(answer_claims, context):
    """Fraction of claims supported by the context (1.0 if no claims)."""
    raise NotImplementedError("faithfulness is not implemented yet")


def hallucination_rate(results):
    """Fraction of (claims, context) pairs with faithfulness below 1.0."""
    raise NotImplementedError("hallucination_rate is not implemented yet")
`,
    solution: String.raw`def faithfulness(answer_claims, context):
    """Fraction of claims supported by the context (1.0 if no claims)."""
    if not answer_claims:
        return 1.0
    ctx = context.lower()
    supported = sum(1 for c in answer_claims if c.lower() in ctx)
    return supported / len(answer_claims)


def hallucination_rate(results):
    """Fraction of (claims, context) pairs with faithfulness below 1.0."""
    if not results:
        return 0.0
    bad = sum(1 for claims, ctx in results if faithfulness(claims, ctx) < 1.0)
    return bad / len(results)
`,
    tests: String.raw`def test_faith():
    ctx = "Paris is the capital of France. France is in Europe."
    assert faithfulness(["Paris is the capital"], ctx) == 1.0
    assert faithfulness(["Paris is the capital", "Lyon is the capital"], ctx) == 0.5
    assert faithfulness(["Lyon is the capital"], ctx) == 0.0
def test_empty():
    assert faithfulness([], "anything") == 1.0
def test_case():
    assert faithfulness(["PARIS IS THE CAPITAL"], "paris is the capital") == 1.0
def test_rate():
    ctx = "Paris is the capital of France."
    results = [(["Paris is the capital"], ctx), (["Lyon is the capital"], ctx)]
    assert hallucination_rate(results) == 0.5
    assert hallucination_rate([]) == 0.0
def _run_tests():
    tests = [
        ("faithfulness counts supported claims", test_faith),
        ("no claims scores 1.0", test_empty),
        ("matching is case-insensitive", test_case),
        ("hallucination rate over a set", test_rate),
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
      "A claim is supported when its lowercased text appears in the lowercased context.",
      "Hallucination rate counts whole answers below perfect faithfulness, not individual claims.",
      "Minimal fix: faithfulness returns supported / total (1.0 when empty); hallucination_rate counts pairs with faithfulness < 1.0 over all pairs.",
    ],
  },
  bugHunt:   {
    title: "The scorer that calls everything faithful",
    prompt: `This faithfulness scorer reports 1.0 on answers that invent facts. The hallucination-rate function is right — only the support check inside \`faithfulness\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def faithfulness(answer_claims, context):
    if not answer_claims:
        return 1.0
    ctx = context.lower()
    supported = sum(1 for c in answer_claims if any(w in ctx for w in c.lower().split()))
    return supported / len(answer_claims)


def hallucination_rate(results):
    if not results:
        return 0.0
    bad = sum(1 for claims, ctx in results if faithfulness(claims, ctx) < 1.0)
    return bad / len(results)
`,
    solution: String.raw`def faithfulness(answer_claims, context):
    if not answer_claims:
        return 1.0
    ctx = context.lower()
    supported = sum(1 for c in answer_claims if c.lower() in ctx)
    return supported / len(answer_claims)


def hallucination_rate(results):
    if not results:
        return 0.0
    bad = sum(1 for claims, ctx in results if faithfulness(claims, ctx) < 1.0)
    return bad / len(results)
`,
    tests: String.raw`def test_invented():
    ctx = "Paris is the capital of France."
    assert faithfulness(["Lyon is the capital"], ctx) == 0.0
def test_partial():
    ctx = "Paris is a city in France."
    assert faithfulness(["Paris is the capital"], ctx) == 0.0
def test_genuine():
    ctx = "Paris is the capital of France."
    assert faithfulness(["Paris is the capital"], ctx) == 1.0
def _run_tests():
    tests = [
        ("invented claim is not supported", test_invented),
        ("partial overlap is not support", test_partial),
        ("genuine claim still passes", test_genuine),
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
      "The claim 'Lyon is the capital' shares words with the context — which words, and is that enough?",
      "Support means the whole claim appears in the context, not that any single word does.",
      "Minimal fix: a claim is supported when c.lower() appears in the lowercased context as a whole, not when any one word matches.",
    ],
  },
  quiz: [
    {
      question: "What does faithfulness measure?",
      options: [
        "Whether the answer is fluent",
        "Whether every claim in the answer is supported by the retrieved context",
        "Whether the answer matches the gold answer exactly",
        "Whether the model is confident",
      ],
      answer: 1,
      explain: "Faithfulness checks claim support against the retrieved context. A faithful answer can still be wrong if the context is wrong — but an unfaithful answer is inventing things.",
    },
    {
      question: "Why is exact-match grading wrong for RAG answers?",
      options: [
        "It is too slow",
        "A correct answer can be phrased many ways, and exact match punishes all but one",
        "It needs a bigger model",
        "It cannot handle numbers",
      ],
      answer: 1,
      explain: "RAG answers are free text. Grading must be about claims and meaning, not string equality.",
    },
    {
      question: "What does an LLM-as-judge need before its grades mean anything?",
      options: [
        "A bigger judge model",
        "A written rubric, a fixed eval set, and measured agreement with human grades",
        "More temperature",
        "Longer answers to grade",
      ],
      answer: 1,
      explain: "A judge is a measuring instrument: it needs a rubric, a fixed set to grade, and calibration against human graders — otherwise it is an opinion.",
    },
    {
      question: "Your eval set has 10 questions and the score swings 10 points per run. What is wrong?",
      options: [
        "The model is broken",
        "The set is too small — one question swings the score by 10 points, so nothing is measured",
        "The rubric is wrong",
        "The questions are too hard",
      ],
      answer: 1,
      explain: "Ten questions cannot measure anything reliably. Eval sets start at dozens of questions and grow with every production failure.",
    },
    {
      question: "A prompt change improves the demo but drops the eval score. What is it?",
      options: [
        "A win — demos matter more",
        "A regression: the eval score is the measurement, the demo is one lucky run",
        "A tie",
        "A prompt bug",
      ],
      answer: 1,
      explain: "The eval set is the measurement. A change that drops it is a regression, however good the demo looked.",
    }
  ],
};
