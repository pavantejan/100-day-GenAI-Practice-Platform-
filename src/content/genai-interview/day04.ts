import type { DayContent } from "../types";

/**
 * GenAI Interview Day 4 — Agents: ReAct, planning, tools, memory.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday04: DayContent = {
  day: 4,
  phase: 1,
  kind: "content",
  title: "Agents: ReAct, planning, tools, memory",
  concept: "The agent loop, explained",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the answer in one breath",
      text: `The interviewer asks: "How does an agent actually work — not the hype, the loop?" The model answer is one loop, said in order: **thought, action, observation, repeat.**

The agent receives a goal, reasons about what to do next (the thought), calls a tool (the action), reads the tool's result (the observation), and reasons again with the new information. That is ReAct — reason and act, interleaved. It stops when it has the answer, or when a budget (max steps, max tokens, max cost) runs out.

Planning is the agent breaking a big goal into steps before it starts; tools are the functions it can call; memory is what it remembers between steps — the trace of thoughts and observations so far, plus anything it wrote down for later. The loop is the whole idea; everything else is a guardrail around it.`,
      examples: [
        {
          title: "The ReAct loop, in six lines of trace",
          code: String.raw`TRACE = [
    ("thought", "I need the current price, so I will search."),
    ("action", "search('laptop price')"),
    ("observation", "Laptop X costs $999."),
    ("thought", "I have the price, so I can answer."),
    ("action", "answer('Laptop X costs $999.')"),
]
for kind, text in TRACE:
    print(kind + ":", text)`,
          expectedOutput: "thought: I need the current price, so I will search.\naction: search('laptop price')\nobservation: Laptop X costs $999.\nthought: I have the price, so I can answer.\naction: answer('Laptop X costs $999.')",
        }
      ],
    },
    {
      heading: "Planning, tools and memory",
      text: `**Planning** means the agent does not just react: it sketches a plan ("first find the price, then check the warranty, then compare"), follows it, and replans when an observation contradicts it. Simple agents plan one step at a time inside the loop; fancier ones write a full plan up front and revise it.

**Tools** are functions with a name, a description and a schema. The model picks the tool from its description — so a vague description gets picked for the wrong job. Good tools are narrow, named for what they do, and fail loudly with a clear error the agent can act on.

**Memory** comes in two kinds. Short-term memory is the trace itself — the running history in the prompt. Long-term memory is what survives the session: notes the agent wrote, facts stored in a vector store, a user profile. The classic failure is stuffing everything into short-term memory until the context window fills up and the oldest, most useful steps fall out.`,
      examples: [
        {
          title: "Tools are chosen by their description",
          code: String.raw`TOOLS = {
    "search": "Search the web for current facts.",
    "calculator": "Evaluate an arithmetic expression.",
    "calendar": "Check dates and schedule meetings.",
}

def pick_tool(question):
    q = question.lower()
    if any(w in q for w in ["+", "-", "*", "/", "plus", "times"]):
        return "calculator"
    if "meeting" in q or "schedule" in q:
        return "calendar"
    return "search"

print(pick_tool("What is 12 * 8?"))
print(pick_tool("Schedule a meeting for Friday."))
print(pick_tool("What is the capital of France?"))`,
          expectedOutput: "calculator\ncalendar\nsearch",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three answers that lose marks:

- **"An agent is just one big prompt."** A single prompt cannot call tools, read results and retry. The loop — and the budget that stops it — is what makes it an agent.
- **"More tools are always better."** Every extra tool is another chance for the model to pick the wrong one. A focused toolset with clear descriptions beats a drawer full of overlapping tools.
- **"Memory is just the conversation history."** History is short-term memory, and it is capped by the context window. Long-term memory — notes, stored facts, profiles — is a separate design decision, and forgetting to design it is how agents repeat the same mistake every session.

> Why it matters in production: an agent without a step budget is a runaway process with a credit card. The loop, the tool descriptions and the budgets are the design — the model is just the engine inside it.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "A tiny ReAct loop with stub tools",
    prompt: `Implement \`pick_tool\` and \`run_agent\`. \`pick_tool(question)\` returns "calculator" when the question contains an arithmetic word or symbol (+, -, *, /, plus, times), "calendar" when it contains "meeting" or "schedule", otherwise "search". \`run_agent(question, tools, max_steps)\` runs the loop: pick a tool, call it with the question, record (tool, result) in the trace, and stop after the first successful tool call with answer "Answer: <result>". When max_steps is 0, return ("No answer — budget exhausted.", []). \`tools\` is a dict of name -> function.`,
    starter: String.raw`def pick_tool(question):
    """Return 'calculator', 'calendar' or 'search' for the question."""
    raise NotImplementedError("pick_tool is not implemented yet")


def run_agent(question, tools, max_steps=3):
    """Run the ReAct loop. Returns (answer, trace) where trace is a
    list of (tool_name, result) pairs."""
    raise NotImplementedError("run_agent is not implemented yet")
`,
    solution: String.raw`def pick_tool(question):
    """Return 'calculator', 'calendar' or 'search' for the question."""
    q = question.lower()
    if any(w in q for w in ["+", "-", "*", "/", "plus", "times"]):
        return "calculator"
    if "meeting" in q or "schedule" in q:
        return "calendar"
    return "search"


def run_agent(question, tools, max_steps=3):
    """Run the ReAct loop. Returns (answer, trace) where trace is a
    list of (tool_name, result) pairs."""
    trace = []
    for _ in range(max_steps):
        tool = pick_tool(question)
        result = tools[tool](question)
        trace.append((tool, result))
        return (f"Answer: {result}", trace)
    return ("No answer — budget exhausted.", trace)
`,
    tests: String.raw`def test_pick_calc():
    assert pick_tool("What is 12 * 8?") == "calculator"
    assert pick_tool("What is twelve plus five?") == "calculator"
def test_pick_other():
    assert pick_tool("Schedule a meeting for Friday.") == "calendar"
    assert pick_tool("What is the capital of France?") == "search"
def test_run():
    tools = {"calculator": lambda q: "96", "calendar": lambda q: "Friday 2pm", "search": lambda q: "Paris"}
    answer, trace = run_agent("What is 12 * 8?", tools)
    assert answer == "Answer: 96"
    assert trace == [("calculator", "96")]
def test_budget():
    tools = {"calculator": lambda q: "96", "calendar": lambda q: "Friday", "search": lambda q: "Paris"}
    answer, trace = run_agent("What is 12 * 8?", tools, max_steps=0)
    assert answer == "No answer — budget exhausted."
    assert trace == []
def _run_tests():
    tests = [
        ("pick_tool routes arithmetic", test_pick_calc),
        ("pick_tool routes calendar and search", test_pick_other),
        ("run_agent calls the right tool", test_run),
        ("zero budget exhausts immediately", test_budget),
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
      "Route on keywords: arithmetic words and symbols first, then meeting/schedule, then search by default.",
      "The loop picks a tool, calls it, records the result in the trace, and answers from the observation.",
      "Minimal fix: pick_tool checks the keyword groups in order; run_agent loops up to max_steps, appends (tool, result) and returns 'Answer: <result>'.",
    ],
  },
  bugHunt:   {
    title: "The agent that calls the same tool forever",
    prompt: `This agent never finishes: it burns all its steps calling the same tool and then reports the budget as exhausted. The tool routing is right and the budget check is right — only the loop body is wrong. Find the bug and fix it.`,
    starter: String.raw`def pick_tool(question):
    q = question.lower()
    if any(w in q for w in ["+", "-", "*", "/", "plus", "times"]):
        return "calculator"
    if "meeting" in q or "schedule" in q:
        return "calendar"
    return "search"


def run_agent(question, tools, max_steps=3):
    trace = []
    for _ in range(max_steps):
        tool = pick_tool(question)
        result = tools[tool](question)
    return ("No answer — budget exhausted.", trace)
`,
    solution: String.raw`def pick_tool(question):
    q = question.lower()
    if any(w in q for w in ["+", "-", "*", "/", "plus", "times"]):
        return "calculator"
    if "meeting" in q or "schedule" in q:
        return "calendar"
    return "search"


def run_agent(question, tools, max_steps=3):
    trace = []
    for _ in range(max_steps):
        tool = pick_tool(question)
        result = tools[tool](question)
        trace.append((tool, result))
        return (f"Answer: {result}", trace)
    return ("No answer — budget exhausted.", trace)
`,
    tests: String.raw`def test_run():
    tools = {"calculator": lambda q: "96", "calendar": lambda q: "Friday 2pm", "search": lambda q: "Paris"}
    answer, trace = run_agent("What is 12 * 8?", tools)
    assert answer == "Answer: 96"
    assert trace == [("calculator", "96")]
def test_trace():
    tools = {"calculator": lambda q: "96", "calendar": lambda q: "Friday", "search": lambda q: "Paris"}
    _, trace = run_agent("What is the capital of France?", tools)
    assert trace == [("search", "Paris")]
def test_budget():
    tools = {"calculator": lambda q: "96", "calendar": lambda q: "Friday", "search": lambda q: "Paris"}
    answer, trace = run_agent("What is 12 * 8?", tools, max_steps=0)
    assert answer == "No answer — budget exhausted."
    assert trace == []
def _run_tests():
    tests = [
        ("agent answers after one tool call", test_run),
        ("trace records the observation", test_trace),
        ("zero budget still exhausts", test_budget),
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
      "The loop runs but the trace stays empty — what never happens inside the loop?",
      "The observation is computed and then thrown away; the loop has no exit on success.",
      "Minimal fix: append (tool, result) to the trace inside the loop and return the answer right after the first successful call.",
    ],
  },
  quiz: [
    {
      question: "What is the ReAct loop, in order?",
      options: [
        "Act, think, answer",
        "Thought, action, observation, repeat",
        "Plan, answer, retry",
        "Search, embed, rank",
      ],
      answer: 1,
      explain: "ReAct interleaves reasoning and acting: think about what to do, call a tool, read the observation, and reason again with the new information.",
    },
    {
      question: "What stops an agent from running forever?",
      options: [
        "The model gets bored",
        "A budget: max steps, max tokens or max cost",
        "The tools run out",
        "The prompt ends",
      ],
      answer: 1,
      explain: "The loop needs an explicit budget. Without max steps or a cost cap, a confused agent can call tools indefinitely.",
    },
    {
      question: "Why do tool descriptions matter so much?",
      options: [
        "They are shown to the user",
        "The model picks the tool from its description, so a vague one gets picked for the wrong job",
        "They set the price",
        "They are required by the API",
      ],
      answer: 1,
      explain: "Tool selection is description-driven. A narrow, clearly described tool is chosen correctly; a vague one is misused.",
    },
    {
      question: "What is the difference between short-term and long-term agent memory?",
      options: [
        "Short-term is faster",
        "Short-term is the running trace in the prompt; long-term is notes and stored facts that survive the session",
        "Long-term memory is the context window",
        "There is no difference",
      ],
      answer: 1,
      explain: "The trace is short-term and capped by the context window. Long-term memory — written notes, a vector store, a profile — must be designed separately.",
    },
    {
      question: "An agent keeps calling the same tool with the same arguments. What is the most likely cause?",
      options: [
        "The tool is too slow",
        "The observation is not being fed back into the next thought",
        "The model is too small",
        "The budget is too large",
      ],
      answer: 1,
      explain: "If the loop does not update its state with the observation, every step reasons from the same starting point and picks the same tool again.",
    }
  ],
};
