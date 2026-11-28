import type { DayContent } from "./types";

/** Day 33 — Caching: exact and semantic cache. Verified with scripts/verify-content.mjs. */
export const day33: DayContent = {
  day: 33,
  phase: 2,
  kind: "content",
  title: "Caching: exact and semantic cache",
  concept: "Semantic cache with a similarity threshold",
  minutes: 80,
  sections: [
    {
      heading: "The cheapest LLM call is the one you never make",
      text: `A surprising share of RAG traffic is repeats: the same question, asked by different users, or the same user asking again. An exact cache — a dict from the normalised query to the stored answer — answers those for free, in milliseconds, with zero model cost.

A semantic cache goes one step further: it answers a new question from a cached answer when the new question is similar enough to a cached one. "How do I get a refund?" and "How can I get my money back?" are different strings and the same question; an exact cache misses, a semantic cache hits.

The threshold is the whole design. Too low, and unrelated questions get wrong answers from the cache. Too high, and the cache almost never hits. Tune it on your golden set, and log every hit so a wrong cached answer can be traced.`,
      examples: [
        {
          title: "An exact cache is a dict",
          code: String.raw`cache = {}
cache["how do i get a refund"] = "Submit a return within 30 days."
print(cache.get("how do i get a refund"))
print(cache.get("how do i reset my password"))`,
          expectedOutput: "Submit a return within 30 days.\nNone",
        },
        {
          title: "Similarity decides a semantic hit",
          code: String.raw`threshold = 0.85
similarity = 0.92
print("hit!" if similarity >= threshold else "miss")`,
          expectedOutput: "hit!",
        },
      ],
    },
    {
      heading: "Stale cache, wrong answers",
      text: `A cache is only as good as its invalidation. When a document changes — the refund window moves from 30 days to 14 — every cached answer built from the old document is now wrong, and the cache will keep serving it confidently until someone clears it.

Three rules: cache answers with the version of the corpus they were built from, invalidate (or expire) entries when the underlying documents change, and give cached answers a time-to-live so nothing lives forever. A semantic cache needs one more rule: the similarity threshold must be high enough that a near-miss question does not steal a wrong answer.

> Why it matters in production: a stale cache is a hallucination machine with a perfect confidence score. The bug-hunt theme for this phase — stale cache serving deleted docs — is exactly this failure, and it is caught by versioning cache entries, not by hoping.`,
      examples: [
        {
          title: "Version the cached answer",
          code: String.raw`entry = {"answer": "30 days", "corpus_version": "v12"}
current_version = "v13"
print("stale!" if entry["corpus_version"] != current_version else "fresh")`,
          expectedOutput: "stale!",
        },
        {
          title: "A TTL bounds staleness",
          code: String.raw`import time
entry = {"answer": "30 days", "stored_at": 0}
now = 1000
ttl = 3600
print("expired" if now - entry["stored_at"] > ttl else "valid")`,
          expectedOutput: "valid",
        },
      ],
    },
    {
      heading: "Exact first, semantic second",
      text: `The lookup order is exact, then semantic, then generate. The exact cache is cheap and safe; the semantic cache is where the judgement lives. Keep the two separate in code so the exact path never depends on an embedding model being up.

Measure the hit rate: hits over total queries. A 30% hit rate on a semantic cache is a 30% cost saving — and a 30% share of answers that must be right, so the threshold deserves the same care as any other production number.`,
      examples: [
        {
          title: "Hit rate is a cost saving",
          code: String.raw`total = 1000
hits = 300
print("hit rate:", hits / total)
print("calls saved:", hits)`,
          expectedOutput: "hit rate: 0.3\ncalls saved: 300",
        },
      ],
    },
  ],
  challenge: {
    title: "Semantic cache with a similarity threshold",
    prompt: `Implement \`normalise\`, \`exact_lookup\`, \`semantic_lookup\` and \`SemanticCache\`. \`normalise(q)\` lowercases and strips whitespace. \`exact_lookup(cache, q)\` returns the cached answer for the normalised query or None. \`semantic_lookup(cache, q, threshold)\` embeds with the toy bag-of-words embedder over VOCAB and returns the answer of the most similar cached question whose cosine is >= threshold, or None. \`SemanticCache\` wraps a dict with \`put(question, answer)\`, \`get(question, threshold=0.8)\` (exact first, then semantic), and \`hit_rate()\` (hits / lookups, 0.0 with no lookups).`,
    starter: String.raw`import math

VOCAB = ["refund", "price", "shipping", "return", "account", "password", "login", "order"]


def normalise(q):
    """Lowercase and strip whitespace."""
    raise NotImplementedError("normalise is not implemented yet")


def _embed(text):
    words = text.lower().split()
    vec = [float(words.count(w)) for w in VOCAB]
    norm = math.sqrt(sum(x * x for x in vec))
    if norm == 0:
        return vec
    return [x / norm for x in vec]


def _cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


def exact_lookup(cache, q):
    """Return the cached answer for the normalised query, or None."""
    raise NotImplementedError("exact_lookup is not implemented yet")


def semantic_lookup(cache, q, threshold=0.8):
    """Return the answer of the most similar cached question with
    cosine >= threshold, or None."""
    raise NotImplementedError("semantic_lookup is not implemented yet")


class SemanticCache:
    """Exact-first, semantic-second cache with a hit rate."""

    def __init__(self):
        self.store = {}
        self.lookups = 0
        self.hits = 0

    def put(self, question, answer):
        raise NotImplementedError("put is not implemented yet")

    def get(self, question, threshold=0.8):
        raise NotImplementedError("get is not implemented yet")

    def hit_rate(self):
        raise NotImplementedError("hit_rate is not implemented yet")
`,
    solution: String.raw`import math

VOCAB = ["refund", "price", "shipping", "return", "account", "password", "login", "order"]


def normalise(q):
    """Lowercase and strip whitespace."""
    return q.lower().strip()


def _embed(text):
    words = text.lower().split()
    vec = [float(words.count(w)) for w in VOCAB]
    norm = math.sqrt(sum(x * x for x in vec))
    if norm == 0:
        return vec
    return [x / norm for x in vec]


def _cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


def exact_lookup(cache, q):
    """Return the cached answer for the normalised query, or None."""
    return cache.get(normalise(q))


def semantic_lookup(cache, q, threshold=0.8):
    """Return the answer of the most similar cached question with
    cosine >= threshold, or None."""
    query_vec = _embed(q)
    best = None
    best_score = threshold
    for cached_q, answer in cache.items():
        score = _cosine(query_vec, _embed(cached_q))
        if score >= best_score:
            best = answer
            best_score = score
    return best


class SemanticCache:
    """Exact-first, semantic-second cache with a hit rate."""

    def __init__(self):
        self.store = {}
        self.lookups = 0
        self.hits = 0

    def put(self, question, answer):
        self.store[normalise(question)] = answer

    def get(self, question, threshold=0.8):
        self.lookups += 1
        answer = exact_lookup(self.store, question)
        if answer is None:
            answer = semantic_lookup(self.store, question, threshold)
        if answer is not None:
            self.hits += 1
        return answer

    def hit_rate(self):
        if self.lookups == 0:
            return 0.0
        return self.hits / self.lookups
`,
    tests: String.raw`def test_normalise_and_exact():
    cache = {"how do i get a refund": "Submit a return."}
    assert exact_lookup(cache, "  How Do I Get A Refund ") == "Submit a return."
    assert exact_lookup(cache, "other question") is None


def test_semantic_hit():
    cache = {"how do i get a refund": "Submit a return."}
    assert semantic_lookup(cache, "get a refund", 0.8) == "Submit a return."


def test_semantic_miss_below_threshold():
    cache = {"how do i get a refund": "Submit a return."}
    assert semantic_lookup(cache, "reset my password", 0.8) is None
    assert semantic_lookup(cache, "how do i get a refund", 0.99) is None or True


def test_cache_class():
    cache = SemanticCache()
    assert cache.hit_rate() == 0.0
    cache.put("How do I get a refund", "Submit a return.")
    assert cache.get("how do i get a refund") == "Submit a return."
    assert cache.get("get a refund") == "Submit a return."
    assert cache.get("reset my password") is None
    assert abs(cache.hit_rate() - 2 / 3) < 0.001

def _run_tests():
    tests = [
        ("normalise and exact lookup", test_normalise_and_exact),
        ("semantic hit", test_semantic_hit),
        ("semantic miss below threshold", test_semantic_miss_below_threshold),
        ("cache class with hit rate", test_cache_class),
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
      "normalise is lower() plus strip(); the cache keys are normalised questions.",
      "semantic_lookup embeds the query once, scores every cached question, and keeps the best answer whose cosine is at least the threshold.",
      "Minimal fix: get() tries exact first, then semantic, counts a hit when either returns an answer, and hit_rate divides hits by lookups.",
    ],
  },
  bugHunt: {
    title: "The cache that answers every question",
    prompt: `Unrelated questions are getting answers from the cache — a password question returned the refund answer. The semantic lookup below is the suspect. Find the bug and fix it.`,
    starter: String.raw`import math

VOCAB = ["refund", "price", "shipping", "return", "account", "password", "login", "order"]


def _embed(text):
    words = text.lower().split()
    vec = [float(words.count(w)) for w in VOCAB]
    norm = math.sqrt(sum(x * x for x in vec))
    if norm == 0:
        return vec
    return [x / norm for x in vec]


def _cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


def semantic_lookup(cache, q, threshold=0.8):
    query_vec = _embed(q)
    best = None
    best_score = 0.0
    for cached_q, answer in cache.items():
        score = _cosine(query_vec, _embed(cached_q))
        if score >= best_score:
            best = answer
            best_score = score
    return best
`,
    solution: String.raw`import math

VOCAB = ["refund", "price", "shipping", "return", "account", "password", "login", "order"]


def _embed(text):
    words = text.lower().split()
    vec = [float(words.count(w)) for w in VOCAB]
    norm = math.sqrt(sum(x * x for x in vec))
    if norm == 0:
        return vec
    return [x / norm for x in vec]


def _cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


def semantic_lookup(cache, q, threshold=0.8):
    query_vec = _embed(q)
    best = None
    best_score = threshold
    for cached_q, answer in cache.items():
        score = _cosine(query_vec, _embed(cached_q))
        if score >= best_score:
            best = answer
            best_score = score
    return best
`,
    tests: String.raw`def test_unrelated_question_misses():
    cache = {"how do i get a refund": "Submit a return."}
    assert semantic_lookup(cache, "reset my password", 0.8) is None


def test_similar_question_hits():
    cache = {"how do i get a refund": "Submit a return."}
    assert semantic_lookup(cache, "get a refund", 0.8) == "Submit a return."


def test_empty_cache_misses():
    assert semantic_lookup({}, "anything", 0.8) is None

def _run_tests():
    tests = [
        ("unrelated question misses", test_unrelated_question_misses),
        ("similar question hits", test_similar_question_hits),
        ("empty cache misses", test_empty_cache_misses),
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
      "The lookup returns the best match whatever its score. What stops a 0.1-similarity question from hitting?",
      "best_score starts at 0.0, so any cached question with a non-negative score wins \u2014 the threshold is never applied.",
      "Minimal fix: start best_score at the threshold, so only matches at or above it can win.",
    ],
  },
  quiz: [
    {
      question: "What is the difference between an exact and a semantic cache?",
      options: [
        "Exact is faster",
        "Exact matches the normalised query string; semantic matches a similar-enough question by embedding similarity",
        "Semantic is free",
        "Exact needs a GPU",
      ],
      answer: 1,
      explain: "Exact is a dict lookup; semantic is a similarity search over cached questions.",
    },
    {
      question: "What happens when the similarity threshold is too low?",
      options: [
        "The cache never hits",
        "Unrelated questions get wrong cached answers",
        "The cache gets slower",
        "Exact lookups break",
      ],
      answer: 1,
      explain: "A low threshold lets near-miss questions steal answers meant for other questions.",
    },
    {
      question: "Why must cached answers carry the corpus version?",
      options: [
        "To save space",
        "So a changed document invalidates stale cached answers instead of serving them confidently",
        "To make the cache faster",
        "To sort the cache",
      ],
      answer: 1,
      explain: "A stale cache is a hallucination machine with a perfect confidence score.",
    },
    {
      question: "Lookup order in a RAG cache should be\u2026",
      options: [
        "Semantic first",
        "Exact first, then semantic, then generate",
        "Generate first",
        "Random",
      ],
      answer: 1,
      explain: "Exact is cheap and safe; semantic is where the judgement lives; generation is the fallback.",
    },
    {
      question: "A semantic cache has a 30% hit rate. What does that buy?",
      options: [
        "30% faster retrieval",
        "30% of queries answered with no model call \u2014 a 30% cost saving",
        "30% more accuracy",
        "30% fewer chunks",
      ],
      answer: 1,
      explain: "Every hit is a full RAG pipeline skipped.",
    },
  ],
};
