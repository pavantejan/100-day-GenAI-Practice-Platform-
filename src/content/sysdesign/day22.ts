import type { DayContent } from "../types";

/**
 * Day 22 — Availability and reliability.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday22: DayContent = {
  day: 22,
  phase: 2,
  kind: "content",
  title: "Availability and reliability",
  concept: "Nines, SLOs, downtime math",
  minutes: 80,
  sections: [
    {
      heading: "Nines are a budget, not a boast",
      text: `Availability is the fraction of time the system works: 99% is two nines, 99.9% is three, 99.99% is four. Each nine costs roughly ten times the previous one, and the numbers are brutal in minutes: 99% allows 7 hours of downtime a month; 99.9% allows 43 minutes; 99.99% allows 4 minutes.

That is why the number of nines is a business decision, not an engineering one. Four nines needs redundancy everywhere, tested failover, and on-call humans who can act in four minutes. Most systems do not need it, and most that claim it do not have it.`,
      examples: [
        {
          title: "Downtime per month",
          code: String.raw`minutes_per_month = 43200
for nines, pct in [("99%", 0.99), ("99.9%", 0.999), ("99.99%", 0.9999)]:
    print(nines, "allows", round(minutes_per_month * (1 - pct), 1), "minutes down")`,
          expectedOutput: "99% allows 432.0 minutes down\n99.9% allows 43.2 minutes down\n99.99% allows 4.3 minutes down",
        },
      ],
    },
    {
      heading: "SLOs, SLIs and error budgets",
      text: `An SLI is what you measure — the fraction of successful requests, the p99 latency. An SLO is the target you promise — 99.9% of requests succeed. The error budget is the gap between the two: the amount of failure you are allowed to spend. When the budget is gone, you stop shipping features and fix reliability.

The budget turns reliability into a decision rule instead of a feeling. A team with budget to spare can take risks; a team that spent it must slow down. That is the whole point of site reliability engineering in one paragraph.`,
      examples: [
        {
          title: "The error budget",
          code: String.raw`slo = 0.999
requests = 1_000_000
print("allowed failures:", int(requests * (1 - slo)))
print("spend them on deploys, or save them for outages")`,
          expectedOutput: "allowed failures: 1000\nspend them on deploys, or save them for outages",
        },
      ],
    },
    {
      heading: "MTBF, MTTR and the availability formula",
      text: `Availability is MTBF / (MTBF + MTTR): mean time between failures over mean time to repair. Two levers, and the second is usually cheaper: detecting a failure in seconds and failing over automatically buys more nines than making the hardware slightly more reliable.

> Why it matters in production: every "how available is this?" question in an interview is the nines table plus the error budget. Quote the minutes, name the lever, and say who pays for the next nine.`,
      examples: [
        {
          title: "MTTR is the cheap lever",
          code: String.raw`mtbf_hours = 720
for mttr_minutes in [60, 5]:
    avail = mtbf_hours / (mtbf_hours + mttr_minutes / 60)
    print("MTTR", mttr_minutes, "min -> availability", round(avail, 5))`,
          expectedOutput: "MTTR 60 min -> availability 0.99861\nMTTR 5 min -> availability 0.99988",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`downtime_minutes\` — allowed downtime from an availability percentage.
- \`availability\` — MTBF and MTTR to an availability fraction.
- \`error_budget\` — allowed failures from an SLO and a request count.`,
      examples: [
        {
          title: "99.9% in minutes",
          code: String.raw`print("99.9% of a 30-day month allows", round(43200 * 0.001, 1), "minutes down")`,
          expectedOutput: "99.9% of a 30-day month allows 43.2 minutes down",
        },
      ],
    },
  ],
  challenge: {
    title: "Downtime math and error budgets",
    prompt: `Implement \`downtime_minutes\`, \`availability\` and \`error_budget\`. \`downtime_minutes(availability_pct, minutes=43200)\` returns minutes * (1 - availability_pct / 100). \`availability(mtbf_hours, mttr_minutes)\` returns mtbf / (mtbf + mttr/60). \`error_budget(slo_pct, total_requests)\` returns int(total_requests * (1 - slo_pct / 100)) — the number of failed requests allowed.`,
    starter: String.raw`def downtime_minutes(availability_pct, minutes=43200):
    """Allowed downtime in minutes for the availability percentage."""
    raise NotImplementedError("downtime_minutes is not implemented yet")


def availability(mtbf_hours, mttr_minutes):
    """Availability fraction from MTBF (hours) and MTTR (minutes)."""
    raise NotImplementedError("availability is not implemented yet")


def error_budget(slo_pct, total_requests):
    """Allowed failures for the SLO over total_requests."""
    raise NotImplementedError("error_budget is not implemented yet")
`,
    solution: String.raw`def downtime_minutes(availability_pct, minutes=43200):
    """Allowed downtime in minutes for the availability percentage."""
    return minutes * (1 - availability_pct / 100)


def availability(mtbf_hours, mttr_minutes):
    """Availability fraction from MTBF (hours) and MTTR (minutes)."""
    return mtbf_hours / (mtbf_hours + mttr_minutes / 60)


def error_budget(slo_pct, total_requests):
    """Allowed failures for the SLO over total_requests."""
    return int(round(total_requests * (100 - slo_pct) / 100))
`,
    tests: String.raw`def test_downtime_minutes():
    assert abs(downtime_minutes(99.9) - 43.2) < 1e-9
    assert abs(downtime_minutes(99) - 432.0) < 1e-9
    assert downtime_minutes(100) == 0.0


def test_availability():
    assert abs(availability(720, 60) - 720 / 721) < 1e-9
    assert availability(720, 0) == 1.0


def test_error_budget():
    assert error_budget(99.9, 1_000_000) == 1000
    assert error_budget(99, 10000) == 100

def _run_tests():
    tests = [
        ("downtime minutes", test_downtime_minutes),
        ("availability", test_availability),
        ("error budget", test_error_budget)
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
      "Downtime is the month's minutes times the failure fraction \u2014 remember the percentage is out of 100.",
      "Availability is MTBF over MTBF plus MTTR, with both in the same units.",
      "Minimal fix: convert the percentage to a fraction, then multiply; MTTR goes from minutes to hours.",
    ],
  },
  bugHunt: {
    title: "The downtime calculator that allows ten times too much",
    prompt: `The SLO dashboard says 99.9% allows 432 minutes of downtime a month. It should be 43. The calculator below is the suspect. Only \`downtime_minutes\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def downtime_minutes(availability_pct, minutes=43200):
    return minutes * (1 - availability_pct / 1000)
`,
    solution: String.raw`def downtime_minutes(availability_pct, minutes=43200):
    return minutes * (1 - availability_pct / 100)
`,
    tests: String.raw`def test_three_nines():
    assert abs(downtime_minutes(99.9) - 43.2) < 1e-9


def test_two_nines():
    assert abs(downtime_minutes(99) - 432.0) < 1e-9

def _run_tests():
    tests = [
        ("three nines", test_three_nines),
        ("two nines", test_two_nines)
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
      "432 is ten times 43.2 \u2014 the percentage is being divided by the wrong number. What turns 99.9 into 0.999?",
      "Dividing by 1000 turns 99.9% into 0.0999, so the failure fraction is ten times too big.",
      "Minimal fix: divide the percentage by 100, not 1000.",
    ],
  },
  quiz: [
    {
      question: "How much downtime does 99.9% allow in a month?",
      options: [
        "7 hours",
        "About 43 minutes",
        "4 minutes",
        "43 seconds",
      ],
      answer: 1,
      explain: "0.1% of 43,200 minutes is 43.2 minutes \u2014 that is the whole three-nines budget.",
    },
    {
      question: "Each extra nine costs roughly\u2026",
      options: [
        "The same as the last",
        "About ten times the previous one",
        "Nothing",
        "Double",
      ],
      answer: 1,
      explain: "Availability gets exponentially more expensive: the next nine needs redundancy and failover everywhere.",
    },
    {
      question: "What is an error budget?",
      options: [
        "Money set aside for outages",
        "The gap between the SLO and reality \u2014 the failure you are allowed to spend",
        "The on-call rota",
        "A backup server",
      ],
      answer: 1,
      explain: "The budget is the allowed failure; spending it means stop shipping features and fix reliability.",
    },
    {
      question: "Which lever usually buys availability more cheaply?",
      options: [
        "Better hardware",
        "Faster detection and failover \u2014 cutting MTTR",
        "More servers",
        "More nines",
      ],
      answer: 1,
      explain: "MTTR is usually the cheaper lever: detecting and failing over in seconds beats making hardware slightly more reliable.",
    },
    {
      question: "What does an SLI measure?",
      options: [
        "The promise",
        "The actual measured behaviour, like the fraction of successful requests",
        "The budget",
        "The cost",
      ],
      answer: 1,
      explain: "The SLI is the measurement; the SLO is the target set on it; the budget is the gap between them.",
    },
  ],
};
