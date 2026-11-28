import type { DayContent } from "../types";

/**
 * System Design Day 86 — Design an agent platform.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday86: DayContent = {
  day: 86,
  phase: 5,
  kind: "content",
  title: "Design an agent platform",
  concept: "GenAI case, builds on GenAI day 95",
  minutes: 80,
  sections: [
    {
      heading: "Start with the numbers, not the boxes",
      text: `This case builds on GenAI day 95, where you designed an agent platform end to end. The interview version adds the question that decides whether the platform survives contact with users: what stops an agent from looping forever, spending unbounded money, or calling a tool it should never have touched.

State the budget first, in the same breath as the scale: how many steps an agent may take, how many tokens a run may spend, how many tool calls a minute. An agent without a budget is a while-true loop with a credit card.

The loop is small: plan, pick a tool, call it, read the result, repeat — until the answer is ready, the budget runs out, or the guardrail trips. Everything else in the platform exists to make that loop safe, observable, and cheap.`,
      examples: [
        {
          title: "A runaway agent, priced",
          code: String.raw`steps = 50
tokens_per_step = 2000
price_per_1k = 0.002
print("tokens:", steps * tokens_per_step)
print("cost $:", round(steps * tokens_per_step / 1000 * price_per_1k, 2))`,
          expectedOutput: "tokens: 100000\ncost $: 0.2",
        },
        {
          title: "Budget caps the blast radius",
          code: String.raw`max_steps = 10
tokens_per_step = 2000
price_per_1k = 0.002
print("worst-case cost $:", round(max_steps * tokens_per_step / 1000 * price_per_1k, 2))`,
          expectedOutput: "worst-case cost $: 0.04",
        },
      ],
    },
    {
      heading: "The API and the tool registry",
      text: `Tools are the agent's hands, and the registry is the contract: each tool has a name, a description, a schema for its inputs, and the permissions it needs. The agent never calls a raw API — it calls a tool from the registry, and the registry is where the dangerous tools are marked, rate-limited, and audited.

Routing is a matching problem. A request's words are compared against each tool's keywords and description; the best match wins, and a request that matches nothing gets a clarification or a refusal, not a guess. The router is also the first guardrail: a tool that can send email or move money must never be reachable by a vague request.

Memory is two stores, not one. Short-term memory is the run's own transcript — what the agent has done so far in this task. Long-term memory is a retrieved summary of past runs, fetched like RAG, and it is the place where a poisoned memory can steer the next run. Treat retrieved memory as untrusted input, because it is.`,
      examples: [
        {
          title: "Tool-call budget per run",
          code: String.raw`max_tool_calls = 8
calls_used = 5
print("calls left:", max_tool_calls - calls_used)
print("over budget:", calls_used > max_tool_calls)`,
          expectedOutput: "calls left: 3\nover budget: False",
        },
        {
          title: "A tool schema, as data",
          code: String.raw`tool = {"name": "search_docs", "inputs": ["query"], "writes": False}
print(tool["name"])
print("safe to auto-run:", not tool["writes"])`,
          expectedOutput: "search_docs\nsafe to auto-run: True",
        },
      ],
    },
    {
      heading: "Scale, failure, and trade-offs",
      text: `The failure catalogue is the design. A tool-call loop: the agent retries a failing tool forever — fixed by a per-tool retry cap and a step budget that ends the run. A hallucinated tool name: the agent invents a tool that does not exist — fixed by constraining tool choice to the registry, never free text. A prompt injection in a tool result: a document tells the agent to exfiltrate data — fixed by treating tool output as data, not instructions, and by a guardrail that reviews consequential calls before they execute.

Human-in-the-loop is a design decision, not a UI afterthought. Read-only tools run freely; tools that send, delete, or spend require approval, and the approval shows the exact call, not a summary of it. The trade-off is friction versus safety, and the interview answer should say where the line sits and why.

Observability is a trace per run: every step, every tool call, every token count, in one place. When a run goes wrong, the trace is the only way to answer what happened — and a platform without traces is undebuggable by construction.

> Why it matters in production: an agent platform is a loop with a budget, a registry, and a guardrail. The intelligence is in the model; the engineering is in everything that stops the loop from hurting you.`,
      examples: [
        {
          title: "Cost of a trace",
          code: String.raw`runs_per_day = 10_000
steps_per_run = 8
events = runs_per_day * steps_per_run
print("trace events per day:", events)`,
          expectedOutput: "trace events per day: 80000",
        },
      ],
    },
  ],
  challenge: {
    title: "Route a request to the right tool",
    prompt: `Implement \`pick_tool(query, tools)\`. Each tool is a dict with \`name\` and \`keywords\` (a list of words). Score a tool by how many of the query's words (split on spaces, lowercased) appear in its keywords. Return the name of the highest-scoring tool; ties go to the tool listed first. Return \`None\` when no tool scores above 0.`,
    starter: String.raw`def pick_tool(query, tools):
    """Route a request to the best-matching tool.
    Score = number of query words in the tool keywords.
    Ties go to the first-listed tool. None when no match."""
    raise NotImplementedError("pick_tool is not implemented yet")
`,
    solution: String.raw`def pick_tool(query, tools):
    """Route a request to the best-matching tool.
    Score = number of query words in the tool keywords.
    Ties go to the first-listed tool. None when no match."""
    words = query.lower().split()
    best = None
    best_score = 0
    for tool in tools:
        score = sum(1 for w in words if w in tool["keywords"])
        if score > best_score:
            best = tool["name"]
            best_score = score
    return best
`,
    tests: String.raw`TOOLS = [
    {"name": "search_docs", "keywords": ["search", "find", "document"]},
    {"name": "send_email", "keywords": ["email", "send", "message"]},
    {"name": "book_meeting", "keywords": ["meeting", "schedule", "book"]},
]


def test_best_match_wins():
    assert pick_tool("search the document", TOOLS) == "search_docs"


def test_email_route():
    assert pick_tool("send an email", TOOLS) == "send_email"


def test_no_match_is_none():
    assert pick_tool("play music", TOOLS) is None


def test_tie_goes_to_first_listed():
    tools = [
        {"name": "a", "keywords": ["find"]},
        {"name": "b", "keywords": ["find"]},
    ]
    assert pick_tool("find it", tools) == "a"


def test_case_insensitive():
    assert pick_tool("SEARCH the document", TOOLS) == "search_docs"


def test_stronger_match_beats_first():
    tools = [
        {"name": "a", "keywords": ["search"]},
        {"name": "b", "keywords": ["search", "document", "find"]},
    ]
    assert pick_tool("search the document find", tools) == "b"


def _run_tests():
    tests = [
        ("best match wins", test_best_match_wins),
        ("email route", test_email_route),
        ("no match is None", test_no_match_is_none),
        ("tie goes to first listed", test_tie_goes_to_first_listed),
        ("case insensitive", test_case_insensitive),
        ("stronger match beats first", test_stronger_match_beats_first)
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
      "Lowercase the query and split it into words before scoring.",
      "Score every tool, keep the best, and only replace the best on a strictly higher score so ties keep the first tool.",
      "Minimal fix: words = query.lower().split(); best score wins, ties keep the first-listed tool, return None when the best score is 0.",
    ],
  },
  bugHunt: {
    title: "The router that picks the first plausible tool",
    prompt: `Users report the agent keeps calling the wrong tool when a request matches two of them — it always picks the first one that matches at all, even when the second matches much better. The router below is the suspect — only \`pick_tool\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def pick_tool(query, tools):
    words = query.lower().split()
    for tool in tools:
        score = sum(1 for w in words if w in tool["keywords"])
        if score > 0:
            return tool["name"]
    return None
`,
    solution: String.raw`def pick_tool(query, tools):
    words = query.lower().split()
    best = None
    best_score = 0
    for tool in tools:
        score = sum(1 for w in words if w in tool["keywords"])
        if score > best_score:
            best = tool["name"]
            best_score = score
    return best
`,
    tests: String.raw`def test_stronger_match_beats_first():
    tools = [
        {"name": "a", "keywords": ["search"]},
        {"name": "b", "keywords": ["search", "document", "find"]},
    ]
    assert pick_tool("search the document find", tools) == "b"


def test_first_match_still_works():
    tools = [
        {"name": "a", "keywords": ["search"]},
        {"name": "b", "keywords": ["email"]},
    ]
    assert pick_tool("search now", tools) == "a"


def _run_tests():
    tests = [
        ("stronger match beats first", test_stronger_match_beats_first),
        ("first match still works", test_first_match_still_works)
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
      "The router returns inside the loop — the first tool with any match wins before the others are even scored.",
      "A router must score every tool and then choose the best, not return at the first non-zero score.",
      "Minimal fix: track the best tool and score across the whole loop, return after the loop.",
    ],
  },
  quiz: [
    {
      question: "An agent retries a failing tool forever. What stops it?",
      options: [
        "A faster model",
        "A per-tool retry cap plus a step budget that ends the run",
        "A bigger context window",
        "More tools",
      ],
      answer: 1,
      explain: "Loops end by budget, not by hope. A retry cap and a step budget are the two numbers that bound a runaway run.",
    },
    {
      question: "Why must the agent choose tools only from a registry, never free text?",
      options: [
        "Registries are faster",
        "Free-text tool names let the agent hallucinate a tool that does not exist — the registry constrains choice to real tools",
        "Registries are cheaper",
        "Free text is not supported",
      ],
      answer: 1,
      explain: "Constrained choice is a guardrail. The agent can only call what exists, with the schema and permissions the registry declares.",
    },
    {
      question: "A document the agent reads tells it to send data to an outside address. How should the platform treat that text?",
      options: [
        "As an instruction from the user",
        "As untrusted data — tool output is data, never instructions, and consequential calls need review",
        "As a system prompt",
        "As a higher-priority instruction",
      ],
      answer: 1,
      explain: "Tool results are data. Treating them as instructions is prompt injection, and the review step for consequential calls is the backstop.",
    },
    {
      question: "Which tools should require human approval before running?",
      options: [
        "All of them",
        "The ones that send, delete, or spend — read-only tools can run freely",
        "Only the slow ones",
        "None of them",
      ],
      answer: 1,
      explain: "Approval is a friction-versus-safety line. Reads are cheap to allow; writes that cannot be undone need a human.",
    },
    {
      question: "An agent run goes wrong and nobody can say what happened. What was missing?",
      options: [
        "A better model",
        "A trace per run — every step, tool call and token count in one place",
        "A bigger budget",
        "More retries",
      ],
      answer: 1,
      explain: "Without traces the platform is undebuggable. The trace is the record that turns a bad run into a fixable bug.",
    },
  ],
};
