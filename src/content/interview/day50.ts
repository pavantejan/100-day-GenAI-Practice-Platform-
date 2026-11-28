import type { DayContent } from "../types";

/**
 * Interview Day 50 — State-machine DP: stocks with cooldown.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of four bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday50: DayContent = {
  day: 50,
  phase: 3,
  kind: "content",
  title: "State-machine DP: stocks with cooldown",
  concept: "Best time to buy and sell with cooldown",
  minutes: 80,
  sections: [
    {
      heading: "The state is what you are holding",
      text: `Stocks with cooldown: buy and sell as often as you like, but after selling you must wait one day before buying again. For \`[1, 2, 3, 0, 2]\` the best is 3 — buy at 1, sell at 3, wait, buy at 0, sell at 2.

The state is what you are holding at the end of each day: either you hold a stock, or you do not. Two arrays: \`hold[i]\` is the best balance on day \`i\` ending with a stock in hand; \`cash[i]\` is the best balance ending with no stock. Every day you either keep your state or switch — and the switch is where the rules live.

> Why it matters in an interview: state-machine DP is how you solve every "you may do X, but with a rule" problem. The skill is naming the states first — hold vs cash, resting vs holding — and then writing one transition per allowed move.`,
      examples: [
        {
          title: "The two states, day by day",
          code: String.raw`prices = [1, 2, 3, 0, 2]
hold = [-1]
cash = [0]
for i in range(1, len(prices)):
    prev_cash = cash[i - 2] if i >= 2 else 0
    hold.append(max(hold[i - 1], prev_cash - prices[i]))
    cash.append(max(cash[i - 1], hold[i - 1] + prices[i]))
print("hold:", hold)
print("cash:", cash)`,
          expectedOutput: "hold: [-1, -1, -1, 1, 1]\ncash: [0, 1, 2, 2, 3]",
        },
      ],
    },
    {
      heading: "The cooldown lives in one transition",
      text: `The transitions: to end day \`i\` holding, you either kept yesterday's stock (\`hold[i - 1]\`) or you bought today. Buying today costs \`prices[i]\`, and the money you spend comes from a day when you were not holding — but not yesterday, because yesterday you might have sold, and selling forces a cooldown day. So the buy uses \`cash[i - 2]\`, the balance from two days ago. That single \`i - 2\` is the entire cooldown rule.

To end day \`i\` in cash, you either stayed in cash (\`cash[i - 1]\`) or you sold today: \`hold[i - 1] + prices[i]\`. Selling has no restriction — the cooldown applies to the next buy, not to the sale itself.

The base cases: on day 0, \`hold[0] = -prices[0]\` (you bought) and \`cash[0] = 0\` (you did nothing). The answer is \`cash[-1]\` — you end with no stock, because holding a stock you never sold is money left on the table.`,
      examples: [
        {
          title: "Cooldown, end to end",
          code: String.raw`def max_profit(prices):
    if not prices:
        return 0
    hold = -prices[0]
    cash = 0
    prev_cash = 0
    for price in prices[1:]:
        hold, prev_cash, cash = (
            max(hold, prev_cash - price),
            cash,
            max(cash, hold + price),
        )
    return cash

print(max_profit([1, 2, 3, 0, 2]))
print(max_profit([1]))
print(max_profit([1, 2, 4]))`,
          expectedOutput: "3\n0\n3",
        },
      ],
    },
    {
      heading: "Three variables replace two arrays",
      text: `Only yesterday's values are needed, so the two arrays collapse into three variables: \`hold\`, \`cash\`, and \`prev_cash\` — the cash balance from two days ago, which is what a buy today must draw on. Each day, compute the new hold from \`prev_cash\`, compute the new cash from the old hold, then shift: yesterday's cash becomes \`prev_cash\` for tomorrow.

The update order is the trap. The new cash must be computed from the OLD hold, and the new hold from the OLD prev_cash — so all three assignments happen from the old values at once (a tuple assignment in Python does this naturally). Update \`hold\` first and then use it to compute \`cash\`, and you have silently allowed buying and selling on the same day. That order bug is the same family as today's bug hunt: using yesterday's cash instead of the cash from two days ago erases the cooldown entirely.

The same machine, with different transitions, solves stocks with a fee (subtract the fee on sell), stocks with at most k transactions (add a transaction count to the state), and stocks with no cooldown at all (buy from \`cash[i - 1]\`).`,
      examples: [
        {
          title: "No cooldown, for comparison",
          code: String.raw`# Without a cooldown, buying uses yesterday's cash.
# [1, 2, 3, 0, 2] then earns 4: buy 1 sell 3, buy 0 sell 2,
# plus the extra day — the cooldown costs exactly 1 here.
def max_profit_no_cooldown(prices):
    hold = -prices[0] if prices else 0
    cash = 0
    for price in prices[1:]:
        hold, cash = max(hold, cash - price), max(cash, hold + price)
    return cash

print(max_profit_no_cooldown([1, 2, 3, 0, 2]))`,
          expectedOutput: "4",
        },
      ],
    },
  ],
  challenge: {
    title: "Best time to buy and sell with cooldown",
    prompt: `Implement \`max_profit(prices)\`. Buy and sell any number of times, but after selling you must wait one day before buying again. Return the maximum profit. An empty list or a single price earns 0.`,
    starter: String.raw`def max_profit(prices):
    """Return the max profit with a one-day cooldown after each sale."""
    raise NotImplementedError("max_profit is not implemented yet")
`,
    solution: String.raw`def max_profit(prices):
    """Return the max profit with a one-day cooldown after each sale."""
    if not prices:
        return 0
    hold = -prices[0]
    cash = 0
    prev_cash = 0
    for price in prices[1:]:
        hold, prev_cash, cash = (
            max(hold, prev_cash - price),
            cash,
            max(cash, hold + price),
        )
    return cash
`,
    tests: String.raw`def test_classic():
    assert max_profit([1, 2, 3, 0, 2]) == 3


def test_single():
    assert max_profit([1]) == 0


def test_empty():
    assert max_profit([]) == 0


def test_rising():
    assert max_profit([1, 2, 4]) == 3


def test_two_trades():
    assert max_profit([6, 1, 3, 2, 4, 7]) == 6


def test_falling():
    assert max_profit([5, 4, 3, 2, 1]) == 0


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("single price", test_single),
        ("empty list", test_empty),
        ("rising prices", test_rising),
        ("two trades", test_two_trades),
        ("falling prices", test_falling),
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
      "Two states per day: hold[i] (best balance ending with a stock) and cash[i] (best balance ending without one).",
      "Buying today must use the cash from two days ago — yesterday might have been a sale, and sales force a cooldown day.",
      "Minimal fix: hold = max(hold, prev_cash - price), cash = max(cash, hold + price), shifting prev_cash = old cash each day; start hold = -prices[0], cash = 0, prev_cash = 0.",
    ],
  },
  bugHunt: {
    title: "The cooldown that never happens",
    prompt: `This stock trader buys from yesterday's cash instead of the cash from two days ago, so the cooldown day is ignored and it trades too often. The tests below pin down the behaviour. Find the bug and fix it — one index is wrong.`,
    starter: String.raw`def max_profit(prices):
    if not prices:
        return 0
    hold = -prices[0]
    cash = 0
    prev_cash = 0
    for price in prices[1:]:
        hold, prev_cash, cash = (
            max(hold, cash - price),
            cash,
            max(cash, hold + price),
        )
    return cash
`,
    solution: String.raw`def max_profit(prices):
    if not prices:
        return 0
    hold = -prices[0]
    cash = 0
    prev_cash = 0
    for price in prices[1:]:
        hold, prev_cash, cash = (
            max(hold, prev_cash - price),
            cash,
            max(cash, hold + price),
        )
    return cash
`,
    tests: String.raw`def test_classic():
    assert max_profit([1, 2, 3, 0, 2]) == 3


def test_rising():
    assert max_profit([1, 2, 4]) == 3


def test_two_trades():
    assert max_profit([6, 1, 3, 2, 4, 7]) == 6


def test_falling():
    assert max_profit([5, 4, 3, 2, 1]) == 0


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("rising prices", test_rising),
        ("two trades", test_two_trades),
        ("falling prices", test_falling),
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
      "Trace it on [1, 2, 3, 0, 2]: the buggy version earns 4. Which trade does the cooldown forbid?",
      "After a sale, the next buy cannot use yesterday's money — it has to wait a day.",
      "Minimal fix: in the hold update, buy from prev_cash (the cash from two days ago), not from cash.",
    ],
  },
  quiz: [
    {
      question: "In stocks with cooldown, what are the two states?",
      options: [
        "Buy and sell",
        "Hold (own a stock) and cash (own no stock)",
        "Rising and falling",
        "First day and last day",
      ],
      answer: 1,
      explain: "hold[i] is the best balance ending the day with a stock; cash[i] is the best balance ending without one. Every transition moves between them.",
    },
    {
      question: "Why does buying today use cash[i - 2] instead of cash[i - 1]?",
      options: [
        "It is an off-by-one error",
        "Yesterday might have been a sale, and a sale forces a one-day cooldown before the next buy",
        "Prices are always lower two days ago",
        "It makes the code run faster",
      ],
      answer: 1,
      explain: "cash[i - 1] could be the balance right after a sale. Using cash[i - 2] guarantees a full cooldown day has passed since any sale.",
    },
    {
      question: "What is the max profit on [1, 2, 3, 0, 2] with cooldown?",
      options: ["2", "3", "4", "5"],
      answer: 1,
      explain: "Buy at 1, sell at 2 (+1), wait out the cooldown day, buy at 0, sell at 2 (+2) = 3. Selling at 3 instead looks better (+2) but then the cooldown eats the cheap buy at 0.",
    },
    {
      question: "Why must hold and cash be updated from the old values at once?",
      options: [
        "Python requires tuple assignment",
        "Using the new hold to compute cash would allow buying and selling on the same day",
        "It saves memory",
        "The loop would not terminate otherwise",
      ],
      answer: 1,
      explain: "If cash is computed from the just-updated hold, the same day's buy feeds the same day's sell — a trade the rules forbid.",
    },
    {
      question: "What does prev_cash hold in the three-variable version?",
      options: [
        "Yesterday's hold balance",
        "The cash balance from two days ago, which a buy today must draw on",
        "The total profit so far",
        "The price from two days ago",
      ],
      answer: 1,
      explain: "prev_cash is cash[i - 2]: the last balance that is certainly not from a sale yesterday, so it is the only money a buy today may spend.",
    },
  ],
};
