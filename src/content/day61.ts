import type { DayContent } from "./types";

export const day61: DayContent = {
  day: 61,
  phase: 4,
  kind: "content",
  title: "Eval frameworks: RAGAS deep dive",
  concept: "Run RAGAS on Capstone 2 outputs",
  minutes: 80,
  sections: [
    {
      heading: "Why vibes are not a metric",
      text: `You built a RAG API in Capstone 2. It answers questions, and the answers look good. But "looks good" is not an evaluation, and it is exactly how a bad retrieval change ships to production: someone reads three answers, nods, and deploys.

RAGAS is the standard framework for scoring RAG systems. It breaks quality into separate, measurable pieces instead of one gut feeling: did the answer stay faithful to the retrieved context, did retrieval bring back the right documents, and did it bring back all of them? Each piece gets a number, so a change can be judged on numbers instead of taste.`,
      examples: [
        {
          title: "Faithfulness by hand",
          code: String.raw`claims = ["Paris is the capital of France",
          "Paris has 2 million people",
          "Paris is in Italy"]
supported = [True, True, False]
faithful = sum(supported) / len(claims)
print("faithfulness:", faithful)`,
          expectedOutput: "faithfulness: 0.6666666666666666",
        },
      ],
    },
    {
      heading: "The three RAGAS metrics that matter",
      text: `Faithfulness is the share of claims in the answer that the retrieved context actually supports. A claim the context does not support is a hallucination, even if it happens to be true in the world.

Context precision is the share of retrieved documents that are relevant, in rank order. Retrieving junk above the good document costs tokens and distracts the generator. Context recall is the share of all relevant documents in the corpus that retrieval found at all. Precision without recall means you answered from a narrow slice; recall without precision means you paid to read junk.

RAGAS itself uses an LLM to judge each claim, which makes it expensive and a little noisy. Here you implement the same three metrics by hand on labelled data, so you can see exactly what each number means before you trust a framework to compute it.`,
      examples: [
        {
          title: "Precision and recall of retrieval",
          code: String.raw`retrieved = [True, True, False, True]  # relevant?
total_relevant_in_corpus = 6
precision = sum(retrieved) / len(retrieved)
recall = sum(retrieved) / total_relevant_in_corpus
print("precision:", precision)
print("recall:", recall)`,
          expectedOutput: "precision: 0.75\nrecall: 0.5",
        },
        {
          title: "One overall RAGAS-style score",
          code: String.raw`faithfulness = 0.8
precision = 0.75
recall = 0.5
overall = (faithfulness + precision + recall) / 3
print("overall:", round(overall, 3))`,
          expectedOutput: "overall: 0.683",
        },
      ],
    },
    {
      heading: "Running RAGAS on Capstone 2",
      text: `Take the golden set you built on Day 31: questions, the documents that should answer them, and the answers your Capstone 2 API produced. Score every answer with the three metrics and write the numbers down. That is your baseline.

From now on, any change to the chunker, the embedder, the reranker or the prompt must beat the baseline on this same set, or it does not ship. That is the whole point of an eval framework: it turns "I think the new chunker is better" into a number you can argue with.

> Why it matters in production: evals are the only thing standing between a retrieval tweak and a silent regression. Teams that score every change catch the day the new embedder quietly drops recall by ten points. Teams that eyeball answers find out from users.`,
      examples: [
        {
          title: "Score a batch of answers",
          code: String.raw`answers = [
    {"faithfulness": 1.0, "precision": 0.8, "recall": 0.6},
    {"faithfulness": 0.5, "precision": 1.0, "recall": 0.4},
    {"faithfulness": 0.75, "precision": 0.6, "recall": 0.8},
]
for key in ["faithfulness", "precision", "recall"]:
    mean = sum(a[key] for a in answers) / len(answers)
    print(key, "mean:", round(mean, 3))`,
          expectedOutput: "faithfulness mean: 0.75\nprecision mean: 0.8\nrecall mean: 0.6",
        },
      ],
    },
  ],
  challenge: 
  {
    title: "Run RAGAS on Capstone 2 outputs",
    prompt: `Implement the three RAGAS-style metrics by hand, plus a report that combines them. faithfulness takes the answer's claims and a same-length list of booleans saying whether the retrieved context supports each claim. context_precision takes a list of booleans, one per retrieved document in rank order. context_recall takes how many relevant documents were retrieved and how many relevant documents exist in the whole corpus. Empty inputs: faithfulness is 1.0 (nothing to contradict), precision and recall are 0.0.`,
    starter: String.raw`def faithfulness(claims, supported):
    """Share of answer claims supported by the retrieved context."""
    raise NotImplementedError("faithfulness is not implemented yet")


def context_precision(relevant_flags):
    """Share of retrieved documents that are relevant."""
    raise NotImplementedError("context_precision is not implemented yet")


def context_recall(found_relevant, total_relevant):
    """Share of all relevant documents that retrieval found."""
    raise NotImplementedError("context_recall is not implemented yet")


def ragas_report(claims, supported, relevant_flags,
                 found_relevant, total_relevant):
    """Return a dict with faithfulness, context_precision,
    context_recall and overall (the mean of the three)."""
    raise NotImplementedError("ragas_report is not implemented yet")
`,
    solution: String.raw`def faithfulness(claims, supported):
    """Share of answer claims supported by the retrieved context."""
    if not claims:
        return 1.0
    return sum(1 for s in supported if s) / len(claims)


def context_precision(relevant_flags):
    """Share of retrieved documents that are relevant."""
    if not relevant_flags:
        return 0.0
    return sum(1 for f in relevant_flags if f) / len(relevant_flags)


def context_recall(found_relevant, total_relevant):
    """Share of all relevant documents that retrieval found."""
    if total_relevant == 0:
        return 0.0
    return found_relevant / total_relevant


def ragas_report(claims, supported, relevant_flags,
                 found_relevant, total_relevant):
    """Return a dict with faithfulness, context_precision,
    context_recall and overall (the mean of the three)."""
    f = faithfulness(claims, supported)
    p = context_precision(relevant_flags)
    r = context_recall(found_relevant, total_relevant)
    return {
        "faithfulness": f,
        "context_precision": p,
        "context_recall": r,
        "overall": (f + p + r) / 3,
    }
`,
    tests: String.raw`def test_faithfulness():
    assert faithfulness(["a", "b", "c"], [True, True, False]) == 2 / 3
    assert faithfulness(["a"], [True]) == 1.0
    assert faithfulness([], []) == 1.0


def test_context_precision():
    assert context_precision([True, True, False, False]) == 0.5
    assert context_precision([True, True, True]) == 1.0
    assert context_precision([]) == 0.0


def test_context_recall():
    assert context_recall(3, 6) == 0.5
    assert context_recall(6, 6) == 1.0
    assert context_recall(0, 4) == 0.0


def test_ragas_report():
    r = ragas_report(["a", "b"], [True, False],
                     [True, False, True], 2, 4)
    assert r["faithfulness"] == 0.5
    assert abs(r["context_precision"] - 2 / 3) < 1e-9
    assert r["context_recall"] == 0.5
    assert abs(r["overall"] - (0.5 + 2 / 3 + 0.5) / 3) < 1e-9


def test_report_empty():
    r = ragas_report([], [], [], 0, 0)
    assert r["faithfulness"] == 1.0
    assert r["context_precision"] == 0.0
    assert r["context_recall"] == 0.0
    assert r["overall"] == 1 / 3

def _run_tests():
    tests = [
        ("faithfulness counts supported claims", test_faithfulness),
        ("context precision over retrieved docs", test_context_precision),
        ("context recall over all relevant docs", test_context_recall),
        ("report combines the three metrics", test_ragas_report),
        ("report handles the empty case", test_report_empty),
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
      "Each metric is one division: supported claims over all claims, relevant retrieved over all retrieved, found relevant over all relevant in the corpus.",
      "Guard the empty cases first: no claims means faithfulness 1.0, no retrieved documents means precision 0.0, no relevant documents in the corpus means recall 0.0.",
      "Minimal fix: faithfulness returns sum(supported)/len(claims) with 1.0 for empty; precision returns sum(flags)/len(flags) with 0.0 for empty; recall returns found/total with 0.0 when total is 0; the report averages the three.",
    ],
  },
  bugHunt: 
  {
    title: "The recall that flattered the retriever",
    prompt: `A teammate's recall numbers looked great — 0.75 on a corpus where the retriever only found half the relevant documents. The function below is the suspect. Only context_recall is wrong; the rest of the harness is fine.`,
    starter: String.raw`def context_recall(found_relevant, total_relevant, retrieved_total):
    """Share of all relevant documents that retrieval found."""
    if retrieved_total == 0:
        return 0.0
    return found_relevant / retrieved_total
`,
    solution: String.raw`def context_recall(found_relevant, total_relevant, retrieved_total):
    """Share of all relevant documents that retrieval found."""
    if total_relevant == 0:
        return 0.0
    return found_relevant / total_relevant
`,
    tests: String.raw`def test_recall_uses_total_relevant():
    # 4 docs retrieved, 3 relevant, but 6 relevant exist in the corpus.
    assert context_recall(3, 6, 4) == 0.5


def test_recall_full():
    assert context_recall(6, 6, 6) == 1.0


def test_recall_zero():
    assert context_recall(0, 5, 3) == 0.0

def _run_tests():
    tests = [
        ("recall divides by total relevant in corpus", test_recall_uses_total_relevant),
        ("recall is 1 when everything is retrieved", test_recall_full),
        ("recall is 0 when nothing relevant is retrieved", test_recall_zero),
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
      "Recall asks: of everything relevant that exists, how much did we find? Which denominator answers that question?",
      "The buggy version divides by how many documents were retrieved. That is precision's denominator, not recall's.",
      "Minimal fix: divide by total_relevant, and guard on total_relevant == 0 instead of retrieved_total == 0.",
    ],
  },
  quiz: [
    {
      question: "What does faithfulness measure in RAGAS?",
      options: [
        "How fluent the answer sounds",
        "The share of claims in the answer that the retrieved context supports",
        "How many documents were retrieved",
        "How fast the answer was generated",
      ],
      answer: 1,
      explain: "Faithfulness is groundedness: every claim in the answer should be supported by the retrieved context. An unsupported claim is a hallucination, even if it is true in the world.",
    },
    {
      question: "Context precision is 1.0 and context recall is 0.4. What does that mean?",
      options: [
        "Retrieval is perfect",
        "Everything retrieved was relevant, but most relevant documents were never found",
        "The answers are all hallucinations",
        "The corpus has no relevant documents",
      ],
      answer: 1,
      explain: "Precision 1.0 means no junk was retrieved; recall 0.4 means only 40% of the relevant documents in the corpus were found. The answer is built from a narrow slice.",
    },
    {
      question: "Why score retrieval and generation separately instead of one overall score?",
      options: [
        "It makes the report longer",
        "So a bad change can be traced to retrieval or to generation instead of blamed on the whole system",
        "RAGAS requires three numbers",
        "One score is always wrong",
      ],
      answer: 1,
      explain: "Separate metrics localise the fault. If faithfulness drops while precision holds, the generator is the problem, not retrieval — and you fix the right part.",
    },
    {
      question: "Your new chunker raises faithfulness from 0.7 to 0.85 but drops context recall from 0.8 to 0.5. What should you do?",
      options: [
        "Ship it — faithfulness is the only metric that matters",
        "Do not ship it on the faithfulness gain alone; investigate the recall drop first",
        "Average the two and ship if the average rose",
        "Re-run the eval on different questions until recall recovers",
      ],
      answer: 1,
      explain: "A metric that improves while another collapses is a trade-off, not a win. The recall drop may mean answers now miss key facts. Investigate before shipping.",
    },
    {
      question: "Why run the same golden set for every change instead of fresh questions each time?",
      options: [
        "Fresh questions are harder to write",
        "A fixed set makes scores comparable across changes — otherwise you cannot tell a better system from an easier test",
        "Golden sets are required by law",
        "Fresh questions leak into training data",
      ],
      answer: 1,
      explain: "Comparability is the point of a regression suite. Changing the test at the same time as the system makes the numbers meaningless.",
    },
  ],
};
