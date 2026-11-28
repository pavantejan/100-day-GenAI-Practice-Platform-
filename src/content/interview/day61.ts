import type { DayContent } from "../types";

/**
 * Interview Day 61 — Design: the LRU cache.
 * Verified: the reference solution passes all tests, the buggy version
 * fails the eviction tests (see scripts/verify-content.mjs).
 */
export const iday61: DayContent = {
  day: 61,
  phase: 4,
  kind: "content",
  title: "Design: the LRU cache",
  concept: "Implement an LRU cache, O(1) get and put",
  minutes: 80,
  sections: [
    {
      heading: "Why caches evict",
      text: `A cache holds a small number of items in fast memory so you do not recompute or refetch them. It cannot hold everything, so when it is full and a new item arrives, something has to go. LRU — least recently used — evicts the item that has not been touched for the longest.

That rule matches how real programs behave: an item used recently is likely to be used again soon (temporal locality). A web cache, a database buffer pool and a CPU cache all lean on some version of this idea.

The contract is small. \`get(key)\` returns the value, or -1 when the key is absent, and marks the key as recently used. \`put(key, value)\` stores the value, marks the key as recently used, and evicts the least recently used key when the cache is over capacity. Both operations must run in O(1).`,
      examples: [
        {
          title: "The eviction rule, by hand",
          code: String.raw`# Capacity 2. The cache holds the two most recently used keys.
cache = {}   # key -> value
order = []   # most recently used last

def put(key, value):
    if key in cache:
        order.remove(key)
    cache[key] = value
    order.append(key)
    if len(cache) > 2:
        oldest = order.pop(0)
        del cache[oldest]

put(1, "a")
put(2, "b")
put(1, "a")   # touching 1 makes 2 the least recently used
put(3, "c")   # evicts 2, not 1
print(order)
print(cache)`,
          expectedOutput: "[1, 3]\n{1: 'a', 3: 'c'}",
        },
      ],
    },
    {
      heading: "O(1) get and put with a hash map and an ordered dict",
      text: `A plain dictionary gives O(1) lookup but no sense of order. A list gives order but removing from the middle is O(n). The classic answer pairs them: a hash map from key to node, plus a doubly linked list ordered by recency. Every access moves the node to the front; eviction pops from the back. All O(1).

Python's \`collections.OrderedDict\` is exactly that pair, ready made: a dict that remembers insertion order, with \`move_to_end(key)\` to mark a key recently used and \`popitem(last=False)\` to evict the least recently used. In an interview, write the OrderedDict version first — it is correct and short — then offer the doubly-linked-list version if the interviewer asks for the internals.

The two moves that matter: on \`get\`, move the key to the end before returning. On \`put\` of an existing key, update the value and move it to the end — an update counts as use, and must not grow the cache. On \`put\` of a new key over capacity, evict from the front, the least recently used end.

> Why it matters in an interview: LRU is the most asked design-a-data-structure question. Interviewers check three things: O(1) for both operations, eviction from the right end, and the update-does-not-grow case.`,
      examples: [
        {
          title: "OrderedDict: move to end, evict from the front",
          code: String.raw`from collections import OrderedDict

cache = OrderedDict()
cache[1] = "a"
cache[2] = "b"
cache[3] = "c"
cache.move_to_end(1)          # 1 was just used
print(list(cache.items()))
cache[4] = "d"
cache.popitem(last=False)     # evict the least recently used
print(list(cache.items()))`,
          expectedOutput: "[(2, 'b'), (3, 'c'), (1, 'a')]\n[(3, 'c'), (1, 'a'), (4, 'd')]",
        },
        {
          title: "A full LRU cache in ten lines",
          code: String.raw`from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.cache = OrderedDict()

    def get(self, key):
        if key not in self.cache:
            return -1
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key, value):
        if key in self.cache:
            self.cache.move_to_end(key)
        self.cache[key] = value
        if len(self.cache) > self.capacity:
            self.cache.popitem(last=False)

c = LRUCache(2)
c.put(1, 1)
c.put(2, 2)
print(c.get(1))   # 1 — and 1 is now the most recently used
c.put(3, 3)       # evicts 2
print(c.get(2))   # -1
c.put(4, 4)       # evicts 1
print(c.get(1))   # -1
print(c.get(3))   # 3
print(c.get(4))   # 4`,
          expectedOutput: "1\n-1\n-1\n3\n4",
        },
      ],
    },
    {
      heading: "The edge cases interviewers probe",
      text: `Capacity 1 is the sharpest edge: every new key evicts the previous one, and a \`get\` right after a \`put\` must still work. Updating an existing key must not trigger an eviction — the size does not change, so no key should leave. Getting a missing key must return -1 and must not insert anything or disturb the order.

Capacity 0 is worth naming out loud: nothing can ever be stored, so \`get\` always returns -1 and \`put\` stores nothing. The OrderedDict version handles it naturally — every put evicts immediately — but say so in the interview rather than letting the interviewer find it.

In production, an LRU cache usually also needs a lock (see Day 75), a size measured in bytes rather than entries, and a way to expire entries. The interview version is the core: hash map plus recency order, O(1) both ways.`,
      examples: [
        {
          title: "Capacity 1, and updating an existing key",
          code: String.raw`from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.cache = OrderedDict()

    def get(self, key):
        if key not in self.cache:
            return -1
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key, value):
        if key in self.cache:
            self.cache.move_to_end(key)
        self.cache[key] = value
        if len(self.cache) > self.capacity:
            self.cache.popitem(last=False)

c = LRUCache(1)
c.put(1, 10)
c.put(2, 20)      # evicts 1
print(c.get(1))   # -1
print(c.get(2))   # 20
c.put(2, 99)      # update: no eviction, size stays 1
print(c.get(2))   # 99
print(len(c.cache))`,
          expectedOutput: "-1\n20\n99\n1",
        },
      ],
    },
  ],
  challenge: {
    title: "LRU cache",
    prompt: `Implement \`LRUCache\` with \`__init__(capacity)\`, \`get(key)\` and \`put(key, value)\`. \`get\` returns the value or -1, and marks the key as recently used. \`put\` stores the value, marks the key as recently used, and evicts the least recently used key when the cache is over capacity. Updating an existing key must not evict anything. Both operations must be O(1) — use \`collections.OrderedDict\`.`,
    starter: String.raw`from collections import OrderedDict


class LRUCache:
    """Least recently used cache with O(1) get and put."""

    def __init__(self, capacity):
        raise NotImplementedError("LRUCache is not implemented yet")

    def get(self, key):
        raise NotImplementedError("LRUCache is not implemented yet")

    def put(self, key, value):
        raise NotImplementedError("LRUCache is not implemented yet")
`,
    solution: String.raw`from collections import OrderedDict


class LRUCache:
    """Least recently used cache with O(1) get and put."""

    def __init__(self, capacity):
        self.capacity = capacity
        self.cache = OrderedDict()

    def get(self, key):
        if key not in self.cache:
            return -1
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key, value):
        if key in self.cache:
            self.cache.move_to_end(key)
        self.cache[key] = value
        if len(self.cache) > self.capacity:
            self.cache.popitem(last=False)
`,
    tests: String.raw`def test_classic():
    c = LRUCache(2)
    c.put(1, 1)
    c.put(2, 2)
    assert c.get(1) == 1
    c.put(3, 3)
    assert c.get(2) == -1
    c.put(4, 4)
    assert c.get(1) == -1
    assert c.get(3) == 3
    assert c.get(4) == 4


def test_missing_key():
    c = LRUCache(2)
    assert c.get(99) == -1
    c.put(1, 1)
    assert c.get(99) == -1


def test_update_does_not_evict():
    c = LRUCache(2)
    c.put(1, 1)
    c.put(2, 2)
    c.put(1, 10)
    assert c.get(1) == 10
    assert c.get(2) == 2


def test_get_refreshes_recency():
    c = LRUCache(2)
    c.put(1, 1)
    c.put(2, 2)
    assert c.get(1) == 1
    c.put(3, 3)
    assert c.get(2) == -1
    assert c.get(1) == 1
    assert c.get(3) == 3


def test_capacity_one():
    c = LRUCache(1)
    c.put(1, 1)
    c.put(2, 2)
    assert c.get(1) == -1
    assert c.get(2) == 2


def test_zero_capacity():
    c = LRUCache(0)
    c.put(1, 1)
    assert c.get(1) == -1


def _run_tests():
    tests = [
        ("classic sequence", test_classic),
        ("missing key returns -1", test_missing_key),
        ("update does not evict", test_update_does_not_evict),
        ("get refreshes recency", test_get_refreshes_recency),
        ("capacity one", test_capacity_one),
        ("zero capacity", test_zero_capacity),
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
      "Use collections.OrderedDict: it is a dict that remembers order, with move_to_end and popitem(last=False) built in.",
      "On get, move the key to the end before returning it. On put of an existing key, move it to the end too — an update counts as use.",
      "Minimal fix: after assigning self.cache[key] = value, evict only when len(self.cache) > self.capacity, with self.cache.popitem(last=False).",
    ],
  },
  bugHunt: {
    title: "The cache that evicts the wrong end",
    prompt: `This LRU cache passes the easy tests but evicts the most recently used key instead of the least recently used one. The tests below pin down the behaviour. Find the bug and fix it — one argument is wrong.`,
    starter: String.raw`from collections import OrderedDict


class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.cache = OrderedDict()

    def get(self, key):
        if key not in self.cache:
            return -1
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key, value):
        if key in self.cache:
            self.cache.move_to_end(key)
        self.cache[key] = value
        if len(self.cache) > self.capacity:
            self.cache.popitem(last=True)
`,
    solution: String.raw`from collections import OrderedDict


class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.cache = OrderedDict()

    def get(self, key):
        if key not in self.cache:
            return -1
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key, value):
        if key in self.cache:
            self.cache.move_to_end(key)
        self.cache[key] = value
        if len(self.cache) > self.capacity:
            self.cache.popitem(last=False)
