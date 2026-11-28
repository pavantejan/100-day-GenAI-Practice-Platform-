import type { DayContent } from "../types";

/**
 * Interview Day 4 — Sliding window: fixed size.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of three bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday04: DayContent = {
  day: 4,
  phase: 1,
  kind: "content",
  title: "Sliding window: fixed size",
  concept: "Maximum sum of k consecutive elements",
  minutes: 80,
  sections: [
    {
      heading: "The naive way re-adds everything",
      text: `The maximum sum of k consecutive elements looks simple: try every window of size k and keep the biggest sum. The naive version adds up each window from scratch — k additions per window, n windows, O(n·k) work. For k = 1,000 and n = 100,000 that is 100 million additions.

The waste is visible once you look at two neighbouring windows: they share k − 1 elements. Only two elements change — the one that leaves on the left and the one that enters on the right. Re-adding the shared k − 1 elements every time is the whole inefficiency.`,
      examples: [
        {
          title: "Naive: add each window from scratch",
          code: String.raw`def max_sum_naive(nums, k):
    best = None
    for i in range(len(nums) - k + 1):
        s = sum(nums[i:i + k])
        if best is None or s > best:
            best = s
    return best

print(max_sum_naive([1, 4, 2, 10, 23, 3, 1, 0, 20], 4))`,
          expectedOutput: "39",
        },
      ],
    },
    {
      heading: "Slide the window: subtract, add, compare",
      text: `Compute the first window's sum once. Then slide: subtract the element that leaves, add the element that enters, compare with the best so far. Each step is O(1), so the whole pass is O(n).

The window is a state with an invariant: at every step, \`window_sum\` is exactly the sum of the current k elements. Say the invariant out loud in an interview — it is what the interviewer is checking. If the invariant holds after every slide, the answer is right.

> Why it matters in an interview: "sliding window" is the answer to "maximum/minimum over all subarrays of fixed size". The pattern is always the same: build the first window, then update it in O(1) per step.`,
      examples: [
        {
          title: "Slide: O(1) per step",
          code: String.raw`def max_sum_k(nums, k):
    window_sum = sum(nums[:k])
    best = window_sum
    for i in range(k, len(nums)):
        window_sum += nums[i] - nums[i - k]
        best = max(best, window_sum)
    return best

print(max_sum_k([1, 4, 2, 10, 23, 3, 1, 0, 20], 4))
print(max_sum_k([1, 4, 2, 10, 23, 3, 1, 0, 20], 1))`,
          expectedOutput: "39\n23",
        },
        {
          title: "Watch the window slide",
          code: String.raw`nums = [1, 4, 2, 10, 23]
k = 3
window_sum = sum(nums[:k])
print("window", nums[:k], "sum", window_sum)
for i in range(k, len(nums)):
    window_sum += nums[i] - nums[i - k]
    print("slide:", nums[i - k + 1:i + 1], "sum", window_sum)`,
          expectedOutput: "window [1, 4, 2] sum 7\nslide: [4, 2, 10] sum 16\nslide: [2, 10, 23] sum 35",
        },
      ],
    },
    {
      heading: "When the pattern applies",
      text: `A fixed-size sliding window applies when the question is about a subarray of a given length: maximum sum, minimum sum, average, or "does any window of size k satisfy this?". The window size never changes, so the update is always one subtraction and one addition.

When the size is not fixed — "the longest subarray with at most two distinct elements" — the window has to grow and shrink, which is tomorrow's pattern. The difference is one word in the question: "of size k" means fixed, "longest" or "shortest" means variable.`,
      examples: [
        {
          title: "Fixed or variable? Read the question",
          code: String.raw`print("maximum sum of k elements  -> fixed window")
print("longest substring with...  -> variable window")
print("any window of size k with.. -> fixed window")`,
          expectedOutput: "maximum sum of k elements  -> fixed window\nlongest substring with...  -> variable window\nany window of size k with.. -> fixed window",
        },
      ],
    },
  ],
  challenge: {
    title: "Maximum sum of k consecutive elements",
    prompt: `Implement \`max_sum_k(nums, k)\`. Return the largest sum of any \`k\` consecutive elements, or \`None\` when \`k\` is larger than the list (or the list is empty). One pass, O(n) time, O(1) extra space.`,
    starter: String.raw`def max_sum_k(nums, k):
    """Return the maximum sum of any k consecutive elements in nums,
    or None when k is larger than the list."""
    raise NotImplementedError("max_sum_k is not implemented yet")
`,
    solution: String.raw`def max_sum_k(nums, k):
    """Return the maximum sum of any k consecutive elements in nums,
    or None when k is larger than the list."""
    if k <= 0 or k > len(nums):
        return None
    window_sum = sum(nums[:k])
    best = window_sum
    for i in range(k, len(nums)):
        window_sum += nums[i] - nums[i - k]
        best = max(best, window_sum)
    return best
`,
    tests: String.raw`def test_basic():
    assert max_sum_k([1, 4, 2, 10, 23, 3, 1, 0, 20], 4) == 39


def test_all_negative():
    assert max_sum_k([-1, -2, -3, -4], 2) == -3


def test_k_is_one():
    assert max_sum_k([1, 4, 2, 10, 23], 1) == 23


def test_k_is_whole_list():
    assert max_sum_k([1, 2, 3], 3) == 6


def test_k_too_big():
    assert max_sum_k([1, 2], 5) is None


def test_empty():
    assert max_sum_k([], 1) is None


def _run_tests():
    tests = [
        ("basic", test_basic),
        ("all negative", test_all_negative),
        ("k is 1", test_k_is_one),
        ("k is the whole list", test_k_is_whole_list),
        ("k too big", test_k_too_big),
        ("empty list", test_empty),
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
      "Add up the first window once, then never add a whole window again.",
      "Each slide changes exactly two elements: one leaves, one enters.",
      "Minimal fix: window_sum = sum(nums[:k]); then for i in range(k, len(nums)): window_sum += nums[i] - nums[i - k]; keep the max.",
    ],
  },
  bugHunt: {
    title: "The window that never lets go",
    prompt: `This sliding window adds the entering element but forgets the leaving one, so the window grows instead of sliding. The tests below pin down the behaviour. Find the bug and fix it — one line is missing.`,
    starter: String.raw`def max_sum_k(nums, k):
    if k <= 0 or k > len(nums):
        return None
    window_sum = sum(nums[:k])
    best = window_sum
    for i in range(k, len(nums)):
        window_sum += nums[i]
        best = max(best, window_sum)
    return best
`,
    solution: String.raw`def max_sum_k(nums, k):
    if k <= 0 or k > len(nums):
        return None
    window_sum = sum(nums[:k])
    best = window_sum
    for i in range(k, len(nums)):
        window_sum += nums[i] - nums[i - k]
        best = max(best, window_sum)
    return best
`,
    tests: String.raw`def test_basic():
    assert max_sum_k([1, 4, 2, 10, 23, 3, 1, 0, 20], 4) == 39


def test_k_is_whole_list():
    assert max_sum_k([1, 2, 3], 3) == 6


def test_later_window_wins():
    assert max_sum_k([5, 1, 1, 1, 9], 2) == 10


def _run_tests():
    tests = [
        ("basic", test_basic),
        ("k is the whole list", test_k_is_whole_list),
        ("later window wins", test_later_window_wins),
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
      "Trace it on [1, 4, 2, 10, 23] with k = 3: what is window_sum after the first slide?",
      "A window has a fixed size. Something must leave when something enters.",
      "Minimal fix: window_sum += nums[i] - nums[i - k].",
    ],
  },
  quiz: [
    {
      question: "What is the time complexity of the sliding-window maximum sum?",
      options: ["O(n·k)", "O(n)", "O(n log n)", "O(k)"],
      answer: 1,
      explain: "The first window costs O(k) to add up; every slide after that is one subtraction and one addition — O(1) per step, O(n) total.",
    },
    {
      question: "What is the window invariant after each slide?",
      options: [
        "window_sum is the sum of all elements so far",
        "window_sum is exactly the sum of the current k elements",
        "window_sum is the biggest sum seen so far",
        "window_sum is the sum of the first k elements",
      ],
      answer: 1,
      explain: "After every slide, window_sum must equal the sum of the k elements currently in the window. If it drifts, every answer after that is wrong.",
    },
    {
      question: "The buggy window adds the entering element but never subtracts. What happens?",
      options: [
        "It returns the sum of the whole list",
        "The window grows, so later sums are too big",
        "It crashes on the first slide",
        "Nothing — the max is unaffected",
      ],
      answer: 1,
      explain: "Without subtracting the leaving element, the window accumulates every element seen so far, so later window sums are inflated.",
    },
    {
      question: "Which question calls for a fixed-size sliding window?",
      options: [
        "Longest substring without repeating characters",
        "Maximum sum of any 4 consecutive elements",
        "Shortest subarray with sum at least K",
        "Count all subarrays",
      ],
      answer: 1,
      explain: "\"Any 4 consecutive elements\" fixes the size at 4. 'Longest' and 'shortest' mean the size varies.",
    },
    {
      question: "Maximum sum of k elements with all negative numbers — what must the code do?",
      options: [
        "Return 0, since no window is positive",
        "Return the least negative window sum",
        "Return None",
        "Skip negative windows",
      ],
      answer: 1,
      explain: "The answer is still a window — the least negative one. Initialising best to the first window's sum (not 0) is what makes that work.",
    },
  ],
};
