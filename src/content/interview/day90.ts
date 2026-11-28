import type { DayContent } from "../types";

export const iday90: DayContent = {
  day: 90,
  phase: 5,
  kind: "content",
  title: "Hard problems: median of two sorted arrays",
  concept: "Median of two sorted arrays",
  minutes: 80,
  sections: [
    {
      heading: "The hard problem is a partition, not a merge",
      text: `Median of two sorted arrays is the most asked hard problem in interviews, and the trap is the obvious solution: merge both arrays and take the middle. That works, it is O(m plus n), and in a real interview it is the answer you give first — then the interviewer asks for better, and better is binary search on the partition.

The idea: cut both arrays so the left side of the cut holds exactly half the elements, and every element on the left is smaller than every element on the right. When that holds, the median sits at the boundary: the biggest element on the left and the smallest on the right. Binary search finds the cut in the shorter array.

Do not try to memorise the code. Memorise the invariant — left max is less than or equal to right min — and derive the rest. Interviewers can tell memorised code from derived code the moment they change a detail.`,
      examples: [
        {
          title: "The merge first, then the idea",
          code: String.raw`def median_merge(nums1, nums2):
    merged = sorted(nums1 + nums2)
    n = len(merged)
    if n % 2 == 1:
        return merged[n // 2]
    return (merged[n // 2 - 1] + merged[n // 2]) / 2

print(median_merge([1, 3], [2]))
print(median_merge([1, 2], [3, 4]))`,
          expectedOutput: "2\n2.5",
        },
      ],
    },
    {
      heading: "Binary search on the smaller array",
      text: `Binary search the cut position in the shorter array. For a cut i in nums1, the cut j in nums2 is forced: i plus j must be half the total. Check the four border values: the last element on the left of nums1, the first on the right of nums1, and the same pair for nums2.

If the left max of nums1 is bigger than the right min of nums2, the cut in nums1 is too far right — move it left. If the left max of nums2 is bigger than the right min of nums1, the cut is too far left — move it right. Otherwise the partition is correct and the median falls out of the border values.

Empty sides are the edge case: a cut at zero means no left element, a cut at the end means no right element. Use negative and positive infinity for the missing borders so the comparisons still work.`,
      examples: [
        {
          title: "The partition, step by step",
          code: String.raw`def find_median_sorted_arrays(nums1, nums2):
    if len(nums1) > len(nums2):
        nums1, nums2 = nums2, nums1
    m, n = len(nums1), len(nums2)
    half = (m + n + 1) // 2
    lo, hi = 0, m
    while lo <= hi:
        i = (lo + hi) // 2
        j = half - i
        left1 = nums1[i - 1] if i > 0 else float("-inf")
        right1 = nums1[i] if i < m else float("inf")
        left2 = nums2[j - 1] if j > 0 else float("-inf")
        right2 = nums2[j] if j < n else float("inf")
        if left1 <= right2 and left2 <= right1:
            if (m + n) % 2 == 1:
                return max(left1, left2)
            return (max(left1, left2) + min(right1, right2)) / 2
        if left1 > right2:
            hi = i - 1
        else:
            lo = i + 1

print(find_median_sorted_arrays([1, 3], [2]))
print(find_median_sorted_arrays([1, 2], [3, 4]))
print(find_median_sorted_arrays([], [1]))`,
          expectedOutput: "2\n2.5\n1",
        },
      ],
    },
    {
      heading: "Say the complexity, and the fallback",
      text: `The binary-search partition runs in O(log(min(m, n))) time and O(1) space, because it searches only the shorter array and keeps four border values. That sentence is part of the answer — say it before the interviewer asks.

And know your fallback. If the partition logic slips away under pressure, write the merge version, say its cost out loud, and then say what you would improve: 'This is O(m plus n); the log version binary-searches the cut in the shorter array.' A working merge with an honest complexity statement passes more rounds than a half-remembered partition that does not run.

Practise the edge cases until they are boring: one array empty, all elements of one array smaller than the other, even total, odd total, duplicate values across the cut.`,
      examples: [
        {
          title: "Edge cases to say out loud",
          code: String.raw`print("one array empty  -> median is the other array's median")
print("all of A < all of B -> cut sits at the boundary")
print("even total       -> average of the two middle values")
print("odd total        -> the single middle value")
print("duplicates       -> allowed across the cut, use <= in checks")`,
          expectedOutput: "one array empty  -> median is the other array's median\nall of A < all of B -> cut sits at the boundary\neven total       -> average of the two middle values\nodd total        -> the single middle value\nduplicates       -> allowed across the cut, use <= in checks",
        },
      ],
    },
  ],
  challenge: {
    title: "Median of two sorted arrays",
    prompt: `Implement find_median_sorted_arrays(nums1, nums2) returning the median of the two sorted arrays as a float or int. Aim for the O(log(min(m, n))) partition solution; a correct merge version is an acceptable first step, but the tests expect the right answer on every edge case, including one empty array.`,
    starter: String.raw`def find_median_sorted_arrays(nums1, nums2):
    """Median of two sorted arrays."""
    raise NotImplementedError("find_median_sorted_arrays is not implemented yet")
`,
    solution: String.raw`def find_median_sorted_arrays(nums1, nums2):
    """Median of two sorted arrays."""
    if len(nums1) > len(nums2):
        nums1, nums2 = nums2, nums1
    m, n = len(nums1), len(nums2)
    half = (m + n + 1) // 2
    lo, hi = 0, m
    while lo <= hi:
        i = (lo + hi) // 2
        j = half - i
        left1 = nums1[i - 1] if i > 0 else float("-inf")
        right1 = nums1[i] if i < m else float("inf")
        left2 = nums2[j - 1] if j > 0 else float("-inf")
        right2 = nums2[j] if j < n else float("inf")
        if left1 <= right2 and left2 <= right1:
            if (m + n) % 2 == 1:
                return max(left1, left2)
            return (max(left1, left2) + min(right1, right2)) / 2
        if left1 > right2:
            hi = i - 1
        else:
            lo = i + 1
`,
    tests: String.raw`def test_odd_total():
    assert find_median_sorted_arrays([1, 3], [2]) == 2

def test_even_total():
    assert find_median_sorted_arrays([1, 2], [3, 4]) == 2.5

def test_one_empty():
    assert find_median_sorted_arrays([], [1]) == 1

def test_other_empty():
    assert find_median_sorted_arrays([2], []) == 2

def test_all_of_one_smaller():
    assert find_median_sorted_arrays([1, 2, 3], [4, 5, 6]) == 3.5

def test_duplicates():
    assert find_median_sorted_arrays([1, 1], [1, 1]) == 1


def _run_tests():
    tests = [
        ("odd total", test_odd_total),
        ("even total", test_even_total),
        ("one empty", test_one_empty),
        ("other empty", test_other_empty),
        ("all of one smaller", test_all_of_one_smaller),
        ("duplicates", test_duplicates),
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
      "Merge first if you must — then binary-search the cut in the shorter array.",
      "For cut i in the short array, cut j in the long one is forced: i + j is half the total.",
      "Correct partition: left max of each array is at most the right min of the other.",
    ],
  },
  bugHunt: {
    title: "The median that forgets the second middle value",
    prompt: `This median merges both arrays and picks the middle — correct for odd totals, wrong for even ones. The tests below pin down the behaviour. Find the bug and fix it — the even case needs two values, not one.`,
    starter: String.raw`def find_median_sorted_arrays(nums1, nums2):
    merged = sorted(nums1 + nums2)
    n = len(merged)
    return merged[n // 2]
`,
    solution: String.raw`def find_median_sorted_arrays(nums1, nums2):
    merged = sorted(nums1 + nums2)
    n = len(merged)
    if n % 2 == 1:
        return merged[n // 2]
    return (merged[n // 2 - 1] + merged[n // 2]) / 2
`,
    tests: String.raw`def test_even_total():
    assert find_median_sorted_arrays([1, 2], [3, 4]) == 2.5

def test_odd_total():
    assert find_median_sorted_arrays([1, 3], [2]) == 2

def test_even_longer():
    assert find_median_sorted_arrays([1, 2, 3], [4, 5, 6]) == 3.5


def _run_tests():
    tests = [
        ("even total", test_even_total),
        ("odd total", test_odd_total),
        ("even longer", test_even_longer),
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
      "What is the median of [1, 2, 3, 4] — one number, or the average of two?",
      "An even total has two middle values. This version only ever returns one of them.",
      "Minimal fix: for even n, return the average of merged[n // 2 - 1] and merged[n // 2].",
    ],
  },
  quiz: [
    {
      question: "What is the invariant of a correct partition?",
      options: [
        "Left side is sorted",
        "Every element on the left is at most every element on the right",
        "Both cuts are equal",
        "The arrays are the same length",
      ],
      answer: 1,
      explain: "Left max is less than or equal to right min on both sides — that is what makes the median sit at the boundary.",
    },
    {
      question: "Why binary-search the shorter array?",
      options: [
        "It is sorted first",
        "The search costs O(log(min(m, n))) instead of O(log(max(m, n)))",
        "The longer array has no cut",
        "Shorter arrays are faster to merge",
      ],
      answer: 1,
      explain: "Searching the shorter array minimises the log factor; the cut in the other array is forced.",
    },
    {
      question: "For an even total, the median is what?",
      options: [
        "The lower middle value",
        "The upper middle value",
        "The average of the two middle values",
        "The middle of the longer array",
      ],
      answer: 2,
      explain: "Even totals have two middle values; the median is their average.",
    },
    {
      question: "A cut at position zero in an array means what for the left border?",
      options: [
        "Left border is the first element",
        "There is no left element — use negative infinity",
        "The partition is wrong",
        "The array is empty",
      ],
      answer: 1,
      explain: "No element sits left of the cut, so the left border is negative infinity and never blocks the check.",
    },
    {
      question: "If the partition logic slips away under pressure, what is the right fallback?",
      options: [
        "Stay silent",
        "Write the merge version, state its cost, and say what you would improve",
        "Guess the median",
        "Ask for a different problem",
      ],
      answer: 1,
      explain: "A working merge with an honest complexity statement passes more rounds than a half-remembered partition.",
    },
  ],
};
