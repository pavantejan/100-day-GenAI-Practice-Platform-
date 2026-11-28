import type { DayContent } from "../types";

/**
 * Interview Day 62 — Design: LFU cache and time-based store.
 * Verified: the reference solution passes all tests, the buggy version
 * fails the exact-timestamp tests (see scripts/verify-content.mjs).
 */
export const iday62: DayContent = {
  day: 62,
  phase: 4,
  kind: "content",
  title: "Design: LFU cache and time-based store",
  concept: "Time-based key-value store",
  minutes: 80,
  sections: [
    {
      heading: "LFU: evict what is used least often",
      text: `LRU evicts by recency; LFU evicts by frequency. An LFU cache keeps a count of how many times each key has been used and evicts the key with the smallest count, breaking ties by least recently used. It wins when a few hot keys are used over and over and a burst of one-off keys should not push them out — LRU would evict a hot key after one burst of new keys, LFU would not.

The price is bookkeeping: every key needs a frequency, keys must be grouped by frequency, and the minimum frequency must be tracked so eviction stays O(1). The usual structure is a hash map from key to node, plus a hash map from frequency to an ordered set of keys, plus a min-frequency counter.

The classic interview trap with LFU is the frequency update: on every \`get\` and \`put\`, the key moves from its old frequency bucket to the next one, and if its old bucket becomes empty and it held the minimum frequency, the minimum rises by one. Miss that and eviction picks the wrong bucket.`,
      examples: [
        {
          title: "Frequency decides, recency breaks ties",
          code: String.raw`# Capacity 2. Counts: how many times each key was used.
# put(1), put(2): counts 1, 1. get(1): count 2.
# put(3): evict the key with the lowest count — key 2, count 1.
counts = {1: 2, 2: 1}
print("lowest count:", min(counts, key=counts.get))
counts[3] = 1
del counts[2]
print(counts)`,
          expectedOutput: "lowest count: 2\n{1: 2, 3: 1}",
        },
      ],
    },
    {
      heading: "A time-based key-value store",
      text: `The coding challenge today is the time-based key-value store, the design interviewers pair with LFU because both are "a hash map plus one clever structure". \`set(key, value, timestamp)\` stores a value with its timestamp. \`get(key, timestamp)\` returns the value set at the largest timestamp less than or equal to the given one, or an empty string when no such value exists.

Timestamps for one key arrive in increasing order, so each key's history is already sorted. Store, per key, two parallel lists: timestamps and values. A \`get\` is then a binary search over the timestamps: find the rightmost timestamp that is not greater than the query, and return the value at that position.

\`bisect_right(times, timestamp) - 1\` is the index you want. \`bisect_right\` returns the insertion point after any existing equal entries, so when the query timestamp exactly matches a stored one, the index lands on that entry, not the one before it. That exact-match case is the one interviewers test first.

> Why it matters in an interview: "sorted data plus binary search" is a pattern, not a trick. The moment a problem says timestamps arrive in order and asks for "the latest value at or before time T", reach for bisect on a per-key list.`,
      examples: [
        {
          title: "bisect_right finds the latest timestamp at or before T",
          code: String.raw`import bisect

times = [1, 5, 9, 12]
print(bisect.bisect_right(times, 7))   # 2 -> times[1] = 5
print(bisect.bisect_right(times, 9))   # 3 -> times[2] = 9, exact match
print(bisect.bisect_right(times, 0))   # 0 -> nothing at or before 0
print(bisect.bisect_right(times, 20))  # 4 -> times[3] = 12`,
          expectedOutput: "2\n3\n0\n4",
        },
        {
          title: "A time-based store in twelve lines",
          code: String.raw`import bisect
from collections import defaultdict

class TimeMap:
    def __init__(self):
        self.store = defaultdict(list)  # key -> [(timestamp, value)]

    def set(self, key, value, timestamp):
        self.store[key].append((timestamp, value))

    def get(self, key, timestamp):
        entries = self.store.get(key, [])
        times = [t for t, _ in entries]
        i = bisect.bisect_right(times, timestamp) - 1
        if i < 0:
            return ""
        return entries[i][1]

tm = TimeMap()
tm.set("foo", "bar", 1)
print(tm.get("foo", 1))  # bar — exact match
print(tm.get("foo", 3))  # bar — latest at or before 3
tm.set("foo", "bar2", 4)
print(tm.get("foo", 4))  # bar2 — exact match again
print(tm.get("foo", 5))  # bar2
print(tm.get("foo", 0))  # "" — nothing stored yet`,
          expectedOutput: "bar\nbar\nbar2\nbar2\n",
        },
      ],
    },
    {
      heading: "Edge cases and the cost of the naive version",
      text: `Two edge cases: a key that was never set, and a query timestamp earlier than the first stored timestamp. Both return the empty string, and both must not crash — \`bisect_right\` returning 0 minus 1 gives index -1, which in Python would silently return the last element. Guard it with an explicit \`if i < 0\` check.

A naive \`get\` that scans the whole history is O(n) per query. Binary search makes it O(log n). Storing the timestamps and values in two separate parallel lists instead of a list of tuples is a small optimisation — bisect then works directly on the timestamp list without building a new list on every call — and it is the version to write if the interviewer asks for the tighter one.

In production, a time-based store is how versioned configuration, feature flags with rollout times, and price histories are served: one key, many timestamped values, and every read asks "what was true at time T".`,
      examples: [
        {
          title: "Separate keys, and queries before the first write",
          code: String.raw`import bisect
from collections import defaultdict

class TimeMap:
    def __init__(self):
        self.store = defaultdict(list)

    def set(self, key, value, timestamp):
        self.store[key].append((timestamp, value))

    def get(self, key, timestamp):
        entries = self.store.get(key, [])
        times = [t for t, _ in entries]
        i = bisect.bisect_right(times, timestamp) - 1
        if i < 0:
            return ""
        return entries[i][1]

tm = TimeMap()
tm.set("a", "1", 1)
tm.set("b", "2", 1)
tm.set("a", "3", 5)
print(tm.get("a", 4))  # 1 — the value at 5 is not visible yet
print(tm.get("a", 5))  # 3
print(tm.get("b", 9))  # 2
print(tm.get("c", 9))  # "" — key never set`,
          expectedOutput: "1\n3\n2\n",
        },
      ],
    },
  ],
  challenge: {
    title: "Time-based key-value store",
    prompt: `Implement \`TimeMap\` with \`set(key, value, timestamp)\` and \`get(key, timestamp)\`. \`get\` returns the value set at the largest timestamp less than or equal to the given timestamp, or \`""\` when no value was set at or before that time. Timestamps for a given key arrive in increasing order. Aim for O(log n) per \`get\` using \`bisect\`.`,
    starter: String.raw`import bisect
from collections import defaultdict


class TimeMap:
    """Time-based key-value store."""

    def __init__(self):
        raise NotImplementedError("TimeMap is not implemented yet")

    def set(self, key, value, timestamp):
        raise NotImplementedError("TimeMap is not implemented yet")

    def get(self, key, timestamp):
        raise NotImplementedError("TimeMap is not implemented yet")
`,
    solution: String.raw`import bisect
from collections import defaultdict


class TimeMap:
    """Time-based key-value store."""

    def __init__(self):
        self.store = defaultdict(list)

    def set(self, key, value, timestamp):
        self.store[key].append((timestamp, value))

    def get(self, key, timestamp):
        entries = self.store.get(key, [])
        times = [t for t, _ in entries]
        i = bisect.bisect_right(times, timestamp) - 1
        if i < 0:
            return ""
        return entries[i][1]
`,
    tests: String.raw`def test_classic():
    tm = TimeMap()
    tm.set("foo", "bar", 1)
    assert tm.get("foo", 1) == "bar"
    assert tm.get("foo", 3) == "bar"
    tm.set("foo", "bar2", 4)
    assert tm.get("foo", 4) == "bar2"
    assert tm.get("foo", 5) == "bar2"


def test_before_first_write():
    tm = TimeMap()
    tm.set("foo", "bar", 5)
    assert tm.get("foo", 4) == ""
    assert tm.get("foo", 5) == "bar"


def test_missing_key():
    tm = TimeMap()
    assert tm.get("nope", 10) == ""


def test_multiple_keys():
    tm = TimeMap()
    tm.set("a", "1", 1)
    tm.set("b", "2", 1)
    tm.set("a", "3", 5)
    assert tm.get("a", 4) == "1"
    assert tm.get("a", 5) == "3"
    assert tm.get("b", 9) == "2"


def test_exact_timestamps():
    tm = TimeMap()
    tm.set("k", "v1", 10)
    tm.set("k", "v2", 20)
    tm.set("k", "v3", 30)
    assert tm.get("k", 10) == "v1"
    assert tm.get("k", 20) == "v2"
    assert tm.get("k", 30) == "v3"
    assert tm.get("k", 25) == "v2"


def _run_tests():
    tests = [
        ("classic sequence", test_classic),
        ("before first write", test_before_first_write),
        ("missing key", test_missing_key),
        ("multiple keys", test_multiple_keys),
        ("exact timestamps", test_exact_timestamps),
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
      "Timestamps arrive in increasing order, so each key's history is already sorted — store a list of (timestamp, value) per key.",
      "get is a binary search: bisect_right(times, timestamp) - 1 is the index of the latest value at or before the query time.",
      "Minimal fix: guard the index with if i < 0: return \"\" — otherwise a query before the first write would return the last value.",
    ],
  },
  bugHunt: {
    title: "The store that misses exact timestamps",
    prompt: `This time-based store returns the value before the matching timestamp instead of the value at it, so exact-timestamp queries are wrong. The tests below pin down the behaviour. Find the bug and fix it — one bisect call is wrong.`,
    starter: String.raw`import bisect
from collections import defaultdict


class TimeMap:
    def __init__(self):
        self.store = defaultdict(list)

    def set(self, key, value, timestamp):
        self.store[key].append((timestamp, value))

    def get(self, key, timestamp):
        entries = self.store.get(key, [])
        times = [t for t, _ in entries]
        i = bisect.bisect_left(times, timestamp) - 1
        if i < 0:
            return ""
        return entries[i][1]
`,
    solution: String.raw`import bisect
from collections import defaultdict


class TimeMap:
    def __init__(self):
        self.store = defaultdict(list)

    def set(self, key, value, timestamp):
        self.store[key].append((timestamp, value))

    def get(self, key, timestamp):
        entries = self.store.get(key, [])
        times = [t for t, _ in entries]
        i = bisect.bisect_right(times, timestamp) - 1
        if i < 0:
            return ""
        return entries[i][1]
`,
    tests: String.raw`def test_exact_match():
    tm = TimeMap()
    tm.set("foo", "bar", 1)
    assert tm.get("foo", 1) == "bar"
    tm.set("foo", "bar2", 4)
    assert tm.get("foo", 4) == "bar2"


def test_between_timestamps():
    tm = TimeMap()
    tm.set("foo", "bar", 1)
    tm.set("foo", "bar2", 4)
    assert tm.get("foo", 3) == "bar"
    assert tm.get("foo", 5) == "bar2"


def test_before_first_write():
    tm = TimeMap()
    tm.set("foo", "bar", 5)
    assert tm.get("foo", 4) == ""


def _run_tests():
    tests = [
        ("exact match", test_exact_match),
        ("between timestamps", test_between_timestamps),
        ("before first write", test_before_first_write),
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
      "Trace get(\"foo\", 1) after set(\"foo\", \"bar\", 1): what index does the bisect call return, and which entry does that point at?",
      "bisect_left returns the insertion point before equal entries; bisect_right returns it after them. An exact match needs the entry itself.",
      "Minimal fix: change bisect_left to bisect_right — then an exact timestamp lands on its own value.",
    ],
  },
  quiz: [
    {
      question: "In an LFU cache, which key is evicted when the cache is full?",
      options: [
        "The least recently used key",
        "The key used least often",
        "The oldest inserted key",
        "The largest key",
      ],
      answer: 1,
      explain: "LFU evicts by frequency: the key with the smallest use count goes first, with recency only breaking ties.",
    },
    {
      question: "Why is a time-based store's get O(log n) instead of O(n)?",
      options: [
        "Because timestamps arrive in increasing order, so each key's history is sorted and bisect applies",
        "Because the store uses a hash map",
        "Because values are cached",
        "Because timestamps are unique",
      ],
      answer: 0,
      explain: "Increasing timestamps mean each key's list is already sorted, so binary search finds the latest value at or before T in O(log n).",
    },
    {
      question: "get(key, 4) after set(key, v1, 1) and set(key, v2, 4) should return what?",
      options: ["v1", "v2", '""', "v1 and v2"],
      answer: 1,
      explain: "4 is an exact match for v2's timestamp, and get returns the value at the largest timestamp less than or equal to the query — v2.",
    },
    {
      question: "What does bisect_right(times, timestamp) - 1 give you?",
      options: [
        "The first timestamp after the query",
        "The index of the latest timestamp at or before the query",
        "The number of stored values",
        "The earliest timestamp",
      ],
      answer: 1,
      explain: "bisect_right returns the insertion point after any equal entries, so minus one is the last stored timestamp that is not greater than the query.",
    },
    {
      question: "A query timestamp earlier than every stored timestamp for that key returns…",
      options: [
        "The earliest stored value",
        "The latest stored value",
        '"" (empty string)',
        "An error",
      ],
      answer: 2,
      explain: "No value was set at or before that time, so get returns the empty string — and the index guard (i < 0) is what stops Python's negative indexing from returning the last value instead.",
    },
  ],
};
