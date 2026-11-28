import type { DayContent } from "../types";

/**
 * Interview Day 3 — Two pointers: sorted arrays.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of three bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday03: DayContent = {
  day: 3,
  phase: 1,
  kind: "content",
  title: "Two pointers: sorted arrays",
  concept: "Pair sums and in-place dedup",
  minutes: 80,
  sections: [
    {
      heading: "Two pointers walk toward each other",
      text: `When a list is sorted, two pointers — one at the start, one at the end — can find a pair in one pass. The sum of the two pointed-at numbers tells you which pointer to move: if the sum is too small, the left pointer moves right to a bigger number; if it is too big, the right pointer moves left to a smaller number.

The list being sorted is what makes this work. Each move throws away a whole set of pairs at once: moving the left pointer discards every pair that uses that left value with anything to its right, because all of those sums are too small. That is why the algorithm is O(n) instead of O(n²).

> Why it matters in an interview: "the list is sorted" is a hint, not decoration. When you hear it, think two pointers first. The same walk finds pairs, checks palindromes, and partitions lists.`,
      examples: [
        {
          title: "Pair sum in a sorted list",
          code: String.raw`def two_sum_sorted(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        s = nums[lo] + nums[hi]
        print(f"lo={lo} ({nums[lo]}), hi={hi} ({nums[hi]}), sum={s}")
        if s == target:
            return [lo, hi]
        if s < target:
            lo += 1
        else:
            hi -= 1
    return []

print(two_sum_sorted([2, 7, 11, 15], 9))`,
          expectedOutput: "lo=0 (2), hi=3 (15), sum=17\nlo=0 (2), hi=2 (11), sum=13\nlo=0 (2), hi=1 (7), sum=9\n[0, 1]",
        },
      ],
    },
    {
      heading: "The slow and fast pointers",
      text: `The second two-pointer shape is slow and fast: both start at the beginning, but the fast pointer scans ahead while the slow pointer marks where the next kept element goes. This is how you remove duplicates from a sorted list in place, without extra memory.

Walk the list with \`fast\`. Whenever \`nums[fast]\` differs from the last kept value, write it at \`slow + 1\` and move \`slow\` forward. At the end, the first \`slow + 1\` entries are the unique values in order, and the function returns how many there are. The rest of the list is garbage — the tests only read the first \`slow + 1\` entries.

The invariant to say out loud: everything before \`slow\` is already unique and in order; everything between \`slow\` and \`fast\` has been seen and discarded.`,
      examples: [
        {
          title: "Remove duplicates in place",
          code: String.raw`def remove_duplicates(nums):
    if not nums:
        return 0
    slow = 0
    for fast in range(1, len(nums)):
        if nums[fast] != nums[slow]:
            slow += 1
            nums[slow] = nums[fast]
    return slow + 1

nums = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4]
k = remove_duplicates(nums)
print(k, nums[:k])`,
          expectedOutput: "5 [0, 1, 2, 3, 4]",
        },
        {
          title: "Reverse a list in place",
          code: String.raw`def reverse_in_place(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        nums[lo], nums[hi] = nums[hi], nums[lo]
        lo += 1
        hi -= 1
    return nums

print(reverse_in_place([1, 2, 3, 4, 5]))`,
          expectedOutput: "[5, 4, 3, 2, 1]",
        },
      ],
    },
    {
      heading: "When two pointers do not apply",
      text: `Two pointers need order. On an unsorted list, the pair-sum walk has no rule for which pointer to move — the sum being too small tells you nothing about which end to change. That is when you go back to the hash map from Day 1.

The interview skill is choosing: sorted input → two pointers, O(1) extra space; unsorted input → hash map, O(n) extra space. Saying which one and why, before writing code, is half the answer.`,
      examples: [
        {
          title: "Sorted vs unsorted, same question",
          code: String.raw`# Sorted: two pointers, no extra memory.
# Unsorted: hash map, one pass (Day 1).
# Both are O(n) time. The difference is the space — and the precondition.
print("sorted   -> two pointers, O(1) space")
print("unsorted -> hash map, O(n) space")`,
          expectedOutput: "sorted   -> two pointers, O(1) space\nunsorted -> hash map, O(n) space",
        },
      ],
    },
  ],
  challenge: {
    title: "Remove duplicates from a sorted array",
    prompt: `Implement \`remove_duplicates(nums)\`. The list is sorted in non-decreasing order. Remove the duplicates in place so the first \`k\` entries are the unique values in order, and return \`k\`. Do not allocate another list — O(1) extra space.`,
    starter: String.raw`def remove_duplicates(nums):
    """Remove duplicates in place from a sorted list.
    Returns k; the first k entries of nums hold the unique values."""
    raise NotImplementedError("remove_duplicates is not implemented yet")
`,
    solution: String.raw`def remove_duplicates(nums):
    """Remove duplicates in place from a sorted list.
    Returns k; the first k entries of nums hold the unique values."""
    if not nums:
        return 0
    slow = 0
    for fast in range(1, len(nums)):
        if nums[fast] != nums[slow]:
            slow += 1
            nums[slow] = nums[fast]
    return slow + 1
`,
    tests: String.raw`def test_basic():
    nums = [1, 1, 2]
    assert remove_duplicates(nums) == 2
    assert nums[:2] == [1, 2]


def test_longer():
    nums = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4]
    assert remove_duplicates(nums) == 5
    assert nums[:5] == [0, 1, 2, 3, 4]


def test_no_duplicates():
    nums = [1, 2, 3]
    assert remove_duplicates(nums) == 3
    assert nums[:3] == [1, 2, 3]


def test_all_same():
    nums = [5, 5, 5, 5]
    assert remove_duplicates(nums) == 1
    assert nums[:1] == [5]


def test_empty():
    assert remove_duplicates([]) == 0


def test_single():
    nums = [7]
    assert remove_duplicates(nums) == 1
    assert nums[:1] == [7]


def _run_tests():
    tests = [
        ("basic", test_basic),
        ("longer list", test_longer),
        ("no duplicates", test_no_duplicates),
        ("all the same", test_all_same),
        ("empty list", test_empty),
        ("single element", test_single),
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
      "Two pointers: one scans, one marks where the next unique value goes.",
      "Compare nums[fast] with the last kept value, nums[slow] — not with nums[fast - 1].",
      "Minimal fix: slow starts at 0; for fast in range(1, len(nums)): when nums[fast] != nums[slow], slow += 1 and nums[slow] = nums[fast]. Return slow + 1.",
    ],
  },
  bugHunt: {
    title: "The pair sum that walks the wrong way",
    prompt: `This two-sum on a sorted list returns nothing for pairs it should find. The tests below pin down the behaviour. Find the bug and fix it — the pointers move in the wrong direction.`,
    starter: String.raw`def two_sum_sorted(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        s = nums[lo] + nums[hi]
        if s == target:
            return [lo, hi]
        if s < target:
            hi -= 1
        else:
            lo += 1
    return []
`,
    solution: String.raw`def two_sum_sorted(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        s = nums[lo] + nums[hi]
        if s == target:
            return [lo, hi]
        if s < target:
            lo += 1
        else:
            hi -= 1
    return []
`,
    tests: String.raw`def test_basic():
    assert two_sum_sorted([2, 7, 11, 15], 9) == [0, 1]


def test_middle_pair():
    assert two_sum_sorted([2, 3, 4, 5], 8) == [1, 3]


def test_last_pair():
    assert two_sum_sorted([1, 2, 3, 4, 5], 9) == [3, 4]


def _run_tests():
    tests = [
        ("basic pair", test_basic),
        ("middle pair", test_middle_pair),
        ("last pair", test_last_pair),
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
      "Trace it on [2, 3, 4] with target 6: the first sum is 6 already — so why does the middle pair fail?",
      "When the sum is too small, which pointer should move to make the sum bigger?",
      "Minimal fix: swap the two moves — sum too small moves lo right, sum too big moves hi left.",
    ],
  },
  quiz: [
    {
      question: "Two pointers on a sorted list find a pair sum in what time?",
      options: ["O(n²)", "O(n log n)", "O(n)", "O(log n)"],
      answer: 2,
      explain: "Each step moves one pointer, and each pointer moves at most n times: O(n) total.",
    },
    {
      question: "Why does the two-pointer pair sum need the list sorted?",
      options: [
        "It doesn't — it works on any list",
        "Sorting makes the numbers smaller",
        "Only a sorted list tells you which pointer to move from the sum",
        "Sorted lists use less memory",
      ],
      answer: 2,
      explain: "On a sorted list, a sum that is too small means the left value must grow; too big means the right value must shrink. Unsorted, the sum tells you nothing about which end to move.",
    },
    {
      question: "In remove-duplicates, what does the slow pointer mark?",
      options: [
        "The last element checked",
        "Where the next unique value goes",
        "The middle of the list",
        "The first duplicate",
      ],
      answer: 1,
      explain: "Everything up to slow is already unique and in order; the next new value is written at slow + 1.",
    },
    {
      question: "Remove duplicates in place uses how much extra space?",
      options: ["O(n)", "O(n log n)", "O(1)", "O(k), one entry per unique value"],
      answer: 2,
      explain: "Only the two indices are stored — the list itself is rewritten in place.",
    },
    {
      question: "Sorted input, pair-sum question: which approach first?",
      options: [
        "Hash map, always",
        "Two pointers — O(1) space",
        "Binary search on every element",
        "Sort it again, then brute force",
      ],
      answer: 1,
      explain: "Sorted input is the two-pointer signal: one pass, no extra memory. The hash map is for unsorted input.",
    },
  ],
};
