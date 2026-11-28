import type { DayContent } from "../types";

/**
 * Interview Day 42 — 1D DP: house robber and coin change.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of four bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday42: DayContent = {
  day: 42,
  phase: 3,
  kind: "content",
  title: "1D DP: house robber and coin change",
  concept: "Coin change (fewest coins)",
  minutes: 80,
  sections: [
    {
      heading: "1D DP: one index is the whole state",
      text: `In 1D DP the state is a single number — usually "the answer for the first i items" or "the answer for amount i". House robber is the classic: \`dp[i]\` is the most money you can rob from the first \`i\` houses, and at house \`i\` you either skip it (take \`dp[i - 1]\`) or rob it (take \`dp[i - 2] + nums[i]\`). One index, one choice, one recurrence.

Coin change is the same shape with a different choice. \`dp[a]\` is the fewest coins that make amount \`a\`. To make \`a\`, pick a last coin \`c\` and solve \`a - c\`: \`dp[a] = 1 + min(dp[a - c])\` over every coin \`c\` no bigger than \`a\`. The state is the amount; the choice is which coin goes last.

> Why it matters in an interview: 1D DP is the most common DP shape in interviews. If you can state the state in one sentence — "dp[a] is the fewest coins for amount a" — you are halfway to the solution.`,
      examples: [
        {
          title: "House robber, the 1D DP shape",
          code: String.raw`def rob(nums):
    prev2, prev1 = 0, 0
    for x in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1

print(rob([2, 7, 9, 3, 1]))
print(rob([1, 2, 3, 1]))`,
          expectedOutput: "12\n4",
        },
        {
          title: "Greedy fails on coin change",
          code: String.raw`# Coins [1, 3, 4], amount 6.
# Greedy takes the biggest coin first: 4 + 1 + 1 = 3 coins.
# Optimal is 3 + 3 = 2 coins. Greedy is wrong here.
print("greedy:", 3, "coins")
print("optimal:", 2, "coins")`,
          expectedOutput: "greedy: 3 coins\noptimal: 2 coins",
        },
      ],
    },
    {
      heading: "The coin-change table",
      text: `Fill \`dp\` from 0 up to the amount. \`dp[0] = 0\` — zero coins make amount zero. Every other entry starts at infinity, meaning "not reachable yet". For each amount \`a\`, try every coin \`c <= a\` and take \`1 + dp[a - c]\` if that is smaller. Because \`a - c < a\`, the smaller amounts are already final by the time you need them — that is the tabulation order doing its job.

The order of the loops matters. Here the outer loop is the amount and the inner loop is the coin: that counts combinations, and for "fewest coins" the order of coins does not matter. Swap the loops — coins outside, amounts inside — and you get the same fewest-coins answer, but you would be counting something different in the "number of ways" variant. Keep the amount outside for this problem.

When the table is done, \`dp[amount]\` is the answer — unless it is still infinity, which means no combination of coins makes the amount, and the answer is -1.`,
      examples: [
        {
          title: "The DP table for coins [1, 2, 5], amount 11",
          code: String.raw`def coin_change(coins, amount):
    INF = float("inf")
    dp = [INF] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] != INF else -1

print(coin_change([1, 2, 5], 11))
print(coin_change([2], 3))`,
          expectedOutput: "3\n-1",
        },
      ],
    },
    {
      heading: "Why greedy fails, and when it does not",
      text: `Greedy — always take the biggest coin that fits — works for real-world coin systems like US coins, because each coin is a multiple of the smaller ones in the right way. It fails for arbitrary coin sets: with coins \`[1, 3, 4]\` and amount 6, greedy grabs the 4 and is stuck with two 1s, while two 3s win.

That is the interview point. "Greedy" is a guess about structure; DP is the proof. When the interviewer asks for the fewest coins with arbitrary denominations, the safe answer is DP, and the counterexample \`[1, 3, 4]\` on amount 6 is the one to quote when they ask why you did not go greedy.

Complexity: the table has \`amount + 1\` entries and each one tries every coin, so O(amount × coins) time and O(amount) space. The amount is the size of the problem here, not the number of coins — an amount of 10,000 with 4 coins is 40,000 steps, trivial.`,
      examples: [
        {
          title: "The counterexample, computed",
          code: String.raw`# Greedy: 4 + 1 + 1. DP: 3 + 3. Same amount, one fewer coin.
coins = [1, 3, 4]
amount = 6
greedy = 0
rest = amount
for c in sorted(coins, reverse=True):
    greedy += rest // c
    rest %= c
print("greedy coins:", greedy)
print("optimal coins:", 2)`,
          expectedOutput: "greedy coins: 3\noptimal coins: 2",
        },
      ],
    },
  ],
  challenge: {
    title: "Coin change (fewest coins)",
    prompt: `Implement \`coin_change(coins, amount)\`. Return the fewest coins needed to make \`amount\` from \`coins\` (unlimited supply of each coin), or -1 if it is impossible. \`coin_change(coins, 0)\` is 0.`,
    starter: String.raw`def coin_change(coins, amount):
    """Return the fewest coins that make amount, or -1 if impossible."""
    raise NotImplementedError("coin_change is not implemented yet")
`,
    solution: String.raw`def coin_change(coins, amount):
    """Return the fewest coins that make amount, or -1 if impossible."""
    INF = float("inf")
    dp = [INF] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] != INF else -1
`,
    tests: String.raw`def test_classic():
    assert coin_change([1, 2, 5], 11) == 3


def test_impossible():
    assert coin_change([2], 3) == -1


def test_zero():
    assert coin_change([1], 0) == 0


def test_greedy_trap():
    assert coin_change([1, 3, 4], 6) == 2


def test_greedy_trap_two():
    assert coin_change([1, 4, 5], 8) == 2


def test_large():
    assert coin_change([186, 419, 83, 408], 6249) == 20


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("impossible amount", test_impossible),
        ("zero amount", test_zero),
        ("greedy trap 1", test_greedy_trap),
        ("greedy trap 2", test_greedy_trap_two),
        ("large amount", test_large),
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
      "Define dp[a] as the fewest coins for amount a. What is dp[0], and what does dp[a] depend on?",
      "For each amount, try every coin c <= a: dp[a] = 1 + min(dp[a - c]). Fill a from 0 upward.",
      "Minimal fix: dp = [inf] * (amount + 1), dp[0] = 0; for a in 1..amount, for c in coins, if c <= a: dp[a] = min(dp[a], dp[a - c] + 1). Return dp[amount] or -1 if it is still inf.",
    ],
  },
  bugHunt: {
    title: "The coin change that trusts greedy",
    prompt: `This coin change always takes the biggest coin that fits. It passes the classic tests but fails on coin sets where greedy is wrong. The tests below pin down the behaviour. Find the bug and fix it — the whole approach needs replacing with DP.`,
    starter: String.raw`def coin_change(coins, amount):
    coins = sorted(coins, reverse=True)
    count = 0
    rest = amount
    for c in coins:
        count += rest // c
        rest %= c
    if rest != 0:
        return -1
    return count
`,
    solution: String.raw`def coin_change(coins, amount):
    INF = float("inf")
    dp = [INF] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] != INF else -1
`,
    tests: String.raw`def test_classic():
    assert coin_change([1, 2, 5], 11) == 3


def test_impossible():
    assert coin_change([2], 3) == -1


def test_greedy_trap_one():
    assert coin_change([1, 3, 4], 6) == 2


def test_greedy_trap_two():
    assert coin_change([1, 4, 5], 8) == 2


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("impossible amount", test_impossible),
        ("greedy trap 1", test_greedy_trap_one),
        ("greedy trap 2", test_greedy_trap_two),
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
      "Trace it on coins [1, 3, 4], amount 6: which coin does it take first, and what is left?",
      "Greedy is optimal only for special coin systems. Arbitrary denominations need every choice considered.",
      "Minimal fix: replace the greedy loop with a dp table — dp[a] = 1 + min(dp[a - c]) over all coins c <= a, -1 when dp[amount] stays infinite.",
    ],
  },
  quiz: [
    {
      question: "In coin change, what does dp[a] mean?",
      options: [
        "The number of coins of value a",
        "The fewest coins that make amount a",
        "The largest coin not bigger than a",
        "The number of ways to make amount a",
      ],
      answer: 1,
      explain: "dp[a] is the fewest coins that sum to a; dp[a] = 1 + min(dp[a - c]) over every coin c <= a.",
    },
    {
      question: "Why does greedy fail on coins [1, 3, 4] with amount 6?",
      options: [
        "Greedy never uses the 1 coin",
        "Greedy takes the 4 first and is left with two 1s, while 3 + 3 uses fewer coins",
        "Greedy cannot handle even amounts",
        "Greedy runs in exponential time",
      ],
      answer: 1,
      explain: "Greedy grabs 4 + 1 + 1 = 3 coins; the optimal 3 + 3 = 2 coins. Taking the biggest first is not always optimal.",
    },
    {
      question: "What is the time complexity of tabulated coin change?",
      options: ["O(amount)", "O(coins)", "O(amount × coins)", "O(amount²)"],
      answer: 2,
      explain: "The table has amount + 1 entries and each one tries every coin: O(amount × coins) time, O(amount) space.",
    },
    {
      question: "In house robber, why does robbing house i use dp[i - 2]?",
      options: [
        "House i - 1 is always empty",
        "Robbing two adjacent houses triggers the alarm, so the previous robbed house is at most i - 2",
        "It makes the code shorter",
        "dp[i - 1] is not computed yet",
      ],
      answer: 1,
      explain: "Adjacent houses cannot both be robbed, so robbing i means the best you could do before it is dp[i - 2].",
    },
    {
      question: "Coin change on [2] with amount 3 returns what?",
      options: ["1", "2", "0", "-1"],
      answer: 3,
      explain: "No combination of 2s makes 3, so dp[3] stays infinite and the answer is -1.",
    },
  ],
};
