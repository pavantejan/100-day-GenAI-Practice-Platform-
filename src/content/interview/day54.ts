import type { DayContent } from "../types";

/**
 * Interview Day 54 — Divide and conquer: rotated search, revisited.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of four bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday54: DayContent = {
  day: 54,
  phase: 3,
  kind: "content",
  title: "Divide and conquer: rotated search, revisited",
  concept: "Search in a rotated array, with duplicates",
  minutes: 80,
  sections: [
    {
      heading: "Without duplicates, one half is always sorted",
      text: `Day 10 solved search in a rotated sorted array: at each step, compare \`nums[mid]\` with \`nums[lo]\`. If \`nums[lo] <= nums[mid]\`, the left half is sorted — if the target lies inside it, search there, otherwise search the right half. If not, the right half is sorted, and the same logic applies mirrored. Each step discards half the array: O(log n).

That argument rests on one fact: \`nums[lo] <= nums[mid]\` tells you the left half is sorted. With duplicates, that fact breaks. When \`nums[lo] == nums[mid]\`, the left half might be sorted, or it might be a wall of equal values hiding a rotation — \`[1, 1, 1, 0, 1]\` has \`nums[0] == nums[2] == 1\`, but the rotation point is inside the left half. The comparison cannot tell you which half is sorted, so the halving rule has no answer.

> Why it matters in an interview: this is a "what breaks when the input changes" question. Interviewers take a problem you solved and add one word — duplicates — to see whether you re-examine your assumptions instead of re-running your old solution.`,
      examples: [
        {
          title: "Duplicates hide the rotation",
          code: String.raw`# [1, 1, 1, 0, 1]: rotated at index 3, target 0.
# nums[0] == nums[2] == 1, so the left half looks sorted —
# but the rotation point is inside it. The old rule is blind here.
nums = [1, 1, 1, 0, 1]
print("nums[0]:", nums[0], "nums[2]:", nums[2])
print("rotation point is at index 3, invisible to the comparison")`,
          expectedOutput: "nums[0]: 1 nums[2]: 1\nrotation point is at index 3, invisible to the comparison",
        },
      ],
    },
    {
      heading: "When the ends tie, shrink by one",
      text: `The fix is one extra case. When \`nums[lo] == nums[mid] == nums[hi]\`, you cannot tell which half is sorted — so you do not halve. You shrink the search window by one from the left (or the right): \`lo += 1\`. That discards one duplicate, and the window gets strictly smaller, so the search still terminates.

Every other step is the same as Day 10. If \`nums[lo] <= nums[mid]\`, the left half is sorted: target inside it means \`hi = mid - 1\`, otherwise \`lo = mid + 1\`. If the right half is sorted instead, the mirror applies. The equal case is checked first, before the sorted-half logic, because it is the case where the logic has nothing to say.

The cost: in the worst case — an array of all equal values, like \`[1, 1, 1, 1, 1]\` — every step shrinks by one, so the search degrades to O(n). That is unavoidable: with all values equal, no comparison can ever discard a half, because the target could be anywhere. Say that in the interview — the worst case is O(n) and it is inherent to the problem, not a flaw in the code.`,
      examples: [
        {
          title: "Search with duplicates",
          code: String.raw`def search_rotated(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return True
        if nums[lo] == nums[mid] == nums[hi]:
            lo += 1
            hi -= 1
        elif nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return False

print(search_rotated([2, 5, 6, 0, 0, 1, 2], 0))
print(search_rotated([2, 5, 6, 0, 0, 1, 2], 3))
print(search_rotated([1, 0, 1, 1, 1], 0))`,
          expectedOutput: "True\nFalse\nTrue",
        },
      ],
    },
    {
      heading: "The bug is discarding a half you cannot see",
      text: `The natural wrong fix is to treat the tie as if one half were sorted — for example, when \`nums[lo] == nums[mid]\`, discarding the left half or the right half as if the comparison had decided. In \`[1, 1, 1, 0, 1]\` with target 0, discarding the right half throws away the 0, and the search returns False for a value that is present. That is today's bug hunt.

The discipline is: a halving step is only valid when you can prove which half is sorted. Equality proves nothing, so equality shrinks by one. The same discipline applies to every binary search variant — bounds, rotated arrays, binary search on the answer: never discard a region you have not proven the target cannot be in. A wrong discard is a wrong answer, not a slow one.`,
      examples: [
        {
          title: "All equal is linear, and that is fine",
          code: String.raw`# [1, 1, 1, 1, 1], target 2: every step ties, so the
# window shrinks by one each time. O(n) — and no algorithm
# can do better, because no comparison rules out any position.
print("all equal, target absent: the search walks the whole array")
print("all equal, target present: found on the first check")`,
          expectedOutput: "all equal, target absent: the search walks the whole array\nall equal, target present: found on the first check",
        },
      ],
    },
  ],
  challenge: {
    title: "Search in a rotated array, with duplicates",
    prompt: `Implement \`search_rotated(nums, target)\`. \`nums\` is sorted, then rotated, and may contain duplicates. Return True if \`target\` is in \`nums\`, False otherwise. An empty list returns False.`,
    starter: String.raw`def search_rotated(nums, target):
    """Return True if target is in the rotated array (duplicates allowed)."""
    raise NotImplementedError("search_rotated is not implemented yet")
`,
    solution: String.raw`def search_rotated(nums, target):
    """Return True if target is in the rotated array (duplicates allowed)."""
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return True
        if nums[lo] == nums[mid] == nums[hi]:
            lo += 1
            hi -= 1
        elif nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return False
`,
    tests: String.raw`def test_classic_found():
    assert search_rotated([2, 5, 6, 0, 0, 1, 2], 0) is True


def test_classic_absent():
    assert search_rotated([2, 5, 6, 0, 0, 1, 2], 3) is False


def test_duplicate_trap():
    assert search_rotated([1, 0, 1, 1, 1], 0) is True


def test_duplicate_trap_two():
    assert search_rotated([1, 1, 1, 0, 1], 0) is True


def test_all_equal_found():
    assert search_rotated([1, 1, 1, 1, 1], 1) is True


def test_all_equal_absent():
    assert search_rotated([1, 1, 1, 1, 1], 2) is False


def test_empty():
    assert search_rotated([], 1) is False


def test_single():
    assert search_rotated([1], 1) is True


def _run_tests():
    tests = [
        ("classic found", test_classic_found),
        ("classic absent", test_classic_absent),
        ("duplicate trap 1", test_duplicate_trap),
        ("duplicate trap 2", test_duplicate_trap_two),
        ("all equal, found", test_all_equal_found),
        ("all equal, absent", test_all_equal_absent),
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
      "One half is always sorted — unless nums[lo] == nums[mid], when the tie hides the rotation. What can you do then?",
      "When the ends tie, you cannot halve: shrink the window by one instead, lo += 1 and hi -= 1.",
      "Minimal fix: check nums[mid] == target first; then if nums[lo] == nums[mid] == nums[hi]: shrink both ends by one; otherwise use the Day 10 sorted-half logic.",
    ],
  },
  bugHunt: {
    title: "The rotated search that discards the wrong half",
    prompt: `This rotated search handles the tie by discarding the right half, as if the comparison had proven it sorted. On duplicate-heavy arrays it throws away the target. The tests below pin down the behaviour. Find the bug and fix it — a tie must shrink, not halve.`,
    starter: String.raw`def search_rotated(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return True
        if nums[lo] == nums[mid]:
            hi = mid - 1
        elif nums[lo] < nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return False
`,
    solution: String.raw`def search_rotated(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return True
        if nums[lo] == nums[mid] == nums[hi]:
            lo += 1
            hi -= 1
        elif nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return False
`,
    tests: String.raw`def test_classic_found():
    assert search_rotated([2, 5, 6, 0, 0, 1, 2], 0) is True


def test_classic_absent():
    assert search_rotated([2, 5, 6, 0, 0, 1, 2], 3) is False


def test_duplicate_trap():
    assert search_rotated([1, 1, 1, 0, 1], 0) is True


def test_all_equal_absent():
    assert search_rotated([1, 1, 1, 1, 1], 2) is False


def _run_tests():
    tests = [
        ("classic found", test_classic_found),
        ("classic absent", test_classic_absent),
        ("duplicate trap", test_duplicate_trap),
        ("all equal, absent", test_all_equal_absent),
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
      "Trace it on [1, 1, 1, 0, 1] with target 0: the first mid is 1, which equals nums[lo]. Which half gets discarded?",
      "A tie proves nothing about which half is sorted — discarding a half on a tie can throw away the target.",
      "Minimal fix: on nums[lo] == nums[mid] == nums[hi], shrink both ends by one (lo += 1, hi -= 1) instead of halving.",
    ],
  },
  quiz: [
    {
      question: "Why does the Day 10 rotated search break when duplicates are added?",
      options: [
        "Duplicates make the array unsorted",
        "nums[lo] == nums[mid] no longer proves the left half is sorted — the rotation can hide inside equal values",
        "Binary search cannot handle duplicates at all",
        "The mid index is computed differently",
      ],
      answer: 1,
      explain: "With duplicates, equal endpoints hide the rotation point, so the comparison cannot tell which half is sorted and the halving rule has no basis.",
    },
    {
      question: "What is the correct move when nums[lo] == nums[mid] == nums[hi]?",
      options: [
        "Discard the left half",
        "Discard the right half",
        "Shrink the window by one from each end",
        "Return False immediately",
      ],
      answer: 2,
      explain: "No half can be proven sorted, so you cannot halve — you discard one duplicate from each end and try again.",
    },
    {
      question: "What is the worst-case time complexity with duplicates?",
      options: ["O(log n)", "O(n)", "O(n log n)", "O(n²)"],
      answer: 1,
      explain: "An all-equal array ties at every step, so the window shrinks by one each time: O(n). No algorithm can beat it, since no comparison rules out any position.",
    },
    {
      question: "In [1, 1, 1, 0, 1], where is the rotation point?",
      options: ["Index 0", "Index 1", "Index 3", "There is no rotation"],
      answer: 2,
      explain: "The sorted order 0, 1, 1, 1, 1 is rotated so 0 sits at index 3 — the drop from 1 to 0 is the rotation point.",
    },
    {
      question: "What is the first check inside the loop of the correct solution?",
      options: [
        "Whether nums[lo] == nums[mid]",
        "Whether nums[mid] == target",
        "Whether lo > hi",
        "Whether the left half is sorted",
      ],
      answer: 1,
      explain: "Check the mid element first — if it is the target you are done before any halving logic runs.",
    },
  ],
};
