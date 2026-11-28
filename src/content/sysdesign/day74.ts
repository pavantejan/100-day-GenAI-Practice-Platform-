import type { DayContent } from "../types";

/**
 * Day 74 — Cost engineering.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday74: DayContent = {
  day: 74,
  phase: 4,
  kind: "content",
  title: "Cost engineering",
  concept: "Model router, cheap-first, FinOps for systems",
  minutes: 80,
  sections: [
    {
      heading: "Cheap-first routing",
      text: `Not every request needs the biggest model, the fastest instance, or the hottest storage. Cost engineering is routing each unit of work to the cheapest resource that can handle it: simple questions to a small model, hard ones to a large one; hot data on fast storage, cold data on cheap storage. The router is a table — task complexity against resource capability and price — and the rule is 'cheapest that qualifies'.

The same shape applies beyond models: a model router, a storage tier router, an instance-type router. The pattern is the decision, not the domain.`,
      examples: [
        {
          title: "Cheapest that qualifies",
          code: String.raw`models = [("small", 3, 0.10), ("medium", 7, 0.50), ("large", 10, 2.00)]
# (name, max complexity, $ per 1k tokens)
def route(complexity):
    for name, max_c, price in models:
        if complexity <= max_c:
            return name, price
    return None, None

print("complexity 2 ->", route(2))
print("complexity 8 ->", route(8))`,
          expectedOutput: "complexity 2 -> ('small', 0.1)\ncomplexity 8 -> ('large', 2.0)",
        },
      ],
    },
    {
      heading: "Measure before you optimise",
      text: `FinOps starts with attribution: which service, which feature, which customer is spending the money. Without attribution, cost cutting is guesswork — and it usually cuts the thing users love and keeps the idle resource nobody uses. Tag everything, aggregate by tag, and look at the top five lines before touching anything.

The second step is the shape of the spend: idle capacity (paying for servers at 10% utilisation), over-provisioned tiers (a large model for a trivial task), and waste (logs kept forever, snapshots nobody restores). Each has a different fix, and the fix for idle capacity is rightsizing, not a cheaper price.`,
      examples: [
        {
          title: "Attribution first: where does the money go?",
          code: String.raw`spend = {"llm calls": 520, "idle compute": 310, "storage": 90, "egress": 80}
total = sum(spend.values())
for name, cost in sorted(spend.items(), key=lambda kv: -kv[1]):
    print(name, "$" + str(cost), "(" + str(round(cost / total * 100)) + "% of total)")`,
          expectedOutput: "llm calls $520 (52% of total)\nidle compute $310 (31% of total)\nstorage $90 (9% of total)\negress $80 (8% of total)",
        },
      ],
    },
    {
      heading: "Guardrails, not heroics",
      text: `Cost control is guardrails: budgets with alerts at 50%, 80% and 100%, per-service quotas, and a kill switch for a runaway job. A budget that alerts at 100% is a post-mortem; a budget that alerts at 50% is a conversation. And the cheapest incident is the one that never happens: a per-tenant spend cap stops one customer's bug from becoming everyone's bill.

> Why it matters in production: cost is a design constraint, like latency. The interview answer is the router, the attribution, and the guardrail — in that order — and the numbers from a real bill, not a slogan.`,
      examples: [
        {
          title: "A budget that alerts early",
          code: String.raw`budget, spent = 1000, 520
print("spent:", spent / budget, "of budget")
print("alert at 50%:", spent / budget >= 0.5)`,
          expectedOutput: "spent: 0.52 of budget\nalert at 50%: True",
        },
      ],
    },
  ],
  challenge: {
    title: "Cheap-first model router and cost estimate",
    prompt: `Implement \`route_task(complexity, models)\`: \`models\` is a list of \`(name, max_complexity, cost_per_1k)\` sorted cheapest first; return the name of the first model whose \`max_complexity >= complexity\`, or raise ValueError when none can handle it. Implement \`estimate_cost(tasks, models)\`: \`tasks\` is a list of \`(complexity, tokens)\`; route each task, sum \`tokens / 1000 * cost_per_1k\`, and return the total rounded to 2 decimals.`,
    starter: String.raw`def route_task(complexity, models):
    """Cheapest model that can handle the complexity.
    Raises ValueError when none can."""
    raise NotImplementedError("route_task is not implemented yet")


def estimate_cost(tasks, models):
    """Total cost of routing all tasks, rounded to 2 decimals."""
    raise NotImplementedError("estimate_cost is not implemented yet")
`,
    solution: String.raw`def route_task(complexity, models):
    """Cheapest model that can handle the complexity.
    Raises ValueError when none can."""
    for name, max_complexity, _ in models:
        if complexity <= max_complexity:
            return name
    raise ValueError(f"no model handles complexity {complexity}")


def estimate_cost(tasks, models):
    """Total cost of routing all tasks, rounded to 2 decimals."""
    prices = {name: cost for name, _, cost in models}
    total = 0.0
    for complexity, tokens in tasks:
        name = route_task(complexity, models)
        total += tokens / 1000 * prices[name]
    return round(total, 2)
`,
    tests: String.raw`def models():
    return [("small", 3, 0.10), ("medium", 7, 0.50), ("large", 10, 2.00)]


def test_cheap_first():
    assert route_task(2, models()) == "small"
    assert route_task(5, models()) == "medium"
    assert route_task(9, models()) == "large"


def test_boundary():
    assert route_task(3, models()) == "small"
    assert route_task(7, models()) == "medium"
    assert route_task(10, models()) == "large"


def test_too_hard():
    try:
        route_task(11, models())
    except ValueError:
        pass
    else:
        raise AssertionError("should have raised ValueError")


def test_estimate():
    tasks = [(2, 1000), (5, 2000), (9, 500)]
    # small: 1 * 0.10; medium: 2 * 0.50; large: 0.5 * 2.00
    assert estimate_cost(tasks, models()) == 2.10


def test_estimate_empty():
    assert estimate_cost([], models()) == 0.0


def _run_tests():
    tests = [
        ("cheap first", test_cheap_first),
        ("boundary complexity", test_boundary),
        ("too hard raises", test_too_hard),
        ("estimate cost", test_estimate),
        ("empty estimate", test_estimate_empty),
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
      "The models are sorted cheapest first, so the first one that qualifies is the cheapest that qualifies.",
      "A task at exactly a model's max complexity qualifies \u2014 the boundary is inclusive.",
      "Minimal fix: return the first model with max_complexity >= complexity, else raise ValueError; estimate sums tokens / 1000 * the routed model's price, rounded to 2 decimals.",
    ],
  },
  bugHunt: {
    title: "The router that sent everything to the large model",
    prompt: `The LLM bill tripled in a week: simple questions were going to the large model. The \`route_task\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def route_task(complexity, models):
    for name, max_complexity, _ in models:
        if complexity <= max_complexity:
            return models[-1][0]
    raise ValueError(f"no model handles complexity {complexity}")
`,
    solution: String.raw`def route_task(complexity, models):
    for name, max_complexity, _ in models:
        if complexity <= max_complexity:
            return name
    raise ValueError(f"no model handles complexity {complexity}")
`,
    tests: String.raw`def models():
    return [("small", 3, 0.10), ("medium", 7, 0.50), ("large", 10, 2.00)]


def test_simple_goes_small():
    assert route_task(2, models()) == "small"


def test_medium_goes_medium():
    assert route_task(5, models()) == "medium"


def test_hard_goes_large():
    assert route_task(9, models()) == "large"


def _run_tests():
    tests = [
        ("simple goes small", test_simple_goes_small),
        ("medium goes medium", test_medium_goes_medium),
        ("hard goes large", test_hard_goes_large),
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
      "The loop finds the right model and then ignores it. What does it return instead?",
      "The buggy version returns models[-1][0] \u2014 the last, most expensive model \u2014 whatever the loop matched.",
      "Minimal fix: return the matched model's name, not the last model's.",
    ],
  },
  quiz: [
    {
      question: "What is cheap-first routing?",
      options: [
        "Always using the cheapest resource",
        "Routing each unit of work to the cheapest resource that can handle it \u2014 simple questions to a small model, hard ones to a large one",
        "Using the cheapest resource for everything",
        "Cutting costs by removing features",
      ],
      answer: 1,
      explain: "The rule is 'cheapest that qualifies'. Always-cheapest fails the hard tasks; always-largest wastes money on the easy ones.",
    },
    {
      question: "Why must FinOps start with attribution?",
      options: [
        "To make reports",
        "Without knowing which service, feature or customer spends the money, cost cutting is guesswork \u2014 and it usually cuts the wrong thing",
        "To satisfy auditors",
        "To set budgets",
      ],
      answer: 1,
      explain: "Tag everything and aggregate by tag. The top five lines of spend tell you where to look; without them you cut the thing users love and keep the idle resource.",
    },
    {
      question: "A task has complexity exactly equal to the small model's max. Which model should it go to?",
      options: [
        "The medium model \u2014 the boundary is exclusive",
        "The small model \u2014 the boundary is inclusive, it can handle it",
        "The large model, to be safe",
        "None \u2014 it should be rejected",
      ],
      answer: 1,
      explain: "max_complexity is the largest complexity the model handles, so equality qualifies. Sending it up a tier wastes money for no benefit.",
    },
    {
      question: "What is the difference between rightsizing and a cheaper price?",
      options: [
        "There is none",
        "Rightsizing removes idle capacity you do not need; a cheaper price pays less for capacity you still do not need",
        "Rightsizing is slower",
        "A cheaper price is always better",
      ],
      answer: 1,
      explain: "Idle capacity at 10% utilisation is waste whatever the price. The fix is fewer or smaller resources, not a discount on the waste.",
    },
    {
      question: "Why should a budget alert at 50%, not only at 100%?",
      options: [
        "To send more emails",
        "A 100% alert is a post-mortem; a 50% alert is a conversation while there is still time to act",
        "Budgets cannot alert at 100%",
        "50% is the legal limit",
      ],
      answer: 1,
      explain: "Guardrails work when they fire early. By 100% the money is spent; at 50% the team can still change the trajectory.",
    },
  ],
};
