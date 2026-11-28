import type { DayContent } from "./types";

export const day85: DayContent = {
  day: 85,
  phase: 5,
  kind: "content",
  title: "Observability: logging, tracing, metrics",
  concept: "Instrument an app, build a latency dashboard",
  minutes: 80,
  sections: [
    {
      heading: "Structured logs: one JSON line per event",
      text: `print debugging does not survive production. Structured logging writes one JSON object per event — level, message, and fields like user, model, latency — so logs can be searched and aggregated instead of grepped. Every log line carries the same fields, in the same names: a latency field called ms in one place and latency_ms in another is two different metrics. Never log prompts, secrets or personal data; log the shape of the request, not its contents.`,
      examples: [
        {
          title: "A structured log event",
          code: String.raw`import json

def log_event(level, message, **fields):
    event = {"level": level, "msg": message}
    event.update(fields)
    print(json.dumps(event, sort_keys=True))

log_event("info", "chat request", user="u1", model="cheap", ms=120)`,
          expectedOutput: "{\"level\": \"info\", \"model\": \"cheap\", \"ms\": 120, \"msg\": \"chat request\", \"user\": \"u1\"}",
        },
      ],
    },
    {
      heading: "Percentiles, not averages",
      text: `Average latency lies: one 10-second timeout among a hundred fast requests barely moves the average, but it is exactly the experience your slowest users had. Percentiles tell the truth — p50 is the typical request, p95 is what your unluckiest 5% experience, p99 is the tail. If p50 is fine and p95 is terrible, a small slice of requests is hitting something slow: a cold cache, a big document, a retry. That is the investigation the dashboard exists to start.`,
      examples: [
        {
          title: "p50 and p95 from raw latencies",
          code: String.raw`latencies = [45, 80, 120, 200, 950]

def percentile(values, p):
    ordered = sorted(values)
    index = int(p / 100 * len(ordered))
    if index >= len(ordered):
        index = len(ordered) - 1
    return ordered[index]

print("p50:", percentile(latencies, 50))
print("p95:", percentile(latencies, 95))`,
          expectedOutput: "p50: 120\np95: 950",
        },
      ],
    },
    {
      heading: "Traces: where did the time go?",
      text: `A trace follows one request across services: retrieve took 80ms, the LLM took 900ms, rendering took 15ms. Without it you know the request was slow; with it you know which step was slow. Each step is a span with a name and a duration, all sharing one trace id so the pieces can be reassembled later. When p95 jumps, the trace tells you whether to optimise retrieval, the model call, or the rendering — guessing wrong wastes a week.`,
      examples: [
        {
          title: "Spans add up to the request",
          code: String.raw`trace = {"trace_id": "t-123", "spans": []}

def span(name, ms):
    trace["spans"].append({"name": name, "ms": ms})

span("retrieve", 80)
span("llm", 900)
span("render", 15)
print("total ms:", sum(s["ms"] for s in trace["spans"]))
print("slowest:", max(trace["spans"], key=lambda s: s["ms"])["name"])`,
          expectedOutput: "total ms: 995\nslowest: llm",
        },
      ],
    },
  ],
  challenge: {
    title: "Latency metrics and dashboard",
    prompt: `Implement Metrics: record(route, ms) stores an observation; percentile(route, p) returns the p-th percentile (index int(p/100 * n), clamped to the last element, None when empty); dashboard() returns {route: {'count', 'p50', 'p95', 'max'}} for every recorded route.`,
    starter: String.raw`class Metrics:
    """Latency metrics with percentiles and a tiny dashboard.
    record(route, ms): store one observation.
    percentile(route, p): the p-th percentile latency.
    dashboard(): dict of route -> {"count", "p50", "p95", "max"}."""

    def __init__(self):
        self.data = {}

    def record(self, route, ms):
        raise NotImplementedError("record is not implemented yet")

    def percentile(self, route, p):
        raise NotImplementedError("percentile is not implemented yet")

    def dashboard(self):
        raise NotImplementedError("dashboard is not implemented yet")
`,
    solution: String.raw`class Metrics:
    """Latency metrics with percentiles and a tiny dashboard.
    record(route, ms): store one observation.
    percentile(route, p): the p-th percentile latency.
    dashboard(): dict of route -> {"count", "p50", "p95", "max"}."""

    def __init__(self):
        self.data = {}

    def record(self, route, ms):
        self.data.setdefault(route, []).append(ms)

    def percentile(self, route, p):
        values = sorted(self.data.get(route, []))
        if not values:
            return None
        index = int(p / 100 * len(values))
        if index >= len(values):
            index = len(values) - 1
        return values[index]

    def dashboard(self):
        out = {}
        for route, values in self.data.items():
            out[route] = {
                "count": len(values),
                "p50": self.percentile(route, 50),
                "p95": self.percentile(route, 95),
                "max": max(values),
            }
        return out
`,
    tests: String.raw`def test_percentile_basic():
    m = Metrics()
    for ms in [10, 20, 30, 40, 50]:
        m.record("/chat", ms)
    assert m.percentile("/chat", 50) == 30
    assert m.percentile("/chat", 95) == 50


def test_percentile_empty():
    m = Metrics()
    assert m.percentile("/chat", 50) is None


def test_dashboard_shape():
    m = Metrics()
    for ms in [100, 200]:
        m.record("/chat", ms)
    m.record("/embed", 5)
    dash = m.dashboard()
    assert dash["/chat"]["count"] == 2
    assert dash["/chat"]["max"] == 200
    assert dash["/embed"]["count"] == 1
    assert dash["/embed"]["p50"] == 5


def test_routes_are_separate():
    m = Metrics()
    m.record("/chat", 1000)
    m.record("/embed", 5)
    assert m.percentile("/chat", 50) == 1000
    assert m.percentile("/embed", 50) == 5

def _run_tests():
    tests = [
        ("percentile basics", test_percentile_basic),
        ("empty route returns None", test_percentile_empty),
        ("dashboard shape", test_dashboard_shape),
        ("routes kept separate", test_routes_are_separate),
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
      "Store lists per route with setdefault, then sort a copy for percentiles.",
      "The percentile index can equal the length of the list \u2014 clamp it to len - 1.",
      "Minimal fix: record appends; percentile sorts, indexes int(p/100*n) clamped, None if empty; dashboard builds the four fields per route.",
    ],
  },
  bugHunt: {
    title: "The dashboard that crashes on p100",
    prompt: `The latency dashboard works all week, then crashes every time someone asks for p100. p50 and p95 are fine. The percentile code looks correct at a glance. Find the bug.`,
    starter: String.raw`class Metrics:
    def __init__(self):
        self.data = {}

    def record(self, route, ms):
        self.data.setdefault(route, []).append(ms)

    def percentile(self, route, p):
        values = sorted(self.data.get(route, []))
        if not values:
            return None
        index = int(p / 100 * len(values))
        return values[index]

    def dashboard(self):
        out = {}
        for route, values in self.data.items():
            out[route] = {
                "count": len(values),
                "p50": self.percentile(route, 50),
                "p95": self.percentile(route, 95),
                "max": max(values),
            }
        return out
`,
    solution: String.raw`class Metrics:
    """Latency metrics with percentiles and a tiny dashboard.
    record(route, ms): store one observation.
    percentile(route, p): the p-th percentile latency.
    dashboard(): dict of route -> {"count", "p50", "p95", "max"}."""

    def __init__(self):
        self.data = {}

    def record(self, route, ms):
        self.data.setdefault(route, []).append(ms)

    def percentile(self, route, p):
        values = sorted(self.data.get(route, []))
        if not values:
            return None
        index = int(p / 100 * len(values))
        if index >= len(values):
            index = len(values) - 1
        return values[index]

    def dashboard(self):
        out = {}
        for route, values in self.data.items():
            out[route] = {
                "count": len(values),
                "p50": self.percentile(route, 50),
                "p95": self.percentile(route, 95),
                "max": max(values),
            }
        return out
`,
    tests: String.raw`def test_p100_does_not_crash():
    m = Metrics()
    for ms in [10, 20, 30]:
        m.record("/chat", ms)
    assert m.percentile("/chat", 100) == 30


def test_p95_single_value():
    m = Metrics()
    m.record("/chat", 42)
    assert m.percentile("/chat", 95) == 42

def _run_tests():
    tests = [
        ("p100 does not crash", test_p100_does_not_crash),
        ("p95 on a single value", test_p95_single_value),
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
      "p100 means p/100 * n \u2014 what index does that produce, and what is the last valid index?",
      "For a list of 3 values, p100 gives index 3. The list only has indexes 0, 1, 2.",
      "Minimal fix: clamp the index \u2014 if index >= len(values): index = len(values) - 1.",
    ],
  },
  quiz: [
    {
      question: "Why write logs as structured JSON instead of plain text?",
      options: [
        "JSON is shorter",
        "JSON events have consistent named fields, so logs can be searched, filtered and aggregated",
        "JSON is faster to print",
        "Text logs cannot be stored",
      ],
      answer: 1,
      explain: "Plain text needs fragile grepping; structured fields turn logs into queryable data.",
    },
    {
      question: "Why is p95 more useful than the average latency?",
      options: [
        "It is always smaller",
        "The average hides a slow tail; p95 shows what the unluckiest 5% of requests actually experience",
        "It is easier to compute",
        "Averages are always wrong",
      ],
      answer: 1,
      explain: "One 10-second timeout barely moves an average but ruins 1% of users. Percentiles expose the tail.",
    },
    {
      question: "What does a trace tell you that a single latency number cannot?",
      options: [
        "The user's name",
        "Which step of the request was slow \u2014 retrieval, model call, or rendering",
        "The model version",
        "The server's IP",
      ],
      answer: 1,
      explain: "A trace breaks one slow request into spans, so you optimise the slow step instead of guessing.",
    },
    {
      question: "What must never appear in a log line?",
      options: [
        "The latency",
        "Prompts, secrets and personal data",
        "The route name",
        "The timestamp",
      ],
      answer: 1,
      explain: "Logs are widely readable and long-lived. Log the shape of the request, never its contents.",
    },
    {
      question: "p50 is 120ms but p95 is 4000ms. What is the most likely story?",
      options: [
        "Every request is slow",
        "A small slice of requests hits something slow \u2014 a cold cache, a big document, a retry",
        "The clock is broken",
        "The dashboard is wrong",
      ],
      answer: 1,
      explain: "A healthy median with a terrible p95 means a tail problem, not a general one \u2014 find what the slow requests share.",
    },
  ],
};
