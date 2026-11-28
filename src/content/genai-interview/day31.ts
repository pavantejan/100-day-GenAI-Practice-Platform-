import type { DayContent } from "../types";

/**
 * GenAI Interview Day 31 — Coding: token-budget trimmer.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday31: DayContent = {
  day: 31,
  phase: 2,
  kind: "content",
  title: "Coding: token-budget trimmer",
  concept: "Fit the context window",
  minutes: 80,
  sections: [
    {
      heading: "The drill: fit the conversation into the window",
      text: `The interviewer asks you to trim a conversation so it fits the context window. The rules are the product decisions: the system prompt always stays, the most recent messages stay, and the oldest messages go first — because the recent ones are what the model needs to answer the current question.

The token estimate is the day-1 rule: about 4 characters per token, rounded up. The budget is the window minus room for the answer — a 128k window with a 2k answer reserve leaves 126k for the conversation. The trimmer walks the messages from the oldest, dropping non-system messages until the total fits, and returns what is left in the original order.

The follow-up is usually "what about the dropped messages — is the information just gone?" The answer is summarisation: before dropping a block of old messages, summarise them into one short message ("earlier, the user asked about refunds and was told the policy") and keep the summary. Trimming without a summary loses the history; trimming with one keeps its shape.`,
      examples: [
        {
          title: "Drop the oldest, keep the system prompt",
          code: String.raw`import math

def estimate_tokens(text):
    return math.ceil(len(text) / 4)

messages = [("system", "You are a helpful concierge."),
            ("user", "What time is the buffet?"),
            ("assistant", "The buffet opens at 6pm."),
            ("user", "And the show?")]
for role, text in messages:
    print(role, estimate_tokens(text), "tokens")`,
          expectedOutput: "system 7 tokens\nuser 6 tokens\nassistant 6 tokens\nuser 4 tokens",
        }
      ],
    },
    {
      heading: "The order of operations matters",
      text: `Trim from the oldest end, one message at a time, re-checking the total after each drop. Stop as soon as it fits — dropping more than necessary throws away context the model could have used. And never drop the system prompt: without it, the model loses its instructions, its grounding rules and its persona in one cut.

The edge cases the tests will check: a conversation that already fits is returned unchanged; a single system message that alone exceeds the budget is still kept (there is nothing else to drop, and the caller must handle it); and an empty conversation returns empty. The trimmer's job is to fit, not to judge — if the system prompt alone does not fit, that is the caller's problem to report, not the trimmer's to hide.

The follow-up interviewers ask: "How do you count tokens exactly?" The answer is the tokenizer, not the estimate — the 4-characters rule is for planning, and the real count comes from the model's tokenizer before the call. In this drill the estimate is the spec, and the tests use it.`,
      examples: [
        {
          title: "Stop as soon as it fits",
          code: String.raw`messages = [("system", "Be helpful."), ("user", "a" * 100), ("user", "b" * 100)]
budget = 40
total = sum((len(t) + 3) // 4 for _, t in messages)
print("total tokens:", total, "budget:", budget)
print("drop the oldest non-system message, re-check, stop when it fits")`,
          expectedOutput: "total tokens: 53 budget: 40\ndrop the oldest non-system message, re-check, stop when it fits",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three mistakes that fail the drill:

- **Dropping the newest messages.** The recent messages are the context for the current question. Dropping them to save the oldest ones is backwards — the model answers the latest question, not the first one.
- **Dropping the system prompt.** The system prompt is the instructions. A trimmer that drops it to fit the budget has broken the system to save it.
- **Trimming by characters, not tokens.** The window is counted in tokens. Cutting by characters repeats the day-1 mistake — count tokens, even when the count is an estimate.

> Why it matters in production: every long conversation hits the window eventually. A trimmer that drops the right messages is invisible; one that drops the wrong ones makes the model forget the question it is answering.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Token-budget trimmer",
    prompt: `Implement \`estimate_tokens(text)\` and \`trim_messages(messages, budget)\`. \`estimate_tokens\` is ceil(len(text) / 4). \`messages\` is a list of (role, text) pairs; \`trim_messages\` drops the oldest non-system messages, one at a time, until the total token count fits within \`budget\`, and returns the survivors in original order. System messages are never dropped. When nothing more can be dropped, return what is left even if it still exceeds the budget.`,
    starter: String.raw`import math


def estimate_tokens(text):
    """Rough token count: 1 token per 4 characters, rounded up."""
    raise NotImplementedError("estimate_tokens is not implemented yet")


def trim_messages(messages, budget):
    """Drop the oldest non-system messages until the total fits."""
    raise NotImplementedError("trim_messages is not implemented yet")
`,
    solution: String.raw`import math


def estimate_tokens(text):
    """Rough token count: 1 token per 4 characters, rounded up."""
    return math.ceil(len(text) / 4)


def trim_messages(messages, budget):
    """Drop the oldest non-system messages until the total fits."""
    kept = list(messages)
    while sum(estimate_tokens(t) for _, t in kept) > budget:
        droppable = [i for i, (role, _) in enumerate(kept) if role != "system"]
        if not droppable:
            break
        kept.pop(droppable[0])
    return kept
`,
    tests: String.raw`def test_fits():
    msgs = [("system", "Be helpful."), ("user", "hi")]
    assert trim_messages(msgs, 100) == msgs
def test_oldest():
    msgs = [("system", "Be helpful."), ("user", "a" * 40), ("user", "b" * 40), ("user", "c" * 40)]
    result = trim_messages(msgs, 25)
    assert result[0][0] == "system"
    assert result[-1][1] == "c" * 40
    assert sum(estimate_tokens(t) for _, t in result) <= 25
def test_system():
    msgs = [("system", "x" * 100), ("user", "y" * 40)]
    result = trim_messages(msgs, 5)
    assert result[0][0] == "system"
def test_empty():
    assert trim_messages([], 10) == []
def test_minimal():
    msgs = [("system", "Be helpful."), ("user", "a" * 40), ("user", "b" * 40)]
    result = trim_messages(msgs, 22)
    assert len(result) == 2
def _run_tests():
    tests = [
        ("fits already returns unchanged", test_fits),
        ("drops the oldest non-system first", test_oldest),
        ("system prompt is never dropped", test_system),
        ("empty conversation stays empty", test_empty),
        ("stops as soon as it fits", test_minimal),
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
      "Total the tokens, then drop the oldest non-system message and re-check.",
      "System messages are never droppable — skip them when choosing what to drop.",
      "Minimal fix: while the total exceeds the budget and a non-system message exists, pop the first non-system message.",
    ],
  },
  bugHunt:   {
    title: "The trimmer that forgets the question",
    prompt: `This trimmer drops the newest messages first, so the model loses the question it is answering and keeps the small talk from an hour ago. The token counting is right and the system prompt is protected — only the drop order is wrong. Find the bug and fix it.`,
    starter: String.raw`import math


def estimate_tokens(text):
    return math.ceil(len(text) / 4)


def trim_messages(messages, budget):
    kept = list(messages)
    while sum(estimate_tokens(t) for _, t in kept) > budget:
        droppable = [i for i, (role, _) in enumerate(kept) if role != "system"]
        if not droppable:
            break
        kept.pop(droppable[-1])
    return kept
`,
    solution: String.raw`import math


def estimate_tokens(text):
    return math.ceil(len(text) / 4)


def trim_messages(messages, budget):
    kept = list(messages)
    while sum(estimate_tokens(t) for _, t in kept) > budget:
        droppable = [i for i, (role, _) in enumerate(kept) if role != "system"]
        if not droppable:
            break
        kept.pop(droppable[0])
    return kept
`,
    tests: String.raw`def test_newest():
    msgs = [("system", "Be helpful."), ("user", "a" * 40), ("user", "b" * 40), ("user", "c" * 40)]
    result = trim_messages(msgs, 25)
    assert result[-1][1] == "c" * 40
def test_oldest():
    msgs = [("system", "Be helpful."), ("user", "a" * 40), ("user", "b" * 40)]
    result = trim_messages(msgs, 13)
    assert all(t != "a" * 40 for _, t in result)
def test_system():
    msgs = [("system", "x" * 100), ("user", "y" * 40)]
    assert trim_messages(msgs, 5)[0][0] == "system"
def _run_tests():
    tests = [
        ("newest message survives", test_newest),
        ("oldest non-system is dropped", test_oldest),
        ("system prompt survives", test_system),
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
      "The newest message is gone and the oldest small talk survived — which end is being dropped from?",
      "The trimmer pops the last droppable message instead of the first.",
      "Minimal fix: pop droppable[0], not droppable[-1].",
    ],
  },
  quiz: [
    {
      question: "Which messages does a token-budget trimmer drop first?",
      options: [
        "The system prompt",
        "The oldest non-system messages",
        "The newest messages",
        "The longest messages",
      ],
      answer: 1,
      explain: "The recent messages are the context for the current question. Drop the oldest first, keep the system prompt always.",
    },
    {
      question: "Why must the system prompt never be dropped?",
      options: [
        "It is the longest",
        "Without it the model loses its instructions, grounding rules and persona",
        "It is first in the list",
        "The API requires it",
      ],
      answer: 1,
      explain: "The system prompt carries the instructions. Dropping it to fit the budget breaks the system to save it.",
    },
    {
      question: "When should the trimmer stop dropping messages?",
      options: [
        "When half are gone",
        "As soon as the total fits the budget",
        "When only the system prompt is left",
        "Never — drop everything",
      ],
      answer: 1,
      explain: "Dropping more than necessary throws away context the model could have used. Stop the moment it fits.",
    },
    {
      question: "What happens to the dropped messages in a good design?",
      options: [
        "They are deleted forever",
        "They are summarised into one short message that keeps their shape",
        "They are stored in the prompt",
        "Nothing",
      ],
      answer: 1,
      explain: "Trimming without a summary loses the history. A summary message preserves what was discussed in a few tokens.",
    },
    {
      question: "Why trim by tokens and not by characters?",
      options: [
        "Characters are slower to count",
        "The window is counted in tokens — cutting by characters repeats the day-1 mistake",
        "Tokens are smaller",
        "The API counts characters",
      ],
      answer: 1,
      explain: "The context window is a token budget. Character counts are wrong in both directions, exactly as on day 1.",
    }
  ],
};
