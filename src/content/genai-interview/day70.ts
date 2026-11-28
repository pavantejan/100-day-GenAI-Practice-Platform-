import type { DayContent } from "../types";

/**
 * GenAI Interview Day 70 — A2A: agent-to-agent protocol.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday70: DayContent = {
  day: 70,
  phase: 4,
  kind: "content",
  title: "A2A: agent-to-agent protocol",
  concept: "Agents talking to agents",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the model answer",
      text: `The interviewer asks: "What is A2A, and why do agents need a protocol to talk to each other?" The model answer starts with the problem of two agents that cannot cooperate.

One agent can research, another can write, a third can check facts — but only if they can find each other, agree on a task, and exchange results in a form both understand. Without a protocol, every pair of agents needs custom glue: a different message format, a different way to report progress, a different way to say "I am done" or "I failed". A2A — the agent-to-agent protocol — standardises that exchange: agent cards that advertise what an agent can do, task messages with a shared shape, and status updates so a caller knows whether a task is working, done, or stuck.

The flow is small. A client agent discovers a remote agent from its agent card — its skills, its endpoint, its auth. It sends a task: an id, a message, and the context the remote agent needs. The remote agent replies with status updates while it works and a final artifact when it is done. Either side can cancel. The protocol is the contract; the agents' internals stay their own.`,
      examples: [
        {
          title: "Agent cards advertise skills",
          code: String.raw`card = {"name": "researcher", "skills": ["search", "summarise"]}
print(card["name"], "can", card["skills"])`,
          expectedOutput: "researcher can ['search', 'summarise']",
        },
        {
          title: "A task has an id and a message",
          code: String.raw`print("task-1: research the refund policy")`,
          expectedOutput: "task-1: research the refund policy",
        },
      ],
    },
    {
      heading: "Follow-ups: discovery, long tasks, and failure",
      text: `The first follow-up is discovery: "How does one agent find another?" Agent cards, served at a well-known URL, listing skills in plain language plus the endpoint and authentication. Discovery is the difference between a system of agents and a pile of scripts — a new agent joins by publishing a card, not by editing every caller's code.

The second follow-up is long tasks: "What if the task takes an hour?" Status updates and artifacts, not one long wait. The remote agent reports working, then input-required when it needs a clarification, then completed with the artifact attached. The caller polls or subscribes; it does not block. A protocol without status updates turns every long task into a timeout.

The third follow-up is failure: "What if the remote agent fails?" The task ends with a failed status and a reason, and the caller decides — retry, route to another agent, or escalate to a human. The protocol carries the failure honestly instead of letting it look like a hang.`,
      examples: [
        {
          title: "Status updates, not one long wait",
          code: String.raw`print("working, input-required, completed")`,
          expectedOutput: "working, input-required, completed",
        },
      ],
    },
    {
      heading: "Common wrong answers",
      text: `The common wrong answers confuse A2A with the agent framework. "A2A is a framework for building agents" — it is not; it is a protocol for agents to talk, and it works across frameworks, languages and vendors. "A2A replaces MCP" — it does not; MCP connects an agent to tools and data, A2A connects an agent to another agent. They compose: an agent uses MCP to call a tool and A2A to delegate to a peer.

Another trap: "agents can just call each other's APIs." They can, and that is the custom glue the protocol replaces. Direct API calls work for two agents and break for twenty — every pair needs its own format, its own auth, its own failure handling. The protocol is the standard that makes the twentieth agent as cheap to add as the second.

> Why it matters in production: multi-agent systems are the MAF use case from the learning track — a coder agent and a reviewer agent, a research crew. A2A is how those agents talk without custom glue, and an engineer who can explain the card, the task and the status flow can design the crew.`,
      examples: [
        {
          title: "MCP is tools, A2A is agents",
          code: String.raw`print("MCP: agent to tool. A2A: agent to agent.")`,
          expectedOutput: "MCP: agent to tool. A2A: agent to agent.",
        },
      ],
    },
  ],
  challenge: {
    title: "Build an A2A task message",
    prompt: `Implement \`a2a_message(sender, receiver, task, task_id)\`. Return a dict with "from" set to the sender, "to" set to the receiver, "task" set to the task text, "id" set to task_id, and "type" set to "task". The direction matters — a message with sender and receiver swapped goes to the wrong agent.

TIMEBOX: 10 minutes. Self-grade: the "from" and "to" fields must match the arguments in order.`,
    starter: String.raw`def a2a_message(sender, receiver, task, task_id):
    """Build an A2A task message dict with from, to, task,
    id and type fields."""
    raise NotImplementedError("a2a_message is not implemented yet")
`,
    solution: String.raw`def a2a_message(sender, receiver, task, task_id):
    """Build an A2A task message dict with from, to, task,
    id and type fields."""
    return {
        "from": sender,
        "to": receiver,
        "task": task,
        "id": task_id,
        "type": "task",
    }
`,
    tests: String.raw`def test_fields():
    msg = a2a_message("planner", "researcher", "find the policy", "task-1")
    assert msg == {"from": "planner", "to": "researcher",
                   "task": "find the policy", "id": "task-1",
                   "type": "task"}


def test_direction_matters():
    msg = a2a_message("a", "b", "do it", "t-9")
    assert msg["from"] == "a"
    assert msg["to"] == "b"


def test_type_is_task():
    assert a2a_message("a", "b", "x", "1")["type"] == "task"


def _run_tests():
    tests = [
        ("all fields", test_fields),
        ("direction matters", test_direction_matters),
        ("type is task", test_type_is_task)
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
      "Build a dictionary with the five keys: from, to, task, id, type.",
      "The 'from' field is the sender argument and 'to' is the receiver — keep them in order.",
      "Minimal fix: return {'from': sender, 'to': receiver, 'task': task, 'id': task_id, 'type': 'task'}.",
    ],
  },
  bugHunt: {
    title: "The message that goes to the wrong agent",
    prompt: `This A2A message builder is used by a planner agent, but tasks keep arriving back at the planner instead of the researcher. The tests below pin down the behaviour. Find the bug and fix it — two fields are swapped.`,
    starter: String.raw`def a2a_message(sender, receiver, task, task_id):
    return {
        "from": receiver,
        "to": sender,
        "task": task,
        "id": task_id,
        "type": "task",
    }
`,
    solution: String.raw`def a2a_message(sender, receiver, task, task_id):
    return {
        "from": sender,
        "to": receiver,
        "task": task,
        "id": task_id,
        "type": "task",
    }
`,
    tests: String.raw`def test_direction_matters():
    msg = a2a_message("planner", "researcher", "find the policy", "task-1")
    assert msg["from"] == "planner"
    assert msg["to"] == "researcher"


def test_fields():
    msg = a2a_message("a", "b", "do it", "t-9")
    assert msg == {"from": "a", "to": "b", "task": "do it",
                   "id": "t-9", "type": "task"}


def _run_tests():
    tests = [
        ("direction matters", test_direction_matters),
        ("all fields", test_fields)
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
      "The planner sends to the researcher. Which field holds the planner in the buggy message?",
      "The 'from' and 'to' fields are swapped — the message goes back to its sender.",
      "Minimal fix: 'from' is sender, 'to' is receiver.",
    ],
  },
  quiz: [
    {
      question: "What is A2A?",
      options: [
        "A framework for building agents",
        "A protocol that standardises how agents find each other, exchange tasks and report status",
        "A model for agents",
        "A tool-calling format",
      ],
      answer: 1,
      explain: "Agent cards for discovery, task messages with a shared shape, status updates while work runs. The protocol is the contract; internals stay private.",
    },
    {
      question: "How does one agent discover another in A2A?",
      options: [
        "By guessing its address",
        "From its agent card, served at a well-known URL, listing skills, endpoint and auth",
        "By asking the user",
        "By reading its code",
      ],
      answer: 1,
      explain: "Discovery is the difference between a system of agents and a pile of scripts — a new agent joins by publishing a card.",
    },
    {
      question: "What does A2A do for a task that takes an hour?",
      options: [
        "Blocks until it finishes",
        "Status updates and artifacts: working, input-required, completed — the caller polls or subscribes instead of blocking",
        "Times out after a minute",
        "Splits it silently",
      ],
      answer: 1,
      explain: "A protocol without status updates turns every long task into a timeout.",
    },
    {
      question: "How does A2A differ from MCP?",
      options: [
        "They are the same thing",
        "MCP connects an agent to tools and data; A2A connects an agent to another agent. They compose.",
        "MCP is newer",
        "A2A replaces MCP",
      ],
      answer: 1,
      explain: "An agent uses MCP to call a tool and A2A to delegate to a peer. Confusing them is the classic wrong answer.",
    },
    {
      question: "What happens when a remote agent fails under A2A?",
      options: [
        "The caller hangs",
        "The task ends with a failed status and a reason, and the caller decides: retry, route elsewhere, or escalate",
        "The failure is hidden",
        "The whole system restarts",
      ],
      answer: 1,
      explain: "The protocol carries the failure honestly instead of letting it look like a hang.",
    },
  ],
};
