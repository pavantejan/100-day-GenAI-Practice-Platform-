import type { DayContent } from "../types";

/**
 * GenAI Interview Day 33 — Coding: semantic cache.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday33: DayContent = {
  day: 33,
  phase: 2,
  kind: "content",
  title: "Coding: semantic cache",
  concept: "Similarity threshold, hit rate",
  minutes: 80,
  sections: [
    {
      heading: "The drill: a semantic cache",
      text: `The interviewer asks you to build a cache that answers from memory when a new question means the same thing as an old one. The idea is simple: store each answered question with its embedding, and when a new question arrives, compare its embedding with the stored ones. If the closest match is similar enough — cosine similarity above a threshold — return the stored answer instead of calling the model.

The threshold is the whole design. Too low and the cache serves wrong answers to questions that merely sound alike ("refund policy" vs "refund policy for damaged items" are different questions). Too high and the cache never hits, and you paid the storage cost for nothing. The usual starting point is 0.9 or higher, tuned on real traffic, and the hit rate is the metric that says whether the threshold is right.

The cache also needs an eviction policy — it cannot grow forever — and a freshness story: a cached answer about a price list goes stale when the prices change. The drill focuses on the lookup; the eviction and freshness are the follow-up discussion.`,
      examples: [
        {
          title: "Same meaning, different words — a hit",
          code: String.raw`import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na and nb else 0.0

stored = [0.9, 0.1, 0.0]
new_same = [0.85, 0.15, 0.0]
new_other = [0.0, 0.1, 0.9]
print("same question:", round(cosine(stored, new_same), 3))
print("other question:", round(cosine(stored, new_other), 3))`,
          expectedOutput: "same question: 0.998\nother question: 0.012",
        }
      ],
    },
    {
      heading: "Hit rate is the metric",
      text: `The cache is judged by its hit rate — the share of questions answered from the cache — and by the accuracy of the hits. A 40% hit rate with 99% of hits correct is a win: 40% of model calls disappear, and the bill drops with them. A 40% hit rate with 80% of hits correct is a quality regression wearing a cost saving's clothes.

Measure both, per threshold. The tuning loop is: pick a threshold, run a week of real questions through the cache in shadow mode (compute the hit, but still call the model and compare), and read off the hit rate and the hit accuracy. Ship the threshold where accuracy is still high and the hit rate is worth having.

The follow-up is usually "what do you cache — the question or the answer?" Both, keyed by the question's embedding, with the answer, the timestamp and the source version stored alongside. And "how do you invalidate?" By time-to-live for volatile facts, and by source version for documents that change.`,
      examples: [
        {
          title: "Hit rate and hit accuracy",
          code: String.raw`lookups = [("hit", True), ("hit", True), ("miss", None), ("hit", False), ("hit", True)]
hits = [h for h in lookups if h[0] == "hit"]
correct = sum(1 for _, ok in hits if ok)
print("hit rate:", round(len(hits) / len(lookups), 2))
print("hit accuracy:", round(correct / len(hits), 2))`,
          expectedOutput: "hit rate: 0.8\nhit accuracy: 0.75",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three mistakes that fail the drill:

- **Comparing with dot product instead of cosine.** A long vector scores high against everything. Similarity must be angle-based — divide by both lengths — or the cache serves the longest stored question to everyone.
- **A threshold of 0.5.** At 0.5, "refund policy" matches "shipping policy" and the cache serves confident wrong answers. Semantic caching needs a high bar, and the bar is tuned on real traffic.
- **No freshness.** A cached answer is a snapshot. Without a TTL or a source version, the cache serves last quarter's prices with this quarter's confidence — the same staleness failure as the index, one layer up.

> Why it matters in production: a semantic cache is the cheapest latency and cost win in a RAG system — when the threshold is right. When it is wrong, it is a confident-wrong-answer machine.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Semantic cache lookup",
    prompt: `Implement \`cosine(a, b)\` and \`cache_lookup(query_vec, entries, threshold=0.9)\`. \`entries\` is a list of (key, vector) pairs. Return (key, score) for the entry with the highest cosine similarity to the query, when that similarity is >= threshold; otherwise return (None, best_score) where best_score is the highest similarity found (0.0 when there are no entries). Ties go to the earliest entry.`,
    starter: String.raw`import math


def cosine(a, b):
    """Cosine similarity; 0.0 when either vector is all zeros."""
    raise NotImplementedError("cosine is not implemented yet")


def cache_lookup(query_vec, entries, threshold=0.9):
    """Return (key, score) on a hit, or (None, best_score) on a miss."""
    raise NotImplementedError("cache_lookup is not implemented yet")
`,
    solution: String.raw`import math


def cosine(a, b):
    """Cosine similarity; 0.0 when either vector is all zeros."""
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


def cache_lookup(query_vec, entries, threshold=0.9):
    """Return (key, score) on a hit, or (None, best_score) on a miss."""
    best_key = None
    best_score = 0.0
    for key, vec in entries:
        score = cosine(query_vec, vec)
        if score > best_score:
            best_score = score
            best_key = key
    if best_key is not None and best_score >= threshold:
        return (best_key, best_score)
    return (None, best_score)
`,
    tests: String.raw`def test_hit():
    entries = [("refund policy", [0.9, 0.1, 0.0]), ("shipping", [0.0, 0.1, 0.9])]
    key, score = cache_lookup([0.85, 0.15, 0.0], entries)
    assert key == "refund policy"
    assert score >= 0.9
def test_miss():
    entries = [("refund policy", [0.9, 0.1, 0.0])]
    key, score = cache_lookup([0.0, 0.1, 0.9], entries)
    assert key is None
    assert score < 0.9
def test_threshold():
    entries = [("exact", [1.0, 0.0])]
    key, score = cache_lookup([1.0, 0.0], entries, threshold=1.0)
    assert key == "exact"
    assert score == 1.0
def test_empty():
    assert cache_lookup([1.0, 0.0], []) == (None, 0.0)
def test_length():
    entries = [("a", [10.0, 0.0])]
    key, score = cache_lookup([1.0, 1.0], entries, threshold=0.8)
    assert key is None
def _run_tests():
    tests = [
        ("hit on a near-identical question", test_hit),
        ("miss on an unrelated question", test_miss),
        ("threshold is inclusive", test_threshold),
        ("empty cache misses with 0.0", test_empty),
        ("long vectors do not cheat", test_length),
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
      "Similarity is cosine — divide by both lengths, or long vectors win every lookup.",
      "A hit needs the best score at or above the threshold; a miss still reports the best score.",
      "Minimal fix: cosine divides by both norms; lookup tracks the best (key, score) and returns it only when score >= threshold.",
    ],
  },
  bugHunt:   {
    title: "The cache that serves everything to everyone",
    prompt: `This cache returns a hit for nearly every question — including unrelated ones — because the similarity is not a similarity at all. The threshold logic is right — only the comparison is wrong. Find the bug and fix it.`,
    starter: String.raw`import math


def cosine(a, b):
    return sum(x * y for x, y in zip(a, b))


def cache_lookup(query_vec, entries, threshold=0.9):
    best_key = None
    best_score = 0.0
    for key, vec in entries:
        score = cosine(query_vec, vec)
        if score > best_score:
            best_score = score
            best_key = key
    if best_key is not None and best_score >= threshold:
        return (best_key, best_score)
    return (None, best_score)
`,
    solution: String.raw`import math


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


def cache_lookup(query_vec, entries, threshold=0.9):
    best_key = None
    best_score = 0.0
    for key, vec in entries:
        score = cosine(query_vec, vec)
        if score > best_score:
            best_score = score
            best_key = key
    if best_key is not None and best_score >= threshold:
        return (best_key, best_score)
    return (None, best_score)
`,
    tests: String.raw`def test_miss():
    entries = [("a", [10.0, 0.0])]
    key, _ = cache_lookup([1.0, 1.0], entries, threshold=0.8)
    assert key is None
def test_hit():
    entries = [("a", [1.0, 0.0])]
    key, score = cache_lookup([2.0, 0.0], entries, threshold=0.9)
    assert key == "a"
    assert score == 1.0
def test_zero():
    assert cosine([0.0, 0.0], [1.0, 0.0]) == 0.0
def _run_tests():
    tests = [
        ("unrelated question misses", test_miss),
        ("identical direction hits", test_hit),
        ("zero vector scores zero", test_zero),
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
      "A query of [1, 1] against [10, 0] scores 10 — is that a similarity?",
      "The function returns a raw dot product, which grows with vector length instead of measuring angle.",
      "Minimal fix: divide the dot product by both vector norms, returning 0.0 when either is zero.",
    ],
  },
  quiz: [
    {
      question: "What decides whether a semantic cache serves a stored answer?",
      options: [
        "The question's length",
        "Cosine similarity above a threshold — usually 0.9 or higher",
        "The cache size",
        "The time of day",
      ],
      answer: 1,
      explain: "The closest stored embedding must be similar enough. A high threshold keeps the cache from serving confident wrong answers to merely similar questions.",
    },
    {
      question: "Why must the similarity be cosine, not a raw dot product?",
      options: [
        "Cosine is faster",
        "A dot product grows with vector length, so long vectors score high against everything",
        "Dot products cannot be compared",
        "Cosine is required by law",
      ],
      answer: 1,
      explain: "Dot product confuses length with similarity. Cosine divides by both lengths, so it measures the angle — the meaning — alone.",
    },
    {
      question: "What two numbers judge a semantic cache?",
      options: [
        "Size and speed",
        "Hit rate and hit accuracy",
        "Cost and latency",
        "Recall and precision",
      ],
      answer: 1,
      explain: "Hit rate says how much work the cache saves; hit accuracy says whether the saved work was correct. A high hit rate with low accuracy is a regression.",
    },
    {
      question: "How do you tune the threshold honestly?",
      options: [
        "Guess 0.9",
        "Run real questions through the cache in shadow mode, calling the model anyway, and read off hit rate and hit accuracy",
        "Set it to 0.5",
        "Ask the model",
      ],
      answer: 1,
      explain: "Shadow mode measures both numbers on real traffic without affecting users. The threshold ships where accuracy is still high and the hit rate is worth having.",
    },
    {
      question: "Why does a semantic cache need a freshness story?",
      options: [
        "Caches expire by law",
        "A cached answer is a snapshot — without a TTL or source version it serves stale facts with current confidence",
        "Freshness makes it faster",
        "It does not need one",
      ],
      answer: 1,
      explain: "Cached answers go stale like indexed chunks do. A TTL or a source version is what stops the cache serving last quarter's prices.",
    }
  ],
};
