import type { DayContent } from "./types";

/** Day 32 — Metrics: faithfulness, context precision and recall. Verified with scripts/verify-content.mjs. */
export const day32: DayContent = {
  day: 32,
  phase: 2,
  kind: "content",
  title: "Metrics: faithfulness, context precision and recall",
  concept: "Implement faithfulness scoring by hand",
  minutes: 80,
  sections: [
    {
      heading: "Three numbers that describe a RAG answer",
      text: `RAGAS, the standard RAG eval framework, scores a system on three ideas that map to three questions a user would ask:

- Faithfulness: is every claim in the answer supported by the retrieved context? A faithful answer never invents a fact the context does not contain.
- Context precision: of the chunks retrieved, how many were actually relevant? High precision means the retriever did not waste the context window on noise.
- Context recall: of the chunks that were relevant, how many did retrieval find? High recall means the answer had everything it needed.

Precision and recall pull in opposite directions: retrieving more chunks raises recall and lowers precision. The art is the balance, and the numbers are how you see it.`,
      examples: [
        {
          title: "Precision vs recall, by hand",
          code: String.raw`retrieved = [1, 2, 3, 4, 5]
relevant = [1, 3, 6]
precision = len(set(retrieved) & set(relevant)) / len(retrieved)
recall = len(set(retrieved) & set(relevant)) / len(relevant)
print("precision:", round(precision, 2))
print("recall:", round(recall, 2))`,
          expectedOutput: "precision: 0.4\nrecall: 0.67",
        },
        {
          title: "Faithfulness is a claim check",
          code: String.raw`claims = ["refund is 30 days", "shipping is free", "returns need a receipt"]
supported = [True, False, True]
print("faithfulness:", sum(supported) / len(claims))`,
          expectedOutput: "faithfulness: 0.6666666666666666",
        },
      ],
    },
    {
      heading: "Faithfulness, scored by hand",
      text: `The toy faithfulness scorer in this lesson is deliberately simple: a claim is "supported" when its content words appear in the retrieved context. A real judge uses an LLM to check each claim against the context, which catches paraphrases the word-overlap version misses — but the shape is identical: split the answer into claims, check each one, divide supported by total.

The lesson is the discipline, not the scorer: an answer is a list of claims, and each claim either has a source or it does not. "Mostly supported" is not a number; supported/total is.

> Why it matters in production: faithfulness is the hallucination metric. A system can have perfect recall and still hallucinate — it retrieved everything and then invented the rest. Measure faithfulness on every eval run, and block deploys when it drops.`,
      examples: [
        {
          title: "Splitting an answer into claims",
          code: String.raw`answer = "Refunds take 30 days. Shipping is free."
claims = [c.strip() for c in answer.split(".") if c.strip()]
print(claims)
print(len(claims), "claims")`,
          expectedOutput: "['Refunds take 30 days', 'Shipping is free']\n2 claims",
        },
      ],
    },
    {
      heading: "Reading the three numbers together",
      text: `Read the metrics as a story. Low context recall + high faithfulness: the system is honest but under-informed — fix retrieval. High recall + low precision: the retriever finds everything and buries it in noise — tighten retrieval or add a reranker. High precision + high recall + low faithfulness: the model is the problem, not the retriever — fix the prompt or the model.

Never optimise one number alone. A system that retrieves one perfect chunk scores perfect precision and terrible recall; a system that retrieves everything scores perfect recall and terrible precision. The golden set exists to keep all three honest at once.`,
      examples: [
        {
          title: "Diagnosing from the numbers",
          code: String.raw`precision, recall, faithfulness = 0.9, 0.4, 0.95
if recall < 0.6:
    print("diagnosis: under-informed — fix retrieval")
elif faithfulness < 0.8:
    print("diagnosis: hallucinating — fix the model")`,
          expectedOutput: "diagnosis: under-informed \u2014 fix retrieval",
        },
      ],
    },
  ],
  challenge: {
    title: "Implement faithfulness scoring by hand",
    prompt: `Implement \`split_claims\`, \`faithfulness\`, \`context_precision\` and \`context_recall\`. \`split_claims(answer)\` splits on ".", strips whitespace, and drops empty pieces. \`faithfulness(answer, context)\` is supported/total claims, where a claim is supported when at least half of its content words (lowercased, longer than 2 characters) appear in the lowercased context; an answer with no claims scores 1.0. \`context_precision(retrieved, relevant)\` and \`context_recall(retrieved, relevant)\` are the usual set-overlap ratios; both are 0.0 when their denominator is empty.`,
    starter: String.raw`def split_claims(answer):
    """Split an answer into claims on '.', stripped, no empties."""
    raise NotImplementedError("split_claims is not implemented yet")


def faithfulness(answer, context):
    """Supported claims / total claims. A claim is supported
    when at least half its content words (len > 2, lowercased)
    appear in the lowercased context. No claims -> 1.0."""
    raise NotImplementedError("faithfulness is not implemented yet")


def context_precision(retrieved, relevant):
    """Relevant retrieved / retrieved. Empty retrieved -> 0.0."""
    raise NotImplementedError("context_precision is not implemented yet")


def context_recall(retrieved, relevant):
    """Relevant retrieved / relevant. Empty relevant -> 0.0."""
    raise NotImplementedError("context_recall is not implemented yet")
`,
    solution: String.raw`def split_claims(answer):
    """Split an answer into claims on '.', stripped, no empties."""
    return [part.strip() for part in answer.split(".") if part.strip()]


def _content_words(text):
    return [w for w in text.lower().split() if len(w.strip(".,!?")) > 2]


def faithfulness(answer, context):
    """Supported claims / total claims. A claim is supported
    when at least half its content words (len > 2, lowercased)
    appear in the lowercased context. No claims -> 1.0."""
    claims = split_claims(answer)
    if not claims:
        return 1.0
    ctx = context.lower()
    supported = 0
    for claim in claims:
        words = _content_words(claim)
        if not words:
            supported += 1
            continue
        hits = sum(1 for w in words if w.strip(".,!?") in ctx)
        if hits * 2 >= len(words):
            supported += 1
    return supported / len(claims)


def context_precision(retrieved, relevant):
    """Relevant retrieved / retrieved. Empty retrieved -> 0.0."""
    if not retrieved:
        return 0.0
    hits = len(set(retrieved) & set(relevant))
    return hits / len(retrieved)


def context_recall(retrieved, relevant):
    """Relevant retrieved / relevant. Empty relevant -> 0.0."""
    if not relevant:
        return 0.0
    hits = len(set(retrieved) & set(relevant))
    return hits / len(relevant)
`,
    tests: String.raw`def test_split_claims():
    assert split_claims("Refunds take 30 days. Shipping is free.") == ["Refunds take 30 days", "Shipping is free"]
    assert split_claims("") == []
    assert split_claims("One claim") == ["One claim"]


def test_faithfulness():
    ctx = "the refund window is thirty days from delivery"
    assert faithfulness("The refund window is thirty days.", ctx) == 1.0
    assert faithfulness("Shipping is free worldwide.", ctx) == 0.0
    assert faithfulness("", ctx) == 1.0


def test_faithfulness_partial():
    ctx = "the refund window is thirty days"
    # One supported claim, one unsupported.
    assert faithfulness("The refund window is thirty days. Shipping is free.", ctx) == 0.5


def test_precision_recall():
    assert context_precision([1, 2, 3], [1, 3]) == 2 / 3
    assert context_recall([1, 2, 3], [1, 3, 4]) == 2 / 3
    assert context_precision([], [1]) == 0.0
    assert context_recall([1], []) == 0.0

def _run_tests():
    tests = [
        ("split claims", test_split_claims),
        ("faithfulness", test_faithfulness),
        ("faithfulness is partial", test_faithfulness_partial),
        ("context precision and recall", test_precision_recall),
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
      "split_claims is a split on '.', with strip and a filter for empty pieces.",
      "A claim is supported when at least half its content words appear in the context \u2014 count hits, compare hits * 2 >= len(words).",
      "Minimal fix: precision divides by the number retrieved, recall divides by the number relevant; both return 0.0 on an empty denominator.",
    ],
  },
  bugHunt: {
    title: "The metric that swaps precision and recall",
    prompt: `The eval dashboard says precision is terrible and recall is perfect — but manual inspection shows the opposite. The metric functions below are the suspect. Find the bug and fix it.`,
    starter: String.raw`def context_precision(retrieved, relevant):
    if not relevant:
        return 0.0
    hits = len(set(retrieved) & set(relevant))
    return hits / len(relevant)


def context_recall(retrieved, relevant):
    if not retrieved:
        return 0.0
    hits = len(set(retrieved) & set(relevant))
    return hits / len(retrieved)
`,
    solution: String.raw`def context_precision(retrieved, relevant):
    if not retrieved:
        return 0.0
    hits = len(set(retrieved) & set(relevant))
    return hits / len(retrieved)


def context_recall(retrieved, relevant):
    if not relevant:
        return 0.0
    hits = len(set(retrieved) & set(relevant))
    return hits / len(relevant)
`,
    tests: String.raw`def test_precision_divides_by_retrieved():
    assert context_precision([1, 2, 3, 4], [1, 2]) == 0.5


def test_recall_divides_by_relevant():
    assert context_recall([1, 2, 3, 4], [1, 2]) == 1.0


def test_empty_guards():
    assert context_precision([], [1]) == 0.0
    assert context_recall([1], []) == 0.0

def _run_tests():
    tests = [
        ("precision divides by retrieved", test_precision_divides_by_retrieved),
        ("recall divides by relevant", test_recall_divides_by_relevant),
        ("empty guards", test_empty_guards),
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
      "Precision asks: of what I retrieved, how much was relevant? Recall asks: of what was relevant, how much did I retrieve?",
      "The two functions divide by each other's denominator \u2014 they are swapped.",
      "Minimal fix: precision divides by len(retrieved), recall by len(relevant), with the matching empty guard.",
    ],
  },
  quiz: [
    {
      question: "What does faithfulness measure?",
      options: [
        "How many chunks were retrieved",
        "Whether every claim in the answer is supported by the retrieved context",
        "How fast the answer was",
        "How long the answer is",
      ],
      answer: 1,
      explain: "Faithfulness is the hallucination metric: supported claims over total claims.",
    },
    {
      question: "Context precision is\u2026",
      options: [
        "Relevant retrieved over retrieved",
        "Relevant retrieved over relevant",
        "Retrieved over relevant",
        "Claims supported over claims",
      ],
      answer: 0,
      explain: "Precision asks how much of what you retrieved was actually relevant.",
    },
    {
      question: "Low recall + high faithfulness means\u2026",
      options: [
        "The model is hallucinating",
        "The system is honest but under-informed \u2014 fix retrieval",
        "The retriever is perfect",
        "The prompt is wrong",
      ],
      answer: 1,
      explain: "It answers only from what it retrieved, but retrieval missed relevant chunks.",
    },
    {
      question: "Why is a word-overlap faithfulness scorer only a toy?",
      options: [
        "It is too slow",
        "It misses paraphrases \u2014 a real judge checks each claim against the context with a model",
        "It needs a GPU",
        "It cannot split claims",
      ],
      answer: 1,
      explain: "Word overlap cannot see that 'money back' and 'refund' mean the same thing.",
    },
    {
      question: "Precision and recall were swapped in the dashboard. What symptom appears?",
      options: [
        "Both read 0",
        "Precision looks terrible and recall looks perfect when the opposite is true",
        "The numbers do not change",
        "Faithfulness drops",
      ],
      answer: 1,
      explain: "Swapped denominators invert the story the metrics tell.",
    },
  ],
};
