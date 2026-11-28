import type { DayContent } from "../types";

/**
 * GenAI Interview Day 28 — Tool-call loops and runaway agents.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday28: DayContent = {
  day: 28,
  phase: 2,
  kind: "content",
  title: "Tool-call loops and runaway agents",
  concept: "Budgets that stop the loop",
  minutes: 80,
  sections: [
    {
      heading: "The incident: the agent has been running for 40 minutes",
      text: `The alert is a cost spike with a single session id attached: one agent run has made 400 tool calls in 40 minutes and is still going. The user asked a simple question; the agent is stuck in a loop, calling the same search with the same arguments, getting the same result, and reasoning its way to the same next step.

The triage write-up: what happened (an agent looped on one tool call), the evidence (the trace — the same tool and arguments repeating, the step count, the token spend), the suspected layer (the loop has no progress check — it never asks "am I closer than I was three steps ago?"), the mitigation (kill the run, refund the tokens, apologise to the user), the fix and its proof.

A loop is diagnosable from the trace alone: the same (tool, arguments) pair appearing three times in a row is a loop, not a strategy. The agent is not learning from the observation — either the observation is not being fed back, or the reasoning step ignores it. Either way, the run should have stopped itself long before a human noticed.`,
      examples: [
        {
          title: "The same call, three times, is a loop",
          code: String.raw`TRACE = [("search", "buffet hours"), ("search", "buffet hours"), ("search", "buffet hours")]
same = TRACE[0] == TRACE[1] == TRACE[2]
print("trace:", TRACE)
print("loop detected:", same)`,
          expectedOutput: "trace: [('search', 'buffet hours'), ('search', 'buffet hours'), ('search', 'buffet hours')]\nloop detected: True",
        }
      ],
    },
    {
      heading: "Budgets that stop the loop",
      text: `Three budgets, all enforced by code, not by hope. A **step budget** — max steps per run, after which the agent must answer with what it has or say it cannot. A **cost budget** — max tokens or dollars per run, so a loop burns a bounded amount. And a **progress budget** — the loop detector: the same tool with the same arguments three times in a row, or no new information in three steps, ends the run.

The fix is the progress check the loop was missing: after each observation, compare it with the previous ones. If nothing new arrived, the agent must change strategy — try a different tool, ask the user a clarifying question, or stop and report. An agent that cannot say "I am stuck" will keep spending until something external stops it.

The proof is a test, not a demo: a loop-inducing trace fed to the guard, showing the run stops at the third repeat; and a cost report showing the worst-case run is bounded. The incident's cost is the lesson's price tag — quote it in the post-mortem, because a number is what gets the budget approved.`,
      examples: [
        {
          title: "Three budgets, enforced by code",
          code: String.raw`BUDGETS = {"max_steps": 10, "max_cost_usd": 0.50, "max_repeats": 3}
print("step budget:", BUDGETS["max_steps"])
print("cost budget: $", BUDGETS["max_cost_usd"])
print("repeat budget:", BUDGETS["max_repeats"], "identical calls, then stop")`,
          expectedOutput: "step budget: 10\ncost budget: $ 0.5\nrepeat budget: 3 identical calls, then stop",
        }
      ],
    },
    {
      heading: "The common wrong moves",
      text: `Three moves that make it worse:

- **"Give the agent more steps."** More steps is more loop. A stuck agent with 100 steps spends ten times what a stuck agent with 10 steps spends, and learns nothing extra.
- **"The model will figure it out."** The model is the thing that is stuck. The loop detector is code, outside the model, because the model cannot be trusted to notice its own repetition.
- **"It was a weird question."** The question was simple; the loop was structural. Blaming the question hides the missing progress check, and the next simple question will loop the same way.

> Why it matters in production: an agent without budgets is a runaway process with a credit card. The step budget, the cost budget and the loop detector are the design — the model is just the engine inside it.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Agent loop guard with budgets",
    prompt: `Implement \`detect_loop(trace, max_repeats=3)\` and \`run_guarded(calls, max_steps=10)\`. \`trace\`/\`calls\` are lists of (tool, args) pairs. \`detect_loop\` returns True when the same pair appears \`max_repeats\` times consecutively anywhere in the trace. \`run_guarded\` simulates the run: process calls in order, stopping early with ("loop_detected", n) when a loop is detected at step n, or ("budget_exhausted", max_steps) when calls remain after max_steps steps, or ("completed", n) when all calls finish within budget. n is the number of calls processed. 30-minute timebox. Triage write-up: (1) what happened, in one sentence; (2) the evidence — the numbers and the trace; (3) the suspected layer; (4) the immediate mitigation; (5) the fix and how you will prove it. Write the triage before you touch any code.`,
    starter: String.raw`def detect_loop(trace, max_repeats=3):
    """True when the same (tool, args) repeats max_repeats times in a row."""
    raise NotImplementedError("detect_loop is not implemented yet")


def run_guarded(calls, max_steps=10):
    """Simulate a guarded run. Returns (status, calls_processed)."""
    raise NotImplementedError("run_guarded is not implemented yet")
`,
    solution: String.raw`def detect_loop(trace, max_repeats=3):
    """True when the same (tool, args) repeats max_repeats times in a row."""
    if max_repeats <= 1:
        return len(trace) > 0
    run = 1
    for i in range(1, len(trace)):
        if trace[i] == trace[i - 1]:
            run += 1
            if run >= max_repeats:
                return True
        else:
            run = 1
    return False


def run_guarded(calls, max_steps=10):
    """Simulate a guarded run. Returns (status, calls_processed)."""
    processed = 0
    for call in calls:
        if processed >= max_steps:
            return ("budget_exhausted", max_steps)
        processed += 1
        if detect_loop(calls[:processed]):
            return ("loop_detected", processed)
    if processed >= max_steps and len(calls) > max_steps:
        return ("budget_exhausted", max_steps)
    return ("completed", processed)
`,
    tests: String.raw`def test_loop():
    trace = [("search", "a"), ("search", "a"), ("search", "a")]
    assert detect_loop(trace) is True
def test_non_consecutive():
    trace = [("search", "a"), ("calc", "1+1"), ("search", "a"), ("calc", "2+2"), ("search", "a")]
    assert detect_loop(trace) is False
def test_two():
    assert detect_loop([("search", "a"), ("search", "a")]) is False
def test_guard_loop():
    calls = [("search", "a"), ("search", "a"), ("search", "a"), ("search", "a")]
    assert run_guarded(calls) == ("loop_detected", 3)
def test_guard_budget():
    calls = [("search", str(i)) for i in range(20)]
    assert run_guarded(calls, max_steps=10) == ("budget_exhausted", 10)
def test_guard_done():
    calls = [("search", "a"), ("calc", "1+1")]
    assert run_guarded(calls) == ("completed", 2)
def _run_tests():
    tests = [
        ("detects three in a row", test_loop),
        ("non-consecutive repeats are fine", test_non_consecutive),
        ("two in a row is not a loop", test_two),
        ("guarded run stops at the loop", test_guard_loop),
        ("guarded run exhausts the budget", test_guard_budget),
        ("guarded run completes", test_guard_done),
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
      "A loop is the same pair consecutively — count the run, and reset it when the call changes.",
      "The guard checks the trace after every call, and the budget before the next one.",
      "Minimal fix: detect_loop tracks the current consecutive run; run_guarded returns loop_detected at the third repeat, budget_exhausted past max_steps, completed otherwise.",
    ],
  },
  bugHunt:   {
    title: "The loop detector that flags honest work",
    prompt: `This detector killed a legitimate run: the agent used the search tool three times for three different questions, and the guard called it a loop. The consecutive logic is right — only what counts as a repeat is wrong. Find the bug and fix it.`,
    starter: String.raw`def detect_loop(trace, max_repeats=3):
    if max_repeats <= 1:
        return len(trace) > 0
    counts = {}
    for call in trace:
        counts[call[0]] = counts.get(call[0], 0) + 1
        if counts[call[0]] >= max_repeats:
            return True
    return False


def run_guarded(calls, max_steps=10):
    processed = 0
    for call in calls:
        if processed >= max_steps:
            return ("budget_exhausted", max_steps)
        processed += 1
        if detect_loop(calls[:processed]):
            return ("loop_detected", processed)
    if processed >= max_steps and len(calls) > max_steps:
        return ("budget_exhausted", max_steps)
    return ("completed", processed)
`,
    solution: String.raw`def detect_loop(trace, max_repeats=3):
    if max_repeats <= 1:
        return len(trace) > 0
    run = 1
    for i in range(1, len(trace)):
        if trace[i] == trace[i - 1]:
            run += 1
            if run >= max_repeats:
                return True
        else:
            run = 1
    return False


def run_guarded(calls, max_steps=10):
    processed = 0
    for call in calls:
        if processed >= max_steps:
            return ("budget_exhausted", max_steps)
        processed += 1
        if detect_loop(calls[:processed]):
            return ("loop_detected", processed)
    if processed >= max_steps and len(calls) > max_steps:
        return ("budget_exhausted", max_steps)
    return ("completed", processed)
`,
    tests: String.raw`def test_different():
    trace = [("search", "a"), ("search", "b"), ("search", "c")]
    assert detect_loop(trace) is False
def test_same():
    trace = [("search", "a"), ("search", "a"), ("search", "a")]
    assert detect_loop(trace) is True
def test_guard():
    calls = [("search", "a"), ("search", "b"), ("search", "c")]
    assert run_guarded(calls) == ("completed", 3)
def _run_tests():
    tests = [
        ("different questions are not a loop", test_different),
        ("same call three times is a loop", test_same),
        ("guarded run completes honest work", test_guard),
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
      "Three searches for three different questions were flagged — what is the detector counting?",
      "It counts total uses of a tool name, not consecutive repeats of the same call.",
      "Minimal fix: track the current consecutive run of the identical (tool, args) pair, resetting when the call changes.",
    ],
  },
  quiz: [
    {
      question: "How do you recognise an agent loop from the trace alone?",
      options: [
        "The run is slow",
        "The same (tool, arguments) pair repeats three times in a row",
        "Many different tools are used",
        "The user asked twice",
      ],
      answer: 1,
      explain: "The same call repeating consecutively is a loop, not a strategy — the agent is not learning from the observation.",
    },
    {
      question: "What three budgets stop a runaway agent?",
      options: [
        "Time, money, patience",
        "Step budget, cost budget, and a progress budget (loop detector)",
        "CPU, memory, disk",
        "Retries, timeouts, caches",
      ],
      answer: 1,
      explain: "Max steps, max tokens/dollars, and a loop detector that ends the run when nothing new arrives. All enforced by code, not by hope.",
    },
    {
      question: "Why is 'give the agent more steps' the wrong fix for a loop?",
      options: [
        "Steps are expensive",
        "More steps is more loop — a stuck agent with 100 steps spends ten times more and learns nothing extra",
        "The model dislikes long runs",
        "Steps are limited by law",
      ],
      answer: 1,
      explain: "The loop is structural, not a shortage of steps. The fix is a progress check, not a bigger budget.",
    },
    {
      question: "Why must the loop detector live outside the model, in code?",
      options: [
        "Models are slow",
        "The model cannot be trusted to notice its own repetition",
        "Code is cheaper",
        "The model has no memory",
      ],
      answer: 1,
      explain: "The model is the thing that is stuck. The detector must be external code that watches the trace and stops the run.",
    },
    {
      question: "How do you prove the loop guard works?",
      options: [
        "Run the agent once",
        "Feed a loop-inducing trace to the guard and show the run stops at the third repeat, with a bounded worst-case cost",
        "Trust the code",
        "Ask the model",
      ],
      answer: 1,
      explain: "Proof is a test: a looping trace stops at the repeat limit, and the worst-case run cost is bounded by the budgets.",
    }
  ],
};
