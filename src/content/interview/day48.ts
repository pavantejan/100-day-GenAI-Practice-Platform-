import type { DayContent } from "../types";

/**
 * Interview Day 48 — DP on intervals: burst balloons.
 * Verified: the reference solution passes all tests, the buggy version
 * fails three of four bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday48: DayContent = {
  day: 48,
  phase: 3,
  kind: "content",
  title: "DP on intervals: burst balloons",
  concept: "Burst balloons",
  minutes: 80,
  sections: [
    {
      heading: "Think about the LAST balloon, not the first",
      text: `Burst balloons: each balloon has a number, bursting balloon \`i\` earns \`nums[i - 1] * nums[i] * nums[i + 1]\` — the balloon times its two current neighbours — and the neighbours then become adjacent. For \`[3, 1, 5, 8]\` the maximum is 167.

The natural first idea is to choose which balloon to burst first. That fails as a DP, because bursting the first balloon changes the neighbours of everything else — the subproblems are not independent. The trick that makes the problem work is to choose which balloon bursts LAST in an interval. If balloon \`k\` is the last to burst in the interval \`[l, r]\`, then when it bursts, its neighbours are exactly the boundaries of the interval, so it earns \`vals[l - 1] * vals[k] * vals[r + 1]\` — and the left and right halves, \`[l, k - 1]\` and \`[k + 1, r]\`, are independent subproblems.

> Why it matters in an interview: "burst first" vs "burst last" is the whole problem. Interviewers ask this one to see whether you can reframe a problem so the subproblems become independent. State the reframe before you write the recurrence.`,
      examples: [
        {
          title: "The best order for [3, 1, 5, 8]",
          code: String.raw`# Burst 1 first: 3*1*5 = 15, then 5: 3*5*8 = 120,
# then 3: 1*3*8 = 24, then 8: 1*8*1 = 8. Total 167.
print(3 * 1 * 5)
print(3 * 5 * 8)
print(1 * 3 * 8)
print(1 * 8 * 1)
print("total:", 15 + 120 + 24 + 8)`,
          expectedOutput: "15\n120\n24\n8\ntotal: 167",
        },
      ],
    },
    {
      heading: "Pad with 1s, fill by interval length",
      text: `The boundaries need values, so pad the array with a 1 at each end: \`vals = [1] + nums + [1]\`. Now every balloon, including the ones at the edges, has two neighbours, and bursting the last balloon in the whole array earns \`1 * nums[k] * 1\`.

The table is \`dp[l][r]\`: the best coins from bursting all balloons in the interval \`[l, r]\` of the padded array. The recurrence tries every \`k\` as the last balloon in the interval: \`dp[l][r] = max(vals[l - 1] * vals[k] * vals[r + 1] + dp[l][k - 1] + dp[k + 1][r])\`. The two subproblems are strictly shorter intervals, so fill the table by increasing interval length — length 1 first, then 2, up to the full padded array. With \`n = len(vals)\`, the answer is \`dp[1][n - 2]\`.

Complexity: O(n³) time — n² intervals times n choices of last balloon — and O(n²) space. That is the price of interval DP, and it is why the test inputs stay small.`,
      examples: [
        {
          title: "Interval DP for burst balloons",
          code: String.raw`def max_coins(nums):
    vals = [1] + nums + [1]
    n = len(vals)
    dp = [[0] * n for _ in range(n)]
    for length in range(1, n - 1):
        for l in range(1, n - length):
            r = l + length - 1
            for k in range(l, r + 1):
                coins = vals[l - 1] * vals[k] * vals[r + 1]
                dp[l][r] = max(dp[l][r], coins + dp[l][k - 1] + dp[k + 1][r])
    return dp[1][n - 2] if n > 2 else 0

print(max_coins([3, 1, 5, 8]))
print(max_coins([1, 5]))
print(max_coins([7]))`,
          expectedOutput: "167\n10\n7",
        },
      ],
    },
    {
      heading: "Interval DP is a family",
      text: `The same skeleton — "pick the last thing in the interval, solve the two sides" — appears in matrix chain multiplication (pick the last multiplication), optimal binary search tree (pick the root last), and removing boxes. The state is always an interval \`[l, r]\`, the recurrence always splits it at some \`k\`, and the fill order is always by increasing length.

The two mistakes that break interval DP are filling in the wrong order — a row-major fill computes \`dp[l][r]\` before its shorter subproblems are ready — and using the wrong neighbours for the last element. The neighbours of the last balloon in \`[l, r]\` are \`vals[l - 1]\` and \`vals[r + 1]\`, the interval boundaries, not \`vals[l]\` and \`vals[r]\`. Getting the neighbours right is today's bug hunt.`,
      examples: [
        {
          title: "Small intervals, checked by hand",
          code: String.raw`# [1, 2, 3]: burst 2 first (1*2*3 = 6), then 1 (1*1*3 = 3),
# then 3 (1*3*1 = 3). Total 12 — the maximum.
print("burst 2 first:", 1 * 2 * 3)
print("then 1:", 1 * 1 * 3)
print("then 3:", 1 * 3 * 1)
print("total:", 6 + 3 + 3)`,
          expectedOutput: "burst 2 first: 6\nthen 1: 3\nthen 3: 3\ntotal: 12",
        },
      ],
    },
  ],
  challenge: {
    title: "Burst balloons",
    prompt: `Implement \`max_coins(nums)\`. Bursting balloon i earns nums[i] times its current left and right neighbours (missing neighbours count as 1). Return the maximum coins obtainable. An empty list earns 0. Keep inputs small — this is O(n^3).`,
    starter: String.raw`def max_coins(nums):
    """Return the maximum coins from bursting all balloons."""
    raise NotImplementedError("max_coins is not implemented yet")
`,
    solution: String.raw`def max_coins(nums):
    """Return the maximum coins from bursting all balloons."""
    vals = [1] + nums + [1]
    n = len(vals)
    dp = [[0] * n for _ in range(n)]
    for length in range(1, n - 1):
        for l in range(1, n - length):
            r = l + length - 1
            for k in range(l, r + 1):
                coins = vals[l - 1] * vals[k] * vals[r + 1]
                dp[l][r] = max(dp[l][r], coins + dp[l][k - 1] + dp[k + 1][r])
    return dp[1][n - 2] if n > 2 else 0
`,
    tests: String.raw`def test_classic():
    assert max_coins([3, 1, 5, 8]) == 167


def test_two():
    assert max_coins([1, 5]) == 10


def test_single():
    assert max_coins([7]) == 7


def test_empty():
    assert max_coins([]) == 0


def test_three():
    assert max_coins([1, 2, 3]) == 12


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("two balloons", test_two),
        ("single balloon", test_single),
        ("empty list", test_empty),
        ("three balloons", test_three),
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
      "Choose which balloon bursts LAST in an interval, not first — then the two sides are independent.",
      "Pad with 1s: vals = [1] + nums + [1]. dp[l][r] tries every k as the last balloon.",
      "Minimal fix: dp[l][r] = max over k of vals[l - 1] * vals[k] * vals[r + 1] + dp[l][k - 1] + dp[k + 1][r]; fill by increasing interval length; answer dp[1][n - 2].",
    ],
  },
  bugHunt: {
    title: "The burst that uses the wrong neighbours",
    prompt: `This burst balloons uses the interval's own ends as the neighbours of the last balloon, instead of the cells just outside the interval. The tests below pin down the behaviour. Find the bug and fix it — the neighbour indices are wrong.`,
    starter: String.raw`def max_coins(nums):
    vals = [1] + nums + [1]
    n = len(vals)
    dp = [[0] * n for _ in range(n)]
    for length in range(1, n - 1):
        for l in range(1, n - length):
            r = l + length - 1
            for k in range(l, r + 1):
                coins = vals[l] * vals[k] * vals[r]
                dp[l][r] = max(dp[l][r], coins + dp[l][k - 1] + dp[k + 1][r])
    return dp[1][n - 2] if n > 2 else 0
`,
    solution: String.raw`def max_coins(nums):
    vals = [1] + nums + [1]
    n = len(vals)
    dp = [[0] * n for _ in range(n)]
    for length in range(1, n - 1):
        for l in range(1, n - length):
            r = l + length - 1
            for k in range(l, r + 1):
                coins = vals[l - 1] * vals[k] * vals[r + 1]
                dp[l][r] = max(dp[l][r], coins + dp[l][k - 1] + dp[k + 1][r])
    return dp[1][n - 2] if n > 2 else 0
`,
    tests: String.raw`def test_classic():
    assert max_coins([3, 1, 5, 8]) == 167


def test_two():
    assert max_coins([1, 5]) == 10


def test_single():
    assert max_coins([7]) == 7


def test_empty():
    assert max_coins([]) == 0


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("two balloons", test_two),
        ("single balloon", test_single),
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
      "Trace it on a single balloon [7]: what neighbours does the buggy code multiply by?",
      "When k is the last balloon in [l, r], everything inside the interval is already gone — its neighbours are outside the interval.",
      "Minimal fix: change vals[l] * vals[k] * vals[r] to vals[l - 1] * vals[k] * vals[r + 1].",
    ],
  },
  quiz: [
    {
      question: "Why does burst balloons choose the LAST balloon in an interval?",
      options: [
        "The last balloon is always the biggest",
        "Choosing the first balloon changes the neighbours, so the subproblems are not independent",
        "It makes the code shorter",
        "The first balloon cannot be burst",
      ],
      answer: 1,
      explain: "Bursting first changes who is adjacent to whom, so the two sides interact. Bursting last leaves the interval boundaries as the neighbours, and the two sides are independent.",
    },
    {
      question: "When balloon k bursts last in interval [l, r], what does it earn?",
      options: [
        "vals[l] * vals[k] * vals[r]",
        "vals[l - 1] * vals[k] * vals[r + 1]",
        "vals[k - 1] * vals[k] * vals[k + 1]",
        "vals[k] alone",
      ],
      answer: 1,
      explain: "Everything inside [l, r] is already gone, so k's neighbours are the cells just outside the interval: vals[l - 1] and vals[r + 1].",
    },
    {
      question: "Why is the array padded with 1s?",
      options: [
        "To make it longer",
        "So edge balloons have neighbours worth 1 when they burst",
        "To sort the balloons",
        "To avoid an empty list",
      ],
      answer: 1,
      explain: "A missing neighbour counts as 1 in the scoring rule; padding makes the same formula work at the edges.",
    },
    {
      question: "In what order must the interval table be filled?",
      options: [
        "Row by row, top to bottom",
        "By increasing interval length, so shorter subproblems are ready",
        "By decreasing interval length",
        "Any order — the recurrence has no dependencies",
      ],
      answer: 1,
      explain: "dp[l][r] depends on strictly shorter intervals, so length 1 must be computed before length 2, and so on.",
    },
    {
      question: "What is the time complexity of burst balloons?",
      options: ["O(n)", "O(n²)", "O(n³)", "O(2^n)"],
      answer: 2,
      explain: "There are O(n²) intervals and each tries O(n) choices of last balloon: O(n³) time, O(n²) space.",
    },
  ],
};
