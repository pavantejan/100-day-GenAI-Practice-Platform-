import type { DayContent } from "../types";

/**
 * Interview Day 10 — Binary search: bounds and rotated arrays.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of three bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday10: DayContent = {
  day: 10,
  phase: 1,
  kind: "content",
  title: "Binary search: bounds and rotated arrays",
  concept: "Search in a rotated sorted array",
  minutes: 80,
  sections: [
    {
      heading: "Half the search space, every step",
      text: `Binary search works on a sorted list: compare the middle element with the target, and discard the half that cannot contain it. Each step halves the search space, so n elements take log₂(n) comparisons. A million elements need about twenty.

The loop invariant is the contract: the target, if it is in the list at all, is always inside \`[lo, hi]\`. Every update must preserve that. When \`nums[mid] < target\`, the target is right of mid, so \`lo = mid + 1\`. When \`nums[mid] > target\`, \`hi = mid - 1\`. The \`+ 1\` and \`- 1\` matter: mid itself has been checked and excluded, and without them the loop can stall on the same mid forever.

> Why it matters in an interview: binary search is never just "find the element". It is "find the boundary" — first occurrence, last occurrence, insertion point, the smallest value that satisfies a condition. The boundary form is the one interviewers actually ask for.`,
      examples: [
        {
          title: "Classic binary search",
          code: String.raw`def binary_search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

print(binary_search([1, 3, 5, 7, 9, 11], 7))
print(binary_search([1, 3, 5, 7, 9, 11], 4))`,
          expectedOutput: "3\n-1",
        },
      ],
    },
    {
      heading: "The boundary form: lower bound",
      text: `The lower bound is the first index whose value is at least the target — the insertion point. It uses a half-open interval \`[lo, hi)\` and a different loop: \`while lo < hi\`, \`mid = (lo + hi) // 2\`, and if \`nums[mid] < target\` then \`lo = mid + 1\`, else \`hi = mid\`.

The difference from classic search is the \`else\` branch: \`hi = mid\`, not \`mid - 1\`. Mid might be the answer — it is the first element that is at least the target — so it must stay in the interval. Getting the two forms mixed up is the most common binary search bug, and it is exactly what the bug hunt tests.`,
      examples: [
        {
          title: "Lower bound: first index >= target",
          code: String.raw`def lower_bound(nums, target):
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo

nums = [1, 3, 5, 5, 7, 9]
print(lower_bound(nums, 5))
print(lower_bound(nums, 4))
print(lower_bound(nums, 10))`,
          expectedOutput: "2\n2\n6",
        },
      ],
    },
    {
      heading: "Rotated: one half is always sorted",
      text: `A rotated sorted array — [4, 5, 6, 7, 0, 1, 2] — is sorted except for one pivot. The trick: at any mid, one of the two halves is always sorted. Check which half is sorted by comparing \`nums[lo]\` with \`nums[mid]\`. If the left half is sorted and the target is inside it, search there; otherwise search the right half. Same for the right.

The invariant survives: the target, if present, is always inside the half you keep. Each step still halves the space, so the search stays O(log n) — the rotation costs nothing except one extra comparison per step.`,
      examples: [
        {
          title: "Search in a rotated array",
          code: String.raw`def search_rotated(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1

print(search_rotated([4, 5, 6, 7, 0, 1, 2], 0))
print(search_rotated([4, 5, 6, 7, 0, 1, 2], 3))`,
          expectedOutput: "4\n-1",
        },
      ],
    },
  ],
  challenge: {
    title: "Search in a rotated sorted array",
    prompt: `Implement \`search_rotated(nums, target)\`. \`nums\` is a sorted list rotated at some pivot, with distinct values. Return the index of \`target\`, or -1. O(log n) time — do not scan the list.`,
    starter: String.raw`def search_rotated(nums, target):
    """Return the index of target in the rotated sorted list nums,
    or -1 when target is not present. O(log n) time."""
    raise NotImplementedError("search_rotated is not implemented yet")
`,
    solution: String.raw`def search_rotated(nums, target):
    """Return the index of target in the rotated sorted list nums,
    or -1 when target is not present. O(log n) time."""
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1
`,
    tests: String.raw`def test_classic():
    assert search_rotated([4, 5, 6, 7, 0, 1, 2], 0) == 4


def test_in_right_half():
    assert search_rotated([4, 5, 6, 7, 0, 1, 2], 1) == 5


def test_not_present():
    assert search_rotated([4, 5, 6, 7, 0, 1, 2], 3) == -1


def test_no_rotation():
    assert search_rotated([1, 2, 3, 4, 5], 3) == 2


def test_single():
    assert search_rotated([1], 1) == 0
    assert search_rotated([1], 2) == -1


def test_empty():
    assert search_rotated([], 1) == -1


def _run_tests():
    tests = [
        ("classic rotated", test_classic),
        ("target in the right half", test_in_right_half),
        ("not present", test_not_present),
        ("no rotation at all", test_no_rotation),
        ("single element", test_single),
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
      "At any mid, one half is always sorted. Find it by comparing nums[lo] with nums[mid].",
      "If the sorted half contains the target, search inside it; otherwise search the other half.",
      "Minimal fix: if nums[lo] <= nums[mid]: if nums[lo] <= target < nums[mid]: hi = mid - 1 else: lo = mid + 1 — and the mirror case for the right half.",
    ],
  },
  bugHunt: {
    title: "The bound that overshoots by one",
    prompt: `This lower bound returns the first index greater than the target instead of the first index at least the target — it excludes equal elements. The tests below pin down the behaviour. Find the bug and fix it — one comparison is off by a step.`,
    starter: String.raw`def lower_bound(nums, target):
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] <= target:
            lo = mid + 1
        else:
            hi = mid
    return lo
`,
    solution: String.raw`def lower_bound(nums, target):
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo
`,
    tests: String.raw`def test_present():
    assert lower_bound([1, 3, 5, 5, 7, 9], 5) == 2


def test_between():
    assert lower_bound([1, 3, 5, 5, 7, 9], 4) == 2


def test_beyond():
    assert lower_bound([1, 3, 5, 5, 7, 9], 10) == 6


def test_first():
    assert lower_bound([1, 3, 5, 5, 7, 9], 1) == 0


def _run_tests():
    tests = [
        ("target present", test_present),
        ("target between values", test_between),
        ("target beyond the end", test_beyond),
        ("target is the first element", test_first),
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
      "Trace it on [1, 3, 5, 5, 7, 9] with target 5: which index does it return, and which should it return?",
      "The lower bound is the first index AT LEAST the target. Equal elements belong on the hi side, not the lo side.",
      "Minimal fix: change `nums[mid] <= target` to `nums[mid] < target`.",
    ],
  },
  quiz: [
    {
      question: "What is the loop invariant of binary search?",
      options: [
        "mid is always the answer",
        "The target, if present, is always inside [lo, hi]",
        "lo and hi never change",
        "The list is always sorted at mid",
      ],
      answer: 1,
      explain: "Every update preserves it: the target stays inside the interval until the interval is empty or mid equals it.",
    },
    {
      question: "Why does the lower bound use hi = mid instead of hi = mid - 1?",
      options: [
        "To make the loop faster",
        "Because mid might be the answer — the first element at least the target",
        "To avoid an infinite loop",
        "Because the interval is closed",
      ],
      answer: 1,
      explain: "In the boundary form, mid is a candidate answer (it could be the first element >= target), so it must stay inside the half-open interval.",
    },
    {
      question: "In a rotated array, what is true at any mid?",
      options: [
        "Both halves are sorted",
        "Neither half is sorted",
        "Exactly one half is sorted",
        "The pivot is at mid",
      ],
      answer: 2,
      explain: "The rotation creates one break point, so one of the two halves is always fully sorted. That is what the search uses.",
    },
    {
      question: "Binary search on a million elements needs about how many comparisons?",
      options: ["A million", "About twenty", "About a thousand", "About fifty"],
      answer: 1,
      explain: "Each step halves the space: log2(1,000,000) is about 20.",
    },
    {
      question: "Lower bound of 5 in [1, 3, 5, 5, 7, 9] is what?",
      options: ["1", "2", "3", "4"],
      answer: 1,
      explain: "The first index whose value is at least 5 is index 2 — the first of the two 5s.",
    },
  ],
};
