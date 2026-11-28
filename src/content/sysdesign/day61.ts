import type { DayContent } from "../types";

/**
 * Day 61 — Observability.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday61: DayContent = {
  day: 61,
  phase: 4,
  kind: "content",
  title: "Observability",
  concept: "Logging, tracing, metrics, Langfuse and OTel for GenAI",
  minutes: 80,
  sections: [
    {
      heading: "The three pillars, and what each one is for",
      text: `Observability is the ability to ask a running system what it is doing, and get an answer you can act on. It rests on three pillars. Logs are the narrative: timestamped lines saying what happened, with a request id on every line so one request's story can be followed. Metrics are the numbers: counters, gauges and histograms, aggregated over time, that tell you whether the system is healthy right now. Traces are the map: a tree of spans showing where one request spent its time, across services.

Each pillar answers a different question. Metrics say something is wrong. Traces say where. Logs say why. A system with only one of them makes you guess at the other two.`,
      examples: [
        {
          title: "One request id ties logs, metrics and traces together",
          code: String.raw`request_id = "req-9f31"
print(f"[{request_id}] received POST /checkout")
print(f"[{request_id}] db query took 42ms")
print(f"[{request_id}] responded 200 in 61ms")`,
          expectedOutput: "[req-9f31] received POST /checkout\n[req-9f31] db query took 42ms\n[req-9f31] responded 200 in 61ms",
        },
        {
          title: "Metrics are numbers over time",
          code: String.raw`latencies = [42, 55, 61, 48, 900, 52]
latencies.sort()
p95 = latencies[int(0.95 * len(latencies)) - 1]
print("p50:", latencies[len(latencies) // 2], "ms")
print("p95:", p95, "ms")`,
          expectedOutput: "p50: 55 ms\np95: 61 ms",
        },
      ],
    },
    {
      heading: "Traces: where the time actually went",
      text: `A trace is a tree of spans: the root span is the whole request, and each child span is one step — a database call, a downstream service, a model call. Each span has a start, an end, and a status. The slowest span is usually the answer to 'why is this slow', and the trace shows it without guessing.

For GenAI systems, the same idea applies with named tools: Langfuse and OpenTelemetry (OTel) record each model call as a span — prompt, model, tokens, cost, latency — so a bad answer can be traced back to the exact call, prompt and retrieval results that produced it. Observability for GenAI is not a different discipline; it is the same three pillars, with model calls as spans.`,
      examples: [
        {
          title: "A trace is a tree of spans",
          code: String.raw`spans = [("request", 0, 61), ("db query", 5, 47), ("model call", 48, 60)]
for name, start, end in spans:
    print(f"{name}: {end - start}ms")
slowest = max(spans, key=lambda s: s[2] - s[1])
print("slowest span:", slowest[0])`,
          expectedOutput: "request: 61ms\ndb query: 42ms\nmodel call: 12ms\nslowest span: request",
        },
      ],
    },
    {
      heading: "What to measure, and what to alert on",
      text: `Measure the four golden signals: latency, traffic, errors, saturation. Alert on symptoms, not causes: alert when users see errors or slowness, not when a CPU counter crosses a line. And keep cardinality low — a metric labelled by user id or request id creates a new time series per user and will eat your metrics budget alive.

> Why it matters in production: the incident that takes an hour to diagnose is almost always an observability gap, not a code gap. The trace that shows the slow span, the log line with the request id, and the error-rate graph that moved first — those are what turn an hour into ten minutes.`,
      examples: [
        {
          title: "Error rate, not error count",
          code: String.raw`requests, errors = 10000, 45
print("error rate:", round(errors / requests * 100, 2), "%")
print("alert when the rate crosses 1%, not when the count crosses 45")`,
          expectedOutput: "error rate: 0.45 %\nalert when the rate crosses 1%, not when the count crosses 45",
        },
      ],
    },
  ],
  challenge: {
    title: "Trace analyzer: slowest span and error rate",
    prompt: `Implement TraceAnalyzer(spans): each span is a dict with keys \`trace_id\`, \`span\` (name), \`start\`, \`end\`, \`status\` ("ok" or "error"). \`trace_duration(trace_id)\` returns the max end minus the min start for that trace's spans, or 0 when the trace is unknown; \`slowest_span()\` returns the \`(span_name, duration)\` of the longest span, or None when there are no spans; \`error_rate()\` returns the fraction of spans with status "error", rounded to 3 decimals, or 0.0 when there are no spans; \`spans_for(trace_id)\` returns that trace's spans sorted by start.`,
    starter: String.raw`class TraceAnalyzer:
    """Analyse a list of trace spans."""

    def __init__(self, spans):
        self.spans = list(spans)

    def trace_duration(self, trace_id):
        """Max end minus min start for the trace, or 0 when unknown."""
        raise NotImplementedError("trace_duration is not implemented yet")

    def slowest_span(self):
        """(span name, duration) of the longest span, or None."""
        raise NotImplementedError("slowest_span is not implemented yet")

    def error_rate(self):
        """Fraction of spans with status error, rounded to 3 decimals."""
        raise NotImplementedError("error_rate is not implemented yet")

    def spans_for(self, trace_id):
        """That trace's spans, sorted by start."""
        raise NotImplementedError("spans_for is not implemented yet")
`,
    solution: String.raw`class TraceAnalyzer:
    """Analyse a list of trace spans."""

    def __init__(self, spans):
        self.spans = list(spans)

    def trace_duration(self, trace_id):
        """Max end minus min start for the trace, or 0 when unknown."""
        mine = [s for s in self.spans if s["trace_id"] == trace_id]
        if not mine:
            return 0
        return max(s["end"] for s in mine) - min(s["start"] for s in mine)

    def slowest_span(self):
        """(span name, duration) of the longest span, or None."""
        if not self.spans:
            return None
        slowest = max(self.spans, key=lambda s: s["end"] - s["start"])
        return (slowest["span"], slowest["end"] - slowest["start"])

    def error_rate(self):
        """Fraction of spans with status error, rounded to 3 decimals."""
        if not self.spans:
            return 0.0
        errors = sum(1 for s in self.spans if s["status"] == "error")
        return round(errors / len(self.spans), 3)

    def spans_for(self, trace_id):
        """That trace's spans, sorted by start."""
        return sorted(
            (s for s in self.spans if s["trace_id"] == trace_id),
            key=lambda s: s["start"])
`,
    tests: String.raw`def spans():
    return [
        {"trace_id": "t1", "span": "request", "start": 0, "end": 61, "status": "ok"},
        {"trace_id": "t1", "span": "db query", "start": 5, "end": 47, "status": "ok"},
        {"trace_id": "t1", "span": "model call", "start": 48, "end": 60, "status": "error"},
        {"trace_id": "t2", "span": "request", "start": 0, "end": 10, "status": "ok"},
    ]


def test_trace_duration():
    a = TraceAnalyzer(spans())
    assert a.trace_duration("t1") == 61
    assert a.trace_duration("t2") == 10
    assert a.trace_duration("nope") == 0


def test_slowest_span():
    a = TraceAnalyzer(spans())
    assert a.slowest_span() == ("request", 61)


def test_error_rate():
    a = TraceAnalyzer(spans())
    assert a.error_rate() == 0.25


def test_spans_for_sorted():
    a = TraceAnalyzer(spans())
    names = [s["span"] for s in a.spans_for("t1")]
    assert names == ["request", "db query", "model call"]


def test_empty():
    a = TraceAnalyzer([])
    assert a.slowest_span() is None
    assert a.error_rate() == 0.0
    assert a.trace_duration("t1") == 0


def _run_tests():
    tests = [
        ("trace duration", test_trace_duration),
        ("slowest span", test_slowest_span),
        ("error rate", test_error_rate),
        ("spans sorted by start", test_spans_for_sorted),
        ("empty analyzer", test_empty),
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
      "A trace's duration is the span of its spans: the latest end minus the earliest start.",
      "The error rate divides by all spans, not by traces \u2014 one error span in four spans is 0.25.",
      "Minimal fix: trace_duration filters by trace_id and takes max(end) - min(start); slowest_span takes max by (end - start); error_rate counts status == 'error' over all spans, rounded to 3 decimals.",
    ],
  },
  bugHunt: {
    title: "The duration that came out negative",
    prompt: `Every trace duration was negative, so the dashboard sorted the slowest traces as the fastest. The \`trace_duration\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`class TraceAnalyzer:
    def __init__(self, spans):
        self.spans = list(spans)

    def trace_duration(self, trace_id):
        mine = [s for s in self.spans if s["trace_id"] == trace_id]
        if not mine:
            return 0
        return min(s["start"] for s in mine) - max(s["end"] for s in mine)
`,
    solution: String.raw`class TraceAnalyzer:
    def __init__(self, spans):
        self.spans = list(spans)

    def trace_duration(self, trace_id):
        mine = [s for s in self.spans if s["trace_id"] == trace_id]
        if not mine:
            return 0
        return max(s["end"] for s in mine) - min(s["start"] for s in mine)
`,
    tests: String.raw`def test_duration_positive():
    spans = [
        {"trace_id": "t1", "span": "a", "start": 0, "end": 61, "status": "ok"},
        {"trace_id": "t1", "span": "b", "start": 5, "end": 47, "status": "ok"},
    ]
    assert TraceAnalyzer(spans).trace_duration("t1") == 61


def test_unknown_trace_zero():
    assert TraceAnalyzer([]).trace_duration("t1") == 0


def _run_tests():
    tests = [
        ("duration is positive", test_duration_positive),
        ("unknown trace is zero", test_unknown_trace_zero),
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
      "A duration is an end minus a start. Which way round does the buggy version subtract?",
      "min(start) - max(end) is always negative \u2014 the operands are swapped.",
      "Minimal fix: max(end) - min(start).",
    ],
  },
  quiz: [
    {
      question: "What does each observability pillar answer?",
      options: [
        "Logs say what happened, metrics say whether it is healthy, traces say where the time went",
        "Logs are for errors, metrics for money, traces for users",
        "They all answer the same question",
        "Logs replace metrics",
      ],
      answer: 0,
      explain: "Metrics say something is wrong, traces say where, logs say why. One pillar alone leaves you guessing at the other two.",
    },
    {
      question: "Why must every log line carry a request id?",
      options: [
        "To make logs shorter",
        "So one request's story can be followed across services and lines",
        "To encrypt the logs",
        "To sort the logs",
      ],
      answer: 1,
      explain: "Without a shared id, a request's lines are scattered among millions of others. The id is what turns lines into a story.",
    },
    {
      question: "In a trace, what is a span?",
      options: [
        "A whole request",
        "One step of a request \u2014 a database call, a downstream call, a model call \u2014 with a start, end and status",
        "A log file",
        "A metric",
      ],
      answer: 1,
      explain: "A trace is a tree of spans. The root is the whole request; each child is one step, and the slowest span is usually the answer to 'why is this slow'.",
    },
    {
      question: "What should you alert on?",
      options: [
        "CPU crossing 80%",
        "Symptoms users feel \u2014 error rate and latency \u2014 not internal causes like CPU",
        "Every log line",
        "Disk usage only",
      ],
      answer: 1,
      explain: "Alert on symptoms: users seeing errors or slowness. A CPU counter is a cause to investigate after the alert fires, not the alert itself.",
    },
    {
      question: "For a GenAI system, what does a tool like Langfuse or OpenTelemetry record per model call?",
      options: [
        "Only the cost",
        "A span with the prompt, model, tokens, cost and latency \u2014 so a bad answer traces back to the exact call that produced it",
        "Only the latency",
        "The model weights",
      ],
      answer: 1,
      explain: "GenAI observability is the same three pillars with model calls as spans. The span is what lets you trace a bad answer to its prompt, retrieval and model.",
    },
  ],
};