`,
    tests: String.raw`def test_eviction_order():
    c = LRUCache(2)
    c.put(1, 1)
    c.put(2, 2)
    assert c.get(1) == 1
    c.put(3, 3)
    assert c.get(2) == -1
    assert c.get(1) == 1
    assert c.get(3) == 3


def test_basic_put_get():
    c = LRUCache(2)
    c.put(1, 1)
    c.put(2, 2)
    assert c.get(1) == 1
    assert c.get(2) == 2


def test_capacity_one():
    c = LRUCache(1)
    c.put(1, 1)
    c.put(2, 2)
    assert c.get(1) == -1
    assert c.get(2) == 2


def _run_tests():
    tests = [
        ("eviction order", test_eviction_order),
        ("basic put and get", test_basic_put_get),
        ("capacity one", test_capacity_one),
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
      "Trace put(1), put(2), get(1), put(3) with capacity 2: which key should leave, and which one actually leaves?",
      "The OrderedDict keeps the least recently used key at the front and the most recently used at the back. Eviction must take from the front.",
      "Minimal fix: popitem(last=True) evicts the most recently used end — change it to popitem(last=False).",
    ],
  },
  quiz: [
    {
      question: "What does an LRU cache evict when it is full?",
      options: [
        "The most recently used key",
        "The least recently used key",
        "The oldest inserted key, regardless of use",
        "A random key",
      ],
      answer: 1,
      explain: "LRU evicts the key that has not been touched for the longest. A get or a put counts as touching it.",
    },
    {
      question: "Why pair a hash map with a doubly linked list (or OrderedDict) for an LRU cache?",
      options: [
        "The hash map alone cannot store values",
        "The hash map gives O(1) lookup and the list gives O(1) recency updates and eviction",
        "The list alone is faster for lookups",
        "To sort the keys",
      ],
      answer: 1,
      explain: "Lookup must be O(1) (hash map) and moving a key to the front plus evicting from the back must also be O(1) (linked list). Neither structure does both alone.",
    },
    {
      question: "In the OrderedDict version, what does move_to_end(key) do?",
      options: [
        "Deletes the key",
        "Marks the key as the most recently used",
        "Marks the key as the least recently used",
        "Moves the key to the front for eviction",
      ],
      answer: 1,
      explain: "move_to_end puts the key at the back, the most-recently-used end. popitem(last=False) then evicts from the front, the least recently used end.",
    },
    {
      question: "Putting a new value for an existing key must…",
      options: [
        "Evict the oldest key, because the cache grew",
        "Update the value and mark the key recently used, without evicting",
        "Ignore the update",
        "Double the capacity",
      ],
      answer: 1,
      explain: "An update does not change the number of entries, so nothing is evicted — but the key counts as used, so it moves to the most-recently-used end.",
    },
    {
      question: "LRUCache(2): put(1,1), put(2,2), get(1), put(3,3). What does get(2) return?",
      options: ["2", "1", "-1", "3"],
      answer: 2,
      explain: "get(1) made 1 the most recently used, so 2 became the least recently used. put(3,3) evicts 2, so get(2) returns -1.",
    },
  ],
};
