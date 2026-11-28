import type { DayContent } from "../types";

/**
 * Interview Day 7 — Queues and deques: the monotonic deque.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of three bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday07: DayContent = {
  day: 7,
  phase: 1,
  kind: "content",
  title: "Queues and deques: the monotonic deque",
  concept: "Sliding window maximum",
  minutes: 80,
  sections: [
    {
      heading: "A queue, and a deque that works at both ends",
      text: `A queue is first in, first out: items leave in the order they arrived. A deque — double-ended queue — lets you add and remove from both ends in O(1). In Python that is \`collections.deque\`, with \`append\`, \`appendleft\`, \`pop\` and \`popleft\`.

A plain queue cannot solve sliding window maximum. The maximum of a window is not the oldest element, and scanning the whole window for the max on every slide is O(n·k). The trick is a deque that holds *candidates* for the maximum, in decreasing order — a monotonic deque.`,
      examples: [
        {
          title: "A deque works at both ends",
          code: String.raw`from collections import deque

dq = deque()
dq.append(3)
dq.append(1)
dq.appendleft(5)
print(list(dq))
print(dq.popleft(), dq.pop())
print(list(dq))`,
          expectedOutput: "[5, 3, 1]\n5 1\n[3]",
        },
      ],
    },
    {
      heading: "The monotonic deque keeps only candidates",
      text: `The deque stores indices, in decreasing order of their values. For each new element: first, drop indices that have slid out of the window from the front. Then, drop every index at the back whose value is smaller than the new element — those values can never be the maximum of any future window, because the new element is bigger and stays in the window longer. Then append the new index. The front of the deque is always the maximum of the current window.

Two rules, and both matter: drop from the front by *index* (out of window), drop from the back by *value* (dominated). The deque holds indices, not values, because two equal values at different positions are different candidates — the older one leaves the window first.

> Why it matters in an interview: "maximum of every sliding window" is the monotonic deque's signature question. The same structure solves "largest rectangle", "trapping rain water" and "next greater element" — anywhere the answer is "the biggest thing seen recently".`,
      examples: [
        {
          title: "Sliding window maximum",
          code: String.raw`from collections import deque

def max_sliding_window(nums, k):
    dq = deque()
    out = []
    for i, x in enumerate(nums):
        while dq and dq[0] <= i - k:
            dq.popleft()
        while dq and nums[dq[-1]] < x:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out

print(max_sliding_window([1, 3, -1, -3, 5, 3, 6, 7], 3))`,
          expectedOutput: "[3, 3, 5, 5, 6, 7]",
        },
        {
          title: "Watch the deque evolve",
          code: String.raw`from collections import deque

nums = [1, 3, -1, -3, 5, 3, 6, 7]
k = 3
dq = deque()
for i, x in enumerate(nums):
    while dq and dq[0] <= i - k:
        dq.popleft()
    while dq and nums[dq[-1]] < x:
        dq.pop()
    dq.append(i)
    print(f"i={i} x={x} deque={[nums[j] for j in dq]}")`,
          expectedOutput: "i=0 x=1 deque=[1]\ni=1 x=3 deque=[3]\ni=2 x=-1 deque=[3, -1]\ni=3 x=-3 deque=[3, -1, -3]\ni=4 x=5 deque=[5]\ni=5 x=3 deque=[5, 3]\ni=6 x=6 deque=[6]\ni=7 x=7 deque=[7]",
        },
      ],
    },
    {
      heading: "Indices, not values",
      text: `Storing values instead of indices is the classic mistake. With duplicates it breaks: when the maximum leaves the window, you cannot tell *which* copy left. Indices carry the position, so the front check \`dq[0] <= i - k\` knows exactly when a candidate expires.

The same rule applies to any deque-based algorithm: store the position, look up the value. The position is the identity; the value is just the comparison key.`,
      examples: [
        {
          title: "Duplicates need indices",
          code: String.raw`# nums = [3, 3, 1], k = 2. The answer is [3, 3].
# With values in the deque, the first 3 and the second 3 are
# indistinguishable — when the first leaves the window, the
# deque cannot tell which 3 it just dropped.
print("store indices: the first 3 leaves at i=2, the second stays")
print("store values:  both 3s look the same — the window breaks")`,
          expectedOutput: "store indices: the first 3 leaves at i=2, the second stays\nstore values:  both 3s look the same — the window breaks",
        },
      ],
    },
  ],
  challenge: {
    title: "Sliding window maximum",
    prompt: `Implement \`max_sliding_window(nums, k)\`. Return a list with the maximum of every window of size \`k\`, in order. One pass, O(n) time. Use a deque of indices, in decreasing order of value.`,
    starter: String.raw`from collections import deque


def max_sliding_window(nums, k):
    """Return the maximum of every window of size k in nums."""
    raise NotImplementedError("max_sliding_window is not implemented yet")
`,
    solution: String.raw`from collections import deque


def max_sliding_window(nums, k):
    """Return the maximum of every window of size k in nums."""
    dq = deque()
    out = []
    for i, x in enumerate(nums):
        while dq and dq[0] <= i - k:
            dq.popleft()
        while dq and nums[dq[-1]] < x:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out
`,
    tests: String.raw`def test_classic():
    assert max_sliding_window([1, 3, -1, -3, 5, 3, 6, 7], 3) == [3, 3, 5, 5, 6, 7]


def test_single():
    assert max_sliding_window([1], 1) == [1]


def test_k_is_one():
    assert max_sliding_window([1, -1], 1) == [1, -1]


def test_k_is_whole_list():
    assert max_sliding_window([9, 11], 2) == [11]


def test_duplicates():
    assert max_sliding_window([3, 3, 1], 2) == [3, 3]


def test_decreasing():
    assert max_sliding_window([7, 6, 5, 4, 3], 3) == [7, 6, 5]


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("single element", test_single),
        ("k is 1", test_k_is_one),
        ("k is the whole list", test_k_is_whole_list),
        ("duplicates", test_duplicates),
        ("decreasing list", test_decreasing),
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
      "Keep a deque of indices, in decreasing order of their values. The front is always the window maximum.",
      "Two clean-ups per step: drop expired indices from the front, drop smaller values from the back.",
      "Minimal fix: while dq and dq[0] <= i - k: popleft; while dq and nums[dq[-1]] < x: pop; append i; record nums[dq[0]] once the first window is full.",
    ],
  },
  bugHunt: {
    title: "The deque that never lets go",
    prompt: `This sliding window maximum forgets to drop expired indices, so a maximum that slid out of the window keeps winning. The tests below pin down the behaviour. Find the bug and fix it — one loop is missing.`,
    starter: String.raw`from collections import deque


def max_sliding_window(nums, k):
    dq = deque()
    out = []
    for i, x in enumerate(nums):
        while dq and nums[dq[-1]] < x:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out
`,
    solution: String.raw`from collections import deque


def max_sliding_window(nums, k):
    dq = deque()
    out = []
    for i, x in enumerate(nums):
        while dq and dq[0] <= i - k:
            dq.popleft()
        while dq and nums[dq[-1]] < x:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out
`,
    tests: String.raw`def test_classic():
    assert max_sliding_window([1, 3, -1, -3, 5, 3, 6, 7], 3) == [3, 3, 5, 5, 6, 7]


def test_decreasing():
    assert max_sliding_window([7, 6, 5, 4, 3], 3) == [7, 6, 5]


def test_k_is_one():
    assert max_sliding_window([1, -1], 1) == [1, -1]


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("decreasing list", test_decreasing),
        ("k is 1", test_k_is_one),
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
      "Trace it on [1, 3, -1, -3, 5, 3, 6, 7] with k = 3: which window first reports the wrong maximum?",
      "The deque holds indices, and indices expire. Nothing here checks whether the front index is still in the window.",
      "Minimal fix: at the top of each step, while dq and dq[0] <= i - k: dq.popleft().",
    ],
  },
  quiz: [
    {
      question: "What does the monotonic deque store?",
      options: [
        "The values, in increasing order",
        "Indices, in decreasing order of their values",
        "The window sums",
        "The last k elements, unsorted",
      ],
      answer: 1,
      explain: "Indices, ordered so their values decrease from front to back. The front is always the window maximum, and the index tells you when it expires.",
    },
    {
      question: "Why store indices instead of values?",
      options: [
        "Indices are smaller",
        "Two equal values at different positions are different candidates",
        "Values cannot be compared",
        "Indices make the code shorter",
      ],
      answer: 1,
      explain: "With duplicates, values are indistinguishable — when the maximum leaves the window you cannot tell which copy left. Indices carry the position.",
    },
    {
      question: "When a new element arrives, which indices are dropped from the back?",
      options: [
        "All of them",
        "Ones whose value is smaller than the new element",
        "Ones whose value is bigger than the new element",
        "Ones older than k steps",
      ],
      answer: 1,
      explain: "A smaller value behind a bigger, newer value can never be a future maximum — the bigger one outlives it and beats it. Drop it.",
    },
    {
      question: "What is the time complexity of sliding window maximum with a deque?",
      options: ["O(n·k)", "O(n log n)", "O(n)", "O(k)"],
      answer: 2,
      explain: "Each index is appended once and popped once, so the total work across the whole pass is O(n).",
    },
    {
      question: "Sliding window maximum on [7, 6, 5, 4, 3] with k = 3 is what?",
      options: ["[7, 6, 5]", "[7, 7, 7]", "[5, 4, 3]", "[6, 5, 4]"],
      answer: 0,
      explain: "The windows are [7,6,5], [6,5,4], [5,4,3] — maxima 7, 6, 5.",
    },
  ],
};
