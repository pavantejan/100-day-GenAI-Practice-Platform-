import type { DayContent } from "./types";

export const day83: DayContent = {
  day: 83,
  phase: 5,
  kind: "content",
  title: "Caching architectures",
  concept: "Single-flight lock and stampede protection",
  minutes: 80,
  sections: [
    {
      heading: "Cache the expensive thing, key it well",
      text: `Embeddings, LLM calls and retrieval results are expensive; the same prompt is often asked twice. A cache stores the result under a key — usually a hash of the input — and the next identical request skips the work entirely. The key must capture everything that changes the answer: the prompt, the model, the retrieval settings. A key that forgets the model version serves stale answers from the old model after a deploy.`,
      examples: [
        {
          title: "A plain key-value cache",
          code: String.raw`cache = {}

def get(key):
    return cache.get(key)

def put(key, value):
    cache[key] = value

put("emb:hello", [0.1, 0.2])
print(get("emb:hello"))
print(get("emb:missing"))`,
          expectedOutput: "[0.1, 0.2]\nNone",
        },
      ],
    },
    {
      heading: "TTL: every entry needs an expiry",
      text: `A cache without expiry is a memory leak with extra steps, and a source of stale answers. A time-to-live (TTL) stamps each entry with an expiry time; a read past expiry is a miss, and the entry is dropped. Short TTLs for fast-changing data, long TTLs for embeddings that rarely change. The check is now < expires — get the comparison backwards and entries either never expire or expire instantly.`,
      examples: [
        {
          title: "TTL expiry on read",
          code: String.raw`import time

class TTLCache:
    def __init__(self, ttl):
        self.ttl = ttl
        self.store = {}

    def get(self, key, now):
        entry = self.store.get(key)
        if entry is None:
            return None
        value, expires = entry
        if now >= expires:
            del self.store[key]
            return None
        return value

    def put(self, key, value, now):
        self.store[key] = (value, now + self.ttl)

c = TTLCache(ttl=10)
c.put("k", "v", now=0)
print(c.get("k", now=5))
print(c.get("k", now=11))`,
          expectedOutput: "v\nNone",
        },
      ],
    },
    {
      heading: "The stampede: when the cache empties, everyone recomputes",
      text: `A cache stampede happens when a popular entry expires and a thousand requests all miss at once — each one runs the expensive computation, and the backend falls over from the very load the cache was supposed to absorb. The fix is single-flight: the first request computes while the others wait for (or share) its result. Only one computation runs per key, no matter how many requests arrive during the gap.`,
      examples: [
        {
          title: "Three identical misses, three computations",
          code: String.raw`calls = {"n": 0}

def slow_compute(key):
    calls["n"] += 1
    return "result-for-" + key

# without single-flight: 3 identical requests each compute
results = [slow_compute("k") for _ in range(3)]
print("computations:", calls["n"])`,
          expectedOutput: "computations: 3",
        },
      ],
    },
  ],
  challenge: {
    title: "Single-flight cache with TTL",
    prompt: `Implement get_or_compute(key, compute, now): return the cached value while it is fresh (now < expiry); on a miss, if the key is already in self.in_flight, return that shared result without calling compute; otherwise call compute() once, store the result with expiry now + ttl, and return it.`,
    starter: String.raw`class SingleFlightCache:
    """Cache with TTL and single-flight protection.
    get_or_compute(key, compute, now): return the cached value if
    fresh; otherwise run compute() exactly once per key even if
    called again while a computation is in flight, store the
    result with a TTL, and return it."""

    def __init__(self, ttl):
        self.ttl = ttl
        self.store = {}
        self.in_flight = {}

    def get_or_compute(self, key, compute, now):
        raise NotImplementedError("get_or_compute is not implemented yet")
`,
    solution: String.raw`class SingleFlightCache:
    """Cache with TTL and single-flight protection.
    get_or_compute(key, compute, now): return the cached value if
    fresh; otherwise run compute() exactly once per key even if
    called again while a computation is in flight, store the
    result with a TTL, and return it."""

    def __init__(self, ttl):
        self.ttl = ttl
        self.store = {}
        self.in_flight = {}

    def get_or_compute(self, key, compute, now):
        entry = self.store.get(key)
        if entry is not None:
            value, expires = entry
            if now < expires:
                return value
            del self.store[key]
        if key in self.in_flight:
            return self.in_flight[key]
        result = compute()
        self.store[key] = (result, now + self.ttl)
        return result
`,
    tests: String.raw`def test_cache_hit_returns_value():
    c = SingleFlightCache(ttl=10)
    calls = {"n": 0}

    def compute():
        calls["n"] += 1
        return "v"

    assert c.get_or_compute("k", compute, now=0) == "v"
    assert c.get_or_compute("k", compute, now=5) == "v"
    assert calls["n"] == 1


def test_expired_entry_recomputes():
    c = SingleFlightCache(ttl=10)
    calls = {"n": 0}

    def compute():
        calls["n"] += 1
        return calls["n"]

    assert c.get_or_compute("k", compute, now=0) == 1
    assert c.get_or_compute("k", compute, now=11) == 2
    assert calls["n"] == 2


def test_in_flight_deduplicates():
    c = SingleFlightCache(ttl=10)
    c.in_flight["k"] = "pending-result"
    assert c.get_or_compute("k", lambda: "recomputed", now=0) == "pending-result"


def test_different_keys_independent():
    c = SingleFlightCache(ttl=10)
    assert c.get_or_compute("a", lambda: 1, now=0) == 1
    assert c.get_or_compute("b", lambda: 2, now=0) == 2

def _run_tests():
    tests = [
        ("cache hit returns stored value", test_cache_hit_returns_value),
        ("expired entry recomputes", test_expired_entry_recomputes),
        ("in-flight request deduplicated", test_in_flight_deduplicates),
        ("different keys are independent", test_different_keys_independent),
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
      "Check the store first: a fresh entry returns immediately, an expired one is deleted.",
      "Before computing, check self.in_flight \u2014 a request already in flight means you return its result instead of computing again.",
      "Minimal fix: fresh hit returns value; in-flight hit returns self.in_flight[key]; else result = compute(); store (result, now + ttl).",
    ],
  },
  bugHunt: {
    title: "The stampede that caching was supposed to prevent",
    prompt: `A popular embedding expired and the model service fell over: a thousand concurrent requests each ran the full computation. The cache has an in_flight dict, but the stampede still happens. Find the bug.`,
    starter: String.raw`class SingleFlightCache:
    def __init__(self, ttl):
        self.ttl = ttl
        self.store = {}
        self.in_flight = {}

    def get_or_compute(self, key, compute, now):
        entry = self.store.get(key)
        if entry is not None:
            value, expires = entry
            if now < expires:
                return value
        result = compute()
        self.store[key] = (result, now + self.ttl)
        return result
`,
    solution: String.raw`class SingleFlightCache:
    """Cache with TTL and single-flight protection.
    get_or_compute(key, compute, now): return the cached value if
    fresh; otherwise run compute() exactly once per key even if
    called again while a computation is in flight, store the
    result with a TTL, and return it."""

    def __init__(self, ttl):
        self.ttl = ttl
        self.store = {}
        self.in_flight = {}

    def get_or_compute(self, key, compute, now):
        entry = self.store.get(key)
        if entry is not None:
            value, expires = entry
            if now < expires:
                return value
            del self.store[key]
        if key in self.in_flight:
            return self.in_flight[key]
        result = compute()
        self.store[key] = (result, now + self.ttl)
        return result
`,
    tests: String.raw`def test_concurrent_miss_computes_once():
    c = SingleFlightCache(ttl=10)
    c.in_flight["k"] = "shared"
    # a second request for the same key while one is in flight
    # must get the shared result, not trigger a new computation
    calls = {"n": 0}

    def compute():
        calls["n"] += 1
        return "fresh"

    assert c.get_or_compute("k", compute, now=0) == "shared"
    assert calls["n"] == 0, f"compute ran {calls['n']} times during an in-flight request"


def test_normal_miss_still_computes():
    c = SingleFlightCache(ttl=10)
    assert c.get_or_compute("k", lambda: "v", now=0) == "v"

def _run_tests():
    tests = [
        ("concurrent miss computes once", test_concurrent_miss_computes_once),
        ("normal miss still computes", test_normal_miss_still_computes),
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
      "The cache has an in_flight dict for deduplication. Is it ever read?",
      "On a miss the code goes straight to compute() \u2014 nothing checks whether another request is already computing this key.",
      "Minimal fix: after the freshness check, if key in self.in_flight: return self.in_flight[key] before calling compute().",
    ],
  },
  quiz: [
    {
      question: "What must a cache key capture?",
      options: [
        "Only the prompt text",
        "Everything that changes the answer: prompt, model, retrieval settings",
        "Only the user id",
        "Only the timestamp",
      ],
      answer: 1,
      explain: "A key that forgets the model version serves the old model's answers after a deploy.",
    },
    {
      question: "What happens if a TTL check is written as now > expires for a fresh entry?",
      options: [
        "Nothing",
        "Entries expire instantly or never expire, depending on the direction \u2014 the comparison decides freshness",
        "The cache gets faster",
        "Keys collide",
      ],
      answer: 1,
      explain: "Fresh means now < expires. Reversing the comparison inverts the whole cache.",
    },
    {
      question: "What is a cache stampede?",
      options: [
        "A cache that is too fast",
        "A popular entry expires and many concurrent requests all recompute the expensive result at once",
        "Two keys colliding",
        "A cache that never expires",
      ],
      answer: 1,
      explain: "The stampede is the load spike the cache was meant to absorb, hitting the backend all at once.",
    },
    {
      question: "How does single-flight stop a stampede?",
      options: [
        "By making the TTL longer",
        "The first request computes while the others share its result \u2014 one computation per key",
        "By disabling the cache",
        "By adding more servers",
      ],
      answer: 1,
      explain: "Deduplication at the key level: concurrent misses for the same key collapse into one computation.",
    },
    {
      question: "Your cache hit rate is 99% but users see stale answers after a model deploy. What is wrong?",
      options: [
        "The TTL is too short",
        "The cache key does not include the model version, so old answers are served for the new model",
        "The cache is too small",
        "The TTL is too long for embeddings",
      ],
      answer: 1,
      explain: "Staleness after a deploy is a keying bug, not a TTL bug \u2014 the key must change when the thing that produces the answer changes.",
    },
  ],
};
