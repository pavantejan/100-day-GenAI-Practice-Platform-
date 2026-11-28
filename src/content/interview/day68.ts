import type { DayContent } from "../types";

/**
 * Interview Day 68 — Two heaps: median of a stream.
 * Verified: the reference solution passes all tests, the buggy version
 * fails the ordering tests (see scripts/verify-content.mjs).
 */
export const iday68: DayContent = {
  day: 68,
  phase: 4,
  kind: "content",
  title: "Two heaps: median of a stream",
  concept: "Find the median from a data stream",
  minutes: 80,
  sections: [
    {
      heading: "The median needs the middle, not the whole list",
      text: `Numbers arrive one at a time, and after each arrival you must report the median. Sorting the whole list after every insertion is O(n log n) per step — far too slow for a stream.

The median splits the numbers into a lower half and an upper half. So keep exactly that split: a max-heap holding the lower half (its top is the largest of the small numbers) and a min-heap holding the upper half (its top is the smallest of the large numbers). Every number in the lower half is at most every number in the upper half, and the two halves differ in size by at most one.

Then the median is immediate. With an odd count, the bigger heap's top is the median. With an even count, it is the average of the two tops. Adding a number costs O(log n) — one heap push and at most one move between heaps — and finding the median is O(1).`,
      examples: [
        {
          title: "Two heaps hold the two halves",
          code: String.raw`import heapq

small = []  # max-heap via negatives: the lower half
large = []  # min-heap: the upper half

def add(num):
    heapq.heappush(small, -num)
    # The largest of the lower half must not exceed the smallest
    # of the upper half: move the top of small across if needed.
    if large and -small[0] > large[0]:
        heapq.heappush(large, -heapq.heappop(small))
    # Rebalance sizes: small may hold at most one more than large.
    if len(small) > len(large) + 1:
        heapq.heappush(large, -heapq.heappop(small))
    if len(large) > len(small):
        heapq.heappush(small, -heapq.heappop(large))

def median():
    if len(small) > len(large):
        return -small[0]
    return (-small[0] + large[0]) / 2

for x in [5, 15, 1, 3]:
    add(x)
    print("added", x, "-> median", median())`,
          expectedOutput: "added 5 -> median 5\nadded 15 -> median 10.0\nadded 1 -> median 5\nadded 3 -> median 4.0",
        },
      ],
    },
    {
      heading: "The two invariants, and the order they are enforced",
      text: `Two invariants must hold after every insertion. First, the ordering invariant: every element of \`small\` is less than or equal to every element of \`large\`. Second, the size invariant: \`small\` holds either the same number of elements as \`large\` or exactly one more.

The insertion order that keeps both is: push the new number onto \`small\`, then move the largest of \`small\` onto \`large\`, then rebalance so \`small\` is not too small either. Pushing onto \`small\` first and then moving its top across guarantees the ordering invariant — the element that crosses is the largest of the lower half, so it is the smallest candidate for the upper half. The rebalance then fixes the sizes.

Getting the order wrong is the classic bug. If you push onto \`small\` and only rebalance sizes without checking the ordering, a large number can sit in \`small\` while a small number sits in \`large\` — and the median, which reads the two tops, comes out wrong. The numbers 1, 5, 2 expose it: without the cross-heap check the tops are 5 and 1, and the median reads 3 instead of 2.

> Why it matters in an interview: the two-heap median is the streaming question. Interviewers want both invariants stated, the push-then-move insertion order, and the reason a plain size rebalance is not enough.`,
      examples: [
        {
          title: "Descending input stresses the ordering invariant",
          code: String.raw`import heapq

class MedianFinder:
    def __init__(self):
        self.small = []  # max-heap (negatives): lower half
        self.large = []  # min-heap: upper half

    def add_num(self, num):
        heapq.heappush(self.small, -num)
        if self.large and -self.small[0] > self.large[0]:
            heapq.heappush(self.large, -heapq.heappop(self.small))
        if len(self.small) > len(self.large) + 1:
            heapq.heappush(self.large, -heapq.heappop(self.small))
        if len(self.large) > len(self.small):
            heapq.heappush(self.small, -heapq.heappop(self.large))

    def find_median(self):
        if len(self.small) > len(self.large):
            return -self.small[0]
        return (-self.small[0] + self.large[0]) / 2

mf = MedianFinder()
for x in [5, 4, 3, 2, 1]:
    mf.add_num(x)
    print("added", x, "-> median", mf.find_median())`,
          expectedOutput: "added 5 -> median 5\nadded 4 -> median 4.5\nadded 3 -> median 4\nadded 2 -> median 3.5\nadded 1 -> median 3",
        },
      ],
    },
    {
      heading: "Where two heaps show up elsewhere",
      text: `The two-heap split is a pattern, not a one-off. A sliding-window median uses the same two heaps with lazy deletion — elements leaving the window are marked and skipped when they reach a heap top. IPO (Day 66) uses a min-heap of unaffordable projects and a max-heap of affordable profits. The meeting-rooms and refuelling problems (Day 69) use a heap to always pick the best available option.

The shared instinct: when a problem asks for the middle, the best, or the next candidate under a constraint, one heap usually tracks one side of the split and the other heap tracks the rest. State the split before writing the code, and the heap operations follow.`,
      examples: [
        {
          title: "The median after each insertion, on mixed input",
          code: String.raw`import heapq

class MedianFinder:
    def __init__(self):
        self.small = []
        self.large = []

    def add_num(self, num):
        heapq.heappush(self.small, -num)
        if self.large and -self.small[0] > self.large[0]:
            heapq.heappush(self.large, -heapq.heappop(self.small))
        if len(self.small) > len(self.large) + 1:
            heapq.heappush(self.large, -heapq.heappop(self.small))
        if len(self.large) > len(self.small):
            heapq.heappush(self.small, -heapq.heappop(self.large))

    def find_median(self):
        if len(self.small) > len(self.large):
            return -self.small[0]
        return (-self.small[0] + self.large[0]) / 2

mf = MedianFinder()
for x in [1, 2]:
    mf.add_num(x)
print(mf.find_median())  # 1.5
mf.add_num(3)
print(mf.find_median())  # 2`,
          expectedOutput: "1.5\n2",
        },
      ],
    },
  ],
  challenge: {
    title: "Find the median from a data stream",
    prompt: `Implement \`MedianFinder\` with \`add_num(num)\` and \`find_median()\`. Numbers arrive one at a time; \`find_median\` returns the median of all numbers added so far — the middle value for an odd count, the average of the two middle values for an even count. Use two heaps: a max-heap for the lower half and a min-heap for the upper half. \`add_num\` must be O(log n), \`find_median\` O(1).`,
    starter: String.raw`import heapq


class MedianFinder:
    """Median of a stream, two heaps."""

    def __init__(self):
        raise NotImplementedError("MedianFinder is not implemented yet")

    def add_num(self, num):
        raise NotImplementedError("MedianFinder is not implemented yet")

    def find_median(self):
        raise NotImplementedError("MedianFinder is not implemented yet")
`,
    solution: String.raw`import heapq


class MedianFinder:
    """Median of a stream, two heaps."""

    def __init__(self):
        self.small = []  # max-heap (negatives): lower half
        self.large = []  # min-heap: upper half

    def add_num(self, num):
        heapq.heappush(self.small, -num)
        if self.large and -self.small[0] > self.large[0]:
            heapq.heappush(self.large, -heapq.heappop(self.small))
        if len(self.small) > len(self.large) + 1:
            heapq.heappush(self.large, -heapq.heappop(self.small))
        if len(self.large) > len(self.small):
            heapq.heappush(self.small, -heapq.heappop(self.large))

    def find_median(self):
        if len(self.small) > len(self.large):
            return -self.small[0]
        return (-self.small[0] + self.large[0]) / 2
`,
    tests: String.raw`def test_classic():
    mf = MedianFinder()
    mf.add_num(1)
    mf.add_num(2)
    assert mf.find_median() == 1.5
    mf.add_num(3)
    assert mf.find_median() == 2


def test_mixed_order():
    mf = MedianFinder()
    medians = []
    for x in [5, 15, 1, 3]:
        mf.add_num(x)
        medians.append(mf.find_median())
    assert medians == [5, 10.0, 5, 4.0]


def test_descending():
    mf = MedianFinder()
    medians = []
    for x in [5, 4, 3, 2, 1]:
        mf.add_num(x)
        medians.append(mf.find_median())
    assert medians == [5, 4.5, 4, 3.5, 3]


def test_ascending():
    mf = MedianFinder()
    medians = []
    for x in [1, 2, 3, 4, 5]:
        mf.add_num(x)
        medians.append(mf.find_median())
    assert medians == [1, 1.5, 2, 2.5, 3]


def test_duplicates():
    mf = MedianFinder()
    for x in [2, 2, 2, 2]:
        mf.add_num(x)
    assert mf.find_median() == 2


def test_negative_numbers():
    mf = MedianFinder()
    for x in [-5, -1, -3]:
        mf.add_num(x)
    assert mf.find_median() == -3


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("mixed order", test_mixed_order),
        ("descending", test_descending),
        ("ascending", test_ascending),
        ("duplicates", test_duplicates),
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
      "Keep two heaps: small is a max-heap (store negatives) of the lower half, large is a min-heap of the upper half.",
      "Insert by pushing onto small, then moving small's top to large if it is bigger than large's top — that keeps every small element <= every large element.",
      "Minimal fix: after the ordering move, rebalance sizes so small holds at most one more than large, and large never holds more than small.",
    ],
  },
  bugHunt: {
    title: "The median heap that drifts out of order",
    prompt: `This median finder rebalances heap sizes but never checks that the lower half stays below the upper half, so a large number can sit in the small heap and corrupt the median. The tests below pin down the behaviour. Find the bug and fix it — one ordering check is missing.`,
    starter: String.raw`import heapq


class MedianFinder:
    def __init__(self):
        self.small = []  # max-heap (negatives): lower half
        self.large = []  # min-heap: upper half

    def add_num(self, num):
        heapq.heappush(self.small, -num)
        if len(self.small) > len(self.large) + 1:
            heapq.heappush(self.large, -heapq.heappop(self.small))
        if len(self.large) > len(self.small):
            heapq.heappush(self.small, -heapq.heappop(self.large))

    def find_median(self):
        if len(self.small) > len(self.large):
            return -self.small[0]
        return (-self.small[0] + self.large[0]) / 2
`,
    solution: String.raw`import heapq


class MedianFinder:
    def __init__(self):
        self.small = []  # max-heap (negatives): lower half
        self.large = []  # min-heap: upper half

    def add_num(self, num):
        heapq.heappush(self.small, -num)
        if self.large and -self.small[0] > self.large[0]:
            heapq.heappush(self.large, -heapq.heappop(self.small))
        if len(self.small) > len(self.large) + 1:
            heapq.heappush(self.large, -heapq.heappop(self.small))
        if len(self.large) > len(self.small):
            heapq.heappush(self.small, -heapq.heappop(self.large))

    def find_median(self):
        if len(self.small) > len(self.large):
            return -self.small[0]
        return (-self.small[0] + self.large[0]) / 2
`,
    tests: String.raw`def test_mixed_order():
    mf = MedianFinder()
    medians = []
    for x in [5, 15, 1, 3]:
        mf.add_num(x)
        medians.append(mf.find_median())
    assert medians == [5, 10.0, 5, 4.0]


def test_ascending():
    mf = MedianFinder()
    medians = []
    for x in [1, 2, 3, 4, 5]:
        mf.add_num(x)
        medians.append(mf.find_median())
    assert medians == [1, 1.5, 2, 2.5, 3]


def test_descending():
    mf = MedianFinder()
    medians = []
    for x in [5, 4, 3, 2, 1]:
        mf.add_num(x)
        medians.append(mf.find_median())
    assert medians == [5, 4.5, 4, 3.5, 3]


def _run_tests():
    tests = [
        ("mixed order", test_mixed_order),
        ("ascending", test_ascending),
        ("descending", test_descending),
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
      "Trace add(1), add(5), add(2): after the third add, which heap holds the 5 and which holds the 2? The median reads the two heap tops.",
      "Size balance alone cannot keep the halves ordered — a big number pushed onto small stays there unless something moves it across.",
      "Minimal fix: right after pushing onto small, if large is non-empty and -small[0] > large[0], move small's top to large.",
    ],
  },
  quiz: [
    {
      question: "What do the two heaps hold?",
      options: [
        "The smallest and the largest element",
        "The lower half (max-heap) and the upper half (min-heap) of the numbers seen",
        "The even and the odd numbers",
        "The first and the second half of the input order",
      ],
      answer: 1,
      explain: "small is a max-heap of the lower half, large is a min-heap of the upper half. The median is read from their tops.",
    },
    {
      question: "Why is the ordering invariant — every small element <= every large element — not implied by the size invariant?",
      options: [
        "Because heaps do not store sizes",
        "Because a large number pushed onto small stays there unless it is explicitly moved across",
        "Because the heaps are different types",
        "Because duplicates break the sizes",
      ],
      answer: 1,
      explain: "Rebalancing only moves elements to fix sizes. Without the cross-heap check after each push, a big number can sit in small while a small number sits in large, and the median reads the wrong tops.",
    },
    {
      question: "With an even count, how is the median computed from the heaps?",
      options: [
        "The top of small",
        "The top of large",
        "The average of the two heap tops",
        "The sum of the two heap tops",
      ],
      answer: 2,
      explain: "With equal halves, the two middle values are the top of small and the top of large — the median is their average.",
    },
    {
      question: "What is the cost of add_num and find_median?",
      options: [
        "O(1) and O(1)",
        "O(log n) and O(1)",
        "O(n) and O(log n)",
        "O(n log n) and O(n)",
      ],
      answer: 1,
      explain: "Adding is one heap push plus at most one move between heaps — O(log n). Finding the median just reads the heap tops — O(1).",
    },
    {
      question: "After adding 1, 5, 2 in that order, the correct median is 2. What does the buggy version (no ordering check) report?",
      options: ["2", "3", "1", "5"],
      answer: 1,
      explain: "Without the cross-heap move, small's top is 5 and large's top is 1, so the median reads (5 + 1) / 2 = 3 instead of 2.",
    },
  ],
};
