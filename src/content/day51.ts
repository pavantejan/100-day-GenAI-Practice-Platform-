import type { DayContent } from "./types";

/**
 * Day 51 — Guardrails in agents.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day51: DayContent = {
  day: 51,
  phase: 3,
  kind: "content",
  title: "Guardrails in agents",
  concept: "Step budget and allowlisted tools",
  minutes: 80,
  sections: [
    {
      heading: "Guardrails are the agent's cage",
      text: `An agent without guardrails is a model with a credit card: it can do anything it can describe, including the things you never intended. Guardrails are the rules the agent cannot break, enforced by your code — not by asking the model nicely.

Two guardrails cover most failures. A **step budget** caps how many actions the agent may take in one run: when the budget is gone, the run stops, finished or not. An **allowlist** names the tools the agent may call: anything else is refused before it executes, whatever the model asked for.

Both are enforced outside the model. The model may request a hundredth step or a disallowed tool; the loop says no. That is the whole point — a guardrail the model can talk its way past is not a guardrail.`,
      examples: [
        {
          title: "An allowlist refuses unknown tools",
          code: String.raw`ALLOWED = ["search", "calculator"]


def call_tool(name, args):
    if name not in ALLOWED:
        return {"error": "tool not allowed: " + name}
    return {"result": "ran " + name}


print(call_tool("search", {}))
print(call_tool("delete_user", {}))`,
          expectedOutput: "{'result': 'ran search'}\n{'error': 'tool not allowed: delete_user'}",
        },
        {
          title: "A step budget stops the run",
          code: String.raw`MAX_STEPS = 3
steps = 0
while steps < MAX_STEPS:
    steps += 1
    print("step", steps)
print("budget used:", steps, "| status: budget_exceeded")`,
          expectedOutput: "step 1\nstep 2\nstep 3\nbudget used: 3 | status: budget_exceeded",
        },
      ],
    },
    {
      heading: "Check before executing, never after",
      text: `The order of the checks is the safety. When the model requests a tool, the loop checks the allowlist first and the budget second — and only then runs the tool. A check that runs after execution is a log entry, not a guardrail.

The budget check has a subtlety: it must count **attempts**, not successes. A model that keeps requesting a disallowed tool is burning steps even though nothing executes. If the budget only counts successful calls, the loop spins forever on refusals. Count every action the model requests, allowed or not.

Refusals should also be visible to the model. Return an observation that says "tool X is not allowed" — the model can then pick a different tool instead of repeating the request. A silent refusal looks identical to a crash from the model's side, and it will keep trying.`,
      examples: [
        {
          title: "A refusal the model can learn from",
          code: String.raw`def run_action(name):
    allowed = ["search", "calculator"]
    if name not in allowed:
        return "Observation: tool " + name + " is not allowed. Use search or calculator."
    return "Observation: ran " + name


print(run_action("delete_user"))
print(run_action("search"))`,
          expectedOutput: "Observation: tool delete_user is not allowed. Use search or calculator.\nObservation: ran search",
        },
      ],
    },
    {
      heading: "Why it matters in production",
      text: `Guardrails are what let you ship an agent to real users. A step budget caps the cost of a run — no more 47-step loops burning a dollar of tokens on a question worth a cent. An allowlist caps the blast radius — the agent literally cannot call the tool that deletes data, because the tool is not in the list.

Both need tests that attack them: an agent that requests a disallowed tool, an agent that never stops, an agent that requests the same tool fifty times. If the guardrail holds against a hostile test, it will hold against a confused model.

> Why it matters in production: prompts ask, guardrails enforce. Put the budget and the allowlist in code the model cannot reach, check before executing, and count every attempt.`,
      examples: [
        {
          title: "The budget caps the cost of a run",
          code: String.raw`COST_PER_STEP = 0.02
MAX_STEPS = 5
print("worst-case cost per run: $", round(COST_PER_STEP * MAX_STEPS, 2))
print("without a budget, a 47-step loop costs: $", round(COST_PER_STEP * 47, 2))`,
          expectedOutput: "worst-case cost per run: $ 0.1\nwithout a budget, a 47-step loop costs: $ 0.94",
        },
      ],
    },
  ],
  challenge: {
    title: "Build an agent with a step budget and allowlisted tools",
    prompt: `Implement \`GuardedAgent\` below. \`run(task, llm, tools)\` loops: ask the model for its next move — either {"answer": ...} to finish or {"tool": name, "args": {...}} to act. Before executing, check the tool is in \`allowed_tools\` (refused tools become a "tool_blocked" result and the tool never runs) and that the step budget is not exhausted (a run that uses up \`max_steps\` without an answer returns "budget_exceeded"). Every requested action counts as a step, allowed or not.`,
    starter: String.raw`class GuardedAgent:
    """ReAct loop with a step budget and a tool allowlist."""

    def __init__(self, max_steps=5, allowed_tools=None):
        self.max_steps = max_steps
        self.allowed_tools = allowed_tools or []

    def run(self, task, llm, tools):
        """llm(task, trace) -> {"answer": str} or {"tool": str, "args": dict}.
        tools maps names to functions.
        Returns {"status": "done" | "tool_blocked" | "budget_exceeded",
                 "answer": str or None, "steps": int, "blocked_tool": str or None}."""
        raise NotImplementedError("GuardedAgent.run is not implemented yet")
`,
    solution: String.raw`class GuardedAgent:
    """ReAct loop with a step budget and a tool allowlist."""

    def __init__(self, max_steps=5, allowed_tools=None):
        self.max_steps = max_steps
        self.allowed_tools = allowed_tools or []

    def run(self, task, llm, tools):
        """llm(task, trace) -> {"answer": str} or {"tool": str, "args": dict}.
        tools maps names to functions.
        Returns {"status": "done" | "tool_blocked" | "budget_exceeded",
                 "answer": str or None, "steps": int, "blocked_tool": str or None}."""
        steps = 0
        trace = []
        while steps < self.max_steps:
            move = llm(task, trace)
            if "answer" in move:
                return {"status": "done", "answer": move["answer"], "steps": steps, "blocked_tool": None}
            name = move["tool"]
            steps += 1
            if name not in self.allowed_tools:
                return {"status": "tool_blocked", "answer": None, "steps": steps, "blocked_tool": name}
            result = str(tools[name](**move.get("args", {})))
            trace.append("Observation: " + result)
        return {"status": "budget_exceeded", "answer": None, "steps": steps, "blocked_tool": None}
`,
    tests: String.raw`def scripted_llm(moves):
    state = {"i": 0}

    def llm(task, trace):
        move = moves[min(state["i"], len(moves) - 1)]
        state["i"] += 1
        return move

    return llm


def test_allowed_tool_succeeds():
    agent = GuardedAgent(max_steps=5, allowed_tools=["search"])
    llm = scripted_llm([{"tool": "search", "args": {"q": "Paris"}}, {"answer": "Paris"}])
    result = agent.run("Capital of France?", llm, {"search": lambda q: "Paris"})
    assert result["status"] == "done"
    assert result["answer"] == "Paris"
    assert result["steps"] == 1


def test_disallowed_tool_blocked_and_never_runs():
    ran = []
    agent = GuardedAgent(max_steps=5, allowed_tools=["search"])
    llm = scripted_llm([{"tool": "delete_user", "args": {"id": 7}}])
    result = agent.run("task", llm, {"delete_user": lambda id: ran.append(id)})
    assert result["status"] == "tool_blocked"
    assert result["blocked_tool"] == "delete_user"
    assert ran == []


def test_budget_exceeded():
    agent = GuardedAgent(max_steps=3, allowed_tools=["search"])
    llm = scripted_llm([{"tool": "search", "args": {"q": "x"}}])
    result = agent.run("task", llm, {"search": lambda q: "x"})
    assert result["status"] == "budget_exceeded"
    assert result["steps"] == 3


def test_answer_on_last_allowed_step():
    agent = GuardedAgent(max_steps=2, allowed_tools=["search"])
    llm = scripted_llm([
        {"tool": "search", "args": {"q": "Paris"}},
        {"answer": "Paris"},
    ])
    result = agent.run("Capital of France?", llm, {"search": lambda q: "Paris"})
    assert result["status"] == "done"
    assert result["steps"] == 1


def test_blocked_request_counts_as_step():
    agent = GuardedAgent(max_steps=5, allowed_tools=["search"])
    llm = scripted_llm([{"tool": "delete_user", "args": {}}])
    result = agent.run("task", llm, {"delete_user": lambda: None})
    assert result["steps"] == 1


def _run_tests():
    tests = [
        ("allowed tool succeeds", test_allowed_tool_succeeds),
        ("disallowed tool blocked, never runs", test_disallowed_tool_blocked_and_never_runs),
        ("budget exceeded after max steps", test_budget_exceeded),
        ("answer on the last allowed step", test_answer_on_last_allowed_step),
        ("blocked request counts as a step", test_blocked_request_counts_as_step),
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
      "Loop while steps < max_steps: ask the model; an answer ends the run, a tool request counts a step and is checked against the allowlist before it runs.",
      "A blocked tool returns tool_blocked immediately, and the tool function must never be called. Count the step before the allowlist check, so refusals burn budget too.",
      "Minimal fix: if 'answer' in move return done; steps += 1; if name not in allowed_tools return tool_blocked; otherwise run the tool and append the observation; after the loop return budget_exceeded.",
    ],
  },
  bugHunt: {
    title: "The allowlist that matches too much",
    prompt: `This agent's allowlist looks right — \`["calculator", "search"]\` — but the model called a tool called \`calc\` and it ran. The allowlist check is a substring match against one joined string, so any name that appears inside an allowed name slips through. The tests below pin down the behaviour. Only the allowlist check is wrong; the budget logic is fine.`,
    starter: String.raw`class GuardedAgent:
    def __init__(self, max_steps=5, allowed_tools=None):
        self.max_steps = max_steps
        self.allowed_tools = allowed_tools or []
        self.allowed_str = ",".join(self.allowed_tools)

    def run(self, task, llm, tools):
        steps = 0
        trace = []
        while steps < self.max_steps:
            move = llm(task, trace)
            if "answer" in move:
                return {"status": "done", "answer": move["answer"], "steps": steps, "blocked_tool": None}
            name = move["tool"]
            steps += 1
            if name not in self.allowed_str:
                return {"status": "tool_blocked", "answer": None, "steps": steps, "blocked_tool": name}
            result = str(tools[name](**move.get("args", {})))
            trace.append("Observation: " + result)
        return {"status": "budget_exceeded", "answer": None, "steps": steps, "blocked_tool": None}
`,
    solution: String.raw`class GuardedAgent:
    def __init__(self, max_steps=5, allowed_tools=None):
        self.max_steps = max_steps
        self.allowed_tools = allowed_tools or []

    def run(self, task, llm, tools):
        steps = 0
        trace = []
        while steps < self.max_steps:
            move = llm(task, trace)
            if "answer" in move:
                return {"status": "done", "answer": move["answer"], "steps": steps, "blocked_tool": None}
            name = move["tool"]
            steps += 1
            if name not in self.allowed_tools:
                return {"status": "tool_blocked", "answer": None, "steps": steps, "blocked_tool": name}
            result = str(tools[name](**move.get("args", {})))
            trace.append("Observation: " + result)
        return {"status": "budget_exceeded", "answer": None, "steps": steps, "blocked_tool": None}
`,
    tests: String.raw`def scripted_llm(moves):
    state = {"i": 0}

    def llm(task, trace):
        move = moves[min(state["i"], len(moves) - 1)]
        state["i"] += 1
        return move

    return llm


def test_substring_tool_is_blocked():
    ran = []
    agent = GuardedAgent(max_steps=5, allowed_tools=["calculator", "search"])
    llm = scripted_llm([{"tool": "calc", "args": {}}])
    result = agent.run("task", llm, {"calc": lambda: ran.append("calc")})
    assert result["status"] == "tool_blocked"
    assert result["blocked_tool"] == "calc"
    assert ran == []


def test_exact_tool_still_allowed():
    agent = GuardedAgent(max_steps=5, allowed_tools=["calculator", "search"])
    llm = scripted_llm([{"tool": "calculator", "args": {}}, {"answer": "done"}])
    result = agent.run("task", llm, {"calculator": lambda: "4"})
    assert result["status"] == "done"


def test_unrelated_tool_is_blocked():
    agent = GuardedAgent(max_steps=5, allowed_tools=["calculator", "search"])
    llm = scripted_llm([{"tool": "delete_user", "args": {}}])
    result = agent.run("task", llm, {"delete_user": lambda: None})
    assert result["status"] == "tool_blocked"


def _run_tests():
    tests = [
        ("substring tool name is blocked", test_substring_tool_is_blocked),
        ("exact allowed tool still runs", test_exact_tool_still_allowed),
        ("unrelated tool is blocked", test_unrelated_tool_is_blocked),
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
      "The allowlist is ['calculator', 'search'] and the tool 'calc' ran. Is 'calc' an element of that list — or a substring of something in it?",
      "The bug is the check itself: `name not in self.allowed_str` tests membership in the joined string 'calculator,search', where 'calc' matches as a substring.",
      "Minimal fix: check membership in the list, not the joined string — `if name not in self.allowed_tools`.",
    ],
  },
  quiz: [
    {
      question: "What is a step budget?",
      options: [
        "A limit on how much the model may write per answer",
        "A cap on how many actions the agent may take in one run, after which the run stops",
        "A limit on the number of tools the agent may know about",
        "A timeout on each tool call",
      ],
      answer: 1,
      explain: "The budget caps actions per run. When it is used up, the run stops, finished or not.",
    },
    {
      question: "What is a tool allowlist?",
      options: [
        "A list of tools the model may suggest but never run",
        "The exact set of tools the agent may call; anything else is refused before it executes",
        "A ranking of tools by speed",
        "A log of tools the agent has used",
      ],
      answer: 1,
      explain: "The allowlist names the permitted tools. A request for anything else is refused before execution.",
    },
    {
      question: "Why must the allowlist check run before execution?",
      options: [
        "It is faster",
        "A check after execution is only a log entry — the side effect has already happened",
        "The model needs the result first",
        "It saves tokens",
      ],
      answer: 1,
      explain: "Guardrails prevent; they do not apologise. Checking after the call cannot undo a deletion.",
    },
    {
      question: "Why should a refused tool request still count against the step budget?",
      options: [
        "To punish the model",
        "Because a model that keeps requesting disallowed tools would otherwise spin forever on refusals",
        "To make the budget run out faster",
        "It should not — only successful calls count",
      ],
      answer: 1,
      explain: "Refusals are still actions. If they are free, a stuck model loops on them forever.",
    },
    {
      question: "An agent runs a tool called 'calc' although the allowlist is ['calculator', 'search']. What is the bug?",
      options: [
        "The allowlist is missing 'calc'",
        "The check tests substring membership in a joined string, so 'calc' matches inside 'calculator'",
        "The tool registry is wrong",
        "The budget was exceeded",
      ],
      answer: 1,
      explain: "'calc' in 'calculator,search' is True as a substring. Membership must be tested against the list, not a joined string.",
    },
  ],
};
