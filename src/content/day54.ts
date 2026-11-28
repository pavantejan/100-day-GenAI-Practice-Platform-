import type { DayContent } from "./types";

/**
 * Day 54 — Debugging agents: tracing.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day54: DayContent = {
  day: 54,
  phase: 3,
  kind: "content",
  title: "Debugging agents: tracing",
  concept: "Add tracing to an agent, diagnose a loop",
  minutes: 80,
  sections: [
    {
      heading: "You cannot debug what you cannot see",
      text: `An agent fails and all you have is the final answer — or the lack of one. Was it the retrieval, the tool call, the model's reasoning, or the loop itself? Without a trace, you are guessing. Tracing fixes that: every step of the run records a **span** — what ran, with what input, what it returned, and how long it took.

A trace is a list of spans in order. A model call is a span. A tool call is a span. A graph node is a span. Spans nest: the agent run contains the ReAct rounds, each round contains a model call and a tool call. When something goes wrong, you open the trace and read the run like a story: step 1 searched, step 2 searched the same thing, step 3 searched the same thing again — there is your loop, visible in three lines.

In this lesson the tracer is a small class you wrap around an agent's steps. LangSmith does the same thing in production, with a dashboard; the concepts — spans, inputs, outputs, nesting — are identical.`,
      examples: [
        {
          title: "A tracer records spans in order",
          code: String.raw`class Tracer:
    def __init__(self):
        self.spans = []

    def span(self, name, inputs, output):
        self.spans.append({"name": name, "inputs": inputs, "output": output})


tracer = Tracer()
tracer.span("search", {"query": "Paris"}, "Paris is the capital.")
tracer.span("generate", {"docs": 1}, "Paris")
for span in tracer.spans:
    print(span["name"], "->", span["output"])`,
          expectedOutput: "search -> Paris is the capital.\ngenerate -> Paris",
        },
        {
          title: "A trace shows a repeated call",
          code: String.raw`spans = [
    {"tool": "search", "args": "capital of France"},
    {"tool": "search", "args": "capital of France"},
    {"tool": "search", "args": "capital of France"},
]
for span in spans:
    print(span["tool"], span["args"])`,
          expectedOutput: "search capital of France\nsearch capital of France\nsearch capital of France",
        },
      ],
    },
    {
      heading: "Diagnosing a loop from the trace",
      text: `The most common agent failure is the loop: the same tool, the same arguments, again and again. From the outside it looks like the agent is "thinking". From the trace it is obvious — three identical spans in a row.

A loop detector reads the trace and flags it mechanically: scan the tool-call spans in order and count **consecutive repeats of the same tool with the same arguments**. Three in a row is a loop; the agent is stuck and the step budget is the only thing that will stop it.

Note the "same arguments" part. An agent that calls search three times with three different queries is doing research, not looping — that is legitimate work. A detector that flags the tool name alone will cry wolf on every multi-step task, and a detector that cries wolf gets ignored. Compare the tool **and** its arguments.`,
      examples: [
        {
          title: "Same tool, same args, three times: a loop",
          code: String.raw`def find_loops(spans, threshold=3):
    run = 1
    for i in range(1, len(spans)):
        if spans[i] == spans[i - 1]:
            run += 1
            if run >= threshold:
                return True
        else:
            run = 1
    return False


print(find_loops([("search", "Paris"), ("search", "Paris"), ("search", "Paris")]))
print(find_loops([("search", "Paris"), ("search", "Rome"), ("search", "Berlin")]))`,
          expectedOutput: "True\nFalse",
        },
      ],
    },
    {
      heading: "Why it matters in production",
      text: `Tracing is the difference between "the agent is slow" and "the agent called search 14 times with the same query because the observation was never written to the scratchpad". The first is a complaint; the second is a diagnosis with a fix attached.

In production, traces are also your cost ledger and your audit trail: every model call, every token count, every tool argument, in order. When a user asks why the agent did something, the trace is the answer. When the bill spikes, the trace shows which runs looped.

> Why it matters in production: ship every agent with tracing on from day one. The run you cannot see is the run you cannot fix — and the loop you cannot see is the one that burns your budget at 2am.`,
      examples: [
        {
          title: "A trace entry per agent step",
          code: String.raw`trace = []
trace.append({"step": 1, "kind": "model", "text": "Thought: search for Paris"})
trace.append({"step": 2, "kind": "tool", "text": "search[capital of France]"})
trace.append({"step": 3, "kind": "model", "text": "Final Answer: Paris"})
print("spans:", len(trace))
print("last:", trace[-1]["text"])`,
          expectedOutput: "spans: 3\nlast: Final Answer: Paris",
        },
      ],
    },
  ],
  challenge: {
    title: "Add tracing to an agent and diagnose a loop",
    prompt: `Implement the \`Tracer\` class below. \`span(name, kind, detail)\` records a span dict with those three fields. \`tool_calls()\` returns the (tool, args) pairs from spans of kind "tool", in order. \`find_loops(threshold)\` returns True when the same tool is called with the same arguments \`threshold\` times in a row — different arguments must not count as a loop.`,
    starter: String.raw`class Tracer:
    """Records spans for one agent run and diagnoses loops."""

    def __init__(self):
        self.spans = []

    def span(self, name, kind, detail):
        """Record a span. kind is "model", "tool" or "node"."""
        raise NotImplementedError("Tracer.span is not implemented yet")

    def tool_calls(self):
        """Return [(tool, args), ...] for tool spans, in order."""
        raise NotImplementedError("Tracer.tool_calls is not implemented yet")

    def find_loops(self, threshold=3):
        """True when the same tool + args repeats threshold times in a row."""
        raise NotImplementedError("Tracer.find_loops is not implemented yet")
`,
    solution: String.raw`class Tracer:
    """Records spans for one agent run and diagnoses loops."""

    def __init__(self):
        self.spans = []

    def span(self, name, kind, detail):
        """Record a span. kind is "model", "tool" or "node"."""
        self.spans.append({"name": name, "kind": kind, "detail": detail})

    def tool_calls(self):
        """Return [(tool, args), ...] for tool spans, in order."""
        calls = []
        for span in self.spans:
            if span["kind"] == "tool":
                calls.append((span["name"], span["detail"]))
        return calls

    def find_loops(self, threshold=3):
        """True when the same tool + args repeats threshold times in a row."""
        calls = self.tool_calls()
        run = 1
        for i in range(1, len(calls)):
            if calls[i] == calls[i - 1]:
                run += 1
                if run >= threshold:
                    return True
            else:
                run = 1
        return False
`,
    tests: String.raw`def test_spans_recorded_in_order():
    tracer = Tracer()
    tracer.span("search", "tool", "Paris")
    tracer.span("generate", "model", "Paris")
    assert len(tracer.spans) == 2
    assert tracer.spans[0] == {"name": "search", "kind": "tool", "detail": "Paris"}
    assert tracer.spans[1]["kind"] == "model"


def test_tool_calls_filters_by_kind():
    tracer = Tracer()
    tracer.span("search", "tool", "Paris")
    tracer.span("think", "model", "hmm")
    tracer.span("fetch", "tool", "example.com")
    assert tracer.tool_calls() == [("search", "Paris"), ("fetch", "example.com")]


def test_loop_detected():
    tracer = Tracer()
    for _ in range(3):
        tracer.span("search", "tool", "capital of France")
    assert tracer.find_loops() is True


def test_different_args_are_not_a_loop():
    tracer = Tracer()
    tracer.span("search", "tool", "Paris")
    tracer.span("search", "tool", "Rome")
    tracer.span("search", "tool", "Berlin")
    assert tracer.find_loops() is False


def test_two_repeats_are_not_a_loop():
    tracer = Tracer()
    tracer.span("search", "tool", "Paris")
    tracer.span("search", "tool", "Paris")
    assert tracer.find_loops() is False


def test_loop_after_other_calls():
    tracer = Tracer()
    tracer.span("search", "tool", "Paris")
    tracer.span("fetch", "tool", "example.com")
    for _ in range(3):
        tracer.span("search", "tool", "Rome")
    assert tracer.find_loops() is True


def _run_tests():
    tests = [
        ("spans recorded in order", test_spans_recorded_in_order),
        ("tool_calls filters by kind", test_tool_calls_filters_by_kind),
        ("repeated identical calls are a loop", test_loop_detected),
        ("different args are not a loop", test_different_args_are_not_a_loop),
        ("two repeats are not a loop", test_two_repeats_are_not_a_loop),
        ("loop after other calls detected", test_loop_after_other_calls),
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
      "span appends a dict with name, kind and detail. tool_calls filters spans by kind 'tool' and returns (name, detail) pairs in order.",
      "find_loops walks the tool calls counting consecutive equal pairs — reset the run to 1 when the pair changes, return True when the run reaches the threshold.",
      "Minimal fix: compare full (tool, args) pairs, not just the tool name; count consecutive repeats and return True at threshold.",
    ],
  },
  bugHunt: {
    title: "The loop detector that cries wolf",
    prompt: `This loop detector flags every multi-step task as a loop: an agent that searches for Paris, then Rome, then Berlin gets flagged, although it is doing legitimate research. The detector compares the tool name only and ignores the arguments. The tests below pin down the behaviour. Only \`find_loops\` is wrong; span recording and filtering are fine.`,
    starter: String.raw`class Tracer:
    def __init__(self):
        self.spans = []

    def span(self, name, kind, detail):
        self.spans.append({"name": name, "kind": kind, "detail": detail})

    def tool_calls(self):
        calls = []
        for span in self.spans:
            if span["kind"] == "tool":
                calls.append((span["name"], span["detail"]))
        return calls

    def find_loops(self, threshold=3):
        calls = self.tool_calls()
        run = 1
        for i in range(1, len(calls)):
            if calls[i][0] == calls[i - 1][0]:
                run += 1
                if run >= threshold:
                    return True
            else:
                run = 1
        return False
`,
    solution: String.raw`class Tracer:
    def __init__(self):
        self.spans = []

    def span(self, name, kind, detail):
        self.spans.append({"name": name, "kind": kind, "detail": detail})

    def tool_calls(self):
        calls = []
        for span in self.spans:
            if span["kind"] == "tool":
                calls.append((span["name"], span["detail"]))
        return calls

    def find_loops(self, threshold=3):
        calls = self.tool_calls()
        run = 1
        for i in range(1, len(calls)):
            if calls[i] == calls[i - 1]:
                run += 1
                if run >= threshold:
                    return True
            else:
                run = 1
        return False
`,
    tests: String.raw`def test_different_args_not_a_loop():
    tracer = Tracer()
    tracer.span("search", "tool", "Paris")
    tracer.span("search", "tool", "Rome")
    tracer.span("search", "tool", "Berlin")
    assert tracer.find_loops() is False


def test_real_loop_still_detected():
    tracer = Tracer()
    for _ in range(3):
        tracer.span("search", "tool", "capital of France")
    assert tracer.find_loops() is True


def test_two_repeats_not_a_loop():
    tracer = Tracer()
    tracer.span("search", "tool", "Paris")
    tracer.span("search", "tool", "Paris")
    assert tracer.find_loops() is False


def _run_tests():
    tests = [
        ("different args are not a loop", test_different_args_not_a_loop),
        ("real loop still detected", test_real_loop_still_detected),
        ("two repeats are not a loop", test_two_repeats_not_a_loop),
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
      "Three searches for three different cities are research, not a loop. What does the detector compare — the whole call, or just part of it?",
      "The bug is in find_loops: it compares calls[i][0] == calls[i-1][0], the tool name only, and ignores the arguments.",
      "Minimal fix: compare the full pair — `if calls[i] == calls[i - 1]` — so only identical tool + args count as a repeat.",
    ],
  },
  quiz: [
    {
      question: "What is a span in agent tracing?",
      options: [
        "The time between two model calls",
        "One recorded step: what ran, with what input, what it returned",
        "A token in the context window",
        "A line in the system prompt",
      ],
      answer: 1,
      explain: "A span records one step — its name, kind, inputs and outputs — in the order it ran.",
    },
    {
      question: "What does a loop look like in a trace?",
      options: [
        "One very long span",
        "The same tool called with the same arguments, several times in a row",
        "Many different tools in a row",
        "A span with no output",
      ],
      answer: 1,
      explain: "Identical consecutive tool calls are the signature of a stuck agent — visible in three lines of trace.",
    },
    {
      question: "Why must a loop detector compare the tool arguments, not just the tool name?",
      options: [
        "Arguments are faster to compare",
        "Because calling the same tool with different arguments is legitimate research, not a loop",
        "Because tool names are always the same",
        "Because arguments are encrypted",
      ],
      answer: 1,
      explain: "Search for Paris, Rome, Berlin is research. Search for Paris three times is a loop. Only the arguments tell them apart.",
    },
    {
      question: "What is the first thing to check when an agent run is slow?",
      options: [
        "The model's temperature",
        "The trace — which spans repeat, which tool was called most, where the time went",
        "The system prompt length",
        "The user's question",
      ],
      answer: 1,
      explain: "The trace shows the run step by step: repeats, slow tools, and where the steps went.",
    },
    {
      question: "A loop detector flags an agent that searched Paris, Rome and Berlin. What is wrong with the detector?",
      options: [
        "The threshold is too low",
        "It compares only the tool name, so different-argument calls look like repeats",
        "It ignores model spans",
        "It counts spans instead of calls",
      ],
      answer: 1,
      explain: "Comparing names only flags any three calls to the same tool. The detector must compare tool plus arguments.",
    },
  ],
};
