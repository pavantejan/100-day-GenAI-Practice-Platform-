import type { DayContent } from "../types";

export const iday84: DayContent = {
  day: 84,
  phase: 5,
  kind: "content",
  title: "Mixed revision: DP, timed",
  concept: "3 problems, 30 minutes",
  minutes: 80,
  sections: [
    {
      heading: "DP under time pressure: state first, code second",
      text: `Dynamic programming is the phase most candidates fear, and the fear is what costs the time. The antidote is mechanical: before you write code, say the state and the recurrence out loud. State: what does dp[i] mean? Recurrence: how does dp[i] follow from earlier states?

Today's three problems are the three 1D DP shapes: climbing stairs (add the two previous states), coin change (minimum over all coins), and house robber (take it or skip it). Same skeleton, three recurrences. If you can say each recurrence in one sentence, the code writes itself.

Thirty minutes, three problems. If a recurrence does not come in two minutes, drop to the brute-force recursion, say it out loud, and memoise it — a memoised recursion that works beats a tabulation you never finish.`,
      examples: [
        {
          title: "State and recurrence, in one sentence each",
          code: String.raw`print("climb stairs: dp[i] = dp[i-1] + dp[i-2]")
print("coin change:  dp[a] = 1 + min(dp[a-c]) over coins c")
print("house robber: dp[i] = max(dp[i-1], dp[i-2] + nums[i])")`,
          expectedOutput: "climb stairs: dp[i] = dp[i-1] + dp[i-2]\ncoin change:  dp[a] = 1 + min(dp[a-c]) over coins c\nhouse robber: dp[i] = max(dp[i-1], dp[i-2] + nums[i])",
        },
      ],
    },
    {
      heading: "Problems 1 and 2: stairs and coins",
      text: `Climbing stairs: dp[i] is the number of ways to reach step i. From step i you came from i minus 1 or i minus 2, so dp[i] equals dp[i-1] plus dp[i-2]. Start dp[0] as 1 (one way to stand still) and dp[1] as 1.

Coin change: dp[a] is the fewest coins that make amount a. For each coin c no bigger than a, you can take one coin c and then solve a minus c, so dp[a] is one plus the minimum of dp[a-c] over all coins. Fill the table from amount zero upward, and use infinity for amounts that cannot be made.

Both are tabulation in its simplest form: a list, a loop, a recurrence. The order matters — fill small amounts first, because each state only reads smaller states.`,
      examples: [
        {
          title: "Climbing stairs, both ways",
          code: String.raw`def climb_stairs(n):
    if n <= 1:
        return 1
    a, b = 1, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b

print(climb_stairs(2))
print(climb_stairs(3))
print(climb_stairs(5))`,
          expectedOutput: "2\n3\n8",
        },
        {
          title: "Coin change, fewest coins",
          code: String.raw`def coin_change(coins, amount):
    INF = amount + 1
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
      heading: "Problem 3: house robber, take it or skip it",
      text: `House robber: dp[i] is the best loot from the first i houses. At house i you have two choices — skip it and keep dp[i-1], or rob it and add its value to dp[i-2], since its neighbour is now off limits. Take the better of the two.

The same take-it-or-skip-it shape shows up in scheduling, in weighted interval problems, and in DP on trees. Recognising it is the skill: the moment a problem says 'you cannot take adjacent items', your recurrence is a max of skip versus take.

Two variables are enough — you only ever need the last two states. Saying that out loud is how you show the interviewer you understand the space optimisation, not just the table.`,
      examples: [
        {
          title: "House robber",
          code: String.raw`def rob(nums):
    prev2, prev1 = 0, 0
    for x in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1

print(rob([1, 2, 3, 1]))
print(rob([2, 7, 9, 3, 1]))`,
          expectedOutput: "4\n12",
        },
      ],
    },
  ],
  challenge: {
    title: "Timed set: stairs, coins, robber",
    prompt: `Three functions, 30 minutes total. Implement climb_stairs(n) (ways to climb n steps taking 1 or 2 at a time), coin_change(coins, amount) (fewest coins to make the amount, or -1 when impossible), and rob(nums) (most money robbed without robbing adjacent houses).`,
    starter: String.raw`def climb_stairs(n):
    """Ways to climb n steps, taking 1 or 2 steps at a time."""
    raise NotImplementedError("climb_stairs is not implemented yet")


def coin_change(coins, amount):
    """Fewest coins to make amount, or -1 when impossible."""
    raise NotImplementedError("coin_change is not implemented yet")


def rob(nums):
    """Most money without robbing adjacent houses."""
    raise NotImplementedError("rob is not implemented yet")
`,
    solution: String.raw`def climb_stairs(n):
    """Ways to climb n steps, taking 1 or 2 steps at a time."""
    if n <= 1:
        return 1
    a, b = 1, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b


def coin_change(coins, amount):
    """Fewest coins to make amount, or -1 when impossible."""
    INF = amount + 1
    dp = [INF] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] != INF else -1


def rob(nums):
    """Most money without robbing adjacent houses."""
    prev2, prev1 = 0, 0
    for x in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1
`,
    tests: String.raw`def test_stairs_2():
    assert climb_stairs(2) == 2

def test_stairs_5():
    assert climb_stairs(5) == 8

def test_coins_classic():
    assert coin_change([1, 2, 5], 11) == 3

def test_coins_impossible():
    assert coin_change([2], 3) == -1

def test_robber_classic():
    assert rob([1, 2, 3, 1]) == 4

def test_robber_longer():
    assert rob([2, 7, 9, 3, 1]) == 12


def _run_tests():
    tests = [
        ("stairs 2", test_stairs_2),
        ("stairs 5", test_stairs_5),
        ("coins classic", test_coins_classic),
        ("coins impossible", test_coins_impossible),
        ("robber classic", test_robber_classic),
        ("robber longer", test_robber_longer),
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
      "Stairs: dp[i] = dp[i-1] + dp[i-2]; two variables are enough.",
      "Coins: dp[a] = 1 + min(dp[a-c]) over every coin c that fits.",
      "Robber: at each house, max(skip it, take it plus dp[i-2]).",
    ],
  },
  bugHunt: {
    title: "The stairs that only climb one step at a time",
    prompt: `This climb_stairs passes n = 1 and n = 2 but is wrong from n = 3 onward. The tests below pin down the behaviour. Find the bug and fix it — the recurrence is missing a term.`,
    starter: String.raw`def climb_stairs(n):
    if n <= 1:
        return 1
    a, b = 1, 1
    for _ in range(2, n + 1):
        a, b = b, a
    return b
`,
    solution: String.raw`def climb_stairs(n):
    if n <= 1:
        return 1
    a, b = 1, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b
`,
    tests: String.raw`def test_stairs_3():
    assert climb_stairs(3) == 3

def test_stairs_5():
    assert climb_stairs(5) == 8

def test_stairs_2():
    assert climb_stairs(2) == 2


def _run_tests():
    tests = [
        ("stairs 3", test_stairs_3),
        ("stairs 5", test_stairs_5),
        ("stairs 2", test_stairs_2),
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
      "How many ways are there to climb 3 steps? List them by hand.",
      "Each step adds the ways from the two steps below it — this version only carries one of them.",
      "Minimal fix: a, b = b, a + b — the new value is the sum of the two previous ones.",
    ],
  },
  quiz: [
    {
      question: "What is the state in climb_stairs?",
      options: [
        "The number of steps taken so far",
        "dp[i] = ways to reach step i",
        "The last step size used",
        "The total time taken",
      ],
      answer: 1,
      explain: "State first: dp[i] means the number of ways to reach step i, and the recurrence follows from it.",
    },
    {
      question: "Coin change returns -1 when what is true?",
      options: [
        "The amount is zero",
        "No combination of coins makes the amount",
        "There is only one coin type",
        "The amount is larger than the biggest coin",
      ],
      answer: 1,
      explain: "dp[amount] stays at infinity when no coin combination reaches it, and the function reports -1.",
    },
    {
      question: "House robber at each house chooses between what?",
      options: [
        "Skip it, or rob it plus the best up to two houses back",
        "Rob it or rob the next one",
        "Take the biggest or smallest house",
        "Stop or continue",
      ],
      answer: 0,
      explain: "Take-it-or-skip-it: max(dp[i-1], dp[i-2] + nums[i]) — robbing this house forbids its neighbour.",
    },
    {
      question: "Why fill the coin-change table from amount zero upward?",
      options: [
        "It is faster",
        "Each state only reads smaller amounts, which are already filled",
        "The coins must be sorted",
        "Zero is the answer",
      ],
      answer: 1,
      explain: "dp[a] reads dp[a-c] for smaller amounts, so those must be computed first.",
    },
    {
      question: "A memoised recursion that works beats what in a timed round?",
      options: [
        "A tabulation you never finish",
        "A correct greedy solution",
        "A brute force that is too slow",
        "A solution with tests",
      ],
      answer: 0,
      explain: "Working code you can explain beats an elegant table that stays half-written when the timer rings.",
    },
  ],
};
