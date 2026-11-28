import type { DayContent } from "./types";

/**
 * Day 55 — Cost control in agents.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day55: DayContent = {
  day: 55,
  phase: 3,
  kind: "content",
  title: "Cost control in agents",
  concept: "Per-run token budget with graceful degradation",
  minutes: 80,
  sections: [
    {
      heading: "Every step has a price",
      text: `A single model call is cheap. An agent run is not: ten rounds of reasoning, each with a growing scratchpad, each calling tools that return long documents — the token count compounds, and so does the bill. A run that costs a cent when it works costs a dollar when it loops, and the loop is the common case.

So an agent needs a **token budget**: a maximum number of tokens per run, counted before each step, not after. Before the model is called, the loop asks "can I afford this step?" If not, the run degrades or stops. A budget checked after the call is a receipt, not a control.

Count both sides. Input tokens (the prompt, the scratchpad, the tool results) usually dwarf output tokens in an agent run, because the scratchpad grows every round. A budget that counts only outputs will happily approve a run whose prompt alone blows the limit.`,
      examples: [
        {
          title: "Count tokens before the call, not after",
          code: String.raw`def count_tokens(text):
    # Rough estimate: one token is about 4 characters.
    return max(1, len(text) // 4)


prompt = "Summarise the history of Paris in one paragraph."
print(count_tokens(prompt))
print(count_tokens("hi"))`,
          expectedOutput: "12\n1",
        },
        {
          title: "A budget that refuses an unaffordable step",
          code: String.raw`class Budget:
    def __init__(self, limit):
        self.limit = limit
        self.used = 0

    def charge(self, n):
        if self.used + n > self.limit:
            return False
        self.used += n
        return True


budget = Budget(100)
print(budget.charge(60))
print(budget.charge(50))
print("used:", budget.used)`,
          expectedOutput: "True\nFalse\nused: 60",
        },
      ],
    },
    {
      heading: "Graceful degradation, not a crash",
      text: `Hitting the budget should not kill the run with an error. It should **degrade**: do the cheaper version of the remaining work. A research agent that cannot afford full documents fetches summaries instead. An agent that cannot afford another reasoning round answers from what it has, and says so.

Degradation is a ladder, decided in advance. Full step: input plus full output. Degraded step: input plus a short output, or a summarised input. Skipped step: nothing at all, with the result marked as partial. Each rung costs less than the one above, and the run keeps producing value at every rung.

The rule that makes degradation work: decide the rung **before** spending. Check the full cost first; if it does not fit, check the degraded cost; if that does not fit either, skip. Never spend first and apologise after.`,
      examples: [
        {
          title: "Full, degraded, or skipped — decided before spending",
          code: String.raw`class Budget:
    def __init__(self, limit):
        self.limit = limit
        self.used = 0

    def charge(self, n):
        if self.used + n > self.limit:
            return False
        self.used += n
        return True


def plan_step(budget, full_cost, degraded_cost):
    if budget.charge(full_cost):
        return "full"
    if budget.charge(degraded_cost):
        return "degraded"
    return "skipped"


budget = Budget(100)
print(plan_step(budget, 60, 30))
print(plan_step(budget, 60, 30))
print(plan_step(budget, 60, 30))
print("used:", budget.used)`,
          expectedOutput: "full\ndegraded\nskipped\nused: 90",
        },
      ],
    },
    {
      heading: "Why it matters in production",
      text: `Cost control is what separates an agent you can afford to run from a demo that bankrupts you at scale. A thousand users times a looping agent times no budget is the kind of bill that ends a project. A per-run budget with degradation turns that into a predictable number: at most N tokens per run, and a partial answer when the budget runs out.

It also changes how you design the agent. When every step has a price, you start asking which steps earn their tokens: is the fifth reasoning round worth more than a second search? The budget makes those trade-offs explicit, in numbers, instead of vibes.

> Why it matters in production: count input and output tokens, check before spending, degrade instead of crashing, and log the spend per run. A run that costs too much is a bug — and the budget is the test that catches it.`,
      examples: [
        {
          title: "The bill for a run, in one line",
          code: String.raw`INPUT_PRICE = 0.001
OUTPUT_PRICE = 0.002
input_tokens = 800
output_tokens = 200
cost = input_tokens * INPUT_PRICE + output_tokens * OUTPUT_PRICE
print("run cost: $" + str(round(cost, 2)))`,
          expectedOutput: "run cost: $1.2",
        },
      ],
    },
  ],
  challenge: {
    title: "Build a per-run token budget with graceful degradation",
    prompt: `Implement \`Budget\` and \`run_steps\` below. \`Budget(limit)\` tracks spend: \`charge(n)\` returns True and spends n tokens only when the spend fits within the limit, otherwise returns False and spends nothing. \`run_steps(steps, budget)\` runs each step dict {"name", "input_tokens", "output_tokens", "degraded_output_tokens"}: try the full cost (input + output) first, then the degraded cost (input + degraded output), else skip the step. Return a list of {"name": ..., "status": "full" | "degraded" | "skipped"} and never let the budget go over its limit.`,
    starter: String.raw`class Budget:
    """Per-run token budget."""

    def __init__(self, limit):
        self.limit = limit
        self.used = 0

    def charge(self, n):
        """Spend n tokens if they fit; return True. Else spend nothing, return False."""
        raise NotImplementedError("Budget.charge is not implemented yet")

    @property
    def remaining(self):
        raise NotImplementedError("Budget.remaining is not implemented yet")


def run_steps(steps, budget):
    """Run steps under a budget with graceful degradation.

    Each step: {"name", "input_tokens", "output_tokens", "degraded_output_tokens"}.
    Returns [{"name": ..., "status": "full" | "degraded" | "skipped"}].
    """
    raise NotImplementedError("run_steps is not implemented yet")
`,
    solution: String.raw`class Budget:
    """Per-run token budget."""

    def __init__(self, limit):
        self.limit = limit
        self.used = 0

    def charge(self, n):
        """Spend n tokens if they fit; return True. Else spend nothing, return False."""
        if self.used + n > self.limit:
            return False
        self.used += n
        return True

    @property
    def remaining(self):
        return self.limit - self.used


def run_steps(steps, budget):
    """Run steps under a budget with graceful degradation.

    Each step: {"name", "input_tokens", "output_tokens", "degraded_output_tokens"}.
    Returns [{"name": ..., "status": "full" | "degraded" | "skipped"}].
    """
    results = []
    for step in steps:
        full = step["input_tokens"] + step["output_tokens"]
        degraded = step["input_tokens"] + step["degraded_output_tokens"]
        if budget.charge(full):
            results.append({"name": step["name"], "status": "full"})
        elif budget.charge(degraded):
            results.append({"name": step["name"], "status": "degraded"})
        else:
            results.append({"name": step["name"], "status": "skipped"})
    return results
`,
    tests: String.raw`def test_charge_fits_and_refuses():
    budget = Budget(100)
    assert budget.charge(60) is True
    assert budget.used == 60
    assert budget.remaining == 40
    assert budget.charge(50) is False
    assert budget.used == 60


def test_all_steps_full():
    budget = Budget(1000)
    steps = [
        {"name": "search", "input_tokens": 50, "output_tokens": 20, "degraded_output_tokens": 5},
        {"name": "generate", "input_tokens": 100, "output_tokens": 50, "degraded_output_tokens": 10},
    ]
    results = run_steps(steps, budget)
    assert [r["status"] for r in results] == ["full", "full"]
    assert budget.used == 220


def test_degradation_when_tight():
    budget = Budget(100)
    steps = [
        {"name": "search", "input_tokens": 60, "output_tokens": 50, "degraded_output_tokens": 20},
    ]
    results = run_steps(steps, budget)
    assert results == [{"name": "search", "status": "degraded"}]
    assert budget.used == 80


def test_skip_when_nothing_fits():
    budget = Budget(50)
    steps = [
        {"name": "search", "input_tokens": 60, "output_tokens": 50, "degraded_output_tokens": 20},
    ]
    results = run_steps(steps, budget)
    assert results == [{"name": "search", "status": "skipped"}]
    assert budget.used == 0


def test_mixed_run_never_exceeds_limit():
    budget = Budget(150)
    steps = [
        {"name": "s1", "input_tokens": 50, "output_tokens": 40, "degraded_output_tokens": 10},
        {"name": "s2", "input_tokens": 50, "output_tokens": 40, "degraded_output_tokens": 10},
        {"name": "s3", "input_tokens": 50, "output_tokens": 40, "degraded_output_tokens": 10},
    ]
    results = run_steps(steps, budget)
    assert [r["status"] for r in results] == ["full", "degraded", "skipped"]
    assert budget.used <= 150


def _run_tests():
    tests = [
        ("charge fits and refuses", test_charge_fits_and_refuses),
        ("all steps full when budget is large", test_all_steps_full),
        ("degradation when budget is tight", test_degradation_when_tight),
        ("skip when nothing fits", test_skip_when_nothing_fits),
        ("mixed run never exceeds limit", test_mixed_run_never_exceeds_limit),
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
      "charge checks used + n against the limit before spending: if it fits, add and return True; otherwise return False without touching used.",
      "run_steps tries the full cost first, then the degraded cost, then skips — each attempt goes through charge, so the budget can never be exceeded.",
      "Minimal fix: charge returns False when used + n > limit; run_steps computes full = input + output and degraded = input + degraded output, charging each in turn.",
    ],
  },
  bugHunt: {
    title: "The budget that only counts outputs",
    prompt: `This cost control looks right — the runs stay under budget in the tests — but in production the bill is nearly double the budget. The charge counts only the output tokens of each step, so the input tokens (the prompt, the scratchpad, the tool results) are free. The tests below pin down the behaviour. Only the cost computation in \`run_steps\` is wrong; the Budget class itself is fine.`,
    starter: String.raw`class Budget:
    def __init__(self, limit):
        self.limit = limit
        self.used = 0

    def charge(self, n):
        if self.used + n > self.limit:
            return False
        self.used += n
        return True

    @property
    def remaining(self):
        return self.limit - self.used


def run_steps(steps, budget):
    results = []
    for step in steps:
        full = step["output_tokens"]
        degraded = step["degraded_output_tokens"]
        if budget.charge(full):
            results.append({"name": step["name"], "status": "full"})
        elif budget.charge(degraded):
            results.append({"name": step["name"], "status": "degraded"})
        else:
            results.append({"name": step["name"], "status": "skipped"})
    return results
`,
    solution: String.raw`class Budget:
    def __init__(self, limit):
        self.limit = limit
        self.used = 0

    def charge(self, n):
        if self.used + n > self.limit:
            return False
        self.used += n
        return True

    @property
    def remaining(self):
        return self.limit - self.used


def run_steps(steps, budget):
    results = []
    for step in steps:
        full = step["input_tokens"] + step["output_tokens"]
        degraded = step["input_tokens"] + step["degraded_output_tokens"]
        if budget.charge(full):
            results.append({"name": step["name"], "status": "full"})
        elif budget.charge(degraded):
            results.append({"name": step["name"], "status": "degraded"})
        else:
            results.append({"name": step["name"], "status": "skipped"})
    return results
`,
    tests: String.raw`def test_input_tokens_count_toward_budget():
    budget = Budget(100)
    steps = [
        {"name": "search", "input_tokens": 60, "output_tokens": 50, "degraded_output_tokens": 20},
    ]
    results = run_steps(steps, budget)
    assert results == [{"name": "search", "status": "degraded"}]
    assert budget.used == 80


def test_real_spend_is_tracked():
    budget = Budget(1000)
    steps = [
        {"name": "search", "input_tokens": 50, "output_tokens": 20, "degraded_output_tokens": 5},
        {"name": "generate", "input_tokens": 100, "output_tokens": 50, "degraded_output_tokens": 10},
    ]
    run_steps(steps, budget)
    assert budget.used == 220


def test_budget_never_exceeded_by_inputs():
    budget = Budget(100)
    steps = [
        {"name": "s1", "input_tokens": 60, "output_tokens": 10, "degraded_output_tokens": 5},
        {"name": "s2", "input_tokens": 60, "output_tokens": 10, "degraded_output_tokens": 5},
    ]
    run_steps(steps, budget)
    assert budget.used <= 100


def _run_tests():
    tests = [
        ("input tokens count toward budget", test_input_tokens_count_toward_budget),
        ("real spend is tracked", test_real_spend_is_tracked),
        ("budget never exceeded by inputs", test_budget_never_exceeded_by_inputs),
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
      "A step with 60 input tokens and 50 output tokens costs 110 in total, but the buggy run calls it 'full' under a budget of 100. What is it charging?",
      "The bug is in run_steps: full and degraded count only the output tokens, so the input tokens — usually the larger half — are never charged.",
      "Minimal fix: full = input_tokens + output_tokens and degraded = input_tokens + degraded_output_tokens.",
    ],
  },
  quiz: [
    {
      question: "Why must a token budget be checked before the model call, not after?",
      options: [
        "It is faster",
        "A check after the call is a receipt, not a control — the tokens are already spent",
        "The model needs the budget in the prompt",
        "It saves output tokens",
      ],
      answer: 1,
      explain: "Once the call has run, the tokens are spent. Only a pre-check can prevent the spend.",
    },
    {
      question: "Why must input tokens count toward the budget?",
      options: [
        "They are more expensive than outputs",
        "In agent runs the prompt, scratchpad and tool results usually dwarf the outputs",
        "They are harder to count",
        "They do not count — only outputs matter",
      ],
      answer: 1,
      explain: "Input tokens — prompt plus growing scratchpad plus tool results — are usually the larger half of an agent run's cost.",
    },
    {
      question: "What is graceful degradation?",
      options: [
        "Crashing with a clear error when the budget runs out",
        "Doing the cheaper version of the remaining work — summaries instead of full documents, short answers instead of long ones",
        "Asking the user for more budget",
        "Switching to a bigger model",
      ],
      answer: 1,
      explain: "Degradation keeps producing value at a lower cost rung instead of failing outright.",
    },
    {
      question: "A run's bill is nearly double its token budget. What is the most likely bug?",
      options: [
        "The model is too expensive",
        "The budget charges only output tokens and never counts the inputs",
        "The budget limit is too low",
        "The run has too many steps",
      ],
      answer: 1,
      explain: "Charging outputs only leaves the input tokens — prompt, scratchpad, tool results — uncounted, so the real spend doubles the budget.",
    },
    {
      question: "What is the right order of rungs when a step does not fit the budget?",
      options: [
        "Skip it immediately",
        "Try full, then degraded, then skip — each checked against the budget before spending",
        "Try degraded first, then full",
        "Spend anyway and log the overrun",
      ],
      answer: 1,
      explain: "Full, then degraded, then skipped — each rung checked before spending, so the budget is never exceeded.",
    },
  ],
};
