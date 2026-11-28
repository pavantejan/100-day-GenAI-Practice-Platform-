import type { DayContent } from "./types";

/**
 * Day 46 — Agent memory.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day46: DayContent = {
  day: 46,
  phase: 3,
  kind: "content",
  title: "Agent memory",
  concept: "Memory layer with summarisation on overflow",
  minutes: 80,
  sections: [
    {
      heading: "Short-term memory is a window",
      text: `An agent's short-term memory is the list of recent messages: what the user said, what the agent did, what the tools returned. Every turn appends to it, and every model call reads it back as context. That is how the agent remembers the conversation — and it is also how the context window fills up.

So short-term memory is always a window: keep the last N messages, and do something with the rest. The simplest policy is a sliding window — drop the oldest message when a new one arrives. It works, but it forgets: the user's name, their preferences, the goal of the whole conversation can all slide out of the window.

That is why memory has layers. The window holds the recent turns; a summary holds the older ones; a fact store holds the things that must never be forgotten.`,
      examples: [
        {
          title: "A sliding window of recent messages",
          code: String.raw`messages = []
MAX_MESSAGES = 3

for text in ["hi", "my name is Pavan", "I like concise answers", "what is 2+2?"]:
    messages.append(text)
    if len(messages) > MAX_MESSAGES:
        messages.pop(0)

print(messages)`,
          expectedOutput: "['my name is Pavan', 'I like concise answers', 'what is 2+2?']",
        },
        {
          title: "Facts survive the window",
          code: String.raw`facts = {}


def remember_fact(key, value):
    facts[key] = value


def recall_fact(key):
    return facts.get(key)


remember_fact("user_name", "Pavan")
remember_fact("user_city", "Hyderabad")
print(recall_fact("user_name"))
print(recall_fact("user_city"))
print(recall_fact("unknown"))`,
          expectedOutput: "Pavan\nHyderabad\nNone",
        },
      ],
    },
    {
      heading: "Summarisation on overflow",
      text: `Dropping old messages is cheap and lossy. Summarising them is slower and keeps the meaning: when the window overflows, take the oldest messages, compress them into a short summary, and keep the summary as the first line of context. The model still sees what happened — just in fewer words.

A good summary keeps the facts that change future behaviour: who the user is, what they asked for, what was already decided. A bad summary keeps the small talk and drops the decisions. In this lesson the summariser is a stub — it joins the oldest messages with their roles — but the rule it implements is the real one: **summarise the oldest messages, keep the newest ones whole, and never drop a stored fact.**

Long-term memory is the fact store: key-value pairs like \`user_name\` or \`preferred_language\`, written explicitly and read back on demand. Facts are never summarised away. When the agent needs to know something durable, it reads the fact store; when it needs the recent conversation, it reads the window plus the summary.`,
      examples: [
        {
          title: "Summarise the oldest messages, keep the newest",
          code: String.raw`messages = ["My name is Pavan", "I work at Cognizant", "Help me plan a trip"]
summary = "Earlier: " + " | ".join(messages[:2])
recent = messages[2:]
print(summary)
print(recent)`,
          expectedOutput: "Earlier: My name is Pavan | I work at Cognizant\n['Help me plan a trip']",
        },
      ],
    },
    {
      heading: "Why it matters in production",
      text: `Memory bugs are the quietest production failures. The agent does not crash — it just forgets the user's name in turn 40, or forgets that the user already said "no email summaries", and the user experiences it as the product getting dumber over time.

Test memory the way you test anything else: run a long conversation, overflow the window, and check that the facts still come back. If a fact survives summarisation, the layer works. If it does not, the summary is eating your product's memory.

> Why it matters in production: a memory layer has one job — the agent must remember what matters for as long as the conversation lasts. A sliding window alone forgets; a summary that drops facts is worse than no summary, because it looks like memory while losing it.`,
      examples: [
        {
          title: "Context after overflow: summary plus recent messages",
          code: String.raw`summary = "Earlier: My name is Pavan | I work at Cognizant"
recent = ["Help me plan a trip", "Budget is 50000 rupees"]
context = [summary] + recent
for line in context:
    print("-", line)`,
          expectedOutput: "- Earlier: My name is Pavan | I work at Cognizant\n- Help me plan a trip\n- Budget is 50000 rupees",
        },
      ],
    },
  ],
  challenge: {
    title: "Build a memory layer with summarisation on overflow",
    prompt: `Implement the \`Memory\` class below. \`add(role, text)\` appends a message; when the message count exceeds \`max_messages\`, the oldest messages are folded into the summary (the summary keeps every summarised message, joined with " | ", prefixed with "Earlier: " and the count). \`get_context()\` returns the summary (if any) followed by the recent messages. \`remember_fact\` / \`recall_fact\` store and read durable facts that summarisation must never touch.`,
    starter: String.raw`class Memory:
    """Short-term window + summary + durable fact store."""

    def __init__(self, max_messages=4):
        self.max_messages = max_messages
        self.messages = []
        self.summary = ""
        self.facts = {}

    def add(self, role, text):
        """Append a message, summarising the oldest ones on overflow."""
        raise NotImplementedError("Memory.add is not implemented yet")

    def summarise(self):
        """Fold the oldest messages into the summary."""
        raise NotImplementedError("Memory.summarise is not implemented yet")

    def get_context(self):
        """Summary (if any) followed by the recent messages."""
        raise NotImplementedError("Memory.get_context is not implemented yet")

    def remember_fact(self, key, value):
        raise NotImplementedError("Memory.remember_fact is not implemented yet")

    def recall_fact(self, key):
        raise NotImplementedError("Memory.recall_fact is not implemented yet")
`,
    solution: String.raw`class Memory:
    """Short-term window + summary + durable fact store."""

    def __init__(self, max_messages=4):
        self.max_messages = max_messages
        self.messages = []
        self.summary = ""
        self.facts = {}

    def add(self, role, text):
        """Append a message, summarising the oldest ones on overflow."""
        self.messages.append(role + ": " + text)
        while len(self.messages) > self.max_messages:
            self.summarise()

    def summarise(self):
        """Fold the oldest messages into the summary."""
        overflow = len(self.messages) - self.max_messages
        oldest = self.messages[:overflow]
        self.messages = self.messages[overflow:]
        piece = "Earlier (" + str(len(oldest)) + "): " + " | ".join(oldest)
        if self.summary:
            self.summary = self.summary + " " + piece
        else:
            self.summary = piece

    def get_context(self):
        """Summary (if any) followed by the recent messages."""
        if self.summary:
            return [self.summary] + list(self.messages)
        return list(self.messages)

    def remember_fact(self, key, value):
        self.facts[key] = value

    def recall_fact(self, key):
        return self.facts.get(key)
`,
    tests: String.raw`def test_window_keeps_recent():
    memory = Memory(max_messages=3)
    memory.add("user", "one")
    memory.add("user", "two")
    memory.add("user", "three")
    assert memory.get_context() == ["user: one", "user: two", "user: three"]


def test_overflow_summarises_oldest():
    memory = Memory(max_messages=3)
    memory.add("user", "My name is Pavan")
    memory.add("user", "I work at Cognizant")
    memory.add("user", "Help me plan a trip")
    memory.add("user", "Budget is 50000")
    context = memory.get_context()
    assert len(context) == 4
    assert "My name is Pavan" in context[0]
    assert context[-1] == "user: Budget is 50000"


def test_summary_accumulates():
    memory = Memory(max_messages=2)
    for text in ["a", "b", "c", "d", "e"]:
        memory.add("user", text)
    context = memory.get_context()
    assert "user: a" in context[0]
    assert "user: b" in context[0]
    assert "user: c" in context[0]
    assert context[-2:] == ["user: d", "user: e"]


def test_facts_survive_overflow():
    memory = Memory(max_messages=2)
    memory.remember_fact("user_city", "Hyderabad")
    for text in ["a", "b", "c", "d"]:
        memory.add("user", text)
    assert memory.recall_fact("user_city") == "Hyderabad"
    assert memory.recall_fact("missing") is None


def test_no_summary_before_overflow():
    memory = Memory(max_messages=4)
    memory.add("user", "hi")
    assert memory.summary == ""
    assert memory.get_context() == ["user: hi"]


def _run_tests():
    tests = [
        ("window keeps recent messages", test_window_keeps_recent),
        ("overflow summarises the oldest", test_overflow_summarises_oldest),
        ("summary accumulates across overflows", test_summary_accumulates),
        ("facts survive overflow", test_facts_survive_overflow),
        ("no summary before overflow", test_no_summary_before_overflow),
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
      "add appends 'role: text' and, while the list is over max_messages, calls summarise. summarise folds the overflow count of oldest messages into the summary.",
      "The summary must accumulate: join the folded messages with ' | ' and append the new piece to the existing summary instead of replacing it.",
      "Minimal fix: in summarise, take messages[:overflow], join them, and append 'Earlier (N): ...' to self.summary; get_context returns [summary] + messages when a summary exists.",
    ],
  },
  bugHunt: {
    title: "The memory that forgets who you are",
    prompt: `This memory layer overflows cleanly and the recent messages are all there — but after a long conversation the agent no longer knows the user's name, even though it was the very first thing the user said. The summary is eating the facts. The tests below pin down the behaviour. Only \`summarise\` is wrong; the window and the fact store are fine.`,
    starter: String.raw`class Memory:
    def __init__(self, max_messages=4):
        self.max_messages = max_messages
        self.messages = []
        self.summary = ""
        self.facts = {}

    def add(self, role, text):
        self.messages.append(role + ": " + text)
        while len(self.messages) > self.max_messages:
            self.summarise()

    def summarise(self):
        overflow = len(self.messages) - self.max_messages
        oldest = self.messages[:overflow]
        self.messages = self.messages[overflow:]
        self.summary = "Earlier (" + str(len(oldest)) + "): " + oldest[-1]

    def get_context(self):
        if self.summary:
            return [self.summary] + list(self.messages)
        return list(self.messages)

    def remember_fact(self, key, value):
        self.facts[key] = value

    def recall_fact(self, key):
        return self.facts.get(key)
`,
    solution: String.raw`class Memory:
    def __init__(self, max_messages=4):
        self.max_messages = max_messages
        self.messages = []
        self.summary = ""
        self.facts = {}

    def add(self, role, text):
        self.messages.append(role + ": " + text)
        while len(self.messages) > self.max_messages:
            self.summarise()

    def summarise(self):
        overflow = len(self.messages) - self.max_messages
        oldest = self.messages[:overflow]
        self.messages = self.messages[overflow:]
        piece = "Earlier (" + str(len(oldest)) + "): " + " | ".join(oldest)
        if self.summary:
            self.summary = self.summary + " " + piece
        else:
            self.summary = piece

    def get_context(self):
        if self.summary:
            return [self.summary] + list(self.messages)
        return list(self.messages)

    def remember_fact(self, key, value):
        self.facts[key] = value

    def recall_fact(self, key):
        return self.facts.get(key)
`,
    tests: String.raw`def test_summary_keeps_first_message():
    memory = Memory(max_messages=2)
    for text in ["My name is Pavan", "I work at Cognizant", "Help me plan", "Budget is 50000"]:
        memory.add("user", text)
    context = memory.get_context()
    assert "My name is Pavan" in context[0]


def test_summary_accumulates_over_time():
    memory = Memory(max_messages=2)
    for text in ["a", "b", "c", "d", "e"]:
        memory.add("user", text)
    context = memory.get_context()
    assert "user: a" in context[0]
    assert "user: b" in context[0]
    assert "user: c" in context[0]


def test_recent_messages_intact():
    memory = Memory(max_messages=2)
    for text in ["a", "b", "c"]:
        memory.add("user", text)
    assert memory.get_context()[-2:] == ["user: b", "user: c"]


def _run_tests():
    tests = [
        ("summary keeps the first message", test_summary_keeps_first_message),
        ("summary accumulates over time", test_summary_accumulates_over_time),
        ("recent messages stay intact", test_recent_messages_intact),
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
      "The first message — the user's name — is the first one folded into the summary. What does the buggy summary contain after folding two messages?",
      "The bug is in summarise: it keeps only the last folded message (oldest[-1]) and replaces the summary instead of appending to it.",
      "Minimal fix: join ALL folded messages with ' | ' and append the new piece to the existing summary instead of replacing it.",
    ],
  },
  quiz: [
    {
      question: "What is short-term agent memory?",
      options: [
        "A database of all past conversations",
        "The list of recent messages kept in the context window",
        "The model's training data",
        "A cache of tool results",
      ],
      answer: 1,
      explain: "Short-term memory is the recent messages the model sees as context each turn.",
    },
    {
      question: "What should happen to the oldest messages when the window overflows?",
      options: [
        "Delete them silently",
        "Fold them into a summary that keeps the facts, and keep the newest messages whole",
        "Send them to the user for approval",
        "Store them in the fact store as one big value",
      ],
      answer: 1,
      explain: "Overflow folds the oldest messages into a summary; the newest messages stay whole in the window.",
    },
    {
      question: "What belongs in the long-term fact store rather than the summary?",
      options: [
        "The last tool result",
        "Durable facts like the user's name and preferences, which must never be summarised away",
        "The full transcript",
        "Temporary error messages",
      ],
      answer: 1,
      explain: "Facts are written explicitly and read back on demand — summarisation must never touch them.",
    },
    {
      question: "After a long conversation, the agent forgets the user's name although it was the first message. What is the most likely bug?",
      options: [
        "The window is too large",
        "The summariser keeps only the last folded message and drops the rest",
        "The fact store was never written",
        "The model is too small",
      ],
      answer: 1,
      explain: "A summary that keeps only the newest folded message drops the earliest facts — including the name.",
    },
    {
      question: "Why is a sliding window alone not enough for memory?",
      options: [
        "It uses too much disk",
        "It drops the oldest messages entirely, so the user's name and decisions slide out of context",
        "It is too slow",
        "It cannot store tool results",
      ],
      answer: 1,
      explain: "A plain window forgets. The summary layer exists precisely to keep the meaning of the dropped messages.",
    },
  ],
};
