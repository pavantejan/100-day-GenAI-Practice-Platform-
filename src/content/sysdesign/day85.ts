import type { DayContent } from "../types";

/**
 * System Design Day 85 — Design a RAG platform.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday85: DayContent = {
  day: 85,
  phase: 5,
  kind: "content",
  title: "Design a RAG platform",
  concept: "GenAI case, builds on GenAI day 94",
  minutes: 80,
  sections: [
    {
      heading: "Start with the numbers, not the boxes",
      text: `This is the GenAI design case, and it builds directly on GenAI day 94, where you designed a RAG platform end to end. The interview version of the question is the same system with a harder scale: more documents, more users, fresher answers, and an interviewer who will ask what happens when retrieval is wrong.

State the scale first: documents, chunks per document, queries a day, and the freshness requirement — how soon after a document changes must answers reflect it. Ten thousand documents is a weekend project; ten million documents with hourly updates is a pipeline, an index, and an eval harness.

For further reading, the one-stop system-design resource on GitHub (https://github.com/abhishekgoyal17/one-stop-system-design-resource) has an AI and LLM systems section that walks through RAG and agent platforms as design cases — use it to compare your design against a reference, not to copy its diagrams.`,
      examples: [
        {
          title: "Chunks and embedding cost",
          code: String.raw`docs = 10_000
tokens_per_doc = 500
chunk_tokens = 500
chunks = docs * (tokens_per_doc // chunk_tokens)
price_per_1k_tokens = 0.001
print("chunks:", chunks)
print("embedding cost $:", round(chunks * chunk_tokens / 1000 * price_per_1k_tokens, 2))`,
          expectedOutput: "chunks: 10000\nembedding cost $: 5.0",
        },
        {
          title: "Queries a day drive the recurring bill",
          code: String.raw`queries_per_day = 1000
tokens_per_query = 2000
price_per_1k = 0.002
daily = queries_per_day * tokens_per_query / 1000 * price_per_1k
print("tokens per day:", queries_per_day * tokens_per_query)
print("daily cost $:", round(daily, 2))`,
          expectedOutput: "tokens per day: 2000000\ndaily cost $: 4.0",
        },
      ],
    },
    {
      heading: "The API and the retrieval path",
      text: `Five stages, each independently scalable: ingest splits documents into chunks, embed turns them into vectors, index stores them with the owning user id, retrieve runs hybrid search and filters per user before ranking, generate calls the model through a router and streams the answer back. Each stage has its own failure mode, its own cache, and its own metrics — a failure in ingest must never take down retrieval.

The retrieval detail that interviewers probe is hybrid search: keyword search catches exact terms and product names, vector search catches meaning, and reciprocal rank fusion merges the two ranked lists without needing comparable scores. Filtering happens before ranking, never after — filtering after ranking leaks other users' documents into the result set and crowds out the caller's own.

The contract that breaks most often is the embedding dimension. A new embedding model emits different-dimension vectors, and an index built for the old dimension silently returns garbage or fails. The design answers this with a config check before deploy and a re-index job when the model changes — a schema-level contract, not a hope.`,
      examples: [
        {
          title: "Reciprocal rank fusion, by hand",
          code: String.raw`def rrf(rank, k=60):
    return round(1 / (k + rank), 4)

print("rank 1:", rrf(1))
print("rank 2:", rrf(2))
print("rank 10:", rrf(10))`,
          expectedOutput: "rank 1: 0.0164\nrank 2: 0.0161\nrank 10: 0.0143",
        },
        {
          title: "Filter before ranking",
          code: String.raw`docs = [("a", "alice"), ("b", "bob"), ("c", "alice")]
user = "alice"
visible = [d for d, owner in docs if owner == user]
print("visible to alice:", visible)
print("bob's doc leaked:", "b" in visible)`,
          expectedOutput: "visible to alice: ['a', 'c']\nbob's doc leaked: False",
        },
      ],
    },
    {
      heading: "Scale, failure, and trade-offs",
      text: `Ingest is a queue, not a request. Documents arrive, are chunked and embedded by background workers, and the index updates without blocking queries. The freshness question — how stale can an answer be — decides the ingest latency budget: minutes-fresh needs a fast queue and incremental indexing; day-fresh can be a nightly batch.

Evaluation is part of the system, not a phase. A golden set of questions with known-good answers runs on every model or prompt change, and a regression blocks the deploy. Without it, a model swap that looks cheaper quietly makes answers worse, and the first person to notice is a user.

Guardrails sit between retrieval and generation: a prompt-injection check on retrieved text, a PII filter on the output, and a refusal path when the retrieved evidence does not support an answer. The honest failure mode is a confident hallucination built on a stale chunk — the design names it and measures it.

> Why it matters in production: a RAG platform is a data pipeline with a model at the end. The retrieval quality, the freshness, and the eval harness are the system; the model call is the last ten percent.`,
      examples: [
        {
          title: "Eval pass rate is a deploy gate",
          code: String.raw`passed = 47
total = 50
rate = passed / total
print("eval pass rate:", round(rate, 2))
print("deploy allowed:", rate >= 0.9)`,
          expectedOutput: "eval pass rate: 0.94\ndeploy allowed: True",
        },
      ],
    },
  ],
  challenge: {
    title: "Fuse two ranked lists with RRF",
    prompt: `Implement \`rrf_scores(rankings, k=60)\`: \`rankings\` is a list of ranked lists of document ids (best first). Each document scores the sum of \`1 / (k + rank)\` over the lists it appears in, where rank is 1-based. Return a dict of document id to score, rounded to 4 decimals.`,
    starter: String.raw`def rrf_scores(rankings, k=60):
    """Reciprocal rank fusion. rankings: list of ranked lists
    of doc ids, best first. Score = sum of 1 / (k + rank)
    with 1-based rank. Returns {doc_id: rounded score}."""
    raise NotImplementedError("rrf_scores is not implemented yet")
`,
    solution: String.raw`def rrf_scores(rankings, k=60):
    """Reciprocal rank fusion. rankings: list of ranked lists
    of doc ids, best first. Score = sum of 1 / (k + rank)
    with 1-based rank. Returns {doc_id: rounded score}."""
    scores = {}
    for ranked in rankings:
        for i, doc in enumerate(ranked):
            rank = i + 1
            scores[doc] = scores.get(doc, 0) + 1 / (k + rank)
    return {doc: round(s, 4) for doc, s in scores.items()}
`,
    tests: String.raw`def test_single_list():
    out = rrf_scores([["a", "b", "c"]])
    assert out["a"] == 0.0164, out
    assert out["b"] == 0.0161, out
    assert out["c"] == 0.0159, out


def test_two_lists_fuse():
    out = rrf_scores([["a", "b", "c"], ["b", "c"]])
    assert out["b"] == 0.0325, out
    assert out["c"] == 0.032, out
    assert out["a"] == 0.0164, out


def test_missing_from_one_list():
    out = rrf_scores([["a"], ["b"]])
    assert out["a"] == out["b"] == 0.0164


def test_custom_k():
    out = rrf_scores([["a"]], k=10)
    assert out["a"] == 0.0909, out


def test_empty():
    assert rrf_scores([]) == {}


def _run_tests():
    tests = [
        ("single list", test_single_list),
        ("two lists fuse", test_two_lists_fuse),
        ("missing from one list", test_missing_from_one_list),
        ("custom k", test_custom_k),
        ("empty", test_empty)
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
      "Enumerate each ranked list and convert the 0-based index to a 1-based rank.",
      "Add 1 / (k + rank) to the document's running total across every list it appears in.",
      "Minimal fix: for each list, for i, doc in enumerate(ranked): scores[doc] += 1 / (k + i + 1); round each score to 4 decimals.",
    ],
  },
  bugHunt: {
    title: "The fusion that ranks by the wrong numbers",
    prompt: `After a refactor, the hybrid search results look almost right — but the exact scores are off and a document that should win loses to a near-tie. The fusion function below is the suspect — only \`rrf_scores\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def rrf_scores(rankings, k=60):
    scores = {}
    for ranked in rankings:
        for i, doc in enumerate(ranked):
            scores[doc] = scores.get(doc, 0) + 1 / (k + i)
    return {doc: round(s, 4) for doc, s in scores.items()}
`,
    solution: String.raw`def rrf_scores(rankings, k=60):
    scores = {}
    for ranked in rankings:
        for i, doc in enumerate(ranked):
            rank = i + 1
            scores[doc] = scores.get(doc, 0) + 1 / (k + rank)
    return {doc: round(s, 4) for doc, s in scores.items()}
`,
    tests: String.raw`def test_first_rank_value():
    out = rrf_scores([["a"]])
    assert out["a"] == 0.0164, out


def test_two_lists_fuse():
    out = rrf_scores([["a", "b", "c"], ["b", "c"]])
    assert out["b"] == 0.0325, out
    assert out["c"] == 0.032, out


def _run_tests():
    tests = [
        ("first rank value", test_first_rank_value),
        ("two lists fuse", test_two_lists_fuse)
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
      "The scores are all slightly too high. What rank does the first document in a list get?",
      "enumerate starts at 0, so the first document is scored as rank 0 — RRF ranks start at 1.",
      "Minimal fix: use rank = i + 1 in the 1 / (k + rank) term.",
    ],
  },
  quiz: [
    {
      question: "Why does a RAG platform filter by user before ranking, not after?",
      options: [
        "It is faster",
        "Filtering after ranking leaks other users' documents into results and crowds out the caller's own",
        "Ranking needs the full list",
        "The filter is cheaper later",
      ],
      answer: 1,
      explain: "Retrieval is the security boundary. The user filter belongs in the query itself, before any ranking happens.",
    },
    {
      question: "What breaks when the team swaps to an embedding model with a different dimension?",
      options: [
        "Nothing — dimensions are flexible",
        "The index: vectors that do not match its dimension corrupt or fail similarity search",
        "The router",
        "The cache TTL",
      ],
      answer: 1,
      explain: "Dimension is a schema-level contract between model and index. A swap must rebuild the index or be rejected by a config check.",
    },
    {
      question: "Why is ingest a queue instead of part of the query request?",
      options: [
        "Queues are faster",
        "Indexing takes minutes; a request that waits minutes times out, and ingest failures must never take down retrieval",
        "HTTP cannot index",
        "It saves tokens",
      ],
      answer: 1,
      explain: "Long work belongs in a queue, and stages must fail independently — a broken ingest must not take down answers.",
    },
    {
      question: "What is reciprocal rank fusion for?",
      options: [
        "It speeds up embedding",
        "It merges a keyword ranking and a vector ranking without needing comparable scores",
        "It filters by user",
        "It caches results",
      ],
      answer: 1,
      explain: "Keyword scores and cosine scores live on different scales. RRF fuses by rank, so the two lists combine fairly.",
    },
    {
      question: "A model swap makes answers cheaper and slightly worse, and nobody notices for a week. What was missing?",
      options: [
        "A cheaper model",
        "An eval harness with a golden set that gates the deploy on pass rate",
        "More documents",
        "A bigger cache",
      ],
      answer: 1,
      explain: "Evaluation is part of the system. Without a golden set run on every change, regressions are discovered by users.",
    },
  ],
};
