import type { DayContent } from "./types";

/** Day 29 — Conversation memory and history. Verified with scripts/verify-content.mjs. */
export const day29: DayContent = {
  day: 29,
  phase: 2,
  kind: "content",
  title: "Conversation memory and history",
  concept: "Sliding-window and summarised history",
  minutes: 80,
  sections: [
    {
      heading: "A RAG answer is one turn; a conversation is many",
      text: `A single RAG query is stateless: question in, answer out. A conversation is not. "What about the second one?" only makes sense if the system remembers what "the second one" referred to two turns ago.

Conversation memory is that remembered state, passed to the model alongside the retrieved context. Without it, every follow-up is treated as a brand-new question, and the user has to repeat themselves — the fastest way to make a chat assistant feel broken.

The two workhorses are the sliding window (keep the last N turns, drop the rest) and summarisation (compress older turns into a short summary and keep that instead).`,
      examples: [
        {
          title: "A turn is a pair",
          code: String.raw`history = [
    {"role": "user", "text": "What is the refund window?"},
    {"role": "assistant", "text": "30 days from delivery."},
]
print(len(history), "messages,", len(history) // 2, "turn")`,
          expectedOutput: "2 messages, 1 turn",
        },
        {
          title: "Follow-ups need the past",
          code: String.raw`history = ["user: show me laptops", "assistant: here are 3 laptops"]
print("user: what about the second one?")
print("needs history to know 'the second one' is a laptop")`,
          expectedOutput: "user: what about the second one?\nneeds history to know 'the second one' is a laptop",
        },
      ],
    },
    {
      heading: "Sliding window, then summarise",
      text: `A sliding window keeps the last N turns verbatim and drops older ones. It is simple, predictable, and bounded — the token cost never grows past the window. Its weakness is amnesia: anything before the window is gone, including a fact the user stated in turn 1 and refers to in turn 20.

Summarisation fixes the amnesia. When the window overflows, the oldest turns are compressed into a summary ("User is returning a damaged laptop bought in March") and the summary is kept as a permanent system note while the window slides on. The summary is lossy — details go missing — so it should keep facts (names, dates, decisions) and drop chatter.

> Why it matters in production: memory is a token budget too. Unbounded history is the classic cost blow-up: a long conversation's 50th turn pays for all 49 previous turns. Cap the window, summarise the rest, and the cost stays flat.`,
      examples: [
        {
          title: "Keep the last N turns",
          code: String.raw`history = ["t1", "t2", "t3", "t4", "t5"]
window = history[-3:]
print(window)`,
          expectedOutput: "['t3', 't4', 't5']",
        },
        {
          title: "Summarise what slides out",
          code: String.raw`old = ["user: I bought a laptop in March", "assistant: noted"]
summary = "User bought a laptop in March."
print(summary)`,
          expectedOutput: "User bought a laptop in March.",
        },
      ],
    },
    {
      heading: "What to store, and what not to",
      text: `Store the conversation, not the retrieval: the user's words and the assistant's answers, plus the summary. Do not store the retrieved chunks in history — they can be re-retrieved, and storing them multiplies the token cost of every later turn.

Also mind privacy: conversation history is user data. Keep it per-user, never mix histories across users, and honour deletion — when a user deletes a conversation, the summary goes too.`,
      examples: [
        {
          title: "History is per user",
          code: String.raw`store = {"user_a": ["hello"], "user_b": ["hi"]}
print(store["user_a"])
print(store["user_b"])`,
          expectedOutput: "['hello']\n['hi']",
        },
      ],
    },
  ],
  challenge: {
    title: "Sliding-window and summarised history",
    prompt: `Implement \`sliding_window\`, \`summarise_turns\` and \`build_memory\`. \`sliding_window(history, max_turns)\` keeps the last max_turns turns (each turn is a dict with "user" and "assistant" keys). \`summarise_turns(turns)\` returns "Summary: " followed by the first 8 words of each turn's user text, joined with "; ". \`build_memory(history, max_turns)\` returns (summary, window): turns older than the window are summarised, the rest are kept verbatim.`,
    starter: String.raw`def sliding_window(history, max_turns):
    """Keep the last max_turns turns of history."""
    raise NotImplementedError("sliding_window is not implemented yet")


def summarise_turns(turns):
    """Return 'Summary: ' + '; '.join of the first 8 words of
    each turn's user text. Empty input gives 'Summary: '."""
    raise NotImplementedError("summarise_turns is not implemented yet")


def build_memory(history, max_turns):
    """Return (summary, window). Turns older than the window
    are summarised; the window holds the rest. With nothing
    to summarise, the summary is ''."""
    raise NotImplementedError("build_memory is not implemented yet")
`,
    solution: String.raw`def sliding_window(history, max_turns):
    """Keep the last max_turns turns of history."""
    if max_turns <= 0:
        return []
    return history[-max_turns:]


def summarise_turns(turns):
    """Return 'Summary: ' + '; '.join of the first 8 words of
    each turn's user text. Empty input gives 'Summary: '."""
    parts = []
    for turn in turns:
        words = turn.get("user", "").split()[:8]
        parts.append(" ".join(words))
    return "Summary: " + "; ".join(parts)


def build_memory(history, max_turns):
    """Return (summary, window). Turns older than the window
    are summarised; the window holds the rest. With nothing
    to summarise, the summary is ''."""
    if max_turns <= 0:
        return (summarise_turns(history), [])
    window = history[-max_turns:]
    older = history[:-max_turns] if len(history) > max_turns else []
    summary = summarise_turns(older) if older else ""
    return (summary, window)
`,
    tests: String.raw`HISTORY = [
    {"user": "what is the refund window", "assistant": "30 days"},
    {"user": "and for damaged items", "assistant": "also 30 days"},
    {"user": "how do I start a return", "assistant": "use the portal"},
    {"user": "thanks", "assistant": "you are welcome"},
]


def test_sliding_window():
    assert sliding_window(HISTORY, 2) == HISTORY[2:]
    assert sliding_window(HISTORY, 10) == HISTORY
    assert sliding_window(HISTORY, 0) == []


def test_summarise():
    summary = summarise_turns(HISTORY[:2])
    assert summary == "Summary: what is the refund window; and for damaged items"


def test_build_memory():
    summary, window = build_memory(HISTORY, 2)
    assert window == HISTORY[2:]
    assert summary == "Summary: what is the refund window; and for damaged items"


def test_build_memory_no_summary_needed():
    summary, window = build_memory(HISTORY[:2], 5)
    assert summary == ""
    assert window == HISTORY[:2]

def _run_tests():
    tests = [
        ("sliding window keeps the last turns", test_sliding_window),
        ("summarise compresses old turns", test_summarise),
        ("build memory splits old and new", test_build_memory),
        ("no summary when nothing slides out", test_build_memory_no_summary_needed),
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
      "A sliding window is a slice: history[-max_turns:] \u2014 but guard max_turns <= 0 first.",
      "summarise_turns takes the first 8 words of each turn's user text and joins them with '; '.",
      "Minimal fix: build_memory's older turns are history[:-max_turns] when the history is longer than the window, otherwise there is nothing to summarise.",
    ],
  },
  bugHunt: {
    title: "The memory that forgets yesterday and remembers last month",
    prompt: `Users say the assistant remembers the start of the conversation but forgets what they just said. The sliding window below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def sliding_window(history, max_turns):
    if max_turns <= 0:
        return []
    return history[:max_turns]
`,
    solution: String.raw`def sliding_window(history, max_turns):
    if max_turns <= 0:
        return []
    return history[-max_turns:]
`,
    tests: String.raw`HISTORY = [
    {"user": "first", "assistant": "a1"},
    {"user": "second", "assistant": "a2"},
    {"user": "third", "assistant": "a3"},
]


def test_keeps_last_turns():
    assert sliding_window(HISTORY, 2) == HISTORY[1:]


def test_keeps_the_latest():
    assert sliding_window(HISTORY, 1)[0]["user"] == "third"


def test_short_history_unchanged():
    assert sliding_window(HISTORY, 10) == HISTORY

def _run_tests():
    tests = [
        ("keeps the last turns", test_keeps_last_turns),
        ("keeps the latest turn", test_keeps_the_latest),
        ("short history unchanged", test_short_history_unchanged),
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
      "The window should hold the most recent turns. Which end of the list is most recent?",
      "Slicing from the front keeps the oldest turns \u2014 the ones the user has already moved past.",
      "Minimal fix: slice history[-max_turns:], not history[:max_turns].",
    ],
  },
  quiz: [
    {
      question: "What does a sliding window keep?",
      options: [
        "The first N turns",
        "The last N turns, verbatim",
        "A summary of everything",
        "Only the user's messages",
      ],
      answer: 1,
      explain: "It drops older turns so the token cost stays bounded.",
    },
    {
      question: "What is the sliding window's main weakness?",
      options: [
        "It is slow",
        "Amnesia: anything before the window is gone, including facts from turn 1",
        "It costs too much",
        "It stores too much",
      ],
      answer: 1,
      explain: "A fact stated early and referred to late is lost once it slides out.",
    },
    {
      question: "How does summarisation fix window amnesia?",
      options: [
        "It stores everything",
        "It compresses older turns into a short summary kept as a permanent note",
        "It enlarges the window",
        "It re-retrieves old turns",
      ],
      answer: 1,
      explain: "The summary keeps facts (names, dates, decisions) while the window slides on.",
    },
    {
      question: "Why should retrieved chunks NOT be stored in conversation history?",
      options: [
        "They are too long to store",
        "They can be re-retrieved, and storing them multiplies the token cost of every later turn",
        "They change too often",
        "The model cannot read them",
      ],
      answer: 1,
      explain: "History should hold the conversation; retrieval is re-run per turn.",
    },
    {
      question: "An unbounded conversation history causes what cost problem?",
      options: [
        "Nothing \u2014 history is free",
        "The 50th turn pays for all 49 previous turns, so cost grows with conversation length",
        "The model gets faster",
        "Summaries get longer",
      ],
      answer: 1,
      explain: "Cap the window and summarise the rest so cost stays flat.",
    },
  ],
};
