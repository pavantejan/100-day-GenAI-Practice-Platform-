import type { DayContent } from "../types";

/**
 * GenAI Interview Day 76 — Observability: Langfuse and OpenTelemetry.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday76: DayContent = {
  day: 76,
  phase: 4,
  kind: "content",
  title: "Observability: Langfuse and OpenTelemetry",
  concept: "Traces that explain a bad answer",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the model answer",
      text: `The interviewer asks: "How do you observe a GenAI system in production — and what are Langfuse and OpenTelemetry for?" The model answer starts with the question observability answers: why did the system give this answer?

A GenAI answer is not one call; it is a trace — a chain of spans: the retrieval span with the chunks it returned, the prompt span with the exact prompt sent, the model span with the tokens and the cost, the tool spans with what each tool did. OpenTelemetry is the standard that carries those spans: every service emits traces, metrics and logs in the same format, and they land in one backend where they can be searched. Langfuse is the GenAI layer on top of that shape: it stores the traces with the prompts, the completions, the scores and the evals, so a bad answer can be replayed and graded.

The difference matters. OpenTelemetry tells you the system was slow — the retrieval span took 800 milliseconds. Langfuse tells you the answer was wrong — the retrieval returned the wrong chunks, and the trace shows which ones. One is infrastructure observability; the other is answer observability. A production GenAI system needs both.`,
      examples: [
        {
          title: "A trace is a chain of spans",
          code: String.raw`spans = ["retrieval", "prompt", "model", "tools"]
print(len(spans), "spans in one answer")`,
          expectedOutput: "4 spans in one answer",
        },
        {
          title: "OpenTelemetry carries, Langfuse explains",
          code: String.raw`print("OTel: it was slow. Langfuse: it was wrong.")`,
          expectedOutput: "OTel: it was slow. Langfuse: it was wrong.",
        },
      ],
    },
    {
      heading: "Follow-ups: what to trace, what to score, and cost",
      text: `The first follow-up is what to trace: "What goes in a span?" The inputs and outputs that decide the answer — the query, the retrieved chunk ids and scores, the prompt, the model name, the completion, the token counts and the cost. Never the secrets: API keys, PII in full, or credentials are redacted before the span is stored, because a trace backend full of PII is a breach waiting for a reader.

The second follow-up is scoring: "How do you know which traces matter?" Every trace gets a score — faithfulness, relevance, user feedback — from an eval or a human, and the bad ones are the ones you read. A thousand traces a day is noise; ten traces scored below 0.5 is the work list. Langfuse exists to make that list: filter by score, open the worst trace, see the chunks and the prompt, fix the retrieval.

The third follow-up is cost: "Tracing every call is expensive — what do you sample?" Everything for errors and low scores, a sample of the rest — one in ten, or one in a hundred at high volume. Sampling is a budget decision, and the answer names the rate and what is always kept: errors, low scores, and the traces a user flagged.`,
      examples: [
        {
          title: "Score every trace, read the bad ones",
          code: String.raw`print("ten traces below 0.5: the work list")`,
          expectedOutput: "ten traces below 0.5: the work list",
        },
      ],
    },
    {
      heading: "Common wrong answers",
      text: `The common wrong answers treat observability as logging. "We log the prompts" — logs are not traces: they have no span hierarchy, no timing per step, no cost per call, and they cannot show which retrieval chunk led to which answer. "We use Langfuse instead of OpenTelemetry" — they are not alternatives; Langfuse consumes the trace shape OpenTelemetry standardises, and a system that picks one and drops the other loses either the infrastructure view or the answer view.

Another trap: "we trace everything, including the API keys." Traces are stored, searched and shared — more widely than the request path — so anything sensitive in a trace is sensitive everywhere it lands. Redaction is part of the design, not an afterthought, and the interview answer says what is redacted before the span is written.

> Why it matters in production: a GenAI system without traces is a system whose bad answers cannot be explained. The trace is the evidence — the chunks, the prompt, the model, the cost — and the score is what tells you which traces to read.`,
      examples: [
        {
          title: "Redact before storing",
          code: String.raw`print("no API keys, no full PII in traces")`,
          expectedOutput: "no API keys, no full PII in traces",
        },
      ],
    },
  ],
  challenge: {
    title: "Is this span over budget?",
    prompt: `Implement \`span_over_budget(duration_ms, budget_ms)\`. Return True when a trace span took longer than its budget — strictly longer. A span exactly at budget is fine; a span one millisecond over is not.

TIMEBOX: 10 minutes. Self-grade: 1000 against a 1000 budget is False; 1001 is True — the boundary is the test.`,
    starter: String.raw`def span_over_budget(duration_ms, budget_ms):
    """Return True when duration_ms is strictly over budget_ms."""
    raise NotImplementedError("span_over_budget is not implemented yet")
`,
    solution: String.raw`def span_over_budget(duration_ms, budget_ms):
    """Return True when duration_ms is strictly over budget_ms."""
    return duration_ms > budget_ms
`,
    tests: String.raw`def test_over_budget():
    assert span_over_budget(1001, 1000) is True
    assert span_over_budget(2000, 1000) is True


def test_exactly_at_budget_is_fine():
    assert span_over_budget(1000, 1000) is False


def test_under_budget():
    assert span_over_budget(800, 1000) is False
    assert span_over_budget(0, 1000) is False


def _run_tests():
    tests = [
        ("over budget", test_over_budget),
        ("exactly at budget is fine", test_exactly_at_budget_is_fine),
        ("under budget", test_under_budget)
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
      "Over budget means strictly longer than the budget — not at it, not under it.",
      "One comparison does it: duration against budget.",
      "Minimal fix: return duration_ms > budget_ms.",
    ],
  },
  bugHunt: {
    title: "The alert that fires on time",
    prompt: `This span check drives a latency alert, but it fires for spans that are exactly on budget — and the team has stopped trusting it. The tests below pin down the behaviour. Find the bug and fix it — only the comparison is wrong.`,
    starter: String.raw`def span_over_budget(duration_ms, budget_ms):
    return duration_ms >= budget_ms
`,
    solution: String.raw`def span_over_budget(duration_ms, budget_ms):
    return duration_ms > budget_ms
`,
    tests: String.raw`def test_exactly_at_budget_is_fine():
    assert span_over_budget(1000, 1000) is False


def test_over_budget():
    assert span_over_budget(1001, 1000) is True


def test_under_budget():
    assert span_over_budget(800, 1000) is False


def _run_tests():
    tests = [
        ("exactly at budget is fine", test_exactly_at_budget_is_fine),
        ("over budget", test_over_budget),
        ("under budget", test_under_budget)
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
      "A span at exactly 1000ms against a 1000ms budget should not alert. What does >= do at exactly 1000?",
      "Over budget is strictly over — the boundary itself is fine.",
      "Minimal fix: use > instead of >=.",
    ],
  },
  quiz: [
    {
      question: "What does a GenAI trace contain?",
      options: [
        "Only the final answer",
        "A chain of spans: retrieval with its chunks, the exact prompt, the model call with tokens and cost, and tool spans",
        "Only the latency",
        "Only the errors",
      ],
      answer: 1,
      explain: "A trace is the evidence for an answer: which chunks, which prompt, which model, what it cost. Without it, a bad answer cannot be explained.",
    },
    {
      question: "How do OpenTelemetry and Langfuse differ?",
      options: [
        "They are the same thing",
        "OpenTelemetry standardises traces, metrics and logs; Langfuse is the GenAI layer that stores traces with prompts, completions, scores and evals",
        "Langfuse replaces OpenTelemetry",
        "OpenTelemetry is only for errors",
      ],
      answer: 1,
      explain: "OTel tells you the system was slow; Langfuse tells you the answer was wrong. A production system needs both views.",
    },
    {
      question: "What must never go into a trace span?",
      options: [
        "The query",
        "API keys, credentials, and PII in full — redacted before the span is stored",
        "The token counts",
        "The model name",
      ],
      answer: 1,
      explain: "Traces are stored, searched and shared more widely than the request path. Sensitive data in a trace is sensitive everywhere it lands.",
    },
    {
      question: "How do you find the traces worth reading?",
      options: [
        "Read all of them",
        "Score every trace — faithfulness, relevance, user feedback — and read the ones below 0.5; a thousand traces a day is noise, ten bad ones is the work list",
        "Read a random sample",
        "Only read the slow ones",
      ],
      answer: 1,
      explain: "Scores turn a flood of traces into a work list. Filter by score, open the worst trace, fix the retrieval.",
    },
    {
      question: "Tracing every call is expensive. What do you sample?",
      options: [
        "Nothing — trace everything",
        "Everything for errors and low scores, a sample of the rest — one in ten or one in a hundred at volume",
        "Only the errors",
        "Only the first call of the day",
      ],
      answer: 1,
      explain: "Sampling is a budget decision. Always keep errors, low scores, and user-flagged traces; sample the rest.",
    },
  ],
};
