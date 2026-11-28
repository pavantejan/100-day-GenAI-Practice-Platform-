import type { DayContent } from "../types";

/**
 * Day 6 — Performance fundamentals.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday06: DayContent = {
  day: 6,
  phase: 1,
  kind: "content",
  title: "Performance fundamentals",
  concept: "Latency numbers every engineer knows",
  minutes: 80,
  sections: [
    {
      heading: "The numbers every engineer knows",
      text: `Jeff Dean's latency numbers are the cheat sheet of system design, and they have barely changed in a decade: L1 cache ~0.5ns, L2 ~7ns, RAM ~100ns, SSD ~150 microseconds, a disk seek ~10ms, and a network round trip inside a data centre ~0.5ms. The gaps are the story: RAM is 100x slower than cache, disk is 100,000x slower than RAM.

When you can quote these, you can estimate anything. A design that reads from disk on every request cannot be fast; a design that reads from RAM can. The numbers turn "is this fast enough?" from an opinion into arithmetic.`,
      examples: [
        {
          title: "The hierarchy, in nanoseconds",
          code: String.raw`ns = {"l1_cache": 1, "ram": 100, "ssd": 150_000, "disk_seek": 10_000_000, "dc_round_trip": 500_000}
for name, value in ns.items():
    print(name, value)`,
          expectedOutput: "l1_cache 1\nram 100\nssd 150000\ndisk_seek 10000000\ndc_round_trip 500000",
        },
        {
          title: "Disk is 100,000x slower than RAM",
          code: String.raw`print("ram to disk ratio:", 10_000_000 // 100)
print("one disk seek could have done 100,000 RAM reads")`,
          expectedOutput: "ram to disk ratio: 100000\none disk seek could have done 100,000 RAM reads",
        },
      ],
    },
    {
      heading: "Percentiles, not averages",
      text: `An average latency of 50ms can hide a terrible system: if 1% of requests take 5 seconds, the average still looks fine and those users are furious. Percentiles describe the tail: p50 is the median, p95 is the latency 95% of requests beat, p99 is the worst 1%.

In interviews, p99 is the number that matters, because the tail is where timeouts, retries and angry users live. A system with a good p50 and a terrible p99 is a system with a queue, a lock, or a garbage-collection pause hiding in it.`,
      examples: [
        {
          title: "Averages hide the tail",
          code: String.raw`latencies = [10, 12, 11, 9, 10, 5000]
print("average:", sum(latencies) // len(latencies), "ms")
print("median:", sorted(latencies)[len(latencies) // 2], "ms")
print("one slow request wrecked the average")`,
          expectedOutput: "average: 842 ms\nmedian: 11 ms\none slow request wrecked the average",
        },
      ],
    },
    {
      heading: "Little's law and throughput",
      text: `Throughput, latency and concurrency are tied together by Little's law: concurrency = throughput x latency. A server handling 100 requests per second with 200ms of latency has 20 requests in flight at any moment. If you want more throughput at the same latency, you need more concurrency — more threads, more connections, more servers.

> Why it matters in production: this is the arithmetic behind every capacity question. "How many servers?" is Little's law plus a safety margin, and the margin exists because real traffic is bursty, not average.`,
      examples: [
        {
          title: "Little's law",
          code: String.raw`throughput_rps = 100
latency_s = 0.2
print("in flight:", throughput_rps * latency_s)
print("double the latency, double the concurrency needed")`,
          expectedOutput: "in flight: 20.0\ndouble the latency, double the concurrency needed",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`percentile\` — compute the p50/p95/p99 of a list of latencies.
- \`in_flight\` — Little's law: concurrency from throughput and latency.
- \`estimate\` — given a request mix, estimate the total time from the latency numbers.`,
      examples: [
        {
          title: "p95 of a small sample",
          code: String.raw`values = sorted([10, 12, 11, 9, 10, 13, 11, 12, 10, 500])
print("p50:", values[len(values) // 2])
print("max:", values[-1])`,
          expectedOutput: "p50: 11\nmax: 500",
        },
      ],
    },
  ],
  challenge: {
    title: "Percentiles and Little's law",
    prompt: `Implement \`percentile\`, \`in_flight\` and \`classify_latency\`. \`percentile(values, p)\` returns the p-th percentile: sort the values and take the element at index ceil(p/100 * n) - 1, clamped to the last element. \`in_flight(throughput_rps, latency_s)\` returns throughput * latency. \`classify_latency(ms)\` returns "cache" for ms < 0.001, "ram" for ms < 1, "disk" for ms < 100, and "network" otherwise (ms are milliseconds; 100ns of RAM is 0.0001ms).`,
    starter: String.raw`import math


def percentile(values, p):
    """p-th percentile of values (nearest-rank method)."""
    raise NotImplementedError("percentile is not implemented yet")


def in_flight(throughput_rps, latency_s):
    """Concurrency from Little's law: throughput x latency."""
    raise NotImplementedError("in_flight is not implemented yet")


def classify_latency(ms):
    """Which layer a latency belongs to: cache, ram, disk or network."""
    raise NotImplementedError("classify_latency is not implemented yet")
`,
    solution: String.raw`import math


def percentile(values, p):
    """p-th percentile of values (nearest-rank method)."""
    if not values:
        raise ValueError("no values")
    ordered = sorted(values)
    rank = math.ceil(p / 100 * len(ordered)) - 1
    rank = max(0, min(rank, len(ordered) - 1))
    return ordered[rank]


def in_flight(throughput_rps, latency_s):
    """Concurrency from Little's law: throughput x latency."""
    return throughput_rps * latency_s


def classify_latency(ms):
    """Which layer a latency belongs to: cache, ram, disk or network."""
    if ms < 0.001:
        return "cache"
    if ms < 1:
        return "ram"
    if ms < 100:
        return "disk"
    return "network"
`,
    tests: String.raw`def test_percentile():
    values = [10, 12, 11, 9, 10, 13, 11, 12, 10, 500]
    assert percentile(values, 50) == 11
    assert percentile(values, 95) == 500
    assert percentile(values, 100) == 500
    assert percentile([5], 99) == 5


def test_in_flight():
    assert in_flight(100, 0.2) == 20.0
    assert in_flight(1000, 0.05) == 50.0


def test_classify_latency():
    assert classify_latency(0.0001) == "cache"
    assert classify_latency(0.1) == "ram"
    assert classify_latency(10) == "disk"
    assert classify_latency(200) == "network"

def _run_tests():
    tests = [
        ("percentile", test_percentile),
        ("in flight", test_in_flight),
        ("classify latency", test_classify_latency)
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
      "Sort first, then take the element at rank ceil(p/100 * n) - 1.",
      "Little's law is one multiplication: throughput times latency.",
      "Minimal fix: nearest-rank percentile with clamping; classify by the thresholds in order.",
    ],
  },
  bugHunt: {
    title: "The percentile that always reports the median",
    prompt: `The p99 dashboard looks suspiciously good — it always equals the p50. The \`percentile\` below is the suspect. Only \`percentile\` is wrong. Find the bug and fix it.`,
    starter: String.raw`import math


def percentile(values, p):
    if not values:
        raise ValueError("no values")
    ordered = sorted(values)
    rank = math.ceil(50 / 100 * len(ordered)) - 1
    rank = max(0, min(rank, len(ordered) - 1))
    return ordered[rank]
`,
    solution: String.raw`import math


def percentile(values, p):
    if not values:
        raise ValueError("no values")
    ordered = sorted(values)
    rank = math.ceil(p / 100 * len(ordered)) - 1
    rank = max(0, min(rank, len(ordered) - 1))
    return ordered[rank]
`,
    tests: String.raw`def test_p95_differs():
    values = [10, 12, 11, 9, 10, 13, 11, 12, 10, 500]
    assert percentile(values, 95) == 500


def test_p50_still_works():
    assert percentile([10, 12, 11, 9, 10], 50) == 10

def _run_tests():
    tests = [
        ("p95 differs", test_p95_differs),
        ("p50 still works", test_p50_still_works)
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
      "The function ignores one of its arguments \u2014 which one, and where should it appear?",
      "The rank is computed from a hard-coded 50 instead of the requested percentile.",
      "Minimal fix: use p, not 50, in the rank calculation.",
    ],
  },
  quiz: [
    {
      question: "Why do engineers quote p99 instead of the average?",
      options: [
        "The average is hard to compute",
        "The average hides the slow tail that users actually feel",
        "p99 is always smaller",
        "Averages are not allowed in interviews",
      ],
      answer: 1,
      explain: "One 5-second request barely moves the average but ruins the experience for that user; p99 exposes the tail.",
    },
    {
      question: "RAM is about how much slower than L1 cache?",
      options: [
        "About the same",
        "About 100x",
        "About 10x",
        "About a million times",
      ],
      answer: 1,
      explain: "L1 is ~1ns, RAM ~100ns \u2014 two orders of magnitude, which is why caches matter.",
    },
    {
      question: "Little's law says concurrency equals\u2026",
      options: [
        "Throughput divided by latency",
        "Throughput times latency",
        "Latency minus throughput",
        "Throughput plus latency",
      ],
      answer: 1,
      explain: "Concurrency = throughput x latency: 100 rps at 200ms means 20 requests in flight.",
    },
    {
      question: "A disk seek is roughly how long?",
      options: [
        "100 nanoseconds",
        "10 milliseconds",
        "1 microsecond",
        "1 second",
      ],
      answer: 1,
      explain: "A disk seek is ~10ms \u2014 100,000x slower than a RAM read, which is why disk reads on the hot path kill latency.",
    },
    {
      question: "Your p50 is 20ms and your p99 is 4 seconds. What do you suspect?",
      options: [
        "The average is wrong",
        "A queue, a lock, or a pause hiding in the tail \u2014 not the common path",
        "Too few servers",
        "The network is down",
      ],
      answer: 1,
      explain: "A good median with a terrible tail points at something occasional: queueing, contention, or GC pauses.",
    },
  ],
};
