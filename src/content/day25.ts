import type { DayContent } from "./types";

/** Day 25 — Rerankers. Verified with scripts/verify-content.mjs. */
export const day25: DayContent = {
  day: 25,
  phase: 2,
  kind: "content",
  title: "Rerankers",
  concept: "Rerank top-50 to top-5, measure precision gain",
  minutes: 80,
  sections: [
    {
      heading: "Retrieval is fast; reranking is careful",
      text: `Retrieval has to be fast, so it uses cheap signals: a dot product, a keyword count. A reranker can afford to be slow and careful, because it only looks at the top 50 candidates instead of the whole corpus.

A cross-encoder reranker reads the query and a document together — one input, one relevance score — so it can see how the words interact. That joint reading is what makes it more accurate than the bi-encoder retrieval that embedded them separately. The price is speed: scoring 50 documents costs 50 model calls, which is why reranking happens after retrieval, never instead of it.

The pattern is a funnel: retrieve 50 cheaply, rerank to 5 carefully, show the user the 5.`,
      examples: [
        {
          title: "The funnel, in numbers",
          code: String.raw`retrieved = 50
reranked = 5
print("kept:", reranked, "of", retrieved)
print("precision if 3 of the 5 are relevant:", 3 / 5)`,
          expectedOutput: "kept: 5 of 50\nprecision if 3 of the 5 are relevant: 0.6",
        },
        {
          title: "A joint score beats separate vectors",
          code: String.raw`query = "refund policy"
doc_a = "Our refund policy allows returns within 30 days."
doc_b = "Shipping policy: orders arrive in 3 days."
for name, doc in [("A", doc_a), ("B", doc_b)]:
    overlap = len(set(query.split()) & set(doc.lower().split()))
    print(name, "shared words:", overlap)`,
          expectedOutput: "A shared words: 2\nB shared words: 0",
        },
      ],
    },
    {
      heading: "Measuring the gain",
      text: `Reranking is only worth its cost if it measurably improves results. Measure precision@5 before and after: of the 5 documents shown, how many are actually relevant?

Run the same golden set through retrieval alone and through retrieval-plus-rerank, and compare. If the reranker does not move precision@5, drop it — it is latency and cost for nothing. If it moves it by 10 points, it is the cheapest accuracy you will buy anywhere in the pipeline.

Watch the failure mode: a reranker trained on one domain can be confidently wrong on another. Validate on your own queries, not on the vendor's benchmark.

> Why it matters in production: the funnel is a latency budget. Fifty cross-encoder calls at 20ms each is a second of latency — often the whole budget. Batch the calls, cache frequent queries, and keep the reranked set small.`,
      examples: [
        {
          title: "Precision before and after",
          code: String.raw`before = ["good", "bad", "bad", "good", "bad"]
after = ["good", "good", "good", "bad", "bad"]
print("precision@5 before:", sum(1 for x in before if x == "good") / 5)
print("precision@5 after:", sum(1 for x in after if x == "good") / 5)`,
          expectedOutput: "precision@5 before: 0.4\nprecision@5 after: 0.6",
        },
      ],
    },
    {
      heading: "What a cross-encoder actually scores",
      text: `The toy scorer in this lesson is honest about what it is: word overlap between query and document, plus a bonus for an exact phrase match. A real cross-encoder learns far subtler signals, but the interface is identical — a function from (query, document) to a single number — and the pipeline around it is the same.

Keep the scorer behind that one-function interface. Then swapping the toy scorer for a real model later changes one function, not the whole pipeline.`,
      examples: [
        {
          title: "Phrase bonus changes the order",
          code: String.raw`def score(query, doc):
    words = set(query.split())
    overlap = len(words & set(doc.lower().split()))
    bonus = 2 if query in doc.lower() else 0
    return overlap + bonus

print(score("refund policy", "our refund policy allows returns"))
print(score("refund policy", "refund and shipping info"))`,
          expectedOutput: "4\n1",
        },
      ],
    },
  ],
  challenge: {
    title: "Rerank top-50 to top-5",
    prompt: `Implement \`cross_score\`, \`rerank\` and \`precision_at_k\`. \`cross_score(query, doc)\` is word overlap between the query and the document plus 2 if the whole query phrase appears in the document. \`rerank\` scores every candidate, sorts best first (ties by doc id), and returns the top_n ids. \`precision_at_k\` is the fraction of the top-k ids that are in the relevant set.`,
    starter: String.raw`def cross_score(query, doc):
    """Word overlap plus 2 if the full query phrase appears
    in the document (case-insensitive)."""
    raise NotImplementedError("cross_score is not implemented yet")


def rerank(query, candidates, top_n=5):
    """candidates is a list of (doc_id, text). Return the top_n
    doc ids by cross_score, best first."""
    raise NotImplementedError("rerank is not implemented yet")


def precision_at_k(ranked_ids, relevant, k=5):
    """Fraction of ranked_ids[:k] that are in relevant."""
    raise NotImplementedError("precision_at_k is not implemented yet")
`,
    solution: String.raw`def cross_score(query, doc):
    """Word overlap plus 2 if the full query phrase appears
    in the document (case-insensitive)."""
    query_words = set(query.lower().split())
    doc_words = set(doc.lower().split())
    score = len(query_words & doc_words)
    if query.lower() in doc.lower():
        score += 2
    return score


def rerank(query, candidates, top_n=5):
    """candidates is a list of (doc_id, text). Return the top_n
    doc ids by cross_score, best first."""
    scored = [(cross_score(query, text), doc_id) for doc_id, text in candidates]
    scored.sort(key=lambda item: (-item[0], item[1]))
    return [doc_id for _, doc_id in scored[:top_n]]


def precision_at_k(ranked_ids, relevant, k=5):
    """Fraction of ranked_ids[:k] that are in relevant."""
    top = ranked_ids[:k]
    if not top:
        return 0.0
    hits = len([d for d in top if d in set(relevant)])
    return hits / len(top)
`,
    tests: String.raw`CANDIDATES = [
    (1, "refund policy allows returns within thirty days"),
    (2, "shipping times are three to five days"),
    (3, "refund and return process for damaged items"),
    (4, "our refund policy covers all orders"),
    (5, "password reset instructions for your account"),
]


def test_cross_score():
    assert cross_score("refund policy", "our refund policy covers all") == 4
    assert cross_score("refund policy", "shipping info") == 0


def test_rerank():
    assert rerank("refund policy", CANDIDATES, top_n=2) == [1, 4]
    assert rerank("refund policy", CANDIDATES, top_n=5)[0] == 1


def test_precision():
    assert precision_at_k([1, 2, 3, 4, 5], [1, 3], k=5) == 0.4
    assert precision_at_k([1, 2], [1, 2], k=2) == 1.0
    assert precision_at_k([], [1], k=5) == 0.0


def test_rerank_improves_precision():
    before = [2, 5, 1, 3, 4]
    after = rerank("refund policy", CANDIDATES, top_n=5)
    relevant = [1, 3, 4]
    assert precision_at_k(after, relevant) >= precision_at_k(before, relevant)

def _run_tests():
    tests = [
        ("cross-encoder score", test_cross_score),
        ("rerank picks the best", test_rerank),
        ("precision at k", test_precision),
        ("reranking improves precision", test_rerank_improves_precision),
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
      "cross_score counts the words the query and document share, then adds 2 when the whole query string appears in the document.",
      "rerank scores every candidate and sorts by score descending, id ascending for ties.",
      "Minimal fix: precision_at_k counts how many of the first k ids are relevant and divides by k (or by the list length when it is shorter).",
    ],
  },
  bugHunt: {
    title: "The reranker that promotes the worst",
    prompt: `After reranking was added, the top-5 results got worse, not better — the least relevant documents now sit at the top. The rerank function below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def cross_score(query, doc):
    query_words = set(query.lower().split())
    doc_words = set(doc.lower().split())
    score = len(query_words & doc_words)
    if query.lower() in doc.lower():
        score += 2
    return score


def rerank(query, candidates, top_n=5):
    scored = [(cross_score(query, text), doc_id) for doc_id, text in candidates]
    scored.sort(key=lambda item: (item[0], item[1]))
    return [doc_id for _, doc_id in scored[:top_n]]
`,
    solution: String.raw`def cross_score(query, doc):
    query_words = set(query.lower().split())
    doc_words = set(doc.lower().split())
    score = len(query_words & doc_words)
    if query.lower() in doc.lower():
        score += 2
    return score


def rerank(query, candidates, top_n=5):
    scored = [(cross_score(query, text), doc_id) for doc_id, text in candidates]
    scored.sort(key=lambda item: (-item[0], item[1]))
    return [doc_id for _, doc_id in scored[:top_n]]
`,
    tests: String.raw`CANDIDATES = [
    (1, "refund policy allows returns within thirty days"),
    (2, "shipping times are three to five days"),
    (3, "our refund policy covers all orders"),
]


def test_best_first():
    assert rerank("refund policy", CANDIDATES, top_n=1) == [1]


def test_order_is_descending():
    assert rerank("refund policy", CANDIDATES, top_n=3) == [1, 3, 2]

def _run_tests():
    tests = [
        ("best document first", test_best_first),
        ("order is descending by score", test_order_is_descending),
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
      "The top result should have the highest score. Check which end of the sorted list the function returns.",
      "Sorting by score ascending puts the worst documents first.",
      "Minimal fix: sort by -score (descending), id ascending for ties.",
    ],
  },
  quiz: [
    {
      question: "Why does a reranker only look at the top 50, not the whole corpus?",
      options: [
        "It cannot read more than 50 documents",
        "Scoring each document jointly is slow, so it runs only on the cheap retrieval's shortlist",
        "The corpus has only 50 documents",
        "Top-50 is a legal limit",
      ],
      answer: 1,
      explain: "A cross-encoder call per document is expensive; the funnel keeps it affordable.",
    },
    {
      question: "What makes a cross-encoder more accurate than a bi-encoder retriever?",
      options: [
        "It is bigger",
        "It reads the query and the document together, so it can see how their words interact",
        "It uses more dimensions",
        "It is faster",
      ],
      answer: 1,
      explain: "Joint reading lets the model compare the two texts directly instead of comparing separate vectors.",
    },
    {
      question: "How do you decide whether a reranker is worth its cost?",
      options: [
        "Check the vendor's benchmark",
        "Measure precision@5 before and after on your own golden set",
        "Count the model parameters",
        "Time one query",
      ],
      answer: 1,
      explain: "Only a measured gain on your queries justifies the extra latency and cost.",
    },
    {
      question: "Fifty reranker calls at 20ms each cost about how much latency?",
      options: [
        "20ms",
        "1 second",
        "50ms",
        "5 seconds",
      ],
      answer: 1,
      explain: "50 x 20ms = 1000ms \u2014 often the whole latency budget, so batch and keep the set small.",
    },
    {
      question: "Reranking puts the least relevant document first. What is the most likely bug?",
      options: [
        "The scorer is wrong",
        "The results are sorted ascending by score instead of descending",
        "top_n is too small",
        "The query is too long",
      ],
      answer: 1,
      explain: "Ascending sort returns the lowest scores first \u2014 the worst documents on top.",
    },
  ],
};
