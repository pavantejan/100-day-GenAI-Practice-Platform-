import type { DayContent } from "../types";

/**
 * GenAI Interview Day 9 — Vector DBs and hybrid search.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday09: DayContent = {
  day: 9,
  phase: 1,
  kind: "content",
  title: "Vector DBs and hybrid search",
  concept: "HNSW, BM25, RRF in one answer",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the answer in one breath",
      text: `The interviewer asks: "How does a vector database actually find the nearest neighbours, and why do you still need keyword search?" The model answer has three parts, one per technology.

**HNSW** is how the vector index searches without scanning everything: a graph with layers, like a skip list. The search starts at the top layer, greedily walks to the closest node, drops to the next layer, and repeats. Each layer is denser, so the walk is logarithmic instead of linear — that is the whole trick, and it is approximate: it usually finds the true neighbours, not always.

**BM25** is the keyword ranker: a term scores higher when it appears often in the document but rarely in the corpus, with saturation so that stuffing a word twenty times does not win twenty times over. It is exact about words and blind to meaning.

**RRF — reciprocal rank fusion** — is how production systems combine them: each ranker votes, and a document's score is the sum of 1 / (k + rank) over the rankers, with rank starting at 1. A document ranked 1st by one ranker and 10th by the other still beats a document ranked 6th by both. The fusion needs no score normalisation, which is why it is used: vector scores and BM25 scores live on different scales.`,
      examples: [
        {
          title: "RRF fuses two rankings without normalising scores",
          code: String.raw`def rrf(rank_lists, k=60):
    scores = {}
    for ranking in rank_lists:
        for rank, doc in enumerate(ranking, start=1):
            scores[doc] = scores.get(doc, 0.0) + 1 / (k + rank)
    return sorted(scores, key=lambda d: (-scores[d], d))

dense = ["docA", "docB", "docC"]
keyword = ["docC", "docA", "docD"]
print(rrf([dense, keyword]))`,
          expectedOutput: "['docA', 'docC', 'docB', 'docD']",
        }
      ],
    },
    {
      heading: "When each one wins",
      text: `Vectors win on meaning: synonyms, paraphrases, questions asked in different words than the documents. BM25 wins on exactness: product codes, names, numbers, error strings — the tokens where a near-miss is a miss. Hybrid search runs both and fuses, because real questions mix the two: "refund policy for order 88412" has a meaning part and an exact part.

The follow-up interviewers ask is about HNSW's trade-offs: the graph is built at index time, so inserts are slower than a flat scan; the index uses more memory than the raw vectors; and recall is a knob — a bigger search budget (ef_search) buys recall with latency. Say the knob by name: "raise ef_search when recall matters more than the extra milliseconds."

The other follow-up: "What breaks when you re-embed with a new model?" The answer is everything — old vectors live in the old model's space, so a model change means re-embedding the whole corpus, or running two indexes during a migration.`,
      examples: [
        {
          title: "BM25 rewards rare terms, with saturation",
          code: String.raw`import math

def bm25_idf(n_docs, docs_with_term):
    return math.log(1 + (n_docs - docs_with_term + 0.5) / (docs_with_term + 0.5))

print("rare term, 1 doc in 1000:", round(bm25_idf(1000, 1), 2))
print("common term, 900 docs in 1000:", round(bm25_idf(1000, 900), 2))
print("term in every doc:", round(bm25_idf(1000, 1000), 2))`,
          expectedOutput: "rare term, 1 doc in 1000: 6.5\ncommon term, 900 docs in 1000: 0.11\nterm in every doc: 0.0",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three answers that lose marks:

- **"HNSW finds the exact nearest neighbours."** It does not — it is approximate. It finds them almost always, and the recall knob trades accuracy against latency. Claiming exactness signals you have never measured recall.
- **"Vectors made keyword search obsolete."** Exact tokens still matter. A query for an order number or an error code is a keyword problem, and a vector-only system will happily return a similar-looking wrong document.
- **"Just average the two scores."** Vector similarity and BM25 live on different scales, so averaging raw scores lets one ranker dominate by accident. Fuse ranks (RRF), not scores — or normalise first, and say which you did.

> Why it matters in production: retrieval quality is the ceiling of RAG quality. The index, the keyword side and the fusion are the three decisions that set that ceiling.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Reciprocal rank fusion",
    prompt: `Implement \`rrf(rank_lists, k=60)\`. Each ranking is a list of document ids, best first, with ranks starting at 1. A document's score is the sum over the rankings of 1 / (k + rank). Return a list of (doc, score) pairs sorted by score descending, ties broken by document id ascending. Round scores to 6 decimals.`,
    starter: String.raw`def rrf(rank_lists, k=60):
    """Fuse rankings with reciprocal rank fusion.
    Returns [(doc, score)] sorted by score desc, ties by doc id."""
    raise NotImplementedError("rrf is not implemented yet")
`,
    solution: String.raw`def rrf(rank_lists, k=60):
    """Fuse rankings with reciprocal rank fusion.
    Returns [(doc, score)] sorted by score desc, ties by doc id."""
    scores = {}
    for ranking in rank_lists:
        for rank, doc in enumerate(ranking, start=1):
            scores[doc] = scores.get(doc, 0.0) + 1 / (k + rank)
    ranked = sorted(scores.items(), key=lambda kv: (-kv[1], kv[0]))
    return [(doc, round(score, 6)) for doc, score in ranked]
`,
    tests: String.raw`def test_single():
    assert rrf([["a", "b", "c"]]) == [("a", round(1 / 61, 6)), ("b", round(1 / 62, 6)), ("c", round(1 / 63, 6))]
def test_both_first():
    result = rrf([["a", "b"], ["b", "a"]])
    assert result[0][0] == "a" or result[0][0] == "b"
    assert result[0][1] == result[1][1]
    assert result == sorted(result, key=lambda kv: (-kv[1], kv[0]))
def test_fusion():
    result = rrf([["a", "b", "c"], ["c", "d", "e"]])
    docs = [d for d, _ in result]
    assert docs[0] == "c"
    assert docs[1] == "a"
def test_k():
    assert rrf([["a"]], k=60)[0][1] == round(1 / 61, 6)
    assert rrf([["a"]], k=0)[0][1] == 1.0
def test_empty():
    assert rrf([]) == []
    assert rrf([[]]) == []
def _run_tests():
    tests = [
        ("single ranking keeps its order", test_single),
        ("first place in both wins", test_both_first),
        ("top of one list beats middle of both", test_fusion),
        ("k changes the scores", test_k),
        ("empty input returns empty", test_empty),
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
      "Each document's score is the sum of 1 / (k + rank) over every ranking it appears in.",
      "Ranks start at 1, not 0 — the first document contributes 1 / (k + 1).",
      "Minimal fix: enumerate each ranking from 1, add 1/(k+rank) per appearance, sort by (-score, doc), round to 6 decimals.",
    ],
  },
  bugHunt:   {
    title: "The fusion that ranks by zero-based rank",
    prompt: `This RRF scores the top document as if it were rank 0, so every fused score is slightly too high and cross-system comparisons drift. The sorting and the tie-break are right — only the rank base is wrong. Find the bug and fix it.`,
    starter: String.raw`def rrf(rank_lists, k=60):
    scores = {}
    for ranking in rank_lists:
        for rank, doc in enumerate(ranking):
            scores[doc] = scores.get(doc, 0.0) + 1 / (k + rank)
    ranked = sorted(scores.items(), key=lambda kv: (-kv[1], kv[0]))
    return [(doc, round(score, 6)) for doc, score in ranked]
`,
    solution: String.raw`def rrf(rank_lists, k=60):
    scores = {}
    for ranking in rank_lists:
        for rank, doc in enumerate(ranking, start=1):
            scores[doc] = scores.get(doc, 0.0) + 1 / (k + rank)
    ranked = sorted(scores.items(), key=lambda kv: (-kv[1], kv[0]))
    return [(doc, round(score, 6)) for doc, score in ranked]
`,
    tests: String.raw`def test_first():
    assert rrf([["a"]])[0] == ("a", round(1 / 61, 6))
def test_second():
    assert rrf([["a", "b"]])[1] == ("b", round(1 / 62, 6))
def test_order():
    docs = [d for d, _ in rrf([["a", "b"], ["b", "a"]])]
    assert docs == ["a", "b"]
def _run_tests():
    tests = [
        ("first place scores 1/(k+1)", test_first),
        ("second place scores 1/(k+2)", test_second),
        ("fusion still orders correctly", test_order),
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
      "The top document scores 1/60 instead of 1/61 — where does the rank come from?",
      "enumerate starts at 0 unless you tell it otherwise, and RRF ranks start at 1.",
      "Minimal fix: enumerate(ranking, start=1).",
    ],
  },
  quiz: [
    {
      question: "What is the core trick of HNSW search?",
      options: [
        "It scans all vectors in parallel",
        "A layered graph: greedy walk at the top, denser layers below, so search is logarithmic not linear",
        "It compresses the vectors",
        "It sorts the vectors once",
      ],
      answer: 1,
      explain: "HNSW builds a multi-layer graph like a skip list. The search walks greedily down through the layers, which is why it is fast — and approximate.",
    },
    {
      question: "Why fuse ranks with RRF instead of averaging the two scores?",
      options: [
        "RRF is faster",
        "Vector scores and BM25 scores live on different scales, so averaging lets one ranker dominate",
        "Averaging is illegal",
        "RRF needs no index",
      ],
      answer: 1,
      explain: "Raw scores from different rankers are not comparable. RRF fuses positions (ranks), which are always comparable.",
    },
    {
      question: "In RRF, what does a document ranked 1st by one ranker and 10th by another usually beat?",
      options: [
        "A document ranked 1st by both",
        "A document ranked 6th by both",
        "Nothing — 10th place kills it",
        "Only documents ranked below 10th",
      ],
      answer: 1,
      explain: "1/(k+1) + 1/(k+10) = 0.0307 is larger than 2/(k+6) = 0.0303 for k=60, so a first place plus a tenth beats two sixths. RRF rewards a top rank strongly.",
    },
    {
      question: "What breaks when you switch embedding models in production?",
      options: [
        "Nothing — vectors are universal",
        "Old vectors live in the old model's space, so the whole corpus must be re-embedded",
        "Only the query changes",
        "The index shrinks",
      ],
      answer: 1,
      explain: "Vectors are only comparable inside one model's space. A model change means re-embedding the corpus, or running two indexes during migration.",
    },
    {
      question: "Which query is a keyword-search problem, not a vector problem?",
      options: [
        "'How do I return a damaged item?'",
        "'What is the refund policy?'",
        "'Order 88412 status'",
        "'Explain the warranty in simple terms'",
      ],
      answer: 2,
      explain: "An order number is an exact token. A vector system will return a similar-looking wrong document; BM25 matches the exact token.",
    }
  ],
};
