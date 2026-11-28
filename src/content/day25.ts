import type { DayContent } from "./types";

/**
 * Day 25 — Late interaction: ColBERT and rerankers.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 * All scoring is pure Python — no model or reranker library is imported.
 */
export const day25: DayContent = {
  day: 25,
  phase: 2,
  kind: "content",
  title: "Late interaction: ColBERT and rerankers",
  concept: "ColBERT late interaction, then rerank top-50 to top-5",
  minutes: 80,
  sections: [
    {
      heading: "Bi-encoders are fast and forgetful",
      text: `A bi-encoder embeds the query into one vector and each document into one vector, then compares them with a dot product. It is fast — the document vectors are precomputed — but it compresses a whole document into a single point, so the fine detail is lost. A query about "refund window for damaged items" and a document about "refund window for late delivery" can look nearly identical as single vectors.

ColBERT keeps the detail by embedding every token separately and comparing late — at query time, not at index time. That is why it is called late interaction: the query and document tokens meet only when a query arrives. Each query token finds its best-matching document token, and the scores add up. The match is token-level, so "damaged" can find "damaged" even when the rest of the document is about something else.`,
      examples: [
        {
          title: "One vector per token, not per document",
          code: String.raw`import math


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return round(dot / (na * nb), 4)


print(cosine([1.0, 0.0], [1.0, 0.0]))
print(cosine([1.0, 0.0], [0.0, 1.0]))
print(cosine([1.0, 1.0], [1.0, 0.0]))`,
          expectedOutput: "1.0\n0.0\n0.7071",
        },
        {
          title: "MaxSim: each query token takes its best match",
          code: String.raw`def maxsim(query_tokens, doc_tokens):
    total = 0.0
    for q in query_tokens:
        best = max(sum(qi * di for qi, di in zip(q, d)) for d in doc_tokens)
        total += best
    return round(total, 4)


q = [[1.0, 0.0], [0.0, 1.0]]
d = [[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]]
print(maxsim(q, d))`,
          expectedOutput: "2.0",
        },
      ],
    },
    {
      heading: "Retrieval is fast; reranking is careful",
      text: `ColBERT is the careful retriever: it ranks the whole corpus cheaply enough to return a top-50, but token-level matching is still more expensive than one dot product. So the pipeline is a funnel, and ColBERT is the first careful stage:

1. **Retrieve** — ColBERT late interaction ranks the corpus and returns the top 50.
2. **Rerank** — a cross-encoder reads the query and each candidate document together, one relevance score per pair, and returns the top 5.
3. **Generate** — the top 5 go into the prompt.

The cross-encoder is the most careful reader of all, because it sees the query and the document together — how their words interact — instead of comparing vectors made separately. That joint reading is what makes it more accurate, and the price is speed: scoring 50 documents costs 50 model calls, which is why reranking happens after retrieval, never instead of it.`,
      examples: [
        {
          title: "The funnel, in numbers",
          code: String.raw`retrieved = 50
reranked = 5
print("kept:", reranked, "of", retrieved)
print("cross-encoder calls:", reranked)
print("saved calls:", retrieved - reranked)`,
          expectedOutput: "kept: 5 of 50\ncross-encoder calls: 5\nsaved calls: 45",
        },
        {
          title: "A joint score beats separate vectors",
          code: String.raw`def cross_score(query, doc):
    words = set(query.lower().split())
    overlap = len(words & set(doc.lower().split()))
    bonus = 2 if query.lower() in doc.lower() else 0
    return overlap + bonus


print(cross_score("refund policy", "our refund policy covers 30 days"))
print(cross_score("refund policy", "shipping is fast"))`,
          expectedOutput: "4\n0",
        },
      ],
    },
    {
      heading: "Measuring the gain",
      text: `Reranking is only worth its cost if it measurably improves results. Measure precision@5 before and after: of the 5 documents shown, how many are actually relevant? Run the same golden set through ColBERT alone and through ColBERT-plus-rerank, and compare. If the reranker does not move precision@5, drop it — it is latency and cost for nothing. If it moves it by 10 points, it is the cheapest accuracy you will buy anywhere in the pipeline.

Watch the failure mode: a reranker trained on one domain can be confidently wrong on another. Validate on your own queries, not on the vendor's benchmark.

> Why it matters in production: the funnel is a latency budget. Fifty cross-encoder calls at 20ms each is a second of latency — often the whole budget. Batch the calls, cache frequent queries, and keep the reranked set small. ColBERT buys you a better top-50 for that budget; the reranker buys you a better top-5 from it.`,
      examples: [
        {
          title: "Precision before and after",
          code: String.raw`retrieved = ["d1", "d2", "d3", "d4", "d5"]
relevant = {"d2", "d5"}


def precision_at_k(ranked, k):
    hits = sum(1 for d in ranked[:k] if d in relevant)
    return round(hits / k, 2)


print("before:", precision_at_k(retrieved, 5))
reranked = ["d2", "d5", "d1", "d3", "d4"]
print("after:", precision_at_k(reranked, 2))`,
          expectedOutput: "before: 0.4\nafter: 1.0",
        },
      ],
    },
  ],
  challenge: {
    title: "ColBERT MaxSim plus rerank top-50 to top-5",
    prompt: `Implement \`maxsim_score\`, \`cross_score\` and \`rerank\`. \`maxsim_score(query_tokens, doc_tokens)\` sums, over each query token vector, the largest dot product with any document token vector. \`cross_score(query, doc)\` is word overlap plus 2 if the whole query phrase appears in the document (case-insensitive). \`rerank(query_text, query_tokens, candidates, top_n=5)\` first ranks candidates by MaxSim, keeps the top 50, then reranks those by cross_score (ties by doc id) and returns the top_n ids.`,
    starter: String.raw`def maxsim_score(query_tokens, doc_tokens):
    """MaxSim: each query token takes its best-matching
    document token (dot product); the scores add up."""
    raise NotImplementedError("maxsim_score is not implemented yet")


def cross_score(query, doc):
    """Word overlap plus 2 if the full query phrase appears
    in the document (case-insensitive)."""
    raise NotImplementedError("cross_score is not implemented yet")


def rerank(query_text, query_tokens, candidates, top_n=5):
    """candidates is a list of {"id", "text", "tokens"} dicts.
    Rank by MaxSim, keep the top 50, rerank by cross_score,
    and return the top_n ids, best first."""
    raise NotImplementedError("rerank is not implemented yet")
`,
    solution: String.raw`def maxsim_score(query_tokens, doc_tokens):
    """MaxSim: each query token takes its best-matching
    document token (dot product); the scores add up."""
    if not query_tokens or not doc_tokens:
        return 0.0
    total = 0.0
    for q in query_tokens:
        best = max(sum(qi * di for qi, di in zip(q, d)) for d in doc_tokens)
        total += best
    return total


def cross_score(query, doc):
    """Word overlap plus 2 if the full query phrase appears
    in the document (case-insensitive)."""
    query_words = set(query.lower().split())
    doc_words = set(doc.lower().split())
    score = len(query_words & doc_words)
    if query.lower() in doc.lower():
        score += 2
    return score


def rerank(query_text, query_tokens, candidates, top_n=5):
    """candidates is a list of {"id", "text", "tokens"} dicts.
    Rank by MaxSim, keep the top 50, rerank by cross_score,
    and return the top_n ids, best first."""
    by_maxsim = sorted(
        candidates,
        key=lambda c: (-maxsim_score(query_tokens, c["tokens"]), c["id"]),
    )
    shortlist = by_maxsim[:50]
    scored = [(cross_score(query_text, c["text"]), c["id"]) for c in shortlist]
    scored.sort(key=lambda item: (-item[0], item[1]))
    return [doc_id for _, doc_id in scored[:top_n]]
`,
    tests: String.raw`QUERY = [[1.0, 0.0], [0.0, 1.0]]

CANDIDATES = [
    {"id": 1, "text": "refund policy allows returns within thirty days",
     "tokens": [[1.0, 0.0], [0.0, 1.0]]},
    {"id": 2, "text": "shipping times are three to five days",
     "tokens": [[0.5, 0.5]]},
    {"id": 3, "text": "our refund policy covers all orders",
     "tokens": [[1.0, 0.0], [1.0, 1.0]]},
]


def test_maxsim_score():
    assert maxsim_score(QUERY, [[1.0, 0.0], [0.0, 1.0]]) == 2.0
    assert maxsim_score(QUERY, [[0.5, 0.5]]) == 1.0
    assert maxsim_score([], [[1.0, 0.0]]) == 0.0
    assert maxsim_score(QUERY, []) == 0.0


def test_cross_score():
    assert cross_score("refund policy", "our refund policy covers all") == 4
    assert cross_score("refund policy", "shipping info") == 0


def test_rerank():
    assert rerank("refund policy", QUERY, CANDIDATES, top_n=2) == [1, 3]
    assert rerank("refund policy", QUERY, CANDIDATES, top_n=1) == [1]


def test_rerank_empty():
    assert rerank("refund policy", QUERY, [], top_n=5) == []


def _run_tests():
    tests = [
        ("MaxSim scores token matches", test_maxsim_score),
        ("cross-encoder score", test_cross_score),
        ("rerank picks the best", test_rerank),
        ("rerank on empty candidates", test_rerank_empty),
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
      "MaxSim is a double loop: for each query token, take the max dot product over the document tokens, and add the maxima together.",
      "rerank has two stages: sort by MaxSim first and keep the top 50, then sort that shortlist by cross_score.",
      "Minimal fix: maxsim adds max(dot(q, d)) per query token; cross_score is overlap plus 2 for a phrase match; rerank sorts by (-maxsim, id), slices to 50, then sorts by (-cross, id) and takes top_n.",
    ],
  },
  bugHunt: {
    title: "The MaxSim that scored the worst match",
    prompt: `ColBERT retrieval got worse after a refactor: queries now return the least relevant documents. The reranker is fine — the MaxSim function below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def maxsim_score(query_tokens, doc_tokens):
    if not query_tokens or not doc_tokens:
        return 0.0
    total = 0.0
    for q in query_tokens:
        worst = min(sum(qi * di for qi, di in zip(q, d)) for d in doc_tokens)
        total += worst
    return total
`,
    solution: String.raw`def maxsim_score(query_tokens, doc_tokens):
    if not query_tokens or not doc_tokens:
        return 0.0
    total = 0.0
    for q in query_tokens:
        best = max(sum(qi * di for qi, di in zip(q, d)) for d in doc_tokens)
        total += best
    return total
`,
    tests: String.raw`QUERY = [[1.0, 0.0], [0.0, 1.0]]


def test_best_match_scores_high():
    assert maxsim_score(QUERY, [[1.0, 0.0], [0.0, 1.0]]) == 2.0


def test_partial_match_scores_lower():
    assert maxsim_score(QUERY, [[0.5, 0.5]]) == 1.0


def test_no_match_scores_zero():
    assert maxsim_score(QUERY, [[-1.0, -1.0]]) == -2.0


def _run_tests():
    tests = [
        ("best match scores high", test_best_match_scores_high),
        ("partial match scores lower", test_partial_match_scores_lower),
        ("no match scores lowest", test_no_match_scores_zero),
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
      "MaxSim stands for maximum similarity. What does the inner aggregation in the buggy code actually take?",
      "It takes min — the worst-matching document token — so the best documents score lowest.",
      "Minimal fix: use max, not min, for the per-query-token match.",
    ],
  },
  quiz: [
    {
      question: "What does ColBERT store per document, instead of one vector?",
      options: [
        "One vector per token, so matching happens token by token",
        "One vector per sentence",
        "The raw text only",
        "One vector per query",
      ],
      answer: 0,
      explain: "ColBERT embeds every token separately. The query and document tokens meet at query time — late interaction.",
    },
    {
      question: "What is MaxSim?",
      options: [
        "The largest document in the corpus",
        "For each query token, its best-matching document token's dot product, summed over query tokens",
        "The maximum number of tokens in a query",
        "A similarity threshold for caching",
      ],
      answer: 1,
      explain: "Each query token takes its best match, and the maxima add up. A token that matches nothing contributes its least-bad score.",
    },
    {
      question: "Why does a cross-encoder reranker only look at the top 50, not the whole corpus?",
      options: [
        "It cannot read more than 50 documents",
        "Scoring each document jointly is slow, so it runs only on the retrieval shortlist",
        "The corpus has only 50 documents",
        "Top-50 is a legal limit",
      ],
      answer: 1,
      explain: "A cross-encoder call per document is expensive; the funnel keeps it affordable.",
    },
    {
      question: "How do you decide whether the reranker is worth its cost?",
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
      question: "ColBERT retrieval now returns the least relevant documents first. What is the most likely bug?",
      options: [
        "The reranker is too slow",
        "MaxSim takes the minimum dot product per query token instead of the maximum",
        "top_n is too small",
        "The query is too long",
      ],
      answer: 1,
      explain: "Min instead of max inverts the ranking: the best-matching documents score lowest and fall to the bottom.",
    },
  ],
};
