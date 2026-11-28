import type { DayContent } from "./types";

export const day95: DayContent = {
  day: 95,
  phase: 5,
  kind: "content",
  title: "System design: agent platform",
  concept: "Full design doc and diagram",
  minutes: 80,
  sections: [
    {
      heading: "Agents: plan, act, observe, repeat",
      text: `An agent platform is a loop: the model plans the next step, calls a tool, observes the result, and repeats until the task is done. The loop is the whole product — and the whole risk. A loop without a bound runs until the budget is gone; a loop without tool allow-listing calls whatever the model invents; a loop without human checkpoints takes irreversible actions on its own. Design the guardrails first, the capabilities second.`,
      examples: [
        {
          title: "Planning steps from a task",
          code: String.raw`def plan(task):
    steps = []
    if "search" in task:
        steps.append("search")
    if "summarise" in task or "summarize" in task:
        steps.append("summarise")
    steps.append("answer")
    return steps

print(plan("search the docs and summarise them"))`,
          expectedOutput: "['search', 'summarise', 'answer']",
        },
      ],
    },
    {
      heading: "The bound that saves the budget",
      text: `Every agent loop needs a max-steps bound and a cost budget, checked before every tool call. When the bound is hit, the agent stops and reports partial progress — it does not try one more call. The bound is also a safety property: a model stuck in a loop (search, fail, search again) is a normal failure mode, and the bound is what turns it from an infinite bill into a failed task with a clear log.`,
      examples: [
        {
          title: "A loop that stops at max steps",
          code: String.raw`calls = 0
MAX_STEPS = 3

def agent_loop():
    global calls
    while calls < MAX_STEPS:
        calls += 1
        print("step", calls, "- calling tool")
    print("stopped after", calls, "steps")

agent_loop()`,
          expectedOutput: "step 1 - calling tool\nstep 2 - calling tool\nstep 3 - calling tool\nstopped after 3 steps",
        },
      ],
    },
    {
      heading: "Tools are an allow-list, not a suggestion",
      text: `The model chooses tools by name, so the platform must validate every name against an allow-list before executing. An invented tool name is refused, never executed; a destructive tool (delete, send, pay) requires a human approval step before it runs. State flows through the loop explicitly — each step's observation is recorded — so a run can be replayed, audited and debugged after the fact.`,
      examples: [
        {
          title: "Unknown tools are refused",
          code: String.raw`tools = {"search": "web search", "calc": "calculator"}

def call_tool(name, arg):
    if name not in tools:
        raise ValueError("unknown tool: " + name)
    return f"{name}({arg}) -> ok"

print(call_tool("search", "rag"))
try:
    call_tool("delete_all", "x")
except ValueError as e:
    print("blocked:", e)`,
          expectedOutput: "search(rag) -> ok\nblocked: unknown tool: delete_all",
        },
      ],
    },
  ],
  challenge: {
    title: "Bounded agent loop with tool allow-list",
    prompt: `Implement AgentRunner: plan(task) returns ['search'] when 'search' is in the task, ['summarise'] when 'summarise'/'summarize' is in it, always ending with 'answer'. run(task, tools) executes planned steps in order, calling tools[step]('input'), refusing steps not in tools, and stopping with stopped='max_steps' once max_steps calls have been made; otherwise return {'steps': [...], 'answer': 'done', 'stopped': 'done'}.`,
    starter: String.raw`class AgentRunner:
    """A bounded agent loop in pure Python.
    run(task, tools): plan steps from the task, execute at most
    max_steps tool calls, and return a dict with 'steps' (the
    tool names called), 'answer' and 'stopped' ('done' or
    'max_steps'). Unknown tools must be refused, never called.
    Planning: 'search' in task -> 'search' step; 'summarise'
    or 'summarize' in task -> 'summarise' step; always end
    with 'answer'."""

    def __init__(self, max_steps=3):
        self.max_steps = max_steps

    def plan(self, task):
        raise NotImplementedError("plan is not implemented yet")

    def run(self, task, tools):
        raise NotImplementedError("run is not implemented yet")
`,
    solution: String.raw`class AgentRunner:
    """A bounded agent loop in pure Python.
    run(task, tools): plan steps from the task, execute at most
    max_steps tool calls, and return a dict with 'steps' (the
    tool names called), 'answer' and 'stopped' ('done' or
    'max_steps'). Unknown tools must be refused, never called.
    Planning: 'search' in task -> 'search' step; 'summarise'
    or 'summarize' in task -> 'summarise' step; always end
    with 'answer'."""

    def __init__(self, max_steps=3):
        self.max_steps = max_steps

    def plan(self, task):
        steps = []
        if "search" in task:
            steps.append("search")
        if "summarise" in task or "summarize" in task:
            steps.append("summarise")
        steps.append("answer")
        return steps

    def run(self, task, tools):
        steps = []
        planned = self.plan(task)
        for step in planned:
            if len(steps) >= self.max_steps:
                return {"steps": steps, "answer": None, "stopped": "max_steps"}
            if step not in tools:
                continue
            tools[step]("input")
            steps.append(step)
        return {"steps": steps, "answer": "done", "stopped": "done"}
`,
    tests: String.raw`def test_plan_search_and_summarise():
    r = AgentRunner()
    assert r.plan("search the docs and summarise them") == ["search", "summarise", "answer"]


def test_plan_plain_task():
    r = AgentRunner()
    assert r.plan("hello") == ["answer"]


def test_run_executes_planned_tools():
    r = AgentRunner(max_steps=5)
    called = []
    tools = {"search": lambda x: called.append("search"),
             "summarise": lambda x: called.append("summarise"),
             "answer": lambda x: called.append("answer")}
    result = r.run("search and summarise", tools)
    assert result["steps"] == ["search", "summarise", "answer"]
    assert result["stopped"] == "done"
    assert called == ["search", "summarise", "answer"]


def test_max_steps_bounds_the_loop():
    r = AgentRunner(max_steps=2)
    tools = {"search": lambda x: None, "summarise": lambda x: None,
             "answer": lambda x: None}
    result = r.run("search and summarise", tools)
    assert result["stopped"] == "max_steps"
    assert len(result["steps"]) == 2


def test_unknown_tool_refused():
    r = AgentRunner(max_steps=5)
    tools = {"answer": lambda x: None}
    result = r.run("search and summarise", tools)
    assert result["steps"] == ["answer"]
    assert result["stopped"] == "done"

def _run_tests():
    tests = [
        ("plan search and summarise", test_plan_search_and_summarise),
        ("plan plain task", test_plan_plain_task),
        ("run executes planned tools", test_run_executes_planned_tools),
        ("max steps bounds the loop", test_max_steps_bounds_the_loop),
        ("unknown tool refused", test_unknown_tool_refused),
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
      "plan builds the list from the task text, always ending with 'answer'.",
      "run walks the plan; before each call check whether the step budget is already used up.",
      "Minimal fix: if len(steps) >= max_steps: return stopped 'max_steps'; skip steps not in tools; else append and call.",
    ],
  },
  bugHunt: {
    title: "The agent that never stopped",
    prompt: `An agent looped for 40 minutes and spent $18 on one task, calling the same failing search over and over. The platform has a max_steps setting of 3. The loop never checked it. Find the bug.`,
    starter: String.raw`class AgentRunner:
    def __init__(self, max_steps=3):
        self.max_steps = max_steps

    def plan(self, task):
        steps = []
        if "search" in task:
            steps.append("search")
        if "summarise" in task or "summarize" in task:
            steps.append("summarise")
        steps.append("answer")
        return steps

    def run(self, task, tools):
        steps = []
        planned = self.plan(task)
        for step in planned:
            if step not in tools:
                continue
            tools[step]("input")
            steps.append(step)
        return {"steps": steps, "answer": "done", "stopped": "done"}
`,
    solution: String.raw`class AgentRunner:
    """A bounded agent loop in pure Python.
    run(task, tools): plan steps from the task, execute at most
    max_steps tool calls, and return a dict with 'steps' (the
    tool names called), 'answer' and 'stopped' ('done' or
    'max_steps'). Unknown tools must be refused, never called.
    Planning: 'search' in task -> 'search' step; 'summarise'
    or 'summarize' in task -> 'summarise' step; always end
    with 'answer'."""

    def __init__(self, max_steps=3):
        self.max_steps = max_steps

    def plan(self, task):
        steps = []
        if "search" in task:
            steps.append("search")
        if "summarise" in task or "summarize" in task:
            steps.append("summarise")
        steps.append("answer")
        return steps

    def run(self, task, tools):
        steps = []
        planned = self.plan(task)
        for step in planned:
            if len(steps) >= self.max_steps:
                return {"steps": steps, "answer": None, "stopped": "max_steps"}
            if step not in tools:
                continue
            tools[step]("input")
            steps.append(step)
        return {"steps": steps, "answer": "done", "stopped": "done"}
`,
    tests: String.raw`def test_loop_is_bounded():
    r = AgentRunner(max_steps=2)
    tools = {"search": lambda x: None, "summarise": lambda x: None,
             "answer": lambda x: None}
    result = r.run("search and summarise", tools)
    assert result["stopped"] == "max_steps", f"stopped={result['stopped']}"
    assert len(result["steps"]) <= 2


def test_within_budget_completes():
    r = AgentRunner(max_steps=5)
    tools = {"search": lambda x: None, "answer": lambda x: None}
    result = r.run("search please", tools)
    assert result["stopped"] == "done"

def _run_tests():
    tests = [
        ("loop is bounded by max_steps", test_loop_is_bounded),
        ("within budget completes", test_within_budget_completes),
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
      "run has max_steps on the instance. Where in the loop is it consulted?",
      "It is never consulted \u2014 the loop runs the whole plan regardless of the budget.",
      "Minimal fix: before each tool call, if len(steps) >= self.max_steps: return with stopped='max_steps'.",
    ],
  },
  quiz: [
    {
      question: "What is the core loop of an agent platform?",
      options: [
        "Plan, act, observe, repeat",
        "Search once and answer",
        "Call every tool at once",
        "Ask the user after every token",
      ],
      answer: 0,
      explain: "The loop is the product: each observation informs the next plan, until the task is done or the bound hits.",
    },
    {
      question: "Why does every agent loop need a max-steps bound?",
      options: [
        "To make it faster",
        "A stuck model repeats the same failing call forever; the bound turns an infinite bill into a failed task with a log",
        "To save memory",
        "Models require it",
      ],
      answer: 1,
      explain: "Looping on a failing tool is a normal failure mode. The bound is the safety property that contains it.",
    },
    {
      question: "A model invents a tool name that does not exist. What should the platform do?",
      options: [
        "Try to run it anyway",
        "Refuse it \u2014 tools are an allow-list, and unknown names are never executed",
        "Ask the model to define it",
        "Create it",
      ],
      answer: 1,
      explain: "Executing an unvalidated name is how prompt injection becomes real damage. Allow-list, then execute.",
    },
    {
      question: "Which tool calls need a human approval step?",
      options: [
        "All of them",
        "Destructive or irreversible ones \u2014 delete, send, pay",
        "None, agents should be autonomous",
        "Only slow ones",
      ],
      answer: 1,
      explain: "Reading is reversible; deleting, sending and paying are not. Irreversible actions get a human in the loop.",
    },
    {
      question: "Why record every step's observation in the run log?",
      options: [
        "For the dashboard",
        "So a run can be replayed, audited and debugged after the fact",
        "To save tokens",
        "It is optional",
      ],
      answer: 1,
      explain: "An agent's decisions are only explainable through its observations. Without the log, a bad run is a mystery.",
    },
  ],
};
