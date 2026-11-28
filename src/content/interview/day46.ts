import type { DayContent } from "../types";

/**
 * Interview Day 46 — Knapsack: 0/1 and unbounded.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of five bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday46: DayContent = {
  day: 46,
  phase: 3,
  kind: "content",
  title: "Knapsack: 0/1 and unbounded",
  concept: "Partition equal subset sum",
  minutes: 80,
  sections: [
    {
      heading: "Each item: take it or leave it",
      text: `The knapsack problem: you have items with weights and values and a capacity, and each item can be taken at most once — that is 0/1 knapsack. The state is a pair: which items you have considered, and how much capacity is used. \`dp[i][w]\` is the best value using the first \`i\` items with capacity \`w\`, and the recurrence is a choice: skip item \`i\` (\`dp[i - 1][w]\`) or take it (\`dp[i - 1][w - weight] + value\`).

Partition equal subset sum is 0/1 knapsack in disguise. Can the list be split into two subsets with equal sums? That is the same as: is there a subset summing to \`total // 2\`? The value of a subset is its sum, and the question becomes whether the target sum is reachable. If the total is odd, the answer is immediately no.

> Why it matters in an interview: "is there a subset that sums to X" is the subset-sum pattern, and it is one decision away from knapsack. Recognising the disguise — partition is subset sum, subset sum is knapsack — is the whole skill.`,
      examples: [
        {
          title: "The reachable sums for [1, 5, 11, 5]",
          code: String.raw`nums = [1, 5, 11, 5]
reachable = {0}
for x in nums:
    reachable |= {v + x for v in list(reachable)}
print(sorted(reachable))
print("target 11 reachable:", 11 in reachable)`,
          expectedOutput: "[0, 1, 5, 6, 10, 11, 12, 16, 17, 21, 22]\ntarget 11 reachable: True",
        },
      ],
    },
    {
      heading: "The 1D table, and the direction that matters",
      text: `The 2D table \`dp[i][w]\` is easy to read but the 1D version is what interviewers expect: a single boolean array \`dp[w]\` meaning "sum w is reachable". For each number \`x\`, update the table — but iterate \`w\` from the target DOWN to \`x\`. Going backwards means \`dp[w - x]\` still holds the value from before this item was considered, so each item is used at most once.

Iterate forwards and the bug appears: \`dp[w - x]\` may already include \`x\` itself, so the same item gets used twice, three times, as many times as the loop allows. That turns 0/1 knapsack into unbounded knapsack — a different problem with a different answer. The direction of one loop is the difference between the two problems, and it is today's bug hunt.

The odd-total shortcut comes first: if the sum is odd, return False without building anything. Then the target is \`total // 2\`, and the answer is \`dp[target]\`.`,
      examples: [
        {
          title: "Partition, 1D table, backwards loop",
          code: String.raw`def can_partition(nums):
    total = sum(nums)
    if total % 2 == 1:
        return False
    target = total // 2
    dp = [False] * (target + 1)
    dp[0] = True
    for x in nums:
        for w in range(target, x - 1, -1):
            if dp[w - x]:
                dp[w] = True
    return dp[target]

print(can_partition([1, 5, 11, 5]))
print(can_partition([1, 2, 3, 5]))
print(can_partition([2, 2, 3, 5]))`,
          expectedOutput: "True\nFalse\nFalse",
        },
      ],
    },
    {
      heading: "Unbounded knapsack: the same loop, forwards",
      text: `Unbounded knapsack lets each item be used any number of times — coin change with values is the classic: maximise value, or count the ways, with unlimited coins. The code is almost identical to 0/1 knapsack, except the inner loop runs forwards: \`for w in range(x, target + 1)\`. Now \`dp[w - x]\` may already include \`x\`, and that is exactly what "unlimited" means.

So the two problems differ by one word in the loop direction. Backwards: each item once. Forwards: each item as often as you like. In an interview, say which one you are solving and why the loop goes the way it goes — the interviewer is listening for exactly that sentence.

Complexity for partition: O(n × target) time, O(target) space. The target is half the total, so the cost depends on the size of the numbers, not just how many there are — that is pseudo-polynomial time, worth naming if the interviewer asks.`,
      examples: [
        {
          title: "Unbounded: coin change, counting ways",
          code: String.raw`def count_ways(coins, amount):
    dp = [0] * (amount + 1)
    dp[0] = 1
    for c in coins:
        for a in range(c, amount + 1):
            dp[a] += dp[a - c]
    return dp[amount]

print(count_ways([1, 2, 5], 5))
print(count_ways([2], 3))`,
          expectedOutput: "4\n0",
        },
      ],
    },
  ],
  challenge: {
    title: "Partition equal subset sum",
    prompt: `Implement \`can_partition(nums)\`. Return True if \`nums\` can be split into two subsets with equal sums, False otherwise. Each number is used at most once.`,
    starter: String.raw`def can_partition(nums):
    """Return True if nums splits into two equal-sum subsets."""
    raise NotImplementedError("can_partition is not implemented yet")
`,
    solution: String.raw`def can_partition(nums):
    """Return True if nums splits into two equal-sum subsets."""
    total = sum(nums)
    if total % 2 == 1:
        return False
    target = total // 2
    dp = [False] * (target + 1)
    dp[0] = True
    for x in nums:
        for w in range(target, x - 1, -1):
            if dp[w - x]:
                dp[w] = True
    return dp[target]
`,
    tests: String.raw`def test_yes():
    assert can_partition([1, 5, 11, 5]) is True


def test_odd_total():
    assert can_partition([1, 2, 3, 5]) is False


def test_even_but_no():
    assert can_partition([2, 2, 3, 5]) is False


def test_pair():
    assert can_partition([1, 1]) is True


def test_single():
    assert can_partition([100]) is False


def test_yes_two():
    assert can_partition([3, 3, 3, 4, 5]) is True


def _run_tests():
    tests = [
        ("partition exists", test_yes),
        ("odd total", test_odd_total),
        ("even total, no partition", test_even_but_no),
        ("equal pair", test_pair),
        ("single element", test_single),
        ("second partition", test_yes_two),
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
      "Equal halves means a subset summing to total // 2. What if the total is odd?",
      "dp[w] means sum w is reachable. For each number, update the table — but in which direction, so each number is used once?",
      "Minimal fix: return False on an odd total; dp = [False] * (target + 1), dp[0] = True; for x in nums, for w from target down to x: dp[w] = dp[w] or dp[w - x]. Return dp[target].",
    ],
  },
  bugHunt: {
    title: "The knapsack that reuses an item",
    prompt: `This partition loops the target sum forwards instead of backwards, so a number can be used more than once — it solves unbounded knapsack by mistake. The tests below pin down the behaviour. Find the bug and fix it — the loop direction is wrong.`,
    starter: String.raw`def can_partition(nums):
    total = sum(nums)
    if total % 2 == 1:
        return False
    target = total // 2
    dp = [False] * (target + 1)
    dp[0] = True
    for x in nums:
        for w in range(x, target + 1):
            if dp[w - x]:
                dp[w] = True
    return dp[target]
`,
    solution: String.raw`def can_partition(nums):
    total = sum(nums)
    if total % 2 == 1:
        return False
    target = total // 2
    dp = [False] * (target + 1)
    dp[0] = True
    for x in nums:
        for w in range(target, x - 1, -1):
            if dp[w - x]:
                dp[w] = True
    return dp[target]
`,
    tests: String.raw`def test_yes():
    assert can_partition([1, 5, 11, 5]) is True


def test_odd_total():
    assert can_partition([1, 2, 3, 5]) is False


def test_reuse_trap():
    assert can_partition([2, 2, 3, 5]) is False


def test_reuse_trap_two():
    assert can_partition([1, 2, 5]) is False


def test_pair():
    assert can_partition([1, 1]) is True


def _run_tests():
    tests = [
        ("partition exists", test_yes),
        ("odd total", test_odd_total),
        ("reuse trap 1", test_reuse_trap),
        ("reuse trap 2", test_reuse_trap_two),
        ("equal pair", test_pair),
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
      "Trace it on [1, 2, 5]: target 4. Which sums become reachable, and does any of them reuse the 1?",
      "When the loop runs forwards, dp[w - x] may already include x itself — the item is counted twice.",
      "Minimal fix: run the inner loop backwards, for w in range(target, x - 1, -1), so dp[w - x] is always from before this item.",
    ],
  },
  quiz: [
    {
      question: "Partition equal subset sum is really asking what?",
      options: [
        "Whether the list can be sorted",
        "Whether some subset sums to total // 2",
        "Whether every number is even",
        "Whether the list has an even length",
      ],
      answer: 1,
      explain: "Two equal halves mean one subset sums to half the total — partition is subset sum in disguise.",
    },
    {
      question: "In the 1D knapsack table, why must the inner loop run backwards?",
      options: [
        "It is faster",
        "So dp[w - x] still holds the value from before this item, and each item is used at most once",
        "So the table fills left to right",
        "It avoids an index error",
      ],
      answer: 1,
      explain: "Backwards, dp[w - x] has not been touched by this item yet. Forwards, it may already include x — the item gets reused.",
    },
    {
      question: "What does a forwards inner loop turn 0/1 knapsack into?",
      options: [
        "A greedy algorithm",
        "Unbounded knapsack, where each item can be used any number of times",
        "A recursive solution",
        "A sorting problem",
      ],
      answer: 1,
      explain: "Forwards, dp[w - x] can already contain x, so the same item is used repeatedly — that is the unbounded variant.",
    },
    {
      question: "Can [1, 2, 3, 5] be partitioned into equal halves?",
      options: ["Yes", "No, the total is odd", "No, but only because of the 5", "Yes, [1, 5] and [2, 3]"],
      answer: 1,
      explain: "The total is 11, which is odd — no equal split is possible at all.",
    },
    {
      question: "What is the time complexity of the partition DP?",
      options: ["O(n)", "O(n × target)", "O(2^n)", "O(n log n)"],
      answer: 1,
      explain: "n numbers times a table of target + 1 entries: O(n × target), pseudo-polynomial because target depends on the values, not just the count.",
    },
  ],
};
