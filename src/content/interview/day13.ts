import type { DayContent } from "../types";

/**
 * Interview Day 13 — Heaps: top-k problems (top-k frequent elements).
 * Verified: see scripts/verify-content.mjs.
 */
export const iday13: DayContent = {
  day: 13,
  phase: 1,
  kind: "content",
  title: "Heaps: top-k problems",
  concept: "Top-k frequent elements",
  minutes: 80,
  sections: [
    {
      heading: "A heap keeps the smallest on top",
      text: `A heap is a binary tree that keeps one promise: the smallest element is always at the top, and getting it costs O(log n). Python's \`heapq\` module is a min-heap — \`heappush\` adds an element, \`heappop\` removes and returns the smallest, and \`heap[0]\` peeks at it without removing it.

That one promise is exactly what top-k problems need. To find the k most frequent elements, you do not need all the frequencies sorted — you need to know, at every step, which of the elements you have kept so far is the *least* frequent, so you can throw it away when a better one arrives. A min-heap of size k holds exactly the k best candidates, with the weakest one on top, ready to be evicted.

The pattern is: count frequencies with a hash map, push (count, value) pairs into a min-heap, and whenever the heap grows past k, pop the smallest. At the end the heap holds the top k. The whole thing costs O(n log k) — one heap operation per distinct element, each costing log k.`,
      examples: [
        {
          title: "A min-heap evicts the weakest",
          code: String.raw`import heapq

heap = []
for count, value in [(3, "a"), (1, "b"), (2, "c")]:
    heapq.heappush(heap, (count, value))
    if len(heap) > 2:
        print("evicted:", heapq.heappop(heap))
print("kept:", sorted(heap))`,
          expectedOutput: "evicted: (1, 'b')\nkept: [(2, 'c'), (3, 'a')]",
        },
      ],
    },
    {
      heading: "Top-k frequent, step by step",
      text: `The algorithm has three steps, and each one is a pattern from an earlier day:

1. **Count.** A frequency map over the input — Day 2's counting pattern. One pass, O(n).
2. **Keep the best k.** Push (count, value) into a min-heap, evicting whenever the heap exceeds k. The heap never holds more than k elements, so each operation costs O(log k).
3. **Collect.** Pop everything out of the heap. The order you get is smallest first, so reverse it — or just return the values, since most problem statements accept any order.

The alternative — sort all the frequencies and take the first k — costs O(n log n). When k is small and n is large, the heap wins: O(n log k) with k = 10 and n = 1,000,000 is roughly ten times less work than sorting everything.

> Why it matters in an interview: "top-k" is a trigger phrase. The moment the question says "k most frequent", "k largest", or "k closest", the answer is a heap of size k — and the interviewer is checking that you know *which* heap: a min-heap for the k largest, a max-heap for the k smallest.`,
      examples: [
        {
          title: "Top-2 frequent elements",
          code: String.raw`import heapq
from collections import Counter

def top_k_frequent(nums, k):
    counts = Counter(nums)
    heap = []
    for value, count in counts.items():
        heapq.heappush(heap, (count, value))
        if len(heap) > k:
            heapq.heappop(heap)
    return [value for _, value in heap]

print(sorted(top_k_frequent([1, 1, 1, 2, 2, 3], 2)))
print(sorted(top_k_frequent([1], 1)))`,
          expectedOutput: "[1, 2]\n[1]",
        },
        {
          title: "Why a min-heap for the k largest",
          code: String.raw`import heapq

# Keep the 3 largest: a min-heap of size 3, weakest on top.
heap = []
for x in [5, 1, 9, 3, 7, 2]:
    heapq.heappush(heap, x)
    if len(heap) > 3:
        heapq.heappop(heap)
print(sorted(heap))`,
          expectedOutput: "[5, 7, 9]",
        },
      ],
    },
    {
      heading: "The mistakes that break top-k",
      text: `Three mistakes show up in almost every failed top-k solution:

- **The wrong heap.** A max-heap keeps the largest on top, so evicting the top throws away the best element. For the k largest you need a min-heap; Python has no built-in max-heap, so the usual trick is to push negative values — or just use the min-heap directly, which is what this problem wants.
- **The wrong size.** Evicting when the heap exceeds k keeps exactly k elements. Evicting at the wrong moment — before pushing, or when the heap reaches k instead of exceeding it — leaves k - 1 or k + 1 elements, and the answer is silently short or long.
- **The wrong tuple order.** The heap compares tuples element by element, so (count, value) sorts by count first. Push (value, count) and the heap orders by value, which has nothing to do with frequency. The count must come first.

The bug hunt below is the size mistake: a heap that keeps n - k elements instead of k. It passes the demo and fails every real test, because the answer has the wrong length.`,
      examples: [],
    },
  ],
  challenge: {
    title: "Top-k frequent elements",
    prompt: `Implement \`top_k_frequent(nums, k)\`: return the k most frequent elements of nums, in any order. Use a frequency map and a min-heap of size k — do not sort all the frequencies. Assume k is valid (1 <= k <= number of distinct elements). Aim for O(n log k) time.`,
    starter: String.raw`def top_k_frequent(nums, k):
    """Return the k most frequent elements of nums, in any order.
    Use a min-heap of size k; do not sort all the frequencies."""
    raise NotImplementedError("top_k_frequent is not implemented yet")
`,
    solution: String.raw`import heapq
from collections import Counter


def top_k_frequent(nums, k):
    """Return the k most frequent elements of nums, in any order.
    Use a min-heap of size k; do not sort all the frequencies."""
    counts = Counter(nums)
    heap = []
    for value, count in counts.items():
        heapq.heappush(heap, (count, value))
        if len(heap) > k:
            heapq.heappop(heap)
    return [value for _, value in heap]
`,
    tests: String.raw`def test_classic():
    assert sorted(top_k_frequent([1, 1, 1, 2, 2, 3], 2)) == [1, 2]


def test_single():
    assert top_k_frequent([1], 1) == [1]


def test_all_distinct():
    result = top_k_frequent([4, 1, 3, 2], 2)
    assert len(result) == 2
    assert set(result) <= {4, 1, 3, 2}


def test_k_equals_distinct():
    assert sorted(top_k_frequent([1, 2, 2, 3, 3, 3], 3)) == [1, 2, 3]


def test_strings():
    assert sorted(top_k_frequent(["a", "b", "a", "c", "b", "a"], 2)) == ["a", "b"]


def test_negatives():
    assert sorted(top_k_frequent([-1, -1, 2, 2, 2], 1)) == [2]


def _run_tests():
    tests = [
        ("classic case", test_classic),
        ("single element", test_single),
        ("all distinct, any two", test_all_distinct),
        ("k equals distinct count", test_k_equals_distinct),
        ("strings", test_strings),
        ("negative numbers", test_negatives),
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
      "Count first with a frequency map — one pass over nums, one entry per distinct value.",
      "Push (count, value) pairs into a min-heap, and pop the smallest whenever the heap grows past k — the count must come first in the tuple.",
      "Minimal fix: after the loop, return the values from the heap; the heap holds exactly the k most frequent elements.",
    ],
  },
  bugHunt: {
    title: "The top-k that returned the bottom-k",
    prompt: `This top-k solution passes the demo but returns the wrong elements — the least frequent ones instead of the most frequent. The tests below pin down the behaviour. Find the bug and fix it — only the heap eviction is wrong.`,
    starter: String.raw`import heapq
from collections import Counter


def top_k_frequent(nums, k):
    counts = Counter(nums)
    heap = []
    for value, count in counts.items():
        heapq.heappush(heap, (count, value))
        if len(heap) > len(counts) - k:
            heapq.heappop(heap)
    return [value for _, value in heap]
`,
    solution: String.raw`import heapq
from collections import Counter


def top_k_frequent(nums, k):
    counts = Counter(nums)
    heap = []
    for value, count in counts.items():
        heapq.heappush(heap, (count, value))
        if len(heap) > k:
            heapq.heappop(heap)
    return [value for _, value in heap]
`,
    tests: String.raw`def test_classic():
    assert sorted(top_k_frequent([1, 1, 1, 2, 2, 3], 2)) == [1, 2]


def test_single():
    assert top_k_frequent([1], 1) == [1]


def test_k_equals_distinct():
    assert sorted(top_k_frequent([1, 2, 2, 3, 3, 3], 3)) == [1, 2, 3]


def _run_tests():
    tests = [
        ("classic case", test_classic),
        ("single element", test_single),
        ("k equals distinct count", test_k_equals_distinct),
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
      "Trace the heap size on [1, 1, 1, 2, 2, 3] with k = 2: how many elements does the heap hold at the end, and which ones?",
      "The eviction condition caps the heap at the wrong size — it keeps len(counts) - k elements instead of k.",
      "Minimal fix: evict when len(heap) > k, not when len(heap) > len(counts) - k.",
    ],
  },
  quiz: [
    {
      question: "For the k largest elements, which heap do you use, and why?",
      options: [
        "A max-heap, because the largest must be on top",
        "A min-heap of size k, because the weakest kept element sits on top, ready to be evicted",
        "A min-heap of size n, because all elements must be kept",
        "No heap — sort everything instead",
      ],
      answer: 1,
      explain: "A min-heap of size k holds the k best candidates with the weakest on top. A newcomer only needs to beat the top to belong in the answer.",
    },
    {
      question: "What is the time complexity of top-k frequent with a heap of size k?",
      options: ["O(n)", "O(n log k)", "O(n log n)", "O(k log n)"],
      answer: 1,
      explain: "Counting is O(n). Each distinct element does one heap operation costing O(log k), so the total is O(n log k) — better than sorting all frequencies at O(n log n) when k is small.",
    },
    {
      question: "Why must the heap tuple be (count, value) and not (value, count)?",
      options: [
        "Tuples must be in alphabetical order",
        "The heap compares tuples element by element, so the count must come first for the heap to order by frequency",
        "It makes no difference — heapq sorts by the second element",
        "Value-first tuples are slower",
      ],
      answer: 1,
      explain: "heapq orders tuples by their first element, then the second. With (value, count) the heap orders by value, which has nothing to do with frequency.",
    },
    {
      question: "When should you evict from the heap in top-k frequent?",
      options: [
        "Before pushing, when the heap reaches k",
        "After pushing, whenever the heap grows past k",
        "Only at the very end, once",
        "Never — the heap should hold everything",
      ],
      answer: 1,
      explain: "Push first, then evict if the heap exceeds k. That keeps exactly k elements — the k best seen so far — at every step.",
    },
    {
      question: "Which of these is also a top-k heap problem?",
      options: [
        "Finding the median of a list",
        "Finding the k closest points to the origin",
        "Reversing a string",
        "Checking whether two strings are anagrams",
      ],
      answer: 1,
      explain: "K closest points is the same shape: keep a heap of size k ordered by distance, evicting the farthest whenever a closer point arrives.",
    },
  ],
};
