import type { DayContent } from "../types";

/**
 * GenAI Interview Day 13 — Observability: traces, metrics, evals in prod.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday13: DayContent = {
  day: 13,
  phase: 1,
  kind: "content",
  title: "Observability: traces, metrics, evals in prod",
  concept: "Seeing the system",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the answer in one breath",
      text: `The interviewer asks: "The system is live and a user reports a bad answer. How do you find out what happened?" The model answer is: follow the trace.

**Tracing** records every step of one request as a span: retrieval (which chunks, which scores), the prompt that was sent, the model call (which model, how many tokens, how long), and the post-processing. When a user reports a bad answer, the trace is the crime scene — it shows whether the retrieval failed, the prompt was wrong, or the model invented the answer.

**Metrics** are the aggregates over many traces: p50/p95 latency per stage, cost per request, error rate, and the eval metrics (faithfulness, hallucination rate) computed on a sample of live traffic. Metrics tell you something is wrong; a trace tells you what.

**Evals in prod** close the loop: a sample of real questions is graded continuously against the rubric, so a slow degradation — a model update, a stale index, a drift in what users ask — shows up as a falling score before users complain in bulk.`,
      examples: [
        {
          title: "A trace is the crime scene",
          code: String.raw`TRACE = [
    ("retrieval", 120, "3 chunks, best score 0.81"),
    ("prompt build", 15, "system + 3 chunks + question"),
    ("model call", 1400, "gpt-4.1, 900 in / 220 out"),
    ("post-processing", 40, "citations attached"),
]
for stage, ms, note in TRACE:
    print(stage, "-", ms, "ms —", note)
print("total:", sum(ms for _, ms, _ in TRACE), "ms")`,
          expectedOutput: "retrieval - 120 ms — 3 chunks, best score 0.81\nprompt build - 15 ms — system + 3 chunks + question\nmodel call - 1400 ms — gpt-4.1, 900 in / 220 out\npost-processing - 40 ms — citations attached\ntotal: 1575 ms",
        }
      ],
    },
    {
      heading: "What to log, and what never to log",
      text: `Log the inputs to every decision: the question, the retrieved chunk ids and scores, the model name, the token counts, the latency per stage, and the final answer. That is the minimum set that lets you replay a failure. Add the eval scores for the sampled traffic, and you can watch quality drift day by day.

Never log raw PII, secrets, or full document contents you do not own the right to store. Redact at the boundary (day 7), keep the chunk ids instead of the chunk text where you can, and set a retention policy — traces are evidence, not an archive.

The follow-up interviewers ask: "How do you know the evals in prod are not lying?" The answer is sampling discipline: grade a random sample, not the easy ones; keep a human-graded golden set that never changes, so the judge's drift is measurable; and watch for the judge agreeing with itself more than with humans — that is the sign the rubric, not the system, changed.`,
      examples: [
        {
          title: "Error rate, per stage",
          code: String.raw`def error_rate(events):
    if not events:
        return 0.0
    errors = sum(1 for e in events if e == "error")
    return round(errors / len(events), 2)

print(error_rate(["ok", "ok", "error", "ok", "error"]))
print(error_rate(["ok", "ok", "ok"]))
print(error_rate([]))`,
          expectedOutput: "0.4\n0.0\n0.0",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three answers that lose marks:

- **"We log everything."** Logging everything is how PII ends up in the logs and how nobody can find anything. Log the decision inputs, redact the rest, and keep a retention policy.
- **"We watch the average latency."** Averages hide the tail and the stage. Per-stage p95 is the number that finds the bottleneck; the overall average finds nothing.
- **"We will notice when users complain."** Users complain late, and only the angry ones. Continuous evals on sampled live traffic notice first — that is the whole point of observability.

> Why it matters in production: a system you cannot observe is a system you cannot fix. Traces, metrics and evals are what turn "users say it got worse" into "retrieval p95 doubled on Tuesday after the re-index".`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Trace analysis: slowest stage and error rate",
    prompt: `Implement \`slowest_stage(trace)\` and \`error_rate(events)\`. \`trace\` is a list of (stage, ms) pairs; \`slowest_stage\` returns the stage name with the largest ms, or None for an empty trace. \`events\` is a list of "ok"/"error" strings; \`error_rate\` returns errors / total, or 0.0 for an empty list.`,
    starter: String.raw`def slowest_stage(trace):
    """Name of the slowest stage in the trace, or None when empty."""
    raise NotImplementedError("slowest_stage is not implemented yet")


def error_rate(events):
    """Fraction of events that are errors (0.0 when empty)."""
    raise NotImplementedError("error_rate is not implemented yet")
`,
    solution: String.raw`def slowest_stage(trace):
    """Name of the slowest stage in the trace, or None when empty."""
    if not trace:
        return None
    return max(trace, key=lambda s: s[1])[0]


def error_rate(events):
    """Fraction of events that are errors (0.0 when empty)."""
    if not events:
        return 0.0
    errors = sum(1 for e in events if e == "error")
    return errors / len(events)
`,
    tests: String.raw`def test_slowest():
    trace = [("retrieval", 120), ("model call", 1400), ("post-processing", 40)]
    assert slowest_stage(trace) == "model call"
    assert slowest_stage([]) is None
def test_first():
    assert slowest_stage([("retrieval", 900), ("model call", 100)]) == "retrieval"
def test_rate():
    assert error_rate(["ok", "ok", "error", "ok", "error"]) == 0.4
    assert error_rate(["ok", "ok"]) == 0.0
    assert error_rate(["error", "error"]) == 1.0
def test_empty():
    assert error_rate([]) == 0.0
def _run_tests():
    tests = [
        ("slowest stage wins", test_slowest),
        ("first stage can be slowest", test_first),
        ("error rate is errors over total", test_rate),
        ("empty events are zero", test_empty),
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
      "The slowest stage is the largest ms value — max with a key.",
      "Error rate divides by all events, not just the successful ones.",
      "Minimal fix: slowest_stage returns max(trace, key=ms); error_rate returns errors / len(events), 0.0 when empty.",
    ],
  },
  bugHunt:   {
    title: "The error rate that counts against successes",
    prompt: `This error rate says 25% when the true rate is 20% — the dashboard keeps crying wolf and the team stopped trusting it. The slowest-stage function is right — only the error-rate denominator is wrong. Find the bug and fix it.`,
    starter: String.raw`def slowest_stage(trace):
    if not trace:
        return None
    return max(trace, key=lambda s: s[1])[0]


def error_rate(events):
    if not events:
        return 0.0
    errors = sum(1 for e in events if e == "error")
    ok = sum(1 for e in events if e == "ok")
    return errors / ok if ok else 1.0
`,
    solution: String.raw`def slowest_stage(trace):
    if not trace:
        return None
    return max(trace, key=lambda s: s[1])[0]


def error_rate(events):
    if not events:
        return 0.0
    errors = sum(1 for e in events if e == "error")
    return errors / len(events)
`,
    tests: String.raw`def test_rate():
    assert error_rate(["ok", "ok", "error", "ok", "error"]) == 0.4
def test_all():
    assert error_rate(["error", "error"]) == 1.0
def test_none():
    assert error_rate(["ok", "ok", "ok"]) == 0.0
def _run_tests():
    tests = [
        ("rate is errors over all events", test_rate),
        ("all errors is 1.0", test_all),
        ("no errors is 0.0", test_none),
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
      "Two errors in five events should be 0.4 — what does the code divide by?",
      "The denominator is the count of successes, not the count of all events.",
      "Minimal fix: divide errors by len(events).",
    ],
  },
  quiz: [
    {
      question: "A user reports a bad answer. What do you look at first?",
      options: [
        "The model's training data",
        "The trace for that request — which chunks, which prompt, which model, how long",
        "The average latency",
        "The code",
      ],
      answer: 1,
      explain: "The trace is the crime scene: it shows whether retrieval failed, the prompt was wrong, or the model invented the answer.",
    },
    {
      question: "What is the difference between metrics and traces?",
      options: [
        "There is none",
        "Metrics are aggregates over many requests; a trace is one request's full story",
        "Traces are averages",
        "Metrics are per-request",
      ],
      answer: 1,
      explain: "Metrics tell you something is wrong; a trace tells you what. You need both — aggregates to notice, traces to diagnose.",
    },
    {
      question: "Why grade a random sample of live traffic continuously?",
      options: [
        "To spend tokens",
        "So a slow degradation — model update, stale index, drift in questions — shows up before users complain in bulk",
        "To test the judge",
        "To fill the logs",
      ],
      answer: 1,
      explain: "Continuous evals on sampled live traffic notice quality drift first. Users complain late, and only the angry ones.",
    },
    {
      question: "What should a trace never contain?",
      options: [
        "The model name",
        "Raw PII, secrets, or full document contents you have no right to store",
        "The token counts",
        "The latency per stage",
      ],
      answer: 1,
      explain: "Redact PII at the boundary and keep chunk ids instead of chunk text where possible. Traces are evidence, not an archive.",
    },
    {
      question: "How do you know the production judge is not lying?",
      options: [
        "Trust it",
        "Keep a human-graded golden set that never changes, and measure judge agreement against it",
        "Use a bigger judge",
        "Grade more traffic",
      ],
      answer: 1,
      explain: "A fixed golden set makes the judge's own drift measurable. If the judge agrees with itself more than with humans, the rubric changed, not the system.",
    }
  ],
};
