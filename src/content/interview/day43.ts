import type { DayContent } from "../types";

/**
 * Interview Day 43 — 1D DP, part 2: LIS and word break.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of four bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday43: DayContent = {
  day: 43,
  phase: 3,
  kind: "content",
  title: "1D DP, part 2: LIS and word break",
  concept: "Longest increasing subsequence",
  minutes: 80,
  sections: [
    {
      heading: "The state is 'ending here'",
      text: `The longest increasing subsequence (LIS) asks for the longest subsequence — not substring, so the elements need not be adjacent — that is strictly increasing. For \`[10, 9, 2, 5, 3, 7, 101, 18]\` the answer is 4: \`[2, 3, 7, 18]\` (or \`[2, 5, 7, 101]\`).

The state is "the LIS ending at position i". Define \`dp[i]\` as the length of the longest increasing subsequence that ends exactly at \`nums[i]\`. Then \`dp[i] = 1 + max(dp[j])\` over all \`j < i\` with \`nums[j] < nums[i]\`, or 1 if no such \`j\` exists. The answer is the maximum over all \`dp[i]\` — the LIS can end anywhere.

The word "ending here" is doing the work. A state that meant "the LIS somewhere in the first i elements" would not tell you whether you can extend it with \`nums[i]\` — you need to know the last value, and "ending at i" pins it down.`,
      examples: [
        {
          title: "The LIS table",
          code: String.raw`nums = [10, 9, 2, 5, 3, 7, 101, 18]
dp = [1] * len(nums)
for i in range(len(nums)):
    for j in range(i):
        if nums[j] < nums[i]:
            dp[i] = max(dp[i], dp[j] + 1)
print(dp)
print("LIS length:", max(dp))`,
          expectedOutput: "[1, 1, 1, 2, 2, 3, 4, 4]\nLIS length: 4",
        },
      ],
    },
    {
      heading: "Word break: the same shape, a boolean table",
      text: `Word break asks whether a string can be split into words from a dictionary. The state is again one index: \`dp[i]\` is True when the prefix \`s[:i]\` can be segmented. \`dp[0] = True\` — the empty prefix is trivially segmentable. For each \`i\`, look back at every \`j < i\`: if \`dp[j]\` is True and \`s[j:i]\` is a word, then \`dp[i]\` is True.

Same skeleton as LIS: a 1D table, a loop over earlier positions, a condition that lets you extend. The difference is only what the table stores — a length in LIS, a boolean in word break — and what the extension condition is. Once you see the skeleton, both problems are the same problem with different details.

> Why it matters in an interview: interviewers reuse skeletons. If you can say "this is a 1D DP over prefixes, dp[i] means the prefix up to i works", you have the design before you have the code — and the code is a short loop.`,
      examples: [
        {
          title: "Word break on 'leetcode'",
          code: String.raw`def word_break(s, words):
    word_set = set(words)
    dp = [False] * (len(s) + 1)
    dp[0] = True
    for i in range(1, len(s) + 1):
        for j in range(i):
            if dp[j] and s[j:i] in word_set:
                dp[i] = True
    return dp[len(s)]

print(word_break("leetcode", ["leet", "code"]))
print(word_break("applepenapple", ["apple", "pen"]))
print(word_break("catsandog", ["cats", "dog", "sand", "and", "cat"]))`,
          expectedOutput: "True\nTrue\nFalse",
        },
      ],
    },
    {
      heading: "Strictly increasing, and the O(n log n) follow-up",
      text: `LIS is strictly increasing: equal values do not extend a subsequence. \`[1, 2, 2, 3]\` has LIS length 3, not 4 — the two 2s cannot both be in it. The condition is \`nums[j] < nums[i]\`, not \`<= \`. Getting that comparison wrong is today's bug hunt, and it is a real interview mistake: the difference between strict and non-decreasing is one character in the code and a wrong answer on every input with duplicates.

The O(n²) table is the expected answer. The follow-up interviewers ask for is O(n log n) with patience sorting: keep a list \`tails\` where \`tails[k]\` is the smallest possible tail of an increasing subsequence of length \`k + 1\`, and place each new number with binary search. It is faster, but it only gives the length — reconstructing the actual subsequence from it is awkward, so lead with the O(n²) table and offer patience sorting as the optimisation.`,
      examples: [
        {
          title: "Patience sorting, O(n log n)",
          code: String.raw`import bisect

def lis_fast(nums):
    tails = []
    for x in nums:
        i = bisect.bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)

print(lis_fast([10, 9, 2, 5, 3, 7, 101, 18]))
print(lis_fast([1, 2, 2, 3]))`,
          expectedOutput: "4\n3",
        },
      ],
    },
  ],
  challenge: {
    title: "Longest increasing subsequence",
    prompt: `Implement \`length_of_lis(nums)\`. Return the length of the longest strictly increasing subsequence. An empty list has length 0. The O(n²) table is fine.`,
    starter: String.raw`def length_of_lis(nums):
    """Return the length of the longest strictly increasing subsequence."""
    raise NotImplementedError("length_of_lis is not implemented yet")
`,
    solution: String.raw`def length_of_lis(nums):
    """Return the length of the longest strictly increasing subsequence."""
    if not nums:
        return 0
    dp = [1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp)
`,
    tests: String.raw`def test_classic():
    assert length_of_lis([10, 9, 2, 5, 3, 7, 101, 18]) == 4


def test_mixed():
    assert length_of_lis([0, 1, 0, 3, 2, 3]) == 4


def test_all_equal():
    assert length_of_lis([7, 7, 7, 7]) == 1


def test_empty():
    assert length_of_lis([]) == 0


def test_sorted():
    assert length_of_lis([1, 2, 3, 4]) == 4


def test_decreasing():
    assert length_of_lis([5, 4, 3, 2, 1]) == 1


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("mixed", test_mixed),
        ("all equal", test_all_equal),
        ("empty list", test_empty),
        ("already sorted", test_sorted),
        ("decreasing", test_decreasing),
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
      "Define dp[i] as the LIS length ending exactly at nums[i]. The answer is max(dp), not dp[-1].",
      "dp[i] = 1 + max(dp[j]) over j < i with nums[j] < nums[i]; 1 if no such j exists.",
      "Minimal fix: dp = [1] * len(nums); for i, for j < i: if nums[j] < nums[i]: dp[i] = max(dp[i], dp[j] + 1). Return max(dp), 0 for an empty list.",
    ],
  },
  bugHunt: {
    title: "The LIS that lets equal values in",
    prompt: `This LIS passes the classic tests but over-counts whenever the list has duplicate values. The tests below pin down the behaviour. Find the bug and fix it — one comparison operator is wrong.`,
    starter: String.raw`def length_of_lis(nums):
    if not nums:
        return 0
    dp = [1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] <= nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp)
`,
    solution: String.raw`def length_of_lis(nums):
    if not nums:
        return 0
    dp = [1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp)
`,
    tests: String.raw`def test_classic():
    assert length_of_lis([10, 9, 2, 5, 3, 7, 101, 18]) == 4


def test_duplicates():
    assert length_of_lis([1, 2, 2, 3]) == 3


def test_all_equal():
    assert length_of_lis([7, 7, 7, 7]) == 1


def test_mixed():
    assert length_of_lis([0, 1, 0, 3, 2, 3]) == 4


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("duplicates", test_duplicates),
        ("all equal", test_all_equal),
        ("mixed", test_mixed),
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
      "Trace it on [7, 7, 7, 7]: what does the buggy version return, and what should strictly increasing mean for equal values?",
      "The extension condition decides whether two equal values can sit in the same subsequence.",
      "Minimal fix: change nums[j] <= nums[i] to nums[j] < nums[i].",
    ],
  },
  quiz: [
    {
      question: "In the LIS table, what does dp[i] mean?",
      options: [
        "The LIS length in the whole list up to i",
        "The LIS length of a subsequence ending exactly at nums[i]",
        "The LIS length starting at nums[i]",
        "The number of increasing pairs ending at i",
      ],
      answer: 1,
      explain: "\"Ending at i\" pins the last value, which is what lets you decide whether nums[i] can extend a subsequence.",
    },
    {
      question: "Why is the answer max(dp) and not dp[-1]?",
      options: [
        "dp[-1] is always 1",
        "The longest subsequence can end at any position, not just the last",
        "dp is filled in reverse",
        "max(dp) is faster to compute",
      ],
      answer: 1,
      explain: "The LIS may end in the middle of the list — the last element need not be part of it — so you take the maximum over all ending positions.",
    },
    {
      question: "What is the LIS length of [1, 2, 2, 3]?",
      options: ["4", "3", "2", "1"],
      answer: 1,
      explain: "LIS is strictly increasing, so the two 2s cannot both appear: [1, 2, 3] has length 3.",
    },
    {
      question: "In word break, what does dp[0] = True mean?",
      options: [
        "The first character is always a word",
        "The empty prefix is trivially segmentable",
        "The string starts with a dictionary word",
        "The dictionary is non-empty",
      ],
      answer: 1,
      explain: "dp[0] is the base case: an empty prefix needs no words, so it counts as segmentable and the recurrence can build on it.",
    },
    {
      question: "What is the time complexity of the O(n²) LIS table?",
      options: ["O(n)", "O(n log n)", "O(n²)", "O(2^n)"],
      answer: 2,
      explain: "For each of the n positions you scan all earlier positions: O(n²). The patience-sorting follow-up is O(n log n).",
    },
  ],
};
