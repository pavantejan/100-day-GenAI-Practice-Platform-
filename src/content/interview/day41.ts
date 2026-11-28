import type { DayContent } from "../types";

/**
 * Interview Day 41 — DP intro: memoisation vs tabulation.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of three bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday41: DayContent = {
  day: 41,
  phase: 3,
  kind: "content",
  title: "DP intro: memoisation vs tabulation",
  concept: "Climbing stairs, both ways",
  minutes: 80,
  sections: [
    {
      heading: "Overlapping subproblems are the signal",
      text: `Climbing stairs asks: how many ways can you climb \`n\` stairs if each step takes 1 or 2 stairs? From step \`n\` you came from step \`n - 1\` or step \`n - 2\`, so the number of ways is \`ways(n) = ways(n - 1) + ways(n - 2)\`. That is the recurrence — the whole problem in one line.

The naive recursion computes the same values over and over. \`ways(5)\` calls \`ways(4)\` and \`ways(3)\`; \`ways(4)\` calls \`ways(3)\` again, and so on down the tree. The same subproblem is solved many times, which is why the naive version is exponential.

> Why it matters in an interview: "the same subproblem appears more than once" is the DP signal. When you spot it, say so out loud, name the recurrence, and then pick memoisation or tabulation. Interviewers grade the recognition, not just the code.`,
      examples: [
        {
          title: "Naive recursion repeats work",
          code: String.raw`calls = 0

def climb(n):
    global calls
    calls += 1
    if n <= 1:
        return 1
    return climb(n - 1) + climb(n - 2)

print(climb(5))
print("calls:", calls)`,
          expectedOutput: "8\ncalls: 15",
        },
      ],
    },
    {
      heading: "Memoisation: recursion plus a cache",
      text: `Memoisation keeps the recursive shape and adds a dictionary. Before computing \`ways(n)\`, check the cache; after computing it, store the result. Each value from 0 to \`n\` is then computed exactly once, so the time drops from exponential to O(n) and the space is O(n) for the cache plus the recursion stack.

Memoisation is top-down: you start from the answer you want and recurse down to the base cases, filling the cache on the way back up. It is usually the fastest version to write in an interview because it follows directly from the recurrence — you barely have to think about the order in which subproblems are solved.

The cache key is the state. Here the state is one number, \`n\`. When the state has two parts — a row and a column, an index and a remaining capacity — the key has two parts. Keying the cache on the wrong state is the classic memoisation bug, and it is the bug hunt for today.`,
      examples: [
        {
          title: "Memoised climbing stairs",
          code: String.raw`memo = {}

def climb_memo(n):
    if n in memo:
        return memo[n]
    if n <= 1:
        memo[n] = 1
    else:
        memo[n] = climb_memo(n - 1) + climb_memo(n - 2)
    return memo[n]

print(climb_memo(10))
print("memo entries:", len(memo))
print(sorted(memo.items()))`,
          expectedOutput: "89\nmemo entries: 11\n[(0, 1), (1, 1), (2, 2), (3, 3), (4, 5), (5, 8), (6, 13), (7, 21), (8, 34), (9, 55), (10, 89)]",
        },
      ],
    },
    {
      heading: "Tabulation: build the table bottom-up",
      text: `Tabulation is the same recurrence, built bottom-up. Start from the base cases and fill a table in order, so that when you compute \`dp[i]\` the values it depends on — \`dp[i - 1]\` and \`dp[i - 2]\` — are already there. No recursion, no cache lookups, just a loop.

For climbing stairs you never need the whole table: each step only looks back two places, so two variables are enough and the space drops to O(1). That space optimisation is a standard interview follow-up — "can you do it in constant space?" — and for 1D DP the answer is usually yes when the recurrence only looks back a fixed number of steps.

Pick memoisation when the recurrence is easy to state and only some states are reachable; pick tabulation when every state is needed and you want to control the order and the space. Both are O(n) time here. The recurrence is the same either way — the two versions are one idea, written twice.`,
      examples: [
        {
          title: "Tabulation with two variables",
          code: String.raw`def climb_tab(n):
    a, b = 1, 1
    for _ in range(n):
        a, b = b, a + b
    return a

print([climb_tab(n) for n in range(11)])`,
          expectedOutput: "[1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89]",
        },
      ],
    },
  ],
  challenge: {
    title: "Climbing stairs, both ways",
    prompt: `Implement \`climb_stairs(n)\`. Return the number of distinct ways to climb \`n\` stairs when each step takes 1 or 2 stairs. \`climb_stairs(0)\` is 1 (one way to stay put). Aim for O(n) time; O(1) space is a bonus.`,
    starter: String.raw`def climb_stairs(n):
    """Return the number of ways to climb n stairs, 1 or 2 at a time."""
    raise NotImplementedError("climb_stairs is not implemented yet")
`,
    solution: String.raw`def climb_stairs(n):
    """Return the number of ways to climb n stairs, 1 or 2 at a time."""
    a, b = 1, 1
    for _ in range(n):
        a, b = b, a + b
    return a
`,
    tests: String.raw`def test_zero():
    assert climb_stairs(0) == 1


def test_one():
    assert climb_stairs(1) == 1


def test_two():
    assert climb_stairs(2) == 2


def test_five():
    assert climb_stairs(5) == 8


def test_ten():
    assert climb_stairs(10) == 89


def test_twenty():
    assert climb_stairs(20) == 10946


def _run_tests():
    tests = [
        ("zero stairs", test_zero),
        ("one stair", test_one),
        ("two stairs", test_two),
        ("five stairs", test_five),
        ("ten stairs", test_ten),
        ("twenty stairs", test_twenty),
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
      "ways(n) = ways(n - 1) + ways(n - 2). The last step was either 1 stair or 2 stairs.",
      "The base cases are ways(0) = 1 and ways(1) = 1 — build up from there.",
      "Minimal fix: keep two variables a, b = 1, 1; loop n times doing a, b = b, a + b; return a.",
    ],
  },
  bugHunt: {
    title: "The memoised version that doubles instead of adding",
    prompt: `This memoised climbing stairs passes the smallest tests but gives wrong answers from n = 3 up. The tests below pin down the behaviour. Find the bug and fix it — one term in the recurrence is wrong.`,
    starter: String.raw`memo = {}


def climb_stairs(n):
    if n in memo:
        return memo[n]
    if n <= 1:
        memo[n] = 1
    else:
        memo[n] = climb_stairs(n - 1) + climb_stairs(n - 1)
    return memo[n]
`,
    solution: String.raw`memo = {}


def climb_stairs(n):
    if n in memo:
        return memo[n]
    if n <= 1:
        memo[n] = 1
    else:
        memo[n] = climb_stairs(n - 1) + climb_stairs(n - 2)
    return memo[n]
`,
    tests: String.raw`def test_two():
    assert climb_stairs(2) == 2


def test_three():
    assert climb_stairs(3) == 3


def test_five():
    assert climb_stairs(5) == 8


def _run_tests():
    tests = [
        ("two stairs", test_two),
        ("three stairs", test_three),
        ("five stairs", test_five),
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
      "Trace n = 3 by hand: the two ways in are from step 2 and from step 1. Which two calls does the code make?",
      "The recurrence adds two different subproblems, not the same one twice.",
      "Minimal fix: change the second climb_stairs(n - 1) to climb_stairs(n - 2).",
    ],
  },
  quiz: [
    {
      question: "How many ways are there to climb 5 stairs, 1 or 2 at a time?",
      options: ["5", "8", "13", "10"],
      answer: 1,
      explain: "ways(5) = ways(4) + ways(3) = 5 + 3 = 8.",
    },
    {
      question: "What is the time complexity of naive recursive climbing stairs?",
      options: ["O(n)", "O(n log n)", "O(2^n)", "O(n²)"],
      answer: 2,
      explain: "Each call branches into two, and the same subproblems are recomputed many times — exponential time.",
    },
    {
      question: "What is the key difference between memoisation and tabulation?",
      options: [
        "Memoisation is top-down recursion with a cache; tabulation is bottom-up table filling",
        "Memoisation is always faster",
        "Tabulation cannot handle base cases",
        "Memoisation uses no extra memory",
      ],
      answer: 0,
      explain: "Memoisation starts from the answer and recurses down, caching results; tabulation starts from the base cases and fills a table in order.",
    },
    {
      question: "Why can the tabulated climbing stairs run in O(1) space?",
      options: [
        "It stores nothing at all",
        "Each step only looks back two places, so two variables are enough",
        "The table is shared between calls",
        "Recursion is faster than a loop",
      ],
      answer: 1,
      explain: "dp[i] depends only on dp[i-1] and dp[i-2], so the full table is never needed — two rolling variables hold everything.",
    },
    {
      question: "What goes wrong if the memoisation cache is keyed on the wrong state?",
      options: [
        "Nothing — the cache is just an optimisation",
        "Different subproblems collide in the cache and return each other's answers",
        "The recursion becomes infinite",
        "The base cases stop working",
      ],
      answer: 1,
      explain: "The cache key must identify the subproblem exactly. A wrong key makes one subproblem's answer stand in for another's.",
    },
  ],
};
