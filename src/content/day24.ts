import type { DayContent } from "./types";

/** Day 24 — Hybrid search and reciprocal rank fusion. Verified with scripts/verify-content.mjs. */
export const day24: DayContent = {
  day: 24,
  phase: 2,
  kind: "content",
  title: "Hybrid search and reciprocal rank fusion",
  concept: "BM25 plus RRF fusion",
  minutes: 80,
  sections: [
    {
      heading: "Keyword search and vector search fail differently",
      text: `Vector search understands meaning but misses exact words: it can return a document about "refunds" when the user typed a specific order number or a product code. Keyword search (BM25) is exact about words but blind to meaning: "refund" and "money back" are different tokens to it, even though they mean the same thing.

Hybrid search runs both and fuses the results. The keyword side catches codes, names and rare terms; the vector side catches paraphrases and synonyms. Together they fail less often than either alone — which is why production RAG systems are almost always hybrid.

BM25 is the keyword side: it scores a document by how often the query terms appear, discounted by document length, with a saturation curve so repeating a word ten times does not score ten times as much.`,
      examples: [
        {
          title: "BM25, simplified",
          code: String.raw`import math
docs = [["refund", "order"], ["refund", "refund", "shipping"]]
query = ["refund"]
for i, doc in enumerate(docs):
    tf = doc.count("refund")
    score = tf / (tf + 1.2)
    print(i, round(score, 3))`,
          expectedOutput: "0 0.455\n1 0.625",
        },
        {
          title: "Term frequency saturates",
          code: String.raw`for tf in [1, 2, 5, 10, 50]:
    print(tf, round(tf / (tf + 1.2), 3))`,
          expectedOutput: "1 0.455\n2 0.625\n5 0.806\n10 0.893\n50 0.977",
        },
      ],
    },
    {
      heading: "Reciprocal rank fusion",
      text: `Fusing two ranked lists needs a method that does not care about score scales: BM25 scores and cosine similarities live on different scales and cannot be added directly. Reciprocal rank fusion (RRF) fuses ranks instead of scores.

For each document, RRF adds 1 / (k + rank) from every list it appears in, where rank starts at 1 and k is a constant (usually 60). A document ranked 1st in one list scores 1/61; ranked 10th, 1/70. A document that appears in both lists gets both contributions, so agreement between the two systems is rewarded.

RRF is simple, needs no tuning of weights, and is robust when one list is much longer than the other. It is the default fusion in most hybrid search setups for exactly those reasons.

> Why it matters in production: never add a BM25 score to a cosine score. The scales are incomparable, and whichever scale is larger silently wins every query. Fuse ranks, not scores.`,
      examples: [
        {
          title: "RRF scores by hand",
          code: String.raw`k = 60
for rank in [1, 2, 5, 10]:
    print("rank", rank, "->", round(1 / (k + rank), 4))`,
          expectedOutput: "rank 1 -> 0.0164\nrank 2 -> 0.0161\nrank 5 -> 0.0154\nrank 10 -> 0.0143",
        },
        {
          title: "Agreement is rewarded",
          code: String.raw`k = 60
only_vector = 1 / (k + 1)
in_both = 1 / (k + 1) + 1 / (k + 3)
print("only in vector list:", round(only_vector, 4))
print("in both lists:", round(in_both, 4))`,
          expectedOutput: "only in vector list: 0.0164\nin both lists: 0.0323",
        },
      ],
    },
    {
      heading: "Building the hybrid pipeline",
      text: `A hybrid pipeline is three steps: run BM25, run vector search, fuse with RRF. Keep the two retrievers independent so each can be tested and tuned alone, and log both rankings — when a fusion result looks wrong, the first question is always which side ranked it where.

Tune the pieces in order: the chunker, then BM25, then the embedding model, then the fusion constant k. A larger k flattens the difference between ranks; a smaller k rewards top ranks more strongly. The default 60 is a good start; change it only when your golden set says so.`,
      examples: [
        {
          title: "Fuse two rankings",
          code: String.raw`def rrf(rankings, k=60):
    scores = {}
    for ranking in rankings:
        for rank, doc in enumerate(ranking, start=1):
            scores[doc] = scores.get(doc, 0) + 1 / (k + rank)
    return sorted(scores, key=lambda d: -scores[d])

print(rrf([["a", "b", "c"], ["b", "a", "d"]]))`,
          expectedOutput: "['a', 'b', 'c', 'd']",
        },
      ],
    },
  ],
  challenge: {
    title: "BM25 plus RRF fusion",
    prompt: `Implement \`bm25_scores\`, \`bm25_search\` and \`rrf_fuse\`. \`bm25_scores\` uses the simplified BM25 formula: for each query term, idf = ln(1 + (N - df + 0.5) / (df + 0.5)), tf component = tf * (k1 + 1) / (tf + k1 * (1 - b + b * doc_len / avg_len)), with k1=1.2 and b=0.75. \`rrf_fuse\` takes a list of rankings (best first) and returns doc ids sorted by fused score, best first; ties break by doc id.`,
    starter: String.raw`import math


def bm25_scores(query_terms, docs):
    """docs is a list of (doc_id, token_list). Return a dict
    doc_id -> BM25 score for the query terms."""
    raise NotImplementedError("bm25_scores is not implemented yet")


def bm25_search(query_terms, docs, top_k=3):
    """Return the top_k doc ids by BM25 score, best first."""
    raise NotImplementedError("bm25_search is not implemented yet")


def rrf_fuse(rankings, k=60):
    """Fuse ranked lists (each best-first) by reciprocal rank.
    Return doc ids sorted by fused score, best first."""
    raise NotImplementedError("rrf_fuse is not implemented yet")
`,
    solution: String.raw`import math


def bm25_scores(query_terms, docs):
    """docs is a list of (doc_id, token_list). Return a dict
    doc_id -> BM25 score for the query terms."""
    k1 = 1.2
    b = 0.75
    n = len(docs)
    if n == 0:
        return {}
    avg_len = sum(len(tokens) for _, tokens in docs) / n
    df = {}
    for _, tokens in docs:
        for term in set(tokens):
            df[term] = df.get(term, 0) + 1
    scores = {}
    for doc_id, tokens in docs:
        total = 0.0
        for term in query_terms:
            if term not in df:
                continue
            idf = math.log(1 + (n - df[term] + 0.5) / (df[term] + 0.5))
            tf = tokens.count(term)
            denom = tf + k1 * (1 - b + b * len(tokens) / avg_len)
            total += idf * tf * (k1 + 1) / denom
        scores[doc_id] = total
    return scores


def bm25_search(query_terms, docs, top_k=3):
    """Return the top_k doc ids by BM25 score, best first."""
    scores = bm25_scores(query_terms, docs)
    ranked = sorted(scores, key=lambda d: (-scores[d], d))
    return ranked[:top_k]


def rrf_fuse(rankings, k=60):
    """Fuse ranked lists (each best-first) by reciprocal rank.
    Return doc ids sorted by fused score, best first."""
    scores = {}
    for ranking in rankings:
        for rank, doc_id in enumerate(ranking, start=1):
            scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank)
    return sorted(scores, key=lambda d: (-scores[d], d))
`,
    tests: String.raw`DOCS = [
    (1, ["refund", "order", "policy"]),
    (2, ["refund", "refund", "shipping"]),
    (3, ["password", "reset", "account"]),
]


def test_bm25_ranks_refund_docs():
    ranked = bm25_search(["refund"], DOCS, top_k=3)
    assert ranked[0] == 2
    assert ranked[1] == 1
    assert ranked[2] == 3


def test_bm25_unknown_term_scores_zero():
    scores = bm25_scores(["zzz"], DOCS)
    assert all(v == 0.0 for v in scores.values())


def test_bm25_scores_are_numbers():
    scores = bm25_scores(["refund"], DOCS)
    assert scores[2] > scores[1] > scores[3] == 0.0


def test_rrf_agreement_wins():
    fused = rrf_fuse([["a", "b", "c"], ["b", "a", "d"]])
    assert fused[0] == "a"
    assert fused[1] == "b"
    assert set(fused) == {"a", "b", "c", "d"}


def test_rrf_single_list_keeps_order():
    assert rrf_fuse([["x", "y", "z"]]) == ["x", "y", "z"]
    assert rrf_fuse([]) == []

def _run_tests():
    tests = [
        ("BM25 ranks refund docs", test_bm25_ranks_refund_docs),
        ("unknown term scores zero", test_bm25_unknown_term_scores_zero),
        ("BM25 scores are ordered", test_bm25_scores_are_numbers),
        ("RRF rewards agreement", test_rrf_agreement_wins),
        ("RRF with one list keeps order", test_rrf_single_list_keeps_order),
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
      "BM25 has three parts per term: idf from document frequency, a tf part that saturates, and a length normalisation against the average document length.",
      "The tf part is tf * (k1 + 1) / (tf + k1 * (1 - b + b * len / avg_len)) with k1=1.2, b=0.75.",
      "Minimal fix: RRF adds 1/(k+rank) per list with rank starting at 1, then sorts by fused score descending, id ascending.",
    ],
  },
  bugHunt: {
    title: "The fusion that rewards last place",
    prompt: `Hybrid search got worse after fusion was added: documents ranked last by both retrievers now come out on top. The RRF function below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def rrf_fuse(rankings, k=60):
    scores = {}
    for ranking in rankings:
        for rank, doc_id in enumerate(ranking, start=1):
            scores[doc_id] = scores.get(doc_id, 0.0) + rank / (k + rank)
    return sorted(scores, key=lambda d: (-scores[d], d))
`,
    solution: String.raw`def rrf_fuse(rankings, k=60):
    scores = {}
    for ranking in rankings:
        for rank, doc_id in enumerate(ranking, start=1):
            scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank)
    return sorted(scores, key=lambda d: (-scores[d], d))
`,
    tests: String.raw`def test_first_place_beats_last():
    assert rrf_fuse([["a", "b", "c"]])[0] == "a"


def test_agreement_wins():
    assert rrf_fuse([["a", "b"], ["b", "a"]])[0] == "a"


def test_score_falls_with_rank():
    fused = rrf_fuse([["a", "b", "c", "d"]])
    assert fused == ["a", "b", "c", "d"]

def _run_tests():
    tests = [
        ("first place beats last", test_first_place_beats_last),
        ("agreement wins", test_agreement_wins),
        ("score falls with rank", test_score_falls_with_rank),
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
      "Rank 1 should contribute the most, rank 10 much less. What does the current formula give rank 1 versus rank 10?",
      "The numerator is the rank itself, so worse ranks score higher \u2014 the formula is inverted.",
      "Minimal fix: the contribution is 1 / (k + rank), not rank / (k + rank).",
    ],
  },
  quiz: [
    {
      question: "Why can't you add a BM25 score to a cosine score?",
      options: [
        "They are both floats",
        "They live on different scales, so the larger scale silently wins every query",
        "Addition is too slow",
        "BM25 scores are negative",
      ],
      answer: 1,
      explain: "Scores from different systems are incomparable; fuse ranks, not scores.",
    },
    {
      question: "What does RRF add for a document ranked 1st in one list (k=60)?",
      options: [
        "1",
        "1/61",
        "60",
        "1/60",
      ],
      answer: 1,
      explain: "RRF adds 1/(k+rank) = 1/61 for rank 1.",
    },
    {
      question: "Why does a document in both lists score higher in RRF?",
      options: [
        "It is counted twice by mistake",
        "It receives a contribution from each list, so agreement between retrievers is rewarded",
        "The lists are longer",
        "Its rank is halved",
      ],
      answer: 1,
      explain: "Each list contributes 1/(k+rank); appearing in both sums both contributions.",
    },
    {
      question: "BM25's tf component saturates. What does that mean in practice?",
      options: [
        "Repeating a word 10 times scores about the same as repeating it 3 times",
        "Long documents always win",
        "Rare words are ignored",
        "The score is capped at 1.0",
      ],
      answer: 0,
      explain: "The tf curve flattens, so keyword stuffing stops paying off.",
    },
    {
      question: "Vector search misses a query for a specific order number. What fixes it?",
      options: [
        "A bigger embedding model",
        "Hybrid search \u2014 BM25 catches exact codes and numbers that vectors miss",
        "A reranker only",
        "More chunks",
      ],
      answer: 1,
      explain: "Exact tokens are the keyword side's strength; meaning is the vector side's.",
    },
  ],
};
