import type { DayContent } from "./types";

/**
 * Day 43 — ReAct pattern.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day43: DayContent = {
  day: 43,
  phase: 3,
  kind: "content",
  title: "ReAct pattern",
  concept: "A ReAct loop from scratch, no framework",
  minutes: 80,
  sections: [
    {
      heading: "Thought, Action, Observation",
      text: `ReAct is the simplest agent loop there is, and it fits in one function. The model alternates between **thinking** (a short Thought line) and **acting** (an Action line naming a tool and its argument). Your code runs the tool, appends the **Observation** to the running transcript — the scratchpad — and sends it all back to the model. The loop ends when the model writes "Final Answer:".

The Thought lines are not decoration. They are the model's working memory: each thought records what it knows so far and what it still needs, so the next action follows from the last observation instead of from a guess. Without them, the model repeats actions and drifts.`,
      examples: [
        {
          title: "One full ReAct loop, scripted",
          code: String.raw`def call_llm(scratchpad):
    if "Observation" not in scratchpad:
        return "Thought: I need the capital of France.\nAction: search[capital of France]"
    return "Thought: I have the answer.\nFinal Answer: Paris"


def search(query):
    return "Paris"


scratchpad = "Question: What is the capital of France?\n"
for step in range(3):
    reply = call_llm(scratchpad)
    print(reply)
    if "Final Answer:" in reply:
        print("ANSWER:", reply.split("Final Answer:")[1].strip())
        break
    action = reply.split("Action: ")[1]
    tool, arg = action.split("[", 1)
    arg = arg.rstrip("]")
    obs = search(arg)
    scratchpad += reply + "\nObservation: " + obs + "\n"`,
          expectedOutput: "Thought: I need the capital of France.\nAction: search[capital of France]\nThought: I have the answer.\nFinal Answer: Paris\nANSWER: Paris",
        },
        {
          title: "Parsing an Action line",
          code: String.raw`line = "Action: search[capital of France]"
action = line.split("Action: ")[1]
name = action.split("[")[0]
arg = action[action.index("[") + 1: action.rindex("]")]
print(name)
print(arg)`,
          expectedOutput: "search\ncapital of France",
        },
      ],
    },
    {
      heading: "The scratchpad is the memory",
      text: `Everything the agent knows lives in the scratchpad: the question, every Thought, every Action, every Observation. Each loop appends to it, so the model always sees the full history of its own work.

That makes the scratchpad the most common place for a ReAct bug. If an observation is never appended, the model sees the same transcript on the next step and repeats the same action — forever, or until the step budget stops it. If the scratchpad grows without bound, the prompt overflows the context window. A production ReAct loop caps the scratchpad: keep the question, the last few steps, and a summary of the rest.

The other failure is parsing. The model does not always write "Action: search[...]" exactly. Your parser must handle a missing bracket, an extra word, or an action with no tool — and turn each of those into an Observation that says "that action was not understood, try again", not a crash.`,
      examples: [
        {
          title: "Observations change the next reply",
          code: String.raw`replies = [
    "Thought: I need 6 times 7.\nAction: calculator[6 * 7]",
    "Thought: The product is 42.\nFinal Answer: 42",
]


def call_llm(scratchpad):
    if "Observation" in scratchpad:
        return replies[1]
    return replies[0]


def calculator(expr):
    return str(eval(expr))


scratchpad = "Question: What is 6 times 7?\n"
reply = call_llm(scratchpad)
print(reply)
action = reply.split("Action: ")[1]
arg = action[action.index("[") + 1: action.rindex("]")]
scratchpad += reply + "\nObservation: " + calculator(arg) + "\n"
print(call_llm(scratchpad))`,
          expectedOutput: "Thought: I need 6 times 7.\nAction: calculator[6 * 7]\nThought: The product is 42.\nFinal Answer: 42",
        },
      ],
    },
    {
      heading: "When to stop",
      text: `A ReAct loop needs two exits. The good exit is "Final Answer:" — the model believes it is done. The safety exit is a **step budget**: a maximum number of Thought/Action rounds. A model that keeps acting has either found a real multi-step task or is stuck in a loop, and you cannot tell which from inside the loop — so the budget decides.

When the budget runs out, return what you have: the trace and a clear "did not finish" status. Never let the loop run until the context window or the API bill decides for you.

> Why it matters in production: ReAct is the agent pattern everything else is built on. LangGraph, AutoGen and every framework agent are ReAct loops with better plumbing. If you can build this one from scratch, you can debug any of them — and you will know exactly when a task is too simple to need an agent at all.`,
      examples: [
        {
          title: "The step budget stops a stuck loop",
          code: String.raw`def loop_forever():
    for step in range(3):
        print("step", step + 1, "still thinking")
    print("stopped: max steps reached")


loop_forever()`,
          expectedOutput: "step 1 still thinking\nstep 2 still thinking\nstep 3 still thinking\nstopped: max steps reached",
        },
      ],
    },
  ],
  challenge: {
    title: "Implement a ReAct loop from scratch",
    prompt: `Implement \`parse_action\` and \`react\` below. \`parse_action\` turns an "Action: name[arg]" line into a (name, arg) pair, or returns \`None\` when the reply has no action. \`react\` runs the loop: build the scratchpad from the question, ask the model, stop on "Final Answer:", otherwise parse the action, run the tool (unknown tools become an error observation, not a crash), append the observation, and repeat. Stop after \`max_steps\` actions with answer \`None\`.`,
    starter: String.raw`def parse_action(reply):
    """Parse 'Action: name[arg]' from a model reply.
    Returns (name, arg) or None when there is no action line."""
    raise NotImplementedError("parse_action is not implemented yet")


def react(question, llm, tools, max_steps=5):
    """Run a ReAct loop.

    llm(scratchpad) -> reply string. tools maps names to functions.
    Returns {"answer": str or None, "steps": int, "trace": [str, ...]}.
    """
    raise NotImplementedError("react is not implemented yet")
`,
    solution: String.raw`def parse_action(reply):
    """Parse 'Action: name[arg]' from a model reply.
    Returns (name, arg) or None when there is no action line."""
    for line in reply.splitlines():
        if line.startswith("Action: "):
            action = line[len("Action: "):]
            if "[" not in action or "]" not in action:
                return None
            name = action.split("[", 1)[0].strip()
            arg = action[action.index("[") + 1: action.rindex("]")]
            return (name, arg)
    return None


def react(question, llm, tools, max_steps=5):
    """Run a ReAct loop.

    llm(scratchpad) -> reply string. tools maps names to functions.
    Returns {"answer": str or None, "steps": int, "trace": [str, ...]}.
    """
    scratchpad = "Question: " + question + "\n"
    trace = []
    steps = 0
    while steps < max_steps:
        reply = llm(scratchpad)
        trace.append(reply)
        if "Final Answer:" in reply:
            answer = reply.split("Final Answer:", 1)[1].strip()
            return {"answer": answer, "steps": steps, "trace": trace}
        action = parse_action(reply)
        if action is None:
            scratchpad += reply + "\nObservation: no action found, reply with an Action or a Final Answer.\n"
            steps += 1
            continue
        name, arg = action
        if name not in tools:
            observation = "Error: unknown tool " + name
        else:
            observation = str(tools[name](arg))
        scratchpad += reply + "\nObservation: " + observation + "\n"
        steps += 1
    return {"answer": None, "steps": steps, "trace": trace}
`,
    tests: String.raw`def scripted_llm(replies):
    state = {"i": 0}

    def llm(scratchpad):
        reply = replies[min(state["i"], len(replies) - 1)]
        state["i"] += 1
        return reply

    return llm


def test_parse_action():
    assert parse_action("Thought: x\nAction: search[capital of France]") == ("search", "capital of France")
    assert parse_action("Thought: done\nFinal Answer: Paris") is None
    assert parse_action("Action: calculator[6 * 7]") == ("calculator", "6 * 7")


def test_simple_search_task():
    llm = scripted_llm([
        "Thought: I need the capital.\nAction: search[capital of France]",
        "Thought: Got it.\nFinal Answer: Paris",
    ])
    tools = {"search": lambda q: "Paris"}
    result = react("What is the capital of France?", llm, tools)
    assert result["answer"] == "Paris"
    assert result["steps"] == 1
    assert len(result["trace"]) == 2


def test_calculator_task():
    llm = scripted_llm([
        "Thought: multiply.\nAction: calculator[6 * 7]",
        "Thought: done.\nFinal Answer: 42",
    ])
    tools = {"calculator": lambda expr: str(eval(expr))}
    result = react("What is 6 times 7?", llm, tools)
    assert result["answer"] == "42"


def test_unknown_tool_becomes_observation():
    llm = scripted_llm([
        "Thought: try this.\nAction: teleport[Paris]",
        "Thought: that failed, answer from memory.\nFinal Answer: Paris",
    ])
    result = react("Capital of France?", llm, {"search": lambda q: "Paris"})
    assert result["answer"] == "Paris"
    # The loop must survive the unknown tool and still finish.
    assert result["steps"] == 1


def test_max_steps_stops_loop():
    def stubborn(scratchpad):
        return "Thought: again.\nAction: search[something]"

    result = react("Anything?", stubborn, {"search": lambda q: "x"}, max_steps=3)
    assert result["answer"] is None
    assert result["steps"] == 3


def _run_tests():
    tests = [
        ("parse_action extracts name and arg", test_parse_action),
        ("search task finishes with an answer", test_simple_search_task),
        ("calculator task uses the observation", test_calculator_task),
        ("unknown tool does not crash the loop", test_unknown_tool_becomes_observation),
        ("step budget stops a stuck loop", test_max_steps_stops_loop),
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
      "Build the scratchpad as 'Question: ...' plus each reply and its observation, and check for 'Final Answer:' before parsing an action.",
      "parse_action scans lines for one starting with 'Action: ', then splits on the first '[' and the last ']'. Unknown tools become an 'Error: unknown tool' observation, not an exception.",
      "Minimal fix: loop while steps < max_steps; on a Final Answer return the text after it; otherwise run the tool, append 'Observation: ...' to the scratchpad, and count the step.",
    ],
  },
  bugHunt: {
    title: "The agent that asks the same question forever",
    prompt: `This ReAct loop never finishes: it asks the model the same thing, gets the same action, and runs until the step budget stops it. The model is fine — the loop is dropping something. The tests below pin down the behaviour. Only the scratchpad update in \`react\` is wrong; the parser and the rest of the loop are fine.`,
    starter: String.raw`def parse_action(reply):
    for line in reply.splitlines():
        if line.startswith("Action: "):
            action = line[len("Action: "):]
            if "[" not in action or "]" not in action:
                return None
            name = action.split("[", 1)[0].strip()
            arg = action[action.index("[") + 1: action.rindex("]")]
            return (name, arg)
    return None


def react(question, llm, tools, max_steps=5):
    scratchpad = "Question: " + question + "\n"
    trace = []
    steps = 0
    while steps < max_steps:
        reply = llm(scratchpad)
        trace.append(reply)
        if "Final Answer:" in reply:
            answer = reply.split("Final Answer:", 1)[1].strip()
            return {"answer": answer, "steps": steps, "trace": trace}
        action = parse_action(reply)
        if action is None:
            scratchpad += reply + "\nObservation: no action found, reply with an Action or a Final Answer.\n"
            steps += 1
            continue
        name, arg = action
        if name not in tools:
            observation = "Error: unknown tool " + name
        else:
            observation = str(tools[name](arg))
        scratchpad += reply + "\n"
        steps += 1
    return {"answer": None, "steps": steps, "trace": trace}
`,
    solution: String.raw`def parse_action(reply):
    for line in reply.splitlines():
        if line.startswith("Action: "):
            action = line[len("Action: "):]
            if "[" not in action or "]" not in action:
                return None
            name = action.split("[", 1)[0].strip()
            arg = action[action.index("[") + 1: action.rindex("]")]
            return (name, arg)
    return None


def react(question, llm, tools, max_steps=5):
    scratchpad = "Question: " + question + "\n"
    trace = []
    steps = 0
    while steps < max_steps:
        reply = llm(scratchpad)
        trace.append(reply)
        if "Final Answer:" in reply:
            answer = reply.split("Final Answer:", 1)[1].strip()
            return {"answer": answer, "steps": steps, "trace": trace}
        action = parse_action(reply)
        if action is None:
            scratchpad += reply + "\nObservation: no action found, reply with an Action or a Final Answer.\n"
            steps += 1
            continue
        name, arg = action
        if name not in tools:
            observation = "Error: unknown tool " + name
        else:
            observation = str(tools[name](arg))
        scratchpad += reply + "\nObservation: " + observation + "\n"
        steps += 1
    return {"answer": None, "steps": steps, "trace": trace}
`,
    tests: String.raw`def scripted_llm(replies):
    state = {"i": 0}

    def llm(scratchpad):
        # Behaves like a real model: answers only after seeing an observation.
        if "Observation" in scratchpad:
            return replies[1]
        return replies[0]

    return llm


def test_loop_finishes():
    llm = scripted_llm([
        "Thought: I need the capital.\nAction: search[capital of France]",
        "Thought: Got it.\nFinal Answer: Paris",
    ])
    result = react("What is the capital of France?", llm, {"search": lambda q: "Paris"})
    assert result["answer"] == "Paris"


def test_loop_uses_few_steps():
    llm = scripted_llm([
        "Thought: I need the capital.\nAction: search[capital of France]",
        "Thought: Got it.\nFinal Answer: Paris",
    ])
    result = react("What is the capital of France?", llm, {"search": lambda q: "Paris"})
    assert result["steps"] == 1


def test_parse_action_still_works():
    assert parse_action("Action: search[Paris]") == ("search", "Paris")


def _run_tests():
    tests = [
        ("loop finishes with an answer", test_loop_finishes),
        ("loop finishes in one step", test_loop_uses_few_steps),
        ("parser still works", test_parse_action_still_works),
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
      "The scripted model only gives a Final Answer after it sees an Observation in the scratchpad. What does the scratchpad contain on step 2?",
      "The loop appends the reply to the scratchpad but never appends the observation — so the model sees the same transcript every step.",
      "Minimal fix: change the scratchpad update to append the reply AND the observation: scratchpad += reply + '\\nObservation: ' + observation + '\\n'.",
    ],
  },
  quiz: [
    {
      question: "What are the three parts of one ReAct round?",
      options: [
        "Prompt, completion, token count",
        "Thought, Action, Observation",
        "Plan, execute, evaluate",
        "Search, rank, generate",
      ],
      answer: 1,
      explain: "Each round is a Thought, an Action (a tool call), and an Observation (the tool's result).",
    },
    {
      question: "What is the scratchpad?",
      options: [
        "A temporary file for tool outputs",
        "The running transcript of question, thoughts, actions and observations",
        "The model's weight file",
        "A cache of previous answers",
      ],
      answer: 1,
      explain: "The scratchpad is the full transcript the model sees each step — it is the agent's working memory.",
    },
    {
      question: "The model writes an Action for a tool that does not exist. What should the loop do?",
      options: [
        "Crash — an unknown tool is a fatal error",
        "Return an 'unknown tool' observation and let the model try again",
        "Silently skip the step and return the last answer",
        "Invent the tool's result",
      ],
      answer: 1,
      explain: "An unknown tool becomes an error observation, so the model can correct itself on the next round.",
    },
    {
      question: "What ends a ReAct loop successfully?",
      options: [
        "The model writing 'Final Answer:'",
        "The tool returning an empty result",
        "The scratchpad reaching 1,000 characters",
        "The first observation arriving",
      ],
      answer: 0,
      explain: "'Final Answer:' is the good exit; the step budget is the safety exit.",
    },
    {
      question: "An agent keeps calling the same tool with the same argument until the step budget stops it. What is the most likely bug?",
      options: [
        "The model is too small",
        "The observation is never appended to the scratchpad, so the model sees the same transcript every step",
        "The step budget is too low",
        "The tool is too slow",
      ],
      answer: 1,
      explain: "Without the observation in the scratchpad, nothing changes between steps, so the model repeats the same action.",
    },
  ],
};
