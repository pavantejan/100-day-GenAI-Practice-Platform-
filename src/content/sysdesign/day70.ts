import type { DayContent } from "../types";

/**
 * Day 70 — Serverless.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday70: DayContent = {
  day: 70,
  phase: 4,
  kind: "content",
  title: "Serverless",
  concept: "Cold starts, limits, cost shape",
  minutes: 80,
  sections: [
    {
      heading: "No servers to manage \u2014 but the limits are real",
      text: `Serverless means functions that run on demand: no provisioning, no patching, scale to zero when idle. You pay per invocation and per millisecond of compute, not per server-hour. For spiky, infrequent work — a webhook, an image resize, a nightly job — it is the cheapest shape there is.

The limits are the design constraints: a maximum execution time (minutes, not hours), a maximum memory size, a maximum payload, and concurrency limits per account. A workload that needs a long-running process, a persistent connection pool, or a huge in-memory cache is the wrong shape for functions.`,
      examples: [
        {
          title: "Pay per use, scale to zero",
          code: String.raw`invocations = 100000
price_per_million = 0.20
print("100k invocations cost: $", round(invocations / 1000000 * price_per_million, 2))
print("0 invocations cost: $0.00 — scale to zero")`,
          expectedOutput: "100k invocations cost: $ 0.02\n0 invocations cost: $0.00 \u2014 scale to zero",
        },
      ],
    },
    {
      heading: "Cold starts: the first call pays the setup",
      text: `A function that has not run recently has no warm instance waiting. The first call pays the cold start: the runtime boots, the code loads, the dependencies initialise — hundreds of milliseconds, sometimes seconds. The next calls reuse the warm instance and are fast. The cold fraction — how many of your calls are cold — decides whether users feel it.

The mitigations are standard: keep functions small and dependencies light, use provisioned concurrency for latency-sensitive paths (paying to keep instances warm), and keep the initialisation outside the handler so it runs once per instance, not once per call.`,
      examples: [
        {
          title: "Cold starts are a fraction of calls",
          code: String.raw`invocations, cold = 10000, 100
print("cold fraction:", cold / invocations)
print("a spiky workload has a high cold fraction; a steady one, near zero")`,
          expectedOutput: "cold fraction: 0.01\na spiky workload has a high cold fraction; a steady one, near zero",
        },
      ],
    },
    {
      heading: "The cost shape: cheap at small, watch the slope",
      text: `Serverless is cheap at small scale and its cost grows linearly with usage — which is both the appeal and the trap. A bug that retries in a loop, or a function called per row of a large table, scales the bill as fast as it scales the work. The defences are the same as anywhere: budgets, alarms on invocation counts, and per-invocation cost estimates in the design.

> Why it matters in production: the serverless interview answer is the shape of the cost and the cold start, not the brand. Name the limits, the cold fraction, and the workload that fits — and the one that does not.`,
      examples: [
        {
          title: "GB-seconds: the unit serverless bills",
          code: String.raw`memory_gb = 0.5
duration_s = 0.2
print("one call:", memory_gb * duration_s, "GB-seconds")
print("100k calls:", 100000 * memory_gb * duration_s, "GB-seconds")`,
          expectedOutput: "one call: 0.1 GB-seconds\n100k calls: 10000.0 GB-seconds",
        },
      ],
    },
  ],
  challenge: {
    title: "Serverless cost model with cold starts",
    prompt: `Implement \`monthly_cost(invocations, avg_ms, mem_mb, cold_fraction=0.05, cold_extra_ms=300, price_per_gb_second=0.0000166667, free_gb_seconds=400000)\`: billable GB-seconds = invocations * (avg_ms + cold_fraction * cold_extra_ms) / 1000 * (mem_mb / 1024); chargeable = max(0, billable - free_gb_seconds); return round(chargeable * price_per_gb_second, 2). Also implement \`cold_start_ms(avg_ms, cold_extra_ms)\` returning \`avg_ms + cold_extra_ms\`.`,
    starter: String.raw`def monthly_cost(invocations, avg_ms, mem_mb, cold_fraction=0.05,
                 cold_extra_ms=300, price_per_gb_second=0.0000166667,
                 free_gb_seconds=400000):
    """Monthly cost in dollars, rounded to 2 decimals.
    Cold starts add cold_fraction * cold_extra_ms to the average duration.
    The free tier covers free_gb_seconds of GB-seconds."""
    raise NotImplementedError("monthly_cost is not implemented yet")


def cold_start_ms(avg_ms, cold_extra_ms):
    """Duration of a cold call: the average plus the cold-start extra."""
    raise NotImplementedError("cold_start_ms is not implemented yet")
`,
    solution: String.raw`def monthly_cost(invocations, avg_ms, mem_mb, cold_fraction=0.05,
                 cold_extra_ms=300, price_per_gb_second=0.0000166667,
                 free_gb_seconds=400000):
    """Monthly cost in dollars, rounded to 2 decimals.
    Cold starts add cold_fraction * cold_extra_ms to the average duration.
    The free tier covers free_gb_seconds of GB-seconds."""
    avg_duration_s = (avg_ms + cold_fraction * cold_extra_ms) / 1000
    billable = invocations * avg_duration_s * (mem_mb / 1024)
    chargeable = max(0.0, billable - free_gb_seconds)
    return round(chargeable * price_per_gb_second, 2)


def cold_start_ms(avg_ms, cold_extra_ms):
    """Duration of a cold call: the average plus the cold-start extra."""
    return avg_ms + cold_extra_ms
`,
    tests: String.raw`def test_free_tier_covers_small():
    # 100k calls * 0.2s * 0.5GB = 10,000 GB-s, well under the free tier.
    assert monthly_cost(100000, 200, 512) == 0.0


def test_large_bill():
    # 100M calls, 200ms avg, 512MB, 5% cold at +300ms:
    # avg 215ms -> 100M * 0.215 * 0.5 = 10,750,000 GB-s
    # minus 400,000 free = 10,350,000 * 0.0000166667 = 172.50
    assert monthly_cost(100_000_000, 200, 512) == 172.5


def test_no_cold_starts():
    # 100M calls, no cold fraction: 100M * 0.2 * 0.5 = 10,000,000 GB-s
    # minus free tier = 9,600,000 * 0.0000166667 = 160.00
    assert monthly_cost(100_000_000, 200, 512, cold_fraction=0) == 160.0


def test_cold_start_duration():
    assert cold_start_ms(200, 300) == 500
    assert cold_start_ms(50, 0) == 50


def _run_tests():
    tests = [
        ("free tier covers small usage", test_free_tier_covers_small),
        ("large bill", test_large_bill),
        ("no cold starts", test_no_cold_starts),
        ("cold start duration", test_cold_start_duration),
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
      "Work in GB-seconds: invocations times average seconds times memory in GB, where the average seconds already include the cold-start share.",
      "The free tier subtracts from the billable GB-seconds, never below zero \u2014 then multiply by the price.",
      "Minimal fix: avg_s = (avg_ms + cold_fraction * cold_extra_ms) / 1000; billable = invocations * avg_s * mem_mb / 1024; return round(max(0, billable - free) * price, 2).",
    ],
  },
  bugHunt: {
    title: "The bill that forgot the cold starts",
    prompt: `The cost estimate said $160. The actual bill was $172.50 — the difference was exactly the cold starts. The \`monthly_cost\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def monthly_cost(invocations, avg_ms, mem_mb, cold_fraction=0.05,
                 cold_extra_ms=300, price_per_gb_second=0.0000166667,
                 free_gb_seconds=400000):
    avg_duration_s = avg_ms / 1000
    billable = invocations * avg_duration_s * (mem_mb / 1024)
    chargeable = max(0.0, billable - free_gb_seconds)
    return round(chargeable * price_per_gb_second, 2)
`,
    solution: String.raw`def monthly_cost(invocations, avg_ms, mem_mb, cold_fraction=0.05,
                 cold_extra_ms=300, price_per_gb_second=0.0000166667,
                 free_gb_seconds=400000):
    avg_duration_s = (avg_ms + cold_fraction * cold_extra_ms) / 1000
    billable = invocations * avg_duration_s * (mem_mb / 1024)
    chargeable = max(0.0, billable - free_gb_seconds)
    return round(chargeable * price_per_gb_second, 2)
`,
    tests: String.raw`def test_cold_starts_cost():
    assert monthly_cost(100_000_000, 200, 512) == 172.5


def test_no_cold_fraction():
    assert monthly_cost(100_000_000, 200, 512, cold_fraction=0) == 160.0


def _run_tests():
    tests = [
        ("cold starts cost money", test_cold_starts_cost),
        ("no cold fraction", test_no_cold_fraction),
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
      "The estimate used the average duration for every call. Which calls run longer than the average?",
      "Cold calls run avg_ms + cold_extra_ms, and cold_fraction of all calls are cold \u2014 the buggy version prices every call at the warm duration.",
      "Minimal fix: avg_duration_s = (avg_ms + cold_fraction * cold_extra_ms) / 1000.",
    ],
  },
  quiz: [
    {
      question: "What does serverless charge for?",
      options: [
        "Server-hours, whether used or not",
        "Invocations and GB-seconds of compute actually used \u2014 scale to zero costs nothing",
        "A monthly flat fee",
        "Per developer",
      ],
      answer: 1,
      explain: "You pay per call and per millisecond of compute. Idle costs nothing, which is why serverless is cheapest for spiky, infrequent work.",
    },
    {
      question: "What is a cold start?",
      options: [
        "A function that fails on its first call",
        "The first call to a function with no warm instance pays the runtime boot and dependency load \u2014 hundreds of milliseconds",
        "A server reboot",
        "A deployment",
      ],
      answer: 1,
      explain: "No warm instance means the platform must boot the runtime and load the code before the handler runs. Warm calls reuse an instance and skip that cost.",
    },
    {
      question: "Which workload fits serverless worst?",
      options: [
        "A webhook handler",
        "A long-running process needing persistent connections and a huge in-memory cache",
        "An image resize on upload",
        "A nightly job",
      ],
      answer: 1,
      explain: "Functions have execution-time limits, no persistent state, and cold starts. A long-running process with a connection pool is a server-shaped problem.",
    },
    {
      question: "How do you reduce cold starts for a latency-sensitive function?",
      options: [
        "Make the function bigger",
        "Provisioned concurrency \u2014 pay to keep instances warm \u2014 and keep initialisation outside the handler",
        "Call it less often",
        "Increase the timeout",
      ],
      answer: 1,
      explain: "Provisioned concurrency keeps warm instances ready, and moving initialisation out of the handler means it runs once per instance, not once per call.",
    },
    {
      question: "Why is a retry loop dangerous in a serverless bill?",
      options: [
        "Retries are not billed",
        "Cost grows linearly with usage, so a bug that retries in a loop scales the bill as fast as it scales the work",
        "Retries cause cold starts",
        "Retries need more memory",
      ],
      answer: 1,
      explain: "Serverless bills per invocation. A loop that invokes a function per row, or retries without a budget, turns a small bug into a large bill \u2014 hence budgets and alarms on invocation counts.",
    },
  ],
};
