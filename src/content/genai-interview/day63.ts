import type { DayContent } from "../types";

/**
 * GenAI Interview Day 63 — Contextual retrieval and ColBERT.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday63: DayContent = {
  day: 63,
  phase: 4,
  kind: "content",
  title: "Contextual retrieval and ColBERT",
  concept: "Late interaction, in one answer",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the model answer",
      text: `The interviewer asks: "What is contextual retrieval, and what is ColBERT?" The model answer has two halves, and they solve the same problem from opposite sides: chunks lose their context.

Contextual retrieval fixes the chunk before it is stored. When a document is split, each chunk is sent to the model with its surrounding document context, and the model writes a short context paragraph that is prepended to the chunk before embedding. "The company's Q3 revenue was..." becomes "Acme Corp, Q3 2025 earnings report: the company's Q3 revenue was..." — the chunk now carries the facts that make it findable. The cost is one model call per chunk at index time, and the benefit is retrieval that finds the right chunk for questions that mention the company, the quarter, or the report.

ColBERT fixes the scoring instead of the chunk. It is late interaction: the query and the document are each encoded into token-level vectors, and scoring happens at query time — each query token takes its maximum similarity over all document tokens (MaxSim), and the maxima are summed. A document matches well when every query token finds a good partner token somewhere in it, even if no single passage matches the whole query.`,
      examples: [
        {
          title: "A chunk with its context",
          code: String.raw`chunk = "revenue was 4.2 billion"
context = "Acme Corp, Q3 2025 earnings: "
print(context + chunk)`,
          expectedOutput: "Acme Corp, Q3 2025 earnings: revenue was 4.2 billion",
        },
        {
          title: "MaxSim takes the maximum",
          code: String.raw`scores = [0.9, 0.3, 0.6]
print("max:", max(scores), "mean would be:", round(sum(scores) / 3, 2))`,
          expectedOutput: "max: 0.9 mean would be: 0.6",
        },
      ],
    },
    {
      heading: "Follow-ups: cost, storage, and the reranker",
      text: `The first follow-up is cost. Contextual retrieval pays a model call per chunk at index time; ColBERT pays storage and compute at query time, because every document is a bag of token vectors, not one vector. The model answer names both costs and says which one the system can afford: index-time cost is paid once, query-time cost is paid on every request.

The second follow-up is storage. A ColBERT index is much larger than a single-vector index — one vector per token, per document — so it needs compression or a two-stage design: ColBERT retrieves the top candidates, and a cross-encoder reranker scores the top 50 down to the top 5. That two-stage shape is the production answer: cheap retrieval first, expensive scoring only where it matters.

The third follow-up is "when do you need both?" A corpus of ambiguous chunks — many documents about similar things, where the company name or the date decides which chunk is right — benefits from contextual retrieval at index time and ColBERT at query time. A clean corpus with distinct documents needs neither; plain embeddings and a reranker are enough.`,
      examples: [
        {
          title: "One vector per token costs storage",
          code: String.raw`tokens = 1000
print(tokens, "vectors per document, not one")`,
          expectedOutput: "1000 vectors per document, not one",
        },
      ],
    },
    {
      heading: "Common wrong answers",
      text: `The common wrong answers confuse the two halves. "ColBERT adds context to chunks" is contextual retrieval, not ColBERT. "Contextual retrieval scores tokens at query time" is ColBERT, not contextual retrieval. Say which half does what: contextual retrieval fixes the chunk at index time, ColBERT scores token-by-token at query time.

Another trap: "MaxSim averages the token scores." It does not — MaxSim takes the maximum per query token and sums the maxima. Averaging would let one bad query token drag the score down; the maximum lets each query token find its best partner. The name is the definition: maximum similarity, per query token, summed.

A third trap: "late interaction means the model runs at query time." The encodings are precomputed; what is late is the interaction between query and document vectors, which happens at query time instead of being compressed into one similarity number at index time.

> Why it matters in production: chunk context and late interaction are the two cheapest accuracy wins in retrieval after a reranker. Know which cost each one pays, and the answer is complete.`,
      examples: [
        {
          title: "Two stages: retrieve, then rerank",
          code: String.raw`print("ColBERT top-50, reranker top-5")`,
          expectedOutput: "ColBERT top-50, reranker top-5",
        },
      ],
    },
  ],
  challenge: {
    title: "ColBERT MaxSim scoring",
    prompt: `Implement \`maxsim(query_vecs, doc_vecs)\`. Each vector is a list of numbers. The score is the sum over query tokens of the maximum dot product with any document token. Assume the vectors are already normalised, so dot products are similarities.

TIMEBOX: 10 minutes. Self-grade: MaxSim takes the MAXIMUM per query token, then sums — averaging is the classic wrong answer.`,
    starter: String.raw`def maxsim(query_vecs, doc_vecs):
    """Return the ColBERT MaxSim score: for each query vector,
    the max dot product with any document vector, summed."""
    raise NotImplementedError("maxsim is not implemented yet")
`,
    solution: String.raw`def maxsim(query_vecs, doc_vecs):
    """Return the ColBERT MaxSim score: for each query vector,
    the max dot product with any document vector, summed."""
    def dot(a, b):
        return sum(x * y for x, y in zip(a, b))

    total = 0.0
    for q in query_vecs:
        total += max(dot(q, d) for d in doc_vecs)
    return total
`,
    tests: String.raw`def test_perfect_match():
    assert maxsim([[1, 0], [0, 1]], [[1, 0], [0, 1]]) == 2.0


def test_partial_match():
    assert maxsim([[1, 0]], [[0.5, 0], [0, 1]]) == 0.5


def test_each_token_finds_its_partner():
    q = [[1, 0], [0, 1]]
    d = [[1, 0], [0, 1], [0.5, 0.5]]
    assert maxsim(q, d) == 2.0


def test_no_match():
    assert maxsim([[1, 0]], [[0, 1]]) == 0.0


def _run_tests():
    tests = [
        ("perfect match", test_perfect_match),
        ("partial match", test_partial_match),
        ("each token finds its partner", test_each_token_finds_its_partner),
        ("no match", test_no_match)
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
      "For each query vector, compute its dot product with every document vector and keep the largest.",
      "Sum those maxima — one per query token. The dot product is sum(x * y for x, y in zip(a, b)).",
      "Minimal fix: total = sum(max(dot(q, d) for d in doc_vecs) for q in query_vecs).",
    ],
  },
  bugHunt: {
    title: "The MaxSim that averages",
    prompt: `This MaxSim scorer is used in a ColBERT reranker, but documents with one strong token match and one weak one score too low. The tests below pin down the behaviour. Find the bug and fix it — only the aggregation is wrong.`,
    starter: String.raw`def maxsim(query_vecs, doc_vecs):
    def dot(a, b):
        return sum(x * y for x, y in zip(a, b))

    total = 0.0
    for q in query_vecs:
        scores = [dot(q, d) for d in doc_vecs]
        total += sum(scores) / len(scores)
    return total
`,
    solution: String.raw`def maxsim(query_vecs, doc_vecs):
    def dot(a, b):
        return sum(x * y for x, y in zip(a, b))

    total = 0.0
    for q in query_vecs:
        total += max(dot(q, d) for d in doc_vecs)
    return total
`,
    tests: String.raw`def test_partial_match():
    assert maxsim([[1, 0]], [[0.5, 0], [0, 1]]) == 0.5


def test_perfect_match():
    assert maxsim([[1, 0], [0, 1]], [[1, 0], [0, 1]]) == 2.0


def test_no_match():
    assert maxsim([[1, 0]], [[0, 1]]) == 0.0


def _run_tests():
    tests = [
        ("partial match", test_partial_match),
        ("perfect match", test_perfect_match),
        ("no match", test_no_match)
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
      "With document scores 0.5 and 0, what should one query token contribute — 0.5, or the average 0.25?",
      "MaxSim takes the maximum per query token. Averaging lets one bad token drag the score down.",
      "Minimal fix: use max(dot(q, d) for d in doc_vecs) instead of the mean.",
    ],
  },
  quiz: [
    {
      question: "What does contextual retrieval add to a chunk?",
      options: [
        "A longer chunk",
        "A short context paragraph, written by the model from the surrounding document, prepended before embedding",
        "A reranker score",
        "A token-level vector",
      ],
      answer: 1,
      explain: "The chunk carries the facts that make it findable — company, quarter, report — at the cost of one model call per chunk at index time.",
    },
    {
      question: "What is late interaction in ColBERT?",
      options: [
        "The model runs at query time",
        "Query and document are encoded into token-level vectors, and their interaction — MaxSim scoring — happens at query time",
        "Chunks are encoded late",
        "The reranker runs last",
      ],
      answer: 1,
      explain: "Encodings are precomputed; the interaction between query and document vectors is what happens late, at query time.",
    },
    {
      question: "How is the MaxSim score computed?",
      options: [
        "Average all token similarities",
        "For each query token, the maximum similarity over document tokens, then sum the maxima",
        "The similarity of the first tokens only",
        "The longest document wins",
      ],
      answer: 1,
      explain: "Maximum per query token, summed. Averaging would let one bad query token drag the score down.",
    },
    {
      question: "What does a ColBERT index cost?",
      options: [
        "Nothing extra",
        "Storage and query-time compute: one vector per token per document, so it is much larger than a single-vector index",
        "Only index-time cost",
        "Only latency, not storage",
      ],
      answer: 1,
      explain: "One vector per token is far larger than one vector per document. Production uses compression or a two-stage design.",
    },
    {
      question: "What is the production shape for ColBERT plus a reranker?",
      options: [
        "Rerank everything",
        "ColBERT retrieves the top candidates, a cross-encoder reranks the top 50 down to the top 5",
        "Skip retrieval, rerank the whole corpus",
        "Use ColBERT only for the final answer",
      ],
      answer: 1,
      explain: "Cheap retrieval first, expensive scoring only where it matters: top 50 in, top 5 out.",
    },
  ],
};
