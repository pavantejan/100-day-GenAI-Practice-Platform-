import type { DayContent } from "../types";

/**
 * Interview Day 72 — Segment trees and Fenwick trees.
 * Verified: the reference solution passes all tests, the buggy version
 * fails the update tests (see scripts/verify-content.mjs).
 */
export const iday72: DayContent = {
  day: 72,
  phase: 4,
  kind: "content",
  title: "Segment trees and Fenwick trees",
  concept: "Range sum query, mutable",
  minutes: 80,
  sections: [
    {
      heading: "Range sums that change",
      text: `You have an array, and two operations: \`update(i, value)\` sets one element, and \`sum_range(left, right)\` returns the sum of a slice. Recomputing the sum from scratch on every query is O(n). Precomputing a prefix-sum array makes queries O(1) — but an update then costs O(n), because every prefix after the changed element must be rebuilt.

A Fenwick tree — also called a binary indexed tree — makes both operations O(log n). It stores partial sums in a tree array where each entry covers a range whose size is the lowest set bit of its index. An update walks up the tree adding the delta; a prefix sum walks down accumulating the covered ranges. Both walks touch O(log n) entries.

The index arithmetic is the whole data structure: to move up, \`i += i & -i\`; to move down, \`i -= i & -i\`. The expression \`i & -i\` isolates the lowest set bit of \`i\` — the size of the range that entry covers. And the tree is 1-based: index 0 is unused, so element 0 of the array lives at tree index 1.`,
      examples: [
        {
          title: "The lowest set bit decides the range each entry covers",
          code: String.raw`for i in range(1, 9):
    print(f"index {i}: binary {i:04b}, lowest set bit {i & -i}, covers {i & -i} elements")`,
          expectedOutput: "index 1: binary 0001, lowest set bit 1, covers 1 elements\nindex 2: binary 0010, lowest set bit 2, covers 2 elements\nindex 3: binary 0011, lowest set bit 1, covers 1 elements\nindex 4: binary 0100, lowest set bit 4, covers 4 elements\nindex 5: binary 0101, lowest set bit 1, covers 1 elements\nindex 6: binary 0110, lowest set bit 2, covers 2 elements\nindex 7: binary 0111, lowest set bit 1, covers 1 elements\nindex 8: binary 1000, lowest set bit 8, covers 8 elements",
        },
        {
          title: "Prefix sums from a Fenwick tree",
          code: String.raw`class Fenwick:
    def __init__(self, nums):
        self.n = len(nums)
        self.tree = [0] * (self.n + 1)
        for i, x in enumerate(nums):
            self.add(i + 1, x)  # 1-based

    def add(self, i, delta):
        while i <= self.n:
            self.tree[i] += delta
            i += i & -i

    def prefix_sum(self, i):
        # Sum of the first i elements (i is a count, 1-based).
        total = 0
        while i > 0:
            total += self.tree[i]
            i -= i & -i
        return total

f = Fenwick([1, 3, 5])
print(f.prefix_sum(3))  # 9
print(f.prefix_sum(2))  # 4
print(f.prefix_sum(1))  # 1`,
          expectedOutput: "9\n4\n1",
        },
      ],
    },
    {
      heading: "Update by delta, query by two prefix sums",
      text: `An update is not "set the tree entry to the new value" — it is "add the difference". Keep a copy of the array; on \`update(i, value)\`, compute \`delta = value - nums[i]\`, store the new value, and add the delta up the tree. Forgetting the delta and adding the raw value double-counts the old value, and the sums drift after the first update.

A range sum is two prefix sums: \`sum_range(left, right) = prefix_sum(right + 1) - prefix_sum(left)\`, with the 1-based shift handled inside. Both operations walk O(log n) entries, and the whole structure is one array of n + 1 integers.

> Why it matters in an interview: range sum with updates is the Fenwick question. Interviewers want the 1-based indexing, the \`i & -i\` walks, the delta update, and the two-prefix-sum query — and the off-by-one in any of them is the bug they will ask you to find.`,
      examples: [
        {
          title: "NumArray: update by delta, query by two prefix sums",
          code: String.raw`class NumArray:
    def __init__(self, nums):
        self.nums = list(nums)
        self.n = len(nums)
        self.tree = [0] * (self.n + 1)
        for i, x in enumerate(nums):
            self._add(i + 1, x)

    def _add(self, i, delta):
        while i <= self.n:
            self.tree[i] += delta
            i += i & -i

    def _prefix(self, i):
        total = 0
        while i > 0:
            total += self.tree[i]
            i -= i & -i
        return total

    def update(self, index, val):
        delta = val - self.nums[index]
        self.nums[index] = val
        self._add(index + 1, delta)

    def sum_range(self, left, right):
        return self._prefix(right + 1) - self._prefix(left)

na = NumArray([1, 3, 5])
print(na.sum_range(0, 2))  # 9
na.update(1, 2)
print(na.sum_range(0, 2))  # 8
print(na.sum_range(1, 2))  # 7`,
          expectedOutput: "9\n8\n7",
        },
      ],
    },
    {
      heading: "Segment trees: the general version",
      text: `A segment tree is the generalisation. Each node stores the summary of a range — a sum, a minimum, a maximum — and its children store the two halves. A query visits O(log n) nodes; an update walks one path down. It handles any associative operation, not just sums, and with lazy propagation it can update whole ranges in O(log n) too.

The price is size and code: a segment tree needs about 4n entries and a recursive build, where a Fenwick tree needs n + 1 entries and two short loops. The rule of thumb: if the problem is prefix sums with point updates, write a Fenwick tree. If it is range minimums, range updates, or anything the Fenwick shape cannot express, reach for the segment tree.`,
      examples: [
        {
          title: "The same query, three ways",
          code: String.raw`nums = [1, 3, 5, 7, 9]
print("naive scan of [1..3]:", sum(nums[1:4]))       # 15
print("prefix sums: pref[4] - pref[1] =", 16 - 1)    # 15
print("Fenwick: same answer, and updates stay O(log n)")`,
          expectedOutput: "naive scan of [1..3]: 15\nprefix sums: pref[4] - pref[1] = 15\nFenwick: same answer, and updates stay O(log n)",
        },
      ],
    },
  ],
  challenge: {
    title: "Range sum query, mutable",
    prompt: `Implement \`NumArray\` with \`__init__(nums)\`, \`update(index, val)\` and \`sum_range(left, right)\`. \`update\` sets \`nums[index]\` to \`val\`; \`sum_range\` returns the sum of \`nums[left]\` through \`nums[right]\` inclusive. Use a Fenwick tree (1-based, \`i & -i\` walks) so both operations are O(log n). Update by delta, not by raw value.`,
    starter: String.raw`class NumArray:
    """Range sum query with point updates, Fenwick tree."""

    def __init__(self, nums):
        raise NotImplementedError("NumArray is not implemented yet")

    def update(self, index, val):
        raise NotImplementedError("NumArray is not implemented yet")

    def sum_range(self, left, right):
        raise NotImplementedError("NumArray is not implemented yet")
`,
    solution: String.raw`class NumArray:
    """Range sum query with point updates, Fenwick tree."""

    def __init__(self, nums):
        self.nums = list(nums)
        self.n = len(nums)
        self.tree = [0] * (self.n + 1)
        for i, x in enumerate(nums):
            self._add(i + 1, x)

    def _add(self, i, delta):
        while i <= self.n:
            self.tree[i] += delta
            i += i & -i

    def _prefix(self, i):
        total = 0
        while i > 0:
            total += self.tree[i]
            i -= i & -i
        return total

    def update(self, index, val):
        delta = val - self.nums[index]
        self.nums[index] = val
        self._add(index + 1, delta)

    def sum_range(self, left, right):
        return self._prefix(right + 1) - self._prefix(left)
`,
    tests: String.raw`def test_classic():
    na = NumArray([1, 3, 5])
    assert na.sum_range(0, 2) == 9
    na.update(1, 2)
    assert na.sum_range(0, 2) == 8


def test_partial_ranges():
    na = NumArray([1, 3, 5])
    na.update(1, 2)
    assert na.sum_range(1, 2) == 7
    assert na.sum_range(0, 0) == 1
    assert na.sum_range(2, 2) == 5


def test_multiple_updates():
    na = NumArray([1, 2, 3, 4, 5])
    assert na.sum_range(0, 4) == 15
    na.update(0, 10)
    assert na.sum_range(0, 4) == 24
    na.update(4, 0)
    assert na.sum_range(0, 4) == 19
    assert na.sum_range(3, 4) == 4


def test_single_element():
    na = NumArray([7])
    assert na.sum_range(0, 0) == 7
    na.update(0, 3)
    assert na.sum_range(0, 0) == 3


def test_negative_numbers():
    na = NumArray([-1, 2, -3, 4])
    assert na.sum_range(0, 3) == 2
    na.update(2, 3)
    assert na.sum_range(0, 3) == 8


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("partial ranges", test_partial_ranges),
        ("multiple updates", test_multiple_updates),
        ("single element", test_single_element),
        ("negative numbers", test_negative_numbers),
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
      "Build a Fenwick tree of n + 1 entries (index 0 unused) and add each element at position i + 1.",
      "update must add the delta (val - old value), not val itself — otherwise the old value is counted twice.",
      "Minimal fix: sum_range(left, right) = _prefix(right + 1) - _prefix(left), where _prefix walks i -= i & -i.",
    ],
  },
  bugHunt: {
    title: "The Fenwick tree that double-counts updates",
    prompt: `This NumArray adds the raw new value into the tree on update instead of the delta, so the old value stays counted and every sum after an update is too big. The tests below pin down the behaviour. Find the bug and fix it — one line is wrong.`,
    starter: String.raw`class NumArray:
    def __init__(self, nums):
        self.nums = list(nums)
        self.n = len(nums)
        self.tree = [0] * (self.n + 1)
        for i, x in enumerate(nums):
            self._add(i + 1, x)

    def _add(self, i, delta):
        while i <= self.n:
            self.tree[i] += delta
            i += i & -i

    def _prefix(self, i):
        total = 0
        while i > 0:
            total += self.tree[i]
            i -= i & -i
        return total

    def update(self, index, val):
        self.nums[index] = val
        self._add(index + 1, val)

    def sum_range(self, left, right):
        return self._prefix(right + 1) - self._prefix(left)
`,
    solution: String.raw`class NumArray:
    def __init__(self, nums):
        self.nums = list(nums)
        self.n = len(nums)
        self.tree = [0] * (self.n + 1)
        for i, x in enumerate(nums):
            self._add(i + 1, x)

    def _add(self, i, delta):
        while i <= self.n:
            self.tree[i] += delta
            i += i & -i

    def _prefix(self, i):
        total = 0
        while i > 0:
            total += self.tree[i]
            i -= i & -i
        return total

    def update(self, index, val):
        delta = val - self.nums[index]
        self.nums[index] = val
        self._add(index + 1, delta)

    def sum_range(self, left, right):
        return self._prefix(right + 1) - self._prefix(left)
`,
    tests: String.raw`def test_update_changes_sum():
    na = NumArray([1, 3, 5])
    na.update(1, 2)
    assert na.sum_range(0, 2) == 8


def test_queries_before_update():
    na = NumArray([1, 3, 5])
    assert na.sum_range(0, 2) == 9
    assert na.sum_range(1, 2) == 8


def test_two_updates():
    na = NumArray([1, 2, 3])
    na.update(0, 10)
    na.update(2, 0)
    assert na.sum_range(0, 2) == 12


def _run_tests():
    tests = [
        ("update changes sum", test_update_changes_sum),
        ("queries before update", test_queries_before_update),
        ("two updates", test_two_updates),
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
      "Trace update(1, 2) on [1, 3, 5]: the tree already holds the old 3. What does adding 2 do to the total — and what should it do?",
      "The tree stores sums, so an update must add the change, not the new value. The old value is already in there.",
      "Minimal fix: delta = val - self.nums[index] before overwriting, then self._add(index + 1, delta).",
    ],
  },
  quiz: [
    {
      question: "What does i & -i give you in a Fenwick tree?",
      options: [
        "The parent index",
        "The lowest set bit of i — the size of the range that tree entry covers",
        "The number of elements below i",
        "The height of the tree",
      ],
      answer: 1,
      explain: "i & -i isolates the lowest set bit. Tree entry i covers exactly that many array elements, which is what makes both walks O(log n).",
    },
    {
      question: "Why is the Fenwick tree 1-based?",
      options: [
        "To waste one slot",
        "Because i & -i is 0 for i = 0, so the walks would never move from index 0",
        "Because Python lists start at 1",
        "To match the array length",
      ],
      answer: 1,
      explain: "0 & -0 is 0, so an update or query starting at index 0 would loop forever or go nowhere. Shifting everything by one (element i at tree index i + 1) avoids it.",
    },
    {
      question: "Why must update add the delta instead of the new value?",
      options: [
        "The delta is smaller",
        "The tree already contains the old value, so adding the new value would count it twice",
        "The tree cannot store large values",
        "To keep the tree sorted",
      ],
      answer: 1,
      explain: "The tree stores sums that include the old value. Adding val instead of val - old leaves the old value counted and inflates every later sum.",
    },
    {
      question: "How is sum_range(left, right) computed from prefix sums?",
      options: [
        "prefix(right) + prefix(left)",
        "prefix(right + 1) - prefix(left)",
        "prefix(right) - prefix(left + 1)",
        "prefix(right - left)",
      ],
      answer: 1,
      explain: "With 1-based prefix sums, the sum of elements left..right is the prefix through right minus the prefix before left: _prefix(right + 1) - _prefix(left).",
    },
    {
      question: "When should you choose a segment tree over a Fenwick tree?",
      options: [
        "Always — it is faster",
        "When the operation is not a prefix sum, e.g. range minimums or range updates",
        "When the array is small",
        "When there are no updates",
      ],
      answer: 1,
      explain: "Fenwick trees handle prefix sums with point updates in less code and memory. Segment trees generalise to any associative range operation and range updates, at the cost of more code.",
    },
  ],
};
