import type { DayContent } from "../types";

/**
 * Day 73 — Caching architectures.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday73: DayContent = {
  day: 73,
  phase: 4,
  kind: "content",
  title: "Caching architectures",
  concept: "Single-flight, stampede protection",
  minutes: 80,
  sections: [
    {
      heading: "The thundering herd, and the stampede",
      text: `A cache entry expires. A thousand requests arrive for the same key in the same second, and all of them miss — so all of them hit the database at once. That is a cache stampede, and it is how a cache expiry becomes a database outage. The entry was protecting the database; its expiry removed the protection for exactly the wrong millisecond.

The defences are layered: a short stale-while-revalidate window (serve the stale entry while one request refreshes it), a lock or single-flight so only one request recomputes the value, and jittered TTLs so entries do not all expire at the same instant.`,
      examples: [
        {
          title: "One thousand misses at once",
          code: String.raw`requests = 1000
print("cache expired: ", requests, "requests hit the database at once")
print("with single-flight: 1 request hits the database, 999 wait for it")`,
          expectedOutput: "cache expired:  1000 requests hit the database at once\nwith single-flight: 1 request hits the database, 999 wait for it",
        },
      ],
    },
    {
      heading: "Single-flight: one computation, many waiters",
      text: `Single-flight means: when a key is being computed, every other request for that key waits for the result instead of starting its own computation. The loader runs once; the waiters share the result. The implementation is a map from key to an in-flight marker, plus the cache itself with a TTL.

The subtle parts: the in-flight marker must be cleared when the loader finishes — or fails — and a failed load must not poison the cache. And the TTL must be checked on read: a cached value past its expiry is a stale value, and serving it forever is a bug that looks like a feature.`,
      examples: [
        {
          title: "The loader runs once per key per TTL",
          code: String.raw`loads = {"user-42": 0}
cache = {}

def get(key, loader, now, ttl=60):
    if key in cache and now - cache[key][1] < ttl:
        return cache[key][0]
    value = loader()
    cache[key] = (value, now)
    loads[key] += 1
    return value

print(get("user-42", lambda: "Pavan", now=0))
print(get("user-42", lambda: "Pavan", now=10))
print("loader ran", loads["user-42"], "time(s)")`,
          expectedOutput: "Pavan\nPavan\nloader ran 1 time(s)",
        },
      ],
    },
    {
      heading: "TTL jitter and stale-while-revalidate",
      text: `TTL jitter spreads expiries: instead of every entry expiring at exactly 60 seconds, each gets 60 seconds plus a random few. The stampede's sharp edge becomes a slope. Stale-while-revalidate goes further: after expiry, the cache serves the stale value while one request refreshes it in the background — users never wait for a recompute, and the database never sees the herd.

> Why it matters in production: caching bugs are the ones that look like database outages. When the database falls over at a round hour, check the cache expiries first — a thousand entries expiring together is the usual suspect.`,
      examples: [
        {
          title: "Jitter spreads the expiries",
          code: String.raw`import random
rng = random.Random(1)
ttls = [60 + rng.uniform(0, 10) for _ in range(5)]
print("TTLs:", [round(t, 1) for t in ttls])
print("no two entries expire at the same instant")`,
          expectedOutput: "TTLs: [61.3, 68.5, 67.6, 62.6, 65.0]\nno two entries expire at the same instant",
        },
      ],
    },
  ],
  challenge: {
    title: "Single-flight cache with TTL",
    prompt: `Implement SingleFlightCache(ttl=60): \`get(key, loader, now)\` returns the cached value when the entry exists and \`now - stored_at < ttl\`; otherwise it calls \`loader()\` once, stores the result with \`now\`, and returns it; \`loads\` is a dict counting how many times each key's loader ran; \`invalidate(key)\` removes the entry; \`hit_rate()\` returns the fraction of \`get\` calls that were cache hits, rounded to 3 decimals, or 0.0 when there have been no calls.`,
    starter: String.raw`class SingleFlightCache:
    """Cache with TTL and a per-key loader call count."""

    def __init__(self, ttl=60):
        self.ttl = ttl
        self.cache = {}  # key -> (value, stored_at)
        self.loads = {}
        self.calls = 0
        self.hits = 0

    def get(self, key, loader, now):
        """Return the cached value, or load it once and cache it."""
        raise NotImplementedError("get is not implemented yet")

    def invalidate(self, key):
        """Remove the entry for key, if any."""
        raise NotImplementedError("invalidate is not implemented yet")

    def hit_rate(self):
        """Fraction of get calls that were cache hits."""
        raise NotImplementedError("hit_rate is not implemented yet")
`,
    solution: String.raw`class SingleFlightCache:
    """Cache with TTL and a per-key loader call count."""

    def __init__(self, ttl=60):
        self.ttl = ttl
        self.cache = {}  # key -> (value, stored_at)
        self.loads = {}
        self.calls = 0
        self.hits = 0

    def get(self, key, loader, now):
        """Return the cached value, or load it once and cache it."""
        self.calls += 1
        if key in self.cache:
            value, stored_at = self.cache[key]
            if now - stored_at < self.ttl:
                self.hits += 1
                return value
        value = loader()
        self.cache[key] = (value, now)
        self.loads[key] = self.loads.get(key, 0) + 1
        return value

    def invalidate(self, key):
        """Remove the entry for key, if any."""
        self.cache.pop(key, None)

    def hit_rate(self):
        """Fraction of get calls that were cache hits."""
        if self.calls == 0:
            return 0.0
        return round(self.hits / self.calls, 3)
`,
    tests: String.raw`def test_loader_runs_once():
    c = SingleFlightCache(ttl=60)
    assert c.get("k", lambda: "v", now=0) == "v"
    assert c.get("k", lambda: "v2", now=10) == "v"
    assert c.loads["k"] == 1


def test_expired_reloads():
    c = SingleFlightCache(ttl=60)
    c.get("k", lambda: "v1", now=0)
    assert c.get("k", lambda: "v2", now=61) == "v2"
    assert c.loads["k"] == 2


def test_boundary_not_expired():
    c = SingleFlightCache(ttl=60)
    c.get("k", lambda: "v1", now=0)
    assert c.get("k", lambda: "v2", now=59) == "v1"


def test_invalidate():
    c = SingleFlightCache(ttl=60)
    c.get("k", lambda: "v1", now=0)
    c.invalidate("k")
    assert c.get("k", lambda: "v2", now=1) == "v2"


def test_hit_rate():
    c = SingleFlightCache(ttl=60)
    assert c.hit_rate() == 0.0
    c.get("k", lambda: "v", now=0)
    c.get("k", lambda: "v", now=1)
    c.get("k", lambda: "v", now=2)
    assert c.hit_rate() == round(2 / 3, 3)


def test_keys_independent():
    c = SingleFlightCache(ttl=60)
    c.get("a", lambda: "1", now=0)
    c.get("b", lambda: "2", now=0)
    assert c.loads == {"a": 1, "b": 1}


def _run_tests():
    tests = [
        ("loader runs once", test_loader_runs_once),
        ("expired entry reloads", test_expired_reloads),
        ("boundary not expired", test_boundary_not_expired),
        ("invalidate", test_invalidate),
        ("hit rate", test_hit_rate),
        ("keys independent", test_keys_independent),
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
      "A hit needs two things: the key is in the cache, and now - stored_at is still under the TTL. Either failing means a load.",
      "Count every get as a call and every served-from-cache as a hit; the hit rate is hits over calls.",
      "Minimal fix: on get, return the cached value and count a hit when the entry exists and is fresh; otherwise call the loader once, store (value, now), count the load, and return it.",
    ],
  },
  bugHunt: {
    title: "The cache that never expired",
    prompt: `Users kept seeing last week's prices: the cache served entries forever, because the TTL was never checked. The \`get\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`class SingleFlightCache:
    def __init__(self, ttl=60):
        self.ttl = ttl
        self.cache = {}
        self.loads = {}
        self.calls = 0
        self.hits = 0

    def get(self, key, loader, now):
        self.calls += 1
        if key in self.cache:
            self.hits += 1
            return self.cache[key][0]
        value = loader()
        self.cache[key] = (value, now)
        self.loads[key] = self.loads.get(key, 0) + 1
        return value

    def invalidate(self, key):
        self.cache.pop(key, None)

    def hit_rate(self):
        if self.calls == 0:
            return 0.0
        return round(self.hits / self.calls, 3)
`,
    solution: String.raw`class SingleFlightCache:
    def __init__(self, ttl=60):
        self.ttl = ttl
        self.cache = {}
        self.loads = {}
        self.calls = 0
        self.hits = 0

    def get(self, key, loader, now):
        self.calls += 1
        if key in self.cache:
            value, stored_at = self.cache[key]
            if now - stored_at < self.ttl:
                self.hits += 1
                return value
        value = loader()
        self.cache[key] = (value, now)
        self.loads[key] = self.loads.get(key, 0) + 1
        return value

    def invalidate(self, key):
        self.cache.pop(key, None)

    def hit_rate(self):
        if self.calls == 0:
            return 0.0
        return round(self.hits / self.calls, 3)
`,
    tests: String.raw`def test_expired_entry_reloads():
    c = SingleFlightCache(ttl=60)
    c.get("k", lambda: "v1", now=0)
    assert c.get("k", lambda: "v2", now=100) == "v2"
    assert c.loads["k"] == 2


def test_fresh_entry_served():
    c = SingleFlightCache(ttl=60)
    c.get("k", lambda: "v1", now=0)
    assert c.get("k", lambda: "v2", now=10) == "v1"
    assert c.loads["k"] == 1


def _run_tests():
    tests = [
        ("expired entry reloads", test_expired_entry_reloads),
        ("fresh entry served", test_fresh_entry_served),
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
      "The buggy get returns the cached value whenever the key exists \u2014 the stored_at timestamp is recorded but never read.",
      "A cache without a TTL check is a cache that serves stale data forever. The freshness test is now - stored_at < ttl.",
      "Minimal fix: only count a hit and return the value when the entry is fresh; otherwise fall through to the loader.",
    ],
  },
  quiz: [
    {
      question: "What is a cache stampede?",
      options: [
        "A cache that is too big",
        "A cache entry expires and a thousand requests miss at once, all hitting the database together",
        "A slow cache",
        "A cache that stores too much",
      ],
      answer: 1,
      explain: "The entry was protecting the database; its expiry removes the protection for exactly the wrong millisecond, and the database gets the full load at once.",
    },
    {
      question: "What does single-flight do?",
      options: [
        "It flies one request at a time",
        "When a key is being computed, other requests for that key wait for the result instead of starting their own computation",
        "It caches one key only",
        "It disables the cache",
      ],
      answer: 1,
      explain: "The loader runs once; the waiters share the result. A thousand concurrent requests for one key cost one database query, not a thousand.",
    },
    {
      question: "Why add jitter to TTLs?",
      options: [
        "To make the cache faster",
        "So entries do not all expire at the same instant \u2014 the stampede's sharp edge becomes a slope",
        "To save memory",
        "To encrypt the entries",
      ],
      answer: 1,
      explain: "Identical TTLs mean identical expiry times, which is a scheduled stampede. Jitter spreads the expiries across a window.",
    },
    {
      question: "What is stale-while-revalidate?",
      options: [
        "Serving expired data forever",
        "Serving the stale value while one request refreshes it in the background \u2014 users never wait for a recompute",
        "Deleting stale entries",
        "Validating the cache on every read",
      ],
      answer: 1,
      explain: "After expiry, the cache answers from the stale entry and refreshes behind the scenes. Users get a fast answer and the database gets one refresh, not a herd.",
    },
    {
      question: "A cached value is past its TTL and still being served. What is the bug?",
      options: [
        "The TTL is too long",
        "The read path never checks the TTL \u2014 the stored timestamp is recorded but never compared",
        "The loader is too slow",
        "The cache is too small",
      ],
      answer: 1,
      explain: "A TTL only works if the read checks it. Without the freshness comparison, the cache serves stale data forever and the expiry is decoration.",
    },
  ],
};
