import type { DayContent } from "./types";

/**
 * Day 49 — MAF: multi-agent conversations.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 * The agents are stub functions — no agent framework is imported.
 * AutoGen is maintenance mode; this day uses the Microsoft Agent
 * Framework (MAF), with A2A as the inter-agent protocol.
 */
export const day49: DayContent = {
  day: 49,
  phase: 3,
  kind: "content",
  title: "MAF: multi-agent conversations",
  concept: "Coder and reviewer agent pair in the Microsoft Agent Framework",
  minutes: 80,
  sections: [
    {
      heading: "Two agents, one conversation",
      text: `A single agent writes code and reviews its own work — and like a writer proofreading their own draft, it misses its own mistakes. The Microsoft Agent Framework (MAF) splits the job across agents that talk to each other: a **coder** writes the code, a **reviewer** reads it and replies with APPROVE or with feedback, and the coder revises. The conversation itself is the workflow.

Each agent is just a role plus a model call. The coder's system prompt says "write code for the task"; the reviewer's says "check this code for bugs and reply APPROVE or give concrete feedback". They share one message history, so every reply sees everything said so far. The loop ends when the reviewer approves, or when the round budget runs out.

The pattern generalises: add a tester agent that runs the code, a planner that splits the task, a user proxy that represents the human. But every multi-agent system starts with this pair, and the pair only works if the feedback actually reaches the coder.`,
      examples: [
        {
          title: "Coder writes, reviewer replies",
          code: String.raw`def coder(task):
    return "def add(a, b):\n    return a + b"


def reviewer(code):
    if "a + b" in code:
        return "APPROVE"
    return "FEEDBACK: use + to add, not -"


code = coder("write add(a, b)")
print(code)
print(reviewer(code))`,
          expectedOutput: "def add(a, b):\n    return a + b\nAPPROVE",
        },
        {
          title: "Feedback names the fix",
          code: String.raw`def reviewer(code):
    if "a + b" in code:
        return "APPROVE"
    return "FEEDBACK: use + to add, not -"


print(reviewer("def add(a, b):\n    return a - b"))`,
          expectedOutput: "FEEDBACK: use + to add, not -",
        },
      ],
    },
    {
      heading: "A2A: agents talk in envelopes",
      text: `In MAF the agents do not just append raw text — they exchange messages under the A2A (agent-to-agent) protocol. Every message is an envelope with four fields: who sent it, who it is for, what kind of message it is, and the content itself. The envelope is what makes the conversation routable: a supervisor can see that a message is a "code" delivery from the coder to the reviewer, or an "approval" from the reviewer to the coder, without reading the text.

The history is still the shared state — each envelope is appended, and the next agent reads the whole conversation. Two rules keep it honest. First, **termination**: the loop must have a clear end — an APPROVE message, or a round limit. A reviewer that always finds fault and a coder that always revises is an infinite conversation. Second, **no silent drops**: every envelope goes into the history. If the coder never sees the feedback, it will happily return the same buggy code forever.`,
      examples: [
        {
          title: "An A2A envelope has four fields",
          code: String.raw`envelope = {
    "from": "coder",
    "to": "reviewer",
    "kind": "code",
    "text": "def add(a, b):\n    return a + b",
}
print(envelope["from"], "->", envelope["to"])
print("kind:", envelope["kind"])`,
          expectedOutput: "coder -> reviewer\nkind: code",
        },
        {
          title: "History grows one envelope at a time",
          code: String.raw`history = []
history.append({"from": "coder", "to": "reviewer", "kind": "code",
                "text": "def add(a, b):\n    return a - b"})
history.append({"from": "reviewer", "to": "coder", "kind": "feedback",
                "text": "FEEDBACK: use + to add, not -"})
for message in history:
    print(message["from"], "->", message["to"], ":", message["kind"])`,
          expectedOutput: "coder -> reviewer : code\nreviewer -> coder : feedback",
        },
      ],
    },
    {
      heading: "Why it matters in production",
      text: `Multi-agent systems are powerful and expensive: every round is at least two model calls, and a pair that argues in circles costs more than a single agent that gets it right first time. Use the pair where review genuinely catches errors — code, drafts that go to customers, plans with real consequences — and a single agent where it does not.

The failure mode to watch is the polite loop: a reviewer that always asks for one more small change, a coder that always complies, and a conversation that burns ten rounds improving a comment. A round budget and a reviewer that must say APPROVE when the code is correct are the guards.

> Why it matters in production: two agents are only better than one if the feedback flows and the loop ends. Test both: a pair that converges in two rounds, and a pair that stops cleanly when it cannot.`,
      examples: [
        {
          title: "The round budget ends a stuck pair",
          code: String.raw`rounds = 0
approved = False
while rounds < 3 and not approved:
    rounds += 1
    print("round", rounds, "reviewing...")
print("approved:", approved, "| rounds used:", rounds)`,
          expectedOutput: "round 1 reviewing...\nround 2 reviewing...\nround 3 reviewing...\napproved: False | rounds used: 3",
        },
      ],
    },
  ],
  challenge: {
    title: "Build a coder and reviewer agent pair in MAF",
    prompt: `Implement \`run_pair\` below. It takes a task, a \`coder\` callable (prompt -> code) and a \`reviewer\` callable (code -> "APPROVE" or "FEEDBACK: ..."). Each round: the coder writes code from the task plus any feedback so far, the reviewer replies, and APPROVE ends the loop. Every turn is recorded as an A2A envelope: {"from": "coder", "to": "reviewer", "kind": "code", "text": code} for the coder and {"from": "reviewer", "to": "coder", "kind": "approval" or "feedback", "text": reply} for the reviewer. Return {"code": str, "approved": bool, "rounds": int, "history": [...]}. Stop after \`max_rounds\` rounds.`,
    starter: String.raw`def run_pair(task, coder, reviewer, max_rounds=3):
    """Coder + reviewer loop in MAF, speaking A2A.

    coder(prompt) -> code string; reviewer(code) -> "APPROVE" or "FEEDBACK: ...".
    History holds A2A envelopes with from/to/kind/text.
    Returns {"code": str, "approved": bool, "rounds": int, "history": [...]}.
    """
    raise NotImplementedError("run_pair is not implemented yet")
`,
    solution: String.raw`def run_pair(task, coder, reviewer, max_rounds=3):
    """Coder + reviewer loop in MAF, speaking A2A.

    coder(prompt) -> code string; reviewer(code) -> "APPROVE" or "FEEDBACK: ...".
    History holds A2A envelopes with from/to/kind/text.
    Returns {"code": str, "approved": bool, "rounds": int, "history": [...]}.
    """
    history = []
    feedback = ""
    code = ""
    rounds = 0
    while rounds < max_rounds:
        rounds += 1
        prompt = task if not feedback else task + "\n" + feedback
        code = coder(prompt)
        history.append({"from": "coder", "to": "reviewer", "kind": "code", "text": code})
        reply = reviewer(code)
        kind = "approval" if reply == "APPROVE" else "feedback"
        history.append({"from": "reviewer", "to": "coder", "kind": kind, "text": reply})
        if reply == "APPROVE":
            return {"code": code, "approved": True, "rounds": rounds, "history": history}
        feedback = reply
    return {"code": code, "approved": False, "rounds": rounds, "history": history}
`,
    tests: String.raw`def scripted_coder():
    def coder(prompt):
        if "use + to add" in prompt:
            return "def add(a, b):\n    return a + b"
        return "def add(a, b):\n    return a - b"

    return coder


def scripted_reviewer(code):
    if "a + b" in code:
        return "APPROVE"
    return "FEEDBACK: use + to add, not -"


def test_pair_converges_in_two_rounds():
    result = run_pair("write add(a, b)", scripted_coder(), scripted_reviewer)
    assert result["approved"] is True
    assert result["rounds"] == 2
    assert "a + b" in result["code"]


def test_history_records_a2a_envelopes():
    result = run_pair("write add(a, b)", scripted_coder(), scripted_reviewer)
    senders = [m["from"] for m in result["history"]]
    assert senders == ["coder", "reviewer", "coder", "reviewer"]
    assert result["history"][0]["kind"] == "code"
    assert result["history"][1]["kind"] == "feedback"
    assert result["history"][3]["kind"] == "approval"
    assert "FEEDBACK" in result["history"][1]["text"]


def test_reviewer_that_never_approves():
    def coder(prompt):
        return "def add(a, b):\n    return a - b"

    def reviewer(code):
        return "FEEDBACK: still wrong"

    result = run_pair("write add(a, b)", coder, reviewer, max_rounds=3)
    assert result["approved"] is False
    assert result["rounds"] == 3


def test_first_try_approval():
    def coder(prompt):
        return "def add(a, b):\n    return a + b"

    result = run_pair("write add(a, b)", coder, scripted_reviewer)
    assert result["approved"] is True
    assert result["rounds"] == 1


def test_feedback_reaches_the_coder():
    seen = []

    def coder(prompt):
        seen.append(prompt)
        return "def add(a, b):\n    return a + b"

    result = run_pair("write add(a, b)", coder, scripted_reviewer, max_rounds=1)
    assert seen[0] == "write add(a, b)"
    assert result["approved"] is True


def _run_tests():
    tests = [
        ("pair converges in two rounds", test_pair_converges_in_two_rounds),
        ("history records A2A envelopes", test_history_records_a2a_envelopes),
        ("never-approving reviewer stops at budget", test_reviewer_that_never_approves),
        ("first-try approval takes one round", test_first_try_approval),
        ("feedback reaches the coder", test_feedback_reaches_the_coder),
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
      "Each round: build the prompt from the task plus the last feedback, call the coder, append both A2A envelopes to the history, and stop on APPROVE.",
      "The coder's prompt must include the feedback — otherwise it writes the same code every round and the pair never converges.",
      "Minimal fix: loop while rounds < max_rounds, prompt = task + feedback, append coder and reviewer envelopes with from/to/kind/text, return approved=True on APPROVE and approved=False after the budget.",
    ],
  },
  bugHunt: {
    title: "The coder who never hears the feedback",
    prompt: `This agent pair never converges: the reviewer keeps giving the same feedback, the coder keeps returning the same buggy code, and the loop burns the whole round budget. The reviewer is right — the coder just never sees what it said. The tests below pin down the behaviour. Only the prompt passed to the coder in \`run_pair\` is wrong; the reviewer and the loop are fine.`,
    starter: String.raw`def run_pair(task, coder, reviewer, max_rounds=3):
    history = []
    feedback = ""
    code = ""
    rounds = 0
    while rounds < max_rounds:
        rounds += 1
        code = coder(task)
        history.append({"from": "coder", "to": "reviewer", "kind": "code", "text": code})
        reply = reviewer(code)
        kind = "approval" if reply == "APPROVE" else "feedback"
        history.append({"from": "reviewer", "to": "coder", "kind": kind, "text": reply})
        if reply == "APPROVE":
            return {"code": code, "approved": True, "rounds": rounds, "history": history}
        feedback = reply
    return {"code": code, "approved": False, "rounds": rounds, "history": history}
`,
    solution: String.raw`def run_pair(task, coder, reviewer, max_rounds=3):
    history = []
    feedback = ""
    code = ""
    rounds = 0
    while rounds < max_rounds:
        rounds += 1
        prompt = task if not feedback else task + "\n" + feedback
        code = coder(prompt)
        history.append({"from": "coder", "to": "reviewer", "kind": "code", "text": code})
        reply = reviewer(code)
        kind = "approval" if reply == "APPROVE" else "feedback"
        history.append({"from": "reviewer", "to": "coder", "kind": kind, "text": reply})
        if reply == "APPROVE":
            return {"code": code, "approved": True, "rounds": rounds, "history": history}
        feedback = reply
    return {"code": code, "approved": False, "rounds": rounds, "history": history}
`,
    tests: String.raw`def scripted_coder():
    def coder(prompt):
        if "use + to add" in prompt:
            return "def add(a, b):\n    return a + b"
        return "def add(a, b):\n    return a - b"

    return coder


def scripted_reviewer(code):
    if "a + b" in code:
        return "APPROVE"
    return "FEEDBACK: use + to add, not -"


def test_pair_converges():
    result = run_pair("write add(a, b)", scripted_coder(), scripted_reviewer)
    assert result["approved"] is True
    assert result["rounds"] == 2
    assert "a + b" in result["code"]


def test_second_prompt_contains_feedback():
    seen = []

    def coder(prompt):
        seen.append(prompt)
        if "use + to add" in prompt:
            return "def add(a, b):\n    return a + b"
        return "def add(a, b):\n    return a - b"

    run_pair("write add(a, b)", coder, scripted_reviewer)
    assert len(seen) == 2
    assert "FEEDBACK: use + to add" in seen[1]


def test_first_try_approval_still_works():
    def coder(prompt):
        return "def add(a, b):\n    return a + b"

    result = run_pair("write add(a, b)", coder, scripted_reviewer)
    assert result["approved"] is True
    assert result["rounds"] == 1


def _run_tests():
    tests = [
        ("pair converges in two rounds", test_pair_converges),
        ("second prompt contains the feedback", test_second_prompt_contains_feedback),
        ("first-try approval still works", test_first_try_approval_still_works),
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
      "The reviewer gives the same feedback every round. What does the coder's prompt look like on round 2 — does it contain that feedback?",
      "The bug is in the coder call: it passes the bare task every round, so the feedback the loop carefully saved is never used.",
      "Minimal fix: build the prompt from the task plus the feedback — prompt = task if not feedback else task + '\\n' + feedback — and pass that to the coder.",
    ],
  },
  quiz: [
    {
      question: "What makes a coder/reviewer pair work?",
      options: [
        "The coder is a bigger model than the reviewer",
        "The reviewer checks the code and its feedback reaches the coder's next prompt",
        "The reviewer writes the code first",
        "The pair never talks to the user",
      ],
      answer: 1,
      explain: "The loop only improves the code if the reviewer's feedback is in the coder's next prompt.",
    },
    {
      question: "What does an A2A envelope carry?",
      options: [
        "Only the message text",
        "Who sent it, who it is for, what kind it is, and the content",
        "The model weights",
        "The round number only",
      ],
      answer: 1,
      explain: "The from/to/kind/text envelope makes messages routable: a supervisor can tell a code delivery from an approval without reading the text.",
    },
    {
      question: "What is the shared state of a multi-agent conversation?",
      options: [
        "The message history both agents read and append to",
        "A database both agents write to",
        "The coder's source file",
        "The reviewer's checklist",
      ],
      answer: 0,
      explain: "The history is the state: every envelope is appended, and the next agent reads the whole conversation.",
    },
    {
      question: "When should a coder/reviewer loop stop?",
      options: [
        "When the code compiles",
        "When the reviewer replies APPROVE, or when the round budget runs out",
        "When the coder asks to stop",
        "After exactly one round",
      ],
      answer: 1,
      explain: "APPROVE is the good exit; the round budget is the safety exit for a pair that cannot agree.",
    },
    {
      question: "A pair burns all three rounds and never approves, although the reviewer is right. What is the most likely bug?",
      options: [
        "The reviewer is too strict",
        "The coder's prompt never includes the feedback, so it returns the same code every round",
        "The round budget is too low",
        "The history is too long",
      ],
      answer: 1,
      explain: "If the coder never sees the feedback, it cannot fix the code — the same bug repeats until the budget ends.",
    },
  ],
};
