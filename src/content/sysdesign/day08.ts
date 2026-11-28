import type { DayContent } from "../types";

/**
 * Day 8 — Caching.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday08: DayContent = {
  day: 8,
  phase: 1,
  kind: "content",
  title: "Caching",
  concept: "Where caches live, eviction, stampede",
  minutes: 80,
  sections: [
    {
      heading: "Where caches live",
      text: `A cache is a fast copy of slow data, and it lives at every layer: the browser caches pages, the CDN caches at the edge, the application caches query results in memory, the database caches pages in RAM. Each layer trades the same thing — staleness for speed.

The read path is: check the cache, and on a miss, read the slow source, store the result, and return it. The write path is where the design lives: write-through updates the cache and the store together, write-back updates the cache first and the store later, and cache-aside leaves the application in charge of both.`,
      examples: [
        {
          title: "Hit rate is the whole game",
          code: String.raw`hits, misses = 950, 50
print("hit rate:", hits / (hits + misses))
print("a 95% hit rate means 1 in 20 requests still hits the database")`,
          expectedOutput: "hit rate: 0.95\na 95% hit rate means 1 in 20 requests still hits the database",
        },
      ],
    },
    {
      heading: "Eviction: when the cache is full",
      text: `A cache is finite, so something must go when it fills up. LRU evicts the least recently used entry — the one nobody asked for in the longest time. LFU evicts the least frequently used. FIFO evicts the oldest, whatever its use. Random eviction is embarrassingly effective and embarrassingly simple.

LRU wins most of the time because access patterns have temporal locality: the thing you asked for a second ago is the thing you will ask for again. But LRU is poisoned by a scan — one pass over a million cold keys evicts the entire hot set.`,
      examples: [
        {
          title: "LRU evicts the coldest",
          code: String.raw`order = ["a", "b", "c"]  # most recent last
order.remove("a")  # a was used, so it moves to the back
order.append("a")
print("least recently used now:", order[0])`,
          expectedOutput: "least recently used now: b",
        },
      ],
    },
    {
      heading: "The stampede and the thundering herd",
      text: `A hot key expires. A thousand requests arrive at once, all miss, and all hit the database at the same time — the cache stampede. The database that was protected by the cache is now hit by the full load, exactly when it is least able to take it.

The fixes are all about making sure only one request does the work: request coalescing (single-flight) lets one request fetch while the others wait for its result, a lock per key does the same with a mutex, and a stale-while-revalidate policy serves the expired value while one request refreshes it in the background.

> Why it matters in production: caching is the first answer to almost every scaling question, and the stampede is the first way caching breaks. If your design has a cache, the interviewer will ask what happens when it expires.`,
      examples: [
        {
          title: "One fetch, many waiters",
          code: String.raw`requests = 1000
print("without coalescing, the database gets", requests, "queries")
print("with single-flight, the database gets 1 query")`,
          expectedOutput: "without coalescing, the database gets 1000 queries\nwith single-flight, the database gets 1 query",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`LRUCache\` — a small cache class with get/put and LRU eviction.
- \`hit_rate\` — compute the hit rate of an access trace against a cache size.
- \`stale_ok\` — decide whether a cached value may be served past its TTL.`,
      examples: [
        {
          title: "TTL in seconds",
          code: String.raw`import time
ttl = 300
stored_at = 1000
now = 1250
print("expired:", now - stored_at > ttl)`,
          expectedOutput: "expired: False",
        },
      ],
    },
  ],
  challenge: {
    title: "Build an LRU cache",
    prompt: `Implement the \`LRUCache\` class. \`get(key)\` returns the value or None, and marks the key as most recently used. \`put(key, value)\` stores the value, marks it most recently used, and evicts the least recently used entry when the cache exceeds its capacity. Capacity 0 stores nothing. Also implement \`hit_rate(accesses, capacity)\` which simulates the cache and returns the fraction of accesses that hit.`,
    starter: String.raw`class LRUCache:
    """Fixed-capacity cache with least-recently-used eviction."""

    def __init__(self, capacity):
        raise NotImplementedError("LRUCache is not implemented yet")

    def get(self, key):
        raise NotImplementedError("get is not implemented yet")

    def put(self, key, value):
        raise NotImplementedError("put is not implemented yet")


def hit_rate(accesses, capacity):
    """Fraction of accesses that hit an LRU cache of the given capacity."""
    raise NotImplementedError("hit_rate is not implemented yet")
`,
    solution: String.raw`class LRUCache:
    """Fixed-capacity cache with least-recently-used eviction."""

    def __init__(self, capacity):
        self.capacity = capacity
        self.store = {}
        self.order = []

    def get(self, key):
        if key not in self.store:
            return None
        self.order.remove(key)
        self.order.append(key)
        return self.store[key]

    def put(self, key, value):
        if self.capacity <= 0:
            return
        if key in self.store:
            self.order.remove(key)
        elif len(self.store) >= self.capacity:
            oldest = self.order.pop(0)
            del self.store[oldest]
        self.store[key] = value
        self.order.append(key)


def hit_rate(accesses, capacity):
    """Fraction of accesses that hit an LRU cache of the given capacity."""
    if not accesses:
        return 0.0
    cache = LRUCache(capacity)
    hits = 0
    for key in accesses:
        if cache.get(key) is not None:
            hits += 1
        else:
            cache.put(key, True)
    return hits / len(accesses)
`,
    tests: String.raw`def test_lru_basics():
    cache = LRUCache(2)
    cache.put("a", 1)
    cache.put("b", 2)
    assert cache.get("a") == 1
    assert cache.get("missing") is None


def test_lru_evicts_least_recently_used():
    cache = LRUCache(2)
    cache.put("a", 1)
    cache.put("b", 2)
    cache.get("a")  # a is now most recently used
    cache.put("c", 3)  # evicts b, not a
    assert cache.get("b") is None
    assert cache.get("a") == 1
    assert cache.get("c") == 3


def test_lru_update_keeps_key():
    cache = LRUCache(2)
    cache.put("a", 1)
    cache.put("b", 2)
    cache.put("a", 10)
    cache.put("c", 3)
    assert cache.get("a") == 10
    assert cache.get("b") is None


def test_hit_rate():
    assert hit_rate(["a", "b", "a", "c", "a"], 2) == 0.4
    assert hit_rate([], 2) == 0.0
    assert hit_rate(["a", "a", "a"], 1) == 2 / 3

def _run_tests():
    tests = [
        ("lru basics", test_lru_basics),
        ("lru evicts least recently used", test_lru_evicts_least_recently_used),
        ("lru update keeps key", test_lru_update_keeps_key),
        ("hit rate", test_hit_rate)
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
      "Keep an order list: most recently used at the end, least recently used at the front.",
      "get() moves the key to the back; put() evicts from the front when full.",
      "Minimal fix: on get, remove and re-append the key; on put, evict order[0] when at capacity and the key is new.",
    ],
  },
  bugHunt: {
    title: "The cache that evicts the hottest key",
    prompt: `The cache hit rate collapsed after a deploy: the most popular keys keep disappearing. The \`put\` below is the suspect. Only \`put\` is wrong. Find the bug and fix it.`,
    starter: String.raw`class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.store = {}
        self.order = []

    def get(self, key):
        if key not in self.store:
            return None
        self.order.remove(key)
        self.order.append(key)
        return self.store[key]

    def put(self, key, value):
        if self.capacity <= 0:
            return
        if key in self.store:
            self.order.remove(key)
        elif len(self.store) >= self.capacity:
            newest = self.order.pop()
            del self.store[newest]
        self.store[key] = value
        self.order.append(key)
`,
    solution: String.raw`class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.store = {}
        self.order = []

    def get(self, key):
        if key not in self.store:
            return None
        self.order.remove(key)
        self.order.append(key)
        return self.store[key]

    def put(self, key, value):
        if self.capacity <= 0:
            return
        if key in self.store:
            self.order.remove(key)
        elif len(self.store) >= self.capacity:
            oldest = self.order.pop(0)
            del self.store[oldest]
        self.store[key] = value
        self.order.append(key)
`,
    tests: String.raw`def test_evicts_coldest():
    cache = LRUCache(2)
    cache.put("a", 1)
    cache.put("b", 2)
    cache.get("a")
    cache.put("c", 3)
    assert cache.get("b") is None
    assert cache.get("a") == 1


def test_hot_key_survives():
    cache = LRUCache(2)
    cache.put("a", 1)
    cache.put("b", 2)
    cache.get("b")
    cache.get("b")
    cache.put("c", 3)
    assert cache.get("b") == 2

def _run_tests():
    tests = [
        ("evicts coldest", test_evicts_coldest),
        ("hot key survives", test_hot_key_survives)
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
      "The order list has the most recently used at the end. Which end is being evicted?",
      "pop() takes the last element \u2014 the hottest key. LRU evicts the other end.",
      "Minimal fix: evict with pop(0), the least recently used end.",
    ],
  },
  quiz: [
    {
      question: "What does a cache trade for speed?",
      options: [
        "Money",
        "Freshness \u2014 a cached value can be stale",
        "Security",
        "Disk space",
      ],
      answer: 1,
      explain: "A cache is a copy; the copy can be out of date, so every cache design is a staleness-versus-speed trade-off.",
    },
    {
      question: "What does LRU evict?",
      options: [
        "The oldest entry",
        "The least recently used entry",
        "The least frequently used entry",
        "A random entry",
      ],
      answer: 1,
      explain: "LRU evicts the entry that has gone longest without being used, betting on temporal locality.",
    },
    {
      question: "What is a cache stampede?",
      options: [
        "The cache fills up",
        "A hot key expires and a thousand requests hit the database at once",
        "The cache returns wrong data",
        "Two caches disagree",
      ],
      answer: 1,
      explain: "When a popular key expires, every concurrent request misses and hammers the database simultaneously.",
    },
    {
      question: "What does single-flight do?",
      options: [
        "It makes the cache bigger",
        "One request fetches while the others wait for its result",
        "It disables the cache",
        "It replicates the cache",
      ],
      answer: 1,
      explain: "Request coalescing ensures only one in-flight fetch per key; the rest share its result.",
    },
    {
      question: "In cache-aside, who updates the cache?",
      options: [
        "The database",
        "The application, on a miss",
        "The load balancer",
        "Nobody \u2014 it updates itself",
      ],
      answer: 1,
      explain: "Cache-aside leaves the application in charge: on a miss it reads the store and writes the cache.",
    },
  ],
};
