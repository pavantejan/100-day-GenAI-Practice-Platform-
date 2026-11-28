import type { DayContent } from "../types";

/**
 * Interview Day 56 — Capstone prep: DP state map.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of four bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday56: DayContent = {
  day: 56,
  phase: 3,
  kind: "content",
  title: "Capstone prep",
  concept: "DP state map: what is the state, what is the recurrence",
  minutes: 80,
  sections: [
    {
      heading: "Every DP problem is two sentences",
      text: `By now you have solved fifteen DP problems, and they all have the same shape: a state, and a recurrence. The state says what a table entry means; the recurrence says how to compute it from smaller entries. If you can write those two sentences for a problem, the code is a loop.

Climbing stairs: state — \`dp[i]\` is the ways to reach step \`i\`. Recurrence — \`dp[i] = dp[i - 1] + dp[i - 2]\`. Coin change: state — \`dp[a]\` is the fewest coins for amount \`a\`. Recurrence — \`dp[a] = 1 + min(dp[a - c])\`. Edit distance: state — \`dp[i][j]\` is the distance between the two prefixes. Recurrence — match costs nothing, otherwise 1 plus the cheapest of delete, insert, replace.

> Why it matters in an interview: interviewers do not grade the code first — they grade the two sentences. A candidate who states the state and the recurrence clearly and then writes the loop is a strong hire; a candidate who writes a loop and hopes it is DP is not. Practise saying the two sentences before touching the keyboard.`,
      examples: [
        {
          title: "The state map for three problems",
          code: String.raw`STATE_MAP = {
    "climbing stairs": ("ways to reach step i", "dp[i] = dp[i-1] + dp[i-2]"),
    "coin change": ("fewest coins for amount a", "dp[a] = 1 + min(dp[a-c])"),
    "edit distance": ("distance between prefixes i and j", "match: dp[i-1][j-1], else 1 + min of 3"),
}

for name, (state, recurrence) in STATE_MAP.items():
    print(name, "->", state)`,
          expectedOutput: "climbing stairs -> ways to reach step i\ncoin change -> fewest coins for amount a\nedit distance -> distance between prefixes i and j",
        },
      ],
    },
    {
      heading: "The state map for the whole phase",
      text: `Here is the phase in one table. LIS: state is the LIS ending at \`i\`; recurrence takes the best earlier \`j\` with a smaller value. Unique paths: state is the paths to cell \`(i, j)\`; recurrence adds the cell above and the cell to the left. Partition: state is whether sum \`w\` is reachable; recurrence updates backwards so each number is used once. Longest palindrome: state is whether \`s[i:j+1]\` is a palindrome; recurrence checks the outer characters and the inside.

Burst balloons: state is the best coins in the interval \`[l, r]\`; recurrence tries every balloon as the last one. Maximum path sum: state is the downward gain from a node; recurrence takes the best side, clamped at 0. Stocks with cooldown: state is hold vs cash; recurrence buys from the cash of two days ago. Single number II: state is the bit counts mod 3. Assignment: state is the bitmask of jobs taken; recurrence gives the next worker a free job. N-queens: state is the three attack sets; recurrence places and undoes. Rotated search: state is the search window; recurrence halves it — or shrinks it on a tie. Minimum window: state is the window and the formed count; recurrence expands until valid, then shrinks.

The capstone asks you to write this map for ten DP problems from memory. Today is the rehearsal: build the map, check it against the table above, and fix the entries you get wrong before the exam.`,
      examples: [
        {
          title: "Recurrence or not? A quick check",
          code: String.raw`# A recurrence must only use SMALLER subproblems.
# dp[i] = dp[i-1] + dp[i-2]  -> smaller: OK.
# dp[i] = dp[i+1] + 1        -> bigger: NOT a recurrence, it is a cycle.
# dp[l][r] = f(dp[l][k-1], dp[k+1][r]) -> shorter intervals: OK.
print("climbing stairs: dp[i] uses dp[i-1], dp[i-2] — smaller, OK")
print("burst balloons: dp[l][r] uses shorter intervals — OK")
print("dp[i] = dp[i+1] + 1 — uses a BIGGER state, not a recurrence")`,
          expectedOutput: "climbing stairs: dp[i] uses dp[i-1], dp[i-2] — smaller, OK\nburst balloons: dp[l][r] uses shorter intervals — OK\ndp[i] = dp[i+1] + 1 — uses a BIGGER state, not a recurrence",
        },
      ],
    },
    {
      heading: "How to use the map in the capstone and the exam",
      text: `The capstone (Days 58–59) is a bank of 10 DP problems, each with its state and recurrence written down, plus a timed 45-minute mock: one DP problem and one backtracking problem, solved think-aloud with no hints. The bank is the revision tool; the mock is the test.

Use the map as a diagnostic. For each problem in the bank, cover the recurrence and try to write it from the state alone. If you can, you understand the problem; if you cannot, the state is wrong — a state that does not determine the recurrence is not a state, it is a wish. The classic failure is a state that is too weak: "dp[i] is the best answer for the first i items" does not tell you how to extend it, while "dp[i] is the best answer for the first i items ending at i" does.

The exam (Day 57) samples the phase's themes: memoisation vs tabulation, 1D and 2D states, the knapsack loop direction, and the bitmask state. It is timed, with no AI help, and the phase gate is 80%.`,
      examples: [
        {
          title: "The weak-state test",
          code: String.raw`# Weak:  "dp[i] is the best answer for the first i houses."
# Strong: "dp[i] is the best answer for the first i houses, and
#          house i is NOT robbed" — now the recurrence is forced.
# If the state does not determine the recurrence, strengthen the state.
print("weak state  -> recurrence unclear")
print("strong state -> recurrence forced")`,
          expectedOutput: "weak state  -> recurrence unclear\nstrong state -> recurrence forced",
        },
      ],
    },
  ],
  challenge: {
    title: "Write the DP state map",
    prompt: `Implement \`dp_recipe(problem)\`. Given a problem name from the phase, return a dict with two keys: "state" (what a table entry means) and "recurrence" (how it is computed). The bank covers: "climbing stairs", "coin change", "lis", "unique paths", "edit distance", "partition", "burst balloons", "stocks cooldown". Unknown names return {}. The state and recurrence strings must match the phase's definitions — the tests check the exact wording.`,
    starter: String.raw`def dp_recipe(problem):
    """Return {"state": ..., "recurrence": ...} for a known DP problem."""
    raise NotImplementedError("dp_recipe is not implemented yet")
`,
    solution: String.raw`BANK = {
    "climbing stairs": {
        "state": "dp[i] is the number of ways to reach step i",
        "recurrence": "dp[i] = dp[i-1] + dp[i-2]",
    },
    "coin change": {
        "state": "dp[a] is the fewest coins that make amount a",
        "recurrence": "dp[a] = 1 + min(dp[a-c]) over coins c <= a",
    },
    "lis": {
        "state": "dp[i] is the LIS length ending exactly at nums[i]",
        "recurrence": "dp[i] = 1 + max(dp[j]) over j < i with nums[j] < nums[i]",
    },
    "unique paths": {
        "state": "dp[i][j] is the number of paths to cell (i, j)",
        "recurrence": "dp[i][j] = dp[i-1][j] + dp[i][j-1], 0 on obstacles",
    },
    "edit distance": {
        "state": "dp[i][j] is the edit distance between the two prefixes",
        "recurrence": "match: dp[i-1][j-1], else 1 + min(delete, insert, replace)",
    },
    "partition": {
        "state": "dp[w] is whether sum w is reachable",
        "recurrence": "for each x, update w backwards: dp[w] |= dp[w-x]",
    },
    "burst balloons": {
        "state": "dp[l][r] is the best coins from interval [l, r]",
        "recurrence": "try every k last: vals[l-1]*vals[k]*vals[r+1] + dp[l][k-1] + dp[k+1][r]",
    },
    "stocks cooldown": {
        "state": "hold[i] and cash[i] are the best balances ending holding or not",
        "recurrence": "buy from cash[i-2], sell from hold[i-1]",
    },
}


def dp_recipe(problem):
    """Return {"state": ..., "recurrence": ...} for a known DP problem."""
    return dict(BANK.get(problem, {}))
`,
    tests: String.raw`def test_climbing():
    recipe = dp_recipe("climbing stairs")
    assert recipe["state"] == "dp[i] is the number of ways to reach step i"
    assert recipe["recurrence"] == "dp[i] = dp[i-1] + dp[i-2]"


def test_coin_change():
    recipe = dp_recipe("coin change")
    assert recipe["state"] == "dp[a] is the fewest coins that make amount a"
    assert "dp[a-c]" in recipe["recurrence"]


def test_lis():
    recipe = dp_recipe("lis")
    assert "ending exactly at nums[i]" in recipe["state"]
    assert "nums[j] < nums[i]" in recipe["recurrence"]


def test_edit_distance():
    recipe = dp_recipe("edit distance")
    assert "prefixes" in recipe["state"]
    assert "dp[i-1][j-1]" in recipe["recurrence"]


def test_partition():
    recipe = dp_recipe("partition")
    assert "reachable" in recipe["state"]
    assert "backwards" in recipe["recurrence"]


def test_unknown():
    assert dp_recipe("travelling salesman") == {}


def _run_tests():
    tests = [
        ("climbing stairs", test_climbing),
        ("coin change", test_coin_change),
        ("lis", test_lis),
        ("edit distance", test_edit_distance),
        ("partition", test_partition),
        ("unknown problem", test_unknown),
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
      "The bank is the phase's table from the lesson: one state sentence and one recurrence sentence per problem.",
      "A state must determine its recurrence — 'dp[i] is the LIS ending exactly at nums[i]' forces the max over earlier smaller values.",
      "Minimal fix: build a dict mapping each of the 8 names to its exact state and recurrence strings, and return a copy of the entry ({} for unknown names).",
    ],
  },
  bugHunt: {
    title: "The state map with one wrong pattern",
    prompt: `This problem classifier maps each phase problem to its pattern, but one entry is wrong — it calls edit distance a 1D DP problem. The tests below pin down the behaviour. Find the bug and fix it — one mapping is wrong.`,
    starter: String.raw`def classify_problem(problem):
    patterns = {
        "climbing stairs": "1D DP",
        "coin change": "1D DP",
        "lis": "1D DP",
        "unique paths": "2D DP",
        "edit distance": "1D DP",
        "partition": "knapsack",
        "burst balloons": "interval DP",
        "stocks cooldown": "state-machine DP",
        "assignment": "bitmask DP",
        "n-queens": "backtracking",
    }
    return patterns.get(problem, "unknown")
`,
    solution: String.raw`def classify_problem(problem):
    patterns = {
        "climbing stairs": "1D DP",
        "coin change": "1D DP",
        "lis": "1D DP",
        "unique paths": "2D DP",
        "edit distance": "2D DP",
        "partition": "knapsack",
        "burst balloons": "interval DP",
        "stocks cooldown": "state-machine DP",
        "assignment": "bitmask DP",
        "n-queens": "backtracking",
    }
    return patterns.get(problem, "unknown")
`,
    tests: String.raw`def test_climbing():
    assert classify_problem("climbing stairs") == "1D DP"


def test_edit_distance():
    assert classify_problem("edit distance") == "2D DP"


def test_unique_paths():
    assert classify_problem("unique paths") == "2D DP"


def test_assignment():
    assert classify_problem("assignment") == "bitmask DP"


def _run_tests():
    tests = [
        ("climbing stairs", test_climbing),
        ("edit distance", test_edit_distance),
        ("unique paths", test_unique_paths),
        ("assignment", test_assignment),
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
      "Edit distance compares two strings. How many indices does its table need?",
      "A problem over two prefixes needs a two-index state — that is 2D DP, not 1D.",
      "Minimal fix: change the edit distance entry from '1D DP' to '2D DP'.",
    ],
  },
  quiz: [
    {
      question: "What are the two sentences every DP problem needs?",
      options: [
        "The input size and the output size",
        "The state (what a table entry means) and the recurrence (how it is computed)",
        "The base case and the test cases",
        "The time complexity and the space complexity",
      ],
      answer: 1,
      explain: "State + recurrence is the whole design. The code is just a loop that fills the table in dependency order.",
    },
    {
      question: "Why is 'dp[i] is the best answer for the first i items' a weak state?",
      options: [
        "It is too long",
        "It does not determine the recurrence — you cannot tell how to extend it",
        "It uses too much memory",
        "It only works for 1D DP",
      ],
      answer: 1,
      explain: "A state must pin down enough to force the next step. 'Ending at i' or 'house i is not robbed' adds the missing information.",
    },
    {
      question: "Which problem has the state 'dp[l][r] is the best coins from interval [l, r]'?",
      options: ["Coin change", "Burst balloons", "Edit distance", "Partition"],
      answer: 1,
      explain: "Burst balloons is interval DP: the state is an interval, and the recurrence tries every balloon as the last one in it.",
    },
    {
      question: "In stocks with cooldown, why does the buy use cash[i - 2]?",
      options: [
        "Prices are cheaper two days ago",
        "A sale forces a one-day cooldown, so yesterday's cash may be from a sale",
        "It is a typo for cash[i - 1]",
        "To save memory",
      ],
      answer: 1,
      explain: "cash[i - 1] could be the balance right after a sale. cash[i - 2] guarantees a full cooldown day has passed.",
    },
    {
      question: "What is the capstone for Phase 3?",
      options: [
        "A 10-problem DP bank with state and recurrence each, plus a timed mock",
        "A graph library",
        "An LRU cache",
        "A 100-question quiz",
      ],
      answer: 0,
      explain: "Capstone 3 is a bank of 10 DP problems with a one-line state + recurrence for each, plus one timed 45-minute mock: one DP problem, one backtracking problem.",
    },
  ],
};
