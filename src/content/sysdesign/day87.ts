import type { DayContent } from "../types";

/**
 * System Design Day 87 — Design an LLM gateway and semantic cache.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday87: DayContent = {
  day: 87,
  phase: 5,
  kind: "content",
  title: "Design an LLM gateway and semantic cache",
  concept: "GenAI case",
  minutes: 80,
  sections: [
    {
      heading: "Start with the numbers, not the boxes",
      text: `One door for every model call: that is the gateway. Behind it sit the cheap model, the mid model, the big model, and the fallback when one of them is down. The interview question is routing — which call goes where — and the cache question is which calls never need to reach a model at all.

State the traffic first: calls a day, the share that are repeats or near-repeats, and the price gap between models. If the big model costs twenty times the cheap one and half the calls are simple, routing is the whole business case — the gateway pays for itself in the first week.

The semantic cache is the insight: many user questions are the same question in different words. An exact-match cache misses them; a similarity cache catches them, because it compares meaning, not strings.`,
      examples: [
        {
          title: "Routing simple calls to the cheap model",
          code: String.raw`calls_per_day = 100_000
simple_share = 0.5
cheap_price = 0.001
big_price = 0.02
tokens = 1000
all_big = calls_per_day * tokens / 1000 * big_price
routed = calls_per_day * simple_share * tokens / 1000 * cheap_price + calls_per_day * (1 - simple_share) * tokens / 1000 * big_price
print("all on big model $:", round(all_big, 2))
print("routed $:", round(routed, 2))
print("saved $:", round(all_big - routed, 2))`,
          expectedOutput: "all on big model $: 2000.0\nrouted $: 1050.0\nsaved $: 950.0",
        },
        {
          title: "How many calls repeat?",
          code: String.raw`calls = 100_000
repeat_share = 0.3
print("repeat calls per day:", int(calls * repeat_share))`,
          expectedOutput: "repeat calls per day: 30000",
        },
      ],
    },
    {
      heading: "The API and the cache",
      text: `The gateway's API is one call — \`complete(prompt, needs)\` — and the routing rules live behind it. A request declares what it needs: quality, latency, cost ceiling. The router picks the cheapest model that meets the quality bar, falls back to the next model on failure, and records which model answered, so cost reporting and confidence labels use the right row.

The semantic cache sits in front of the models. A new prompt is embedded, its vector is compared against cached prompt vectors by cosine similarity, and a hit above the threshold returns the cached answer without a model call. The threshold is the whole trade-off: too low and different questions get the same answer; too high and the cache never hits. A threshold around 0.9 with a small, fast embedding model is the usual starting point.

Cosine similarity is the right measure because it compares direction, not length — a long prompt and a short prompt asking the same thing point the same way. A raw dot product would let a long vector pass the threshold on magnitude alone, which is a real bug, and day 87's bug hunt is exactly that.`,
      examples: [
        {
          title: "Cosine similarity, by hand",
          code: String.raw`import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return round(dot / (na * nb), 4)

print(cosine([1, 0], [1, 0]))
print(cosine([1, 0], [0, 1]))
print(cosine([1, 1], [2, 2]))`,
          expectedOutput: "1.0\n0.0\n1.0",
        },
        {
          title: "Hit rate decides the savings",
          code: String.raw`calls = 100_000
hit_rate = 0.3
cost_per_call = 0.02
print("calls saved:", int(calls * hit_rate))
print("saved $:", round(calls * hit_rate * cost_per_call, 2))`,
          expectedOutput: "calls saved: 30000\nsaved $: 600.0",
        },
      ],
    },
    {
      heading: "Scale, failure, and trade-offs",
      text: `The cache must be invalidated, or it becomes a museum of stale answers. Entries carry a TTL, and answers that depend on changing facts — prices, scores, policies — get short TTLs or bypass the cache entirely. A cache hit on yesterday's price is a wrong answer delivered fast.

The gateway is also the rate limiter and the audit log. Per-tenant quotas stop one tenant from eating the shared budget; per-key usage records make the bill explainable; a single place to rotate credentials means a leaked key is revoked in one place, not twenty services.

Failure modes to name: the cheap model is down (fall back to mid, and say so in the response), the cache is poisoned by a bad answer (a bad cached answer repeats until TTL or manual eviction — so cache writes need the same quality bar as model outputs), and the router sends everything to the big model (a cost blow-up that a daily spend alert should catch before finance does).

> Why it matters in production: the gateway is where cost, quality, and safety are all decided at once. The routing rule and the cache threshold are the two numbers that decide whether the system is cheap and right, or expensive and wrong.`,
      examples: [
        {
          title: "A spend alert catches the blow-up",
          code: String.raw`daily_budget = 500
spend = 620
print("over budget:", spend > daily_budget)
print("overspend $:", spend - daily_budget)`,
          expectedOutput: "over budget: True\noverspend $: 120",
        },
      ],
    },
  ],
  challenge: {
    title: "A semantic cache with cosine similarity",
    prompt: `Implement \`SemanticCache\`: \`put(query, vec, answer)\` stores an answer under its embedding vector; \`get(query, vec)\` returns the cached answer whose vector has the highest cosine similarity with \`vec\`, but only when that similarity is >= \`threshold\` (default 0.9); otherwise return \`None\`. When the cache is full (capacity), evict the oldest entry. \`vec\` values are plain lists of floats.`,
    starter: String.raw`import math


class SemanticCache:
    """Similarity cache for LLM answers.
    put(query, vec, answer): store it.
    get(query, vec): best cosine match >= threshold, else None.
    Evicts the oldest entry when full."""

    def __init__(self, capacity=100, threshold=0.9):
        raise NotImplementedError("__init__ is not implemented yet")

    def put(self, query, vec, answer):
        raise NotImplementedError("put is not implemented yet")

    def get(self, query, vec):
        raise NotImplementedError("get is not implemented yet")
`,
    solution: String.raw`import math


class SemanticCache:
    """Similarity cache for LLM answers.
    put(query, vec, answer): store it.
    get(query, vec): best cosine match >= threshold, else None.
    Evicts the oldest entry when full."""

    def __init__(self, capacity=100, threshold=0.9):
        self.capacity = capacity
        self.threshold = threshold
        self._entries = []

    def _cosine(self, a, b):
        dot = sum(x * y for x, y in zip(a, b))
        na = math.sqrt(sum(x * x for x in a))
        nb = math.sqrt(sum(y * y for y in b))
        if na == 0 or nb == 0:
            return 0.0
        return dot / (na * nb)

    def put(self, query, vec, answer):
        self._entries.append((query, list(vec), answer))
        if len(self._entries) > self.capacity:
            self._entries.pop(0)

    def get(self, query, vec):
        best = None
        best_sim = self.threshold
        for q, v, ans in self._entries:
            sim = self._cosine(vec, v)
            if sim >= best_sim:
                best = ans
                best_sim = sim
        return best
`,
    tests: String.raw`def test_exact_match_hits():
    c = SemanticCache(capacity=10)
    c.put("what is 2+2?", [1, 0], "4")
    assert c.get("what is 2+2?", [1, 0]) == "4"


def test_near_match_hits():
    c = SemanticCache(capacity=10)
    c.put("how do I reset my password?", [1, 0.1], "Use settings.")
    assert c.get("how to reset password?", [1, 0.12]) == "Use settings."


def test_unrelated_misses():
    c = SemanticCache(capacity=10)
    c.put("how do I reset my password?", [1, 0], "Use settings.")
    assert c.get("what is the weather?", [0, 1]) is None


def test_eviction_removes_oldest():
    c = SemanticCache(capacity=2)
    c.put("q1", [1, 0], "a1")
    c.put("q2", [0, 1], "a2")
    c.put("q3", [1, 1], "a3")
    assert c.get("q1", [1, 0]) is None
    assert c.get("q2", [0, 1]) == "a2"


def test_long_vector_does_not_fake_a_match():
    c = SemanticCache(capacity=10)
    c.put("capital of France?", [3, 3], "Paris")
    assert c.get("unrelated?", [1, 0]) is None


def _run_tests():
    tests = [
        ("exact match hits", test_exact_match_hits),
        ("near match hits", test_near_match_hits),
        ("unrelated misses", test_unrelated_misses),
        ("eviction removes oldest", test_eviction_removes_oldest),
        ("long vector does not fake a match", test_long_vector_does_not_fake_a_match)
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
      "Cosine similarity divides the dot product by both vector lengths — direction, not magnitude.",
      "Track the best similarity seen and only accept it when it reaches the threshold; evict from the front of the list, the oldest entry.",
      "Minimal fix: cosine = dot / (|a| * |b|); best match >= threshold wins; put appends and pops index 0 when over capacity.",
    ],
  },
  bugHunt: {
    title: "The cache that answers the wrong question",
    prompt: `Users get confident answers to questions they never asked — the cache returns an answer for a barely-related prompt. The cache below is the suspect — only the similarity function is wrong. Find the bug and fix it.`,
    starter: String.raw`import math


class SemanticCache:
    def __init__(self, capacity=100, threshold=0.9):
        self.capacity = capacity
        self.threshold = threshold
        self._entries = []

    def _similarity(self, a, b):
        return sum(x * y for x, y in zip(a, b))

    def put(self, query, vec, answer):
        self._entries.append((query, list(vec), answer))
        if len(self._entries) > self.capacity:
            self._entries.pop(0)

    def get(self, query, vec):
        best = None
        best_sim = self.threshold
        for q, v, ans in self._entries:
            sim = self._similarity(vec, v)
            if sim >= best_sim:
                best = ans
                best_sim = sim
        return best
`,
    solution: String.raw`import math


class SemanticCache:
    def __init__(self, capacity=100, threshold=0.9):
        self.capacity = capacity
        self.threshold = threshold
        self._entries = []

    def _similarity(self, a, b):
        dot = sum(x * y for x, y in zip(a, b))
        na = math.sqrt(sum(x * x for x in a))
        nb = math.sqrt(sum(y * y for y in b))
        if na == 0 or nb == 0:
            return 0.0
        return dot / (na * nb)

    def put(self, query, vec, answer):
        self._entries.append((query, list(vec), answer))
        if len(self._entries) > self.capacity:
            self._entries.pop(0)

    def get(self, query, vec):
        best = None
        best_sim = self.threshold
        for q, v, ans in self._entries:
            sim = self._similarity(vec, v)
            if sim >= best_sim:
                best = ans
                best_sim = sim
        return best
`,
    tests: String.raw`def test_long_vector_does_not_fake_a_match():
    c = SemanticCache(capacity=10)
    c.put("capital of France?", [3, 3], "Paris")
    assert c.get("unrelated?", [1, 0]) is None


def test_true_match_still_hits():
    c = SemanticCache(capacity=10)
    c.put("capital of France?", [1, 0], "Paris")
    assert c.get("capital of France?", [1, 0]) == "Paris"


def _run_tests():
    tests = [
        ("long vector does not fake a match", test_long_vector_does_not_fake_a_match),
        ("true match still hits", test_true_match_still_hits)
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
      "A long vector passes the threshold on magnitude alone. What does the similarity function measure — direction or length?",
      "The dot product of [1, 0] and [3, 3] is 3, which clears 0.9 — but the angle between them is wide.",
      "Minimal fix: divide the dot product by both vector lengths — cosine similarity, not raw dot product.",
    ],
  },
  quiz: [
    {
      question: "Why is cosine similarity the right measure for a semantic cache?",
      options: [
        "It is faster",
        "It compares direction, not length — a long prompt and a short prompt asking the same thing point the same way",
        "It ignores the query",
        "It needs no embedding",
      ],
      answer: 1,
      explain: "Meaning lives in direction. A raw dot product lets a long vector pass the threshold on magnitude alone.",
    },
    {
      question: "The cache threshold is set to 0.5 instead of 0.9. What happens?",
      options: [
        "More cache hits and more wrong answers — different questions start sharing answers",
        "Fewer hits",
        "Nothing changes",
        "The cache gets faster",
      ],
      answer: 0,
      explain: "A low threshold trades correctness for hit rate. Different questions collapse onto the same cached answer.",
    },
    {
      question: "Why does the gateway record which model answered each request?",
      options: [
        "For logging only",
        "Cost reporting needs the right price row, and a fallback answer may deserve a different confidence label",
        "It is required by law",
        "To slow down the response",
      ],
      answer: 1,
      explain: "The model name is part of the answer's metadata — cost, quality and confidence all depend on which model ran.",
    },
    {
      question: "A cached answer says yesterday's price. What failed?",
      options: [
        "The embedding model",
        "Invalidation — answers about changing facts need short TTLs or must bypass the cache",
        "The router",
        "The threshold",
      ],
      answer: 1,
      explain: "A cache without invalidation is a museum. Time-sensitive answers need short TTLs or no caching at all.",
    },
    {
      question: "The cheap model goes down mid-day. What should the gateway do?",
      options: [
        "Fail every request",
        "Fall back to the next model and say so in the response, so cost and confidence stay honest",
        "Queue requests until it recovers",
        "Send everything to the big model silently",
      ],
      answer: 1,
      explain: "Fallback keeps the product up, and naming the fallback keeps the cost reporting and confidence labels true.",
    },
  ],
};
