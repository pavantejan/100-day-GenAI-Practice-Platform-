import type { DayContent } from "../types";

export const iday87: DayContent = {
  day: 87,
  phase: 5,
  kind: "content",
  title: "Behavioural + design-flavoured coding",
  concept: "Design a cache, then code the core",
  minutes: 80,
  sections: [
    {
      heading: "Behavioural questions are stories, not speeches",
      text: `Behavioural rounds ask for stories: a time you led, a time you failed, a time you disagreed. The format that works is STAR — Situation, Task, Action, Result — in about two minutes. One story, one result with a number if you have one, then stop. Rambling for five minutes is the most common behavioural failure.

Your stories should come from real work: the Unilever content-automation pipeline, the Wynn RAG concierge, the SpendMate builds. A story about a production system you shipped beats a story about a college project every time. Prepare five stories and reuse them across questions — most questions map to the same five.

Today you practise one story out loud, then you design a cache and code its core. The two halves mirror a real loop: a behavioural round, then a design-flavoured coding round.`,
      examples: [
        {
          title: "STAR in two minutes",
          code: String.raw`print("Situation: one line — where, when, what system.")
print("Task: one line — what was yours to do.")
print("Action: three lines — what you actually did.")
print("Result: one line — the number, if you have one.")
print("Then stop talking.")`,
          expectedOutput: "Situation: one line \u2014 where, when, what system.\nTask: one line \u2014 what was yours to do.\nAction: three lines \u2014 what you actually did.\nResult: one line \u2014 the number, if you have one.\nThen stop talking.",
        },
      ],
    },
    {
      heading: "Design a cache: requirements before code",
      text: `Design questions start with requirements, not code. For a cache, the interviewer wants to hear: what are we caching, how big can it be, what happens on a miss, what happens when it is full, and do we need expiry? 'An LRU cache with capacity n, O(1) get and put' is the usual shape — and it is also today's coding problem.

The design answer is a short list: an API (get and put), an eviction policy (least recently used), a capacity, and the data structure that makes both operations O(1) — a hash map plus a doubly linked list, or in Python, an OrderedDict. Say the trade-offs: LRU is simple and fast, but it evicts things that are scanned once and never used again.

Draw the structure before you code it. Two minutes of drawing saves ten minutes of debugging a linked list from memory.`,
      examples: [
        {
          title: "Cache design, in five lines",
          code: String.raw`print("API: get(key), put(key, value)")
print("Capacity: fixed, evict on overflow")
print("Policy: least recently used goes first")
print("Structure: hash map + ordered list (OrderedDict)")
print("Trade-off: simple, but scan-once items evict useful ones")`,
          expectedOutput: "API: get(key), put(key, value)\nCapacity: fixed, evict on overflow\nPolicy: least recently used goes first\nStructure: hash map + ordered list (OrderedDict)\nTrade-off: simple, but scan-once items evict useful ones",
        },
      ],
    },
    {
      heading: "Code the core: the LRU cache",
      text: `The LRU cache has two operations. Get returns the value and marks the key as most recently used. Put inserts or updates a key, marks it most recently used, and if the cache is over capacity, evicts the least recently used key.

With an OrderedDict, 'most recently used' means the end of the dictionary and 'least recently used' means the front. Get moves the key to the end. Put moves the key to the end, then pops from the front while over capacity. That is the whole implementation — about fifteen lines.

The bug that catches everyone is forgetting to move the key on get. A cache that does not update recency on read evicts the wrong key, and the tests in the challenge catch exactly that.`,
      examples: [
        {
          title: "LRU cache with OrderedDict",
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

cache = LRUCache(2)
cache.put(1, 1)
cache.put(2, 2)
print(cache.get(1))
cache.put(3, 3)
print(cache.get(2))
print(cache.get(3))`,
          expectedOutput: "1\n-1\n3",
        },
      ],
    },
  ],
  challenge: {
    title: "Design a cache, then code the core",
    prompt: `Implement the LRUCache class: __init__(capacity), get(key) returning the value or -1, and put(key, value) inserting or updating. Both operations must be O(1). Get and put mark the key as most recently used; put evicts the least recently used key when over capacity. Then, in your own words, write down the design: API, capacity, eviction policy, and one trade-off.`,
    starter: String.raw`from collections import OrderedDict


class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.cache = OrderedDict()

    def get(self, key):
        """Return the value for key, or -1 when missing."""
        raise NotImplementedError("get is not implemented yet")

    def put(self, key, value):
        """Insert or update key, evicting the least recently used."""
        raise NotImplementedError("put is not implemented yet")
`,
    solution: String.raw`from collections import OrderedDict


class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.cache = OrderedDict()

    def get(self, key):
        """Return the value for key, or -1 when missing."""
        if key not in self.cache:
            return -1
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key, value):
        """Insert or update key, evicting the least recently used."""
        if key in self.cache:
            self.cache.move_to_end(key)
        self.cache[key] = value
        if len(self.cache) > self.capacity:
            self.cache.popitem(last=False)
`,
    tests: String.raw`def test_get_after_put():
    c = LRUCache(2)
    c.put(1, 1)
    c.put(2, 2)
    assert c.get(1) == 1

def test_evicts_least_used():
    c = LRUCache(2)
    c.put(1, 1)
    c.put(2, 2)
    c.put(3, 3)
    assert c.get(1) == -1
    assert c.get(2) == 2

def test_get_refreshes_recency():
    c = LRUCache(2)
    c.put(1, 1)
    c.put(2, 2)
    c.get(1)
    c.put(3, 3)
    assert c.get(1) == 1
    assert c.get(2) == -1

def test_update_existing():
    c = LRUCache(2)
    c.put(1, 1)
    c.put(1, 10)
    assert c.get(1) == 10

def test_capacity_one():
    c = LRUCache(1)
    c.put(1, 1)
    c.put(2, 2)
    assert c.get(1) == -1
    assert c.get(2) == 2

def test_missing_key():
    c = LRUCache(2)
    assert c.get(99) == -1


def _run_tests():
    tests = [
        ("get after put", test_get_after_put),
        ("evicts least used", test_evicts_least_used),
        ("get refreshes recency", test_get_refreshes_recency),
        ("update existing", test_update_existing),
        ("capacity one", test_capacity_one),
        ("missing key", test_missing_key),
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
      "OrderedDict keeps insertion order: most recently used goes to the end.",
      "Get must move the key to the end — a read counts as use.",
      "Evict from the front with popitem(last=False) when over capacity.",
    ],
  },
  bugHunt: {
    title: "The cache that forgets what you just read",
    prompt: `This LRU cache passes the basic tests but evicts the wrong key after a get. The tests below pin down the behaviour. Find the bug and fix it — one operation does not update recency.`,
    starter: String.raw`from collections import OrderedDict


class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.cache = OrderedDict()

    def get(self, key):
        if key not in self.cache:
            return -1
        return self.cache[key]

    def put(self, key, value):
        if key in self.cache:
            self.cache.move_to_end(key)
        self.cache[key] = value
        if len(self.cache) > self.capacity:
            self.cache.popitem(last=False)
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
    tests: String.raw`def test_get_refreshes_recency():
    c = LRUCache(2)
    c.put(1, 1)
    c.put(2, 2)
    c.get(1)
    c.put(3, 3)
    assert c.get(1) == 1
    assert c.get(2) == -1

def test_basic_eviction():
    c = LRUCache(2)
    c.put(1, 1)
    c.put(2, 2)
    c.put(3, 3)
    assert c.get(1) == -1
    assert c.get(2) == 2

def test_missing_key():
    c = LRUCache(2)
    assert c.get(99) == -1


def _run_tests():
    tests = [
        ("get refreshes recency", test_get_refreshes_recency),
        ("basic eviction", test_basic_eviction),
        ("missing key", test_missing_key),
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
      "Which key should survive after get(1) and then put(3, 3) — and which one actually does?",
      "A read is a use. If get does not mark the key as recently used, the cache evicts it anyway.",
      "Minimal fix: in get, call move_to_end(key) before returning the value.",
    ],
  },
  quiz: [
    {
      question: "STAR stands for what?",
      options: [
        "Situation, Task, Action, Result",
        "Story, Theory, Answer, Review",
        "Start, Try, Adapt, Repeat",
        "Situation, Target, Aim, Result",
      ],
      answer: 0,
      explain: "Situation, Task, Action, Result — one story in about two minutes, then stop.",
    },
    {
      question: "In a cache design, what should you establish before writing code?",
      options: [
        "The programming language",
        "Requirements: what is cached, capacity, miss and eviction behaviour",
        "The test cases",
        "The class name",
      ],
      answer: 1,
      explain: "Requirements first: API, capacity, eviction policy, expiry. Code follows the design.",
    },
    {
      question: "In an OrderedDict LRU cache, where does the most recently used key live?",
      options: [
        "At the front",
        "At the end",
        "In the middle",
        "It is not stored",
      ],
      answer: 1,
      explain: "Move-to-end on every use; the front is the least recently used and the first to be evicted.",
    },
    {
      question: "What does get do in a correct LRU cache, besides returning the value?",
      options: [
        "Nothing",
        "It marks the key as most recently used",
        "It deletes the key",
        "It doubles the capacity",
      ],
      answer: 1,
      explain: "A read is a use — get must move the key to the end, or recency tracking is wrong.",
    },
    {
      question: "Why prepare five behavioural stories instead of one per question?",
      options: [
        "Interviewers ask only five questions",
        "Most questions map to the same five stories",
        "Five is a lucky number",
        "Stories must be short",
      ],
      answer: 1,
      explain: "Leadership, failure, conflict, ownership and learning cover nearly every behavioural prompt.",
    },
  ],
};
