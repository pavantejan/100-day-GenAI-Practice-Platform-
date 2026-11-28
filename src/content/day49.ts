import type { DayContent } from "./types";

/**
 * Day 49 — AutoGen: multi-agent conversations.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day49: DayContent = {
  day: 49,
  phase: 3,
  kind: "content",
  title: "AutoGen: multi-agent conversations",
  concept: "Coder and reviewer agent pair solving a task",
  minutes: 80,
  sections: [
    {
      heading: "Two agents, one conversation",
      text: `A single agent writes code and reviews its own work — and like a writer proofreading their own draft, it misses its own mistakes. AutoGen's answer is to split the job across agents that talk to each other: a **coder** writes the code, a **reviewer** reads it and replies with APPROVE or with feedback, and the coder revises. The conversation itself is the workflow.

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
      heading: "The conversation is the state",
      text: `In a single-agent loop the state is a scratchpad; in a multi-agent conversation the state is the message history. Each agent's reply is appended to the shared history, and the next agent reads the whole thing. That is how the reviewer sees the code, and how the coder sees the feedback.

Two rules keep the conversation honest. First, **termination**: the loop must have a clear end — an APPROVE message, or a round limit. A reviewer that always finds fault and a coder that always revises is an infinite conversation. Second, **no silent drops**: every message goes into the history. If the coder never sees the feedback, it will happily return the same buggy code forever — the multi-agent version of the Day 43 scratchpad bug.

In this lesson the agents are stub functions, not model calls: the coder returns buggy code unless the prompt contains the feedback, and the reviewer checks for the fix. The loop logic is identical to the real thing.`,
      examples: [
        {
          title: "History grows one message at a time",
          code: String.raw`history = []
history.append({"role": "coder", "text": "def add(a, b):\n    return a - b"})
history.append({"role": "reviewer", "text": "FEEDBACK: use + to add, not -"})
history.append({"role": "coder", "text": "def add(a, b):\n    return a + b"})
for message in history:
    print(message["role"] + ":", message["text"].split("\n")[0])`,
          expectedOutput: "coder: def add(a, b):\nreviewer: FEEDBACK: use + to add, not -\ncoder: def add(a, b):",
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
    title: "Build a coder and reviewer agent pair",
    prompt: `Implement \`run_pair\` below. It takes a task, a \`coder\` callable (prompt -> code) and a \`reviewer\` callable (code -> "APPROVE" or "FEEDBACK: ..."). Each round: the coder writes code from the task plus any feedback so far, the reviewer replies, and APPROVE ends the loop. Keep the full message history (coder and reviewer turns). Return {"code": str, "approved": bool, "rounds": int, "history": [...]}. Stop after \`max_rounds\` rounds.`,
    starter: String.raw`def run_pair(task, coder, reviewer, max_rounds=3):
    """Coder + reviewer loop.

    coder(prompt) -> code string; reviewer(code) -> "APPROVE" or "FEEDBACK: ...".
    Returns {"code": str, "approved": bool, "rounds": int, "history": [...]}.
    """
    raise NotImplementedError("run_pair is not implemented yet")
`,
    solution: String.raw`def run_pair(task, coder, reviewer, max_rounds=3):
    """Coder + reviewer loop.

    coder(prompt) -> code string; reviewer(code) -> "APPROVE" or "FEEDBACK: ...".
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
        history.append({"role": "coder", "text": code})
        reply = reviewer(code)
        history.append({"role": "reviewer", "text": reply})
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


def test_history_records_both_agents():
    result = run_pair("write add(a, b)", scripted_coder(), scripted_reviewer)
    roles = [m["role"] for m in result["history"]]
    assert roles == ["coder", "reviewer", "coder", "reviewer"]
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
        ("history records both agents", test_history_records_both_agents),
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
      "Each round: build the prompt from the task plus the last feedback, call the coder, append both turns to the history, and stop on APPROVE.",
      "The coder's prompt must include the feedback — otherwise it writes the same code every round and the pair never converges.",
      "Minimal fix: loop while rounds < max_rounds, prompt = task + feedback, append coder and reviewer turns, return approved=True on APPROVE and approved=False after the budget.",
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
        history.append({"role": "coder", "text": code})
        reply = reviewer(code)
        history.append({"role": "reviewer", "text": reply})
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
        history.append({"role": "coder", "text": code})
        reply = reviewer(code)
        history.append({"role": "reviewer", "text": reply})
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
      question: "What is the shared state of a multi-agent conversation?",
      options: [
        "The message history both agents read and append to",
        "A database both agents write to",
        "The coder's source file",
        "The reviewer's checklist",
      ],
      answer: 0,
      explain: "The history is the state: every reply is appended, and the next agent reads the whole conversation.",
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
      question: "A reviewer always asks for one more small change and the coder always complies. What is this?",
      options: [
        "Good collaboration",
        "A polite loop — it needs a round budget and a reviewer that approves correct code",
        "A bug in the coder",
        "A sign the task is too easy",
      ],
      answer: 1,
      explain: "Endless small improvements burn model calls. The budget stops the loop; the reviewer must approve when the code is right.",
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
