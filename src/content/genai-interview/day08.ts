import type { DayContent } from "../types";

/**
 * GenAI Interview Day 8 — Latency and cost: the production numbers.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday08: DayContent = {
  day: 8,
  phase: 1,
  kind: "content",
  title: "Latency and cost: the production numbers",
  concept: "The numbers interviewers probe",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the answer in one breath",
      text: `The interviewer asks: "What latency and cost numbers would you expect from a production LLM system?" The answer they want is a budget, broken into parts, with the words "p50", "p95" and "time to first token" in it.

A typical chat call breaks down like this: the model call dominates — hundreds of milliseconds to a few seconds depending on model size and output length — while retrieval adds tens to a few hundred milliseconds, and everything else (API overhead, serialisation) is small change. Streaming changes what the user feels: time to first token (TTFT) is what they wait for, and the tokens after that arrive at a steady rate.

And the numbers that matter are percentiles, not averages. The average hides the tail: a p50 of 800ms with a p95 of 6 seconds means one user in twenty waits six seconds, and that user is the one who writes the review. Report p50 and p95 together, always.`,
      examples: [
        {
          title: "p50 and p95, not the average",
          code: String.raw`import math

def percentile(values, p):
    ordered = sorted(values)
    index = math.ceil(p / 100 * len(ordered)) - 1
    return ordered[max(0, index)]

lat = [420, 510, 480, 900, 460, 520, 6100, 490, 530, 470]
print("average:", sum(lat) // len(lat))
print("p50:", percentile(lat, 50))
print("p95:", percentile(lat, 95))`,
          expectedOutput: "average: 1088\np50: 490\np95: 6100",
        }
      ],
    },
    {
      heading: "Latency is a budget, cost is a rate",
      text: `Treat latency like a budget with line items: retrieval, reranking, model time to first token, model generation, post-processing. When latency regresses, you do not "make the model faster" — you find which line item grew, because each one has a different fix. Retrieval growing means the index or the chunk size; generation growing means the output got longer or the model got bigger.

Cost is a rate, not a total: dollars per thousand requests, per active user per month, per answered question. The levers are the same ones from day 1 — smaller model, shorter prompts, shorter answers, caching — plus one more: routing. A router that sends easy questions to a cheap model and hard ones to the strong model can cut the bill by half without anyone noticing, provided the router's own accuracy is measured.

The follow-up interviewers ask: "Users complain it feels slow, but p50 is fine. What do you check?" The answer is the tail (p95/p99), the TTFT specifically, and whether the slowness is in one region, one model, or one kind of question.`,
      examples: [
        {
          title: "A latency budget in line items",
          code: String.raw`budget = [("retrieval", 120), ("rerank", 80), ("model TTFT", 650), ("generation", 1400), ("post-processing", 40)]
total = sum(ms for _, ms in budget)
for name, ms in budget:
    print(name, ms, "ms")
print("total:", total, "ms")
print("slowest:", max(budget, key=lambda s: s[1])[0])`,
          expectedOutput: "retrieval 120 ms\nrerank 80 ms\nmodel TTFT 650 ms\ngeneration 1400 ms\npost-processing 40 ms\ntotal: 2290 ms\nslowest: generation",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three answers that lose marks:

- **"Average latency is 800 milliseconds."** The average hides the tail. Always give p50 and p95 together, and say what the p95 user experiences.
- **"We will use the biggest model for quality."** The biggest model is the slowest and most expensive per token. Quality is a curve: the right answer is usually the smallest model that passes the eval, with the big model reserved for the hard slice.
- **"Caching fixes latency."** Caching fixes repeat questions only. It does nothing for the first user who asks a new question, and a cache that serves stale answers trades correctness for speed. Name what the cache covers before claiming the win.

> Why it matters in production: latency and cost are the numbers the business feels first — users leave over slowness, finance notices the bill. An engineer who can budget both is the one trusted with the production system.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Percentiles and the bottleneck stage",
    prompt: `Implement \`percentile(values, p)\` and \`bottleneck(stages)\`. \`percentile\` returns the p-th percentile: sort the values, take index ceil(p/100 * n) - 1 (clamped to 0). \`stages\` is a list of (name, ms) pairs; \`bottleneck\` returns the name of the slowest stage, or None for an empty list.`,
    starter: String.raw`import math


def percentile(values, p):
    """p-th percentile of values (nearest-rank, index ceil(p/100*n) - 1)."""
    raise NotImplementedError("percentile is not implemented yet")


def bottleneck(stages):
    """Name of the slowest (name, ms) stage, or None when empty."""
    raise NotImplementedError("bottleneck is not implemented yet")
`,
    solution: String.raw`import math


def percentile(values, p):
    """p-th percentile of values (nearest-rank, index ceil(p/100*n) - 1)."""
    ordered = sorted(values)
    index = math.ceil(p / 100 * len(ordered)) - 1
    return ordered[max(0, index)]


def bottleneck(stages):
    """Name of the slowest (name, ms) stage, or None when empty."""
    if not stages:
        return None
    return max(stages, key=lambda s: s[1])[0]
`,
    tests: String.raw`def test_pct():
    assert percentile([10, 20, 30, 40, 50], 50) == 30
    assert percentile([10, 20, 30, 40, 50], 100) == 50
    assert percentile([10, 20, 30, 40, 50], 0) == 10
def test_p95():
    values = list(range(1, 21))
    assert percentile(values, 95) == 19
    assert percentile(values, 99) == 20
def test_order():
    assert percentile([50, 10, 30, 20, 40], 50) == 30
def test_bottleneck():
    stages = [("retrieval", 120), ("rerank", 80), ("generation", 1400)]
    assert bottleneck(stages) == "generation"
    assert bottleneck([]) is None
def _run_tests():
    tests = [
        ("percentile on a small list", test_pct),
        ("p95 is not the max", test_p95),
        ("percentile ignores input order", test_order),
        ("bottleneck finds the slowest stage", test_bottleneck),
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
      "Sort first, then pick the nearest-rank index: ceil(p/100 * n) - 1.",
      "The bottleneck is the stage with the largest ms value, not the first one.",
      "Minimal fix: percentile sorts and indexes with ceil(p/100*n)-1 clamped to 0; bottleneck returns max by ms, or None when empty.",
    ],
  },
  bugHunt:   {
    title: "The p95 that always reports the worst case",
    prompt: `This percentile function reports the maximum as the p95, so every latency report looks like a crisis. The sorting is right and the bottleneck function is right — only the index math is wrong. Find the bug and fix it.`,
    starter: String.raw`import math


def percentile(values, p):
    ordered = sorted(values)
    index = int(p / 100 * len(ordered))
    if index >= len(ordered):
        index = len(ordered) - 1
    return ordered[index]


def bottleneck(stages):
    if not stages:
        return None
    return max(stages, key=lambda s: s[1])[0]
`,
    solution: String.raw`import math


def percentile(values, p):
    ordered = sorted(values)
    index = math.ceil(p / 100 * len(ordered)) - 1
    return ordered[max(0, index)]


def bottleneck(stages):
    if not stages:
        return None
    return max(stages, key=lambda s: s[1])[0]
`,
    tests: String.raw`def test_p95():
    assert percentile(list(range(1, 21)), 95) == 19
def test_p50():
    assert percentile(list(range(1, 21)), 50) == 10
def test_p100():
    assert percentile(list(range(1, 21)), 100) == 20
def _run_tests():
    tests = [
        ("p95 of 1..20 is 19", test_p95),
        ("p50 of 1..20 is 10", test_p50),
        ("p100 is still the max", test_p100),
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
      "For 20 values, p95 should be the 19th, not the 20th — what index does the code compute?",
      "int() truncates instead of rounding up, and the formula is missing the -1.",
      "Minimal fix: index = math.ceil(p / 100 * len(ordered)) - 1, clamped to 0.",
    ],
  },
  quiz: [
    {
      question: "Why report p50 and p95 together instead of the average?",
      options: [
        "Percentiles are easier to compute",
        "The average hides the tail — p95 shows what one user in twenty actually experiences",
        "Averages are always wrong",
        "Percentiles are cheaper",
      ],
      answer: 1,
      explain: "Averages hide outliers. A p50 of 800ms with a p95 of 6s means 5% of users wait six seconds — and that is the experience that matters.",
    },
    {
      question: "What is time to first token (TTFT)?",
      options: [
        "How long the whole answer takes",
        "How long until the first token streams back — what the user feels as waiting",
        "How long tokenization takes",
        "The model's training time",
      ],
      answer: 1,
      explain: "With streaming, the user waits for the first token, then reads as tokens arrive. TTFT is the perceived latency.",
    },
    {
      question: "Latency regresses. What is the first step?",
      options: [
        "Use a bigger model",
        "Find which budget line item grew — retrieval, rerank, generation — because each has a different fix",
        "Add more caching",
        "Increase the timeout",
      ],
      answer: 1,
      explain: "Latency is a budget with line items. The fix depends on which item grew; guessing wastes the effort.",
    },
    {
      question: "What is the usual quality-vs-cost answer for model size?",
      options: [
        "Always the biggest model",
        "The smallest model that passes the eval, with the big model for the hard slice",
        "Always the cheapest model",
        "One model for everything",
      ],
      answer: 1,
      explain: "Quality is a curve. The smallest model that passes the eval wins on latency and cost; the strong model is reserved for questions the small one fails.",
    },
    {
      question: "Why does caching not fix latency in general?",
      options: [
        "Caches are slow",
        "It only helps repeat questions — the first user asking a new question waits the full time",
        "Caches cannot store text",
        "Caching is banned in production",
      ],
      answer: 1,
      explain: "A cache serves repeats. New questions still pay full latency, and a stale cache trades correctness for speed.",
    }
  ],
};
