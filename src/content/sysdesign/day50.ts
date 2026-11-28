import type { DayContent } from "../types";

/**
 * Day 50 — Failure modes.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday50: DayContent = {
  day: 50,
  phase: 3,
  kind: "content",
  title: "Failure modes",
  concept: "The catalogue: what breaks and how it shows",
  minutes: 80,
  sections: [
    {
      heading: "Failures have signatures",
      text: `Every distributed failure shows up as a pattern, and the pattern names the cause. A sudden cliff in throughput with rising latency is overload. Errors on one node only are a bad deploy or a bad disk. Errors everywhere at once are a shared dependency — a database, a DNS change, a certificate expiring at midnight.

The skill is not memorising a list; it is reading the signature before touching anything. The wrong first move — restarting the service when the database is the problem — burns the one thing you cannot get back during an incident: time.`,
      examples: [
        {
          title: "One node bad, or all nodes bad?",
          code: String.raw`errors = {"web-1": 2, "web-2": 3, "web-3": 98, "web-4": 1}
worst = max(errors, key=errors.get)
print("worst node:", worst, "errors:", errors[worst])
print("signature:", "single node — bad deploy or bad disk" if errors[worst] > 10 * sorted(errors.values())[1] else "spread out")`,
          expectedOutput: "worst node: web-3 errors: 98\nsignature: single node \u2014 bad deploy or bad disk",
        },
        {
          title: "A cliff, not a slope",
          code: String.raw`# Throughput halves in one minute while latency triples: overload, not growth.
throughput = [1000, 990, 1010, 500, 480]
print("drop:", throughput[2] - throughput[3], "req/s in one minute")`,
          expectedOutput: "drop: 510 req/s in one minute",
        },
      ],
    },
    {
      heading: "The catalogue, in one page",
      text: `Network partition: nodes cannot reach each other; the system must choose consistency or availability, and it must choose on purpose. Clock skew: timestamps disagree, so last-writer-wins picks the wrong writer and leases expire early. Cascading failure: one slow dependency makes callers queue, their queues fill, and their callers time out — the failure walks up the graph. Retry storm: every client retries at once and the recovering service is hammered flat again. Poison message: one bad message crashes every consumer that touches it, forever.

Each one has a standard defence — timeouts, bulkheads, jitter, dead-letter queues, idempotency — and each defence belongs to a specific failure, not to all of them.`,
      examples: [
        {
          title: "A retry storm, in numbers",
          code: String.raw`clients = 1000
retries_each = 3
print("requests hitting the recovering service:", clients * retries_each)
print("with jitter and backoff, they spread over seconds instead of one instant")`,
          expectedOutput: "requests hitting the recovering service: 3000\nwith jitter and backoff, they spread over seconds instead of one instant",
        },
      ],
    },
    {
      heading: "Blameless, and written down",
      text: `After the incident comes the post-mortem, and the rule is blameless: the question is what the system allowed, not who pressed the button. A good post-mortem names the signature, the first wrong assumption, the fix, and the action item with an owner and a date. The catalogue grows by one entry each time.

> Why it matters in production: interviews love failure modes because they separate people who have read about systems from people who have watched one break. The answer they want is the signature, the mechanism, and the defence — in that order.`,
      examples: [
        {
          title: "Error budget: how much failure is allowed",
          code: String.raw`slo = 0.999  # 99.9% uptime
minutes_per_month = 43200
allowed_downtime = (1 - slo) * minutes_per_month
print("allowed downtime per month:", round(allowed_downtime, 1), "minutes")`,
          expectedOutput: "allowed downtime per month: 43.2 minutes",
        },
      ],
    },
  ],
  challenge: {
    title: "Failure classifier and error-budget math",
    prompt: `Implement \`classify_failure(symptoms)\`: \`symptoms\` is a set of strings. Return \`(mode, defence)\` using the most specific matching rule: {"latency spike", "all nodes"} -> ("cascading failure", "bulkheads and timeouts"); {"one node"} -> ("bad deploy or bad disk", "drain the node, roll back"); {"retry spike"} -> ("retry storm", "backoff with jitter"); {"same message"} -> ("poison message", "dead-letter queue"); {"clock"} -> ("clock skew", "NTP monitoring and bounded skew"); {"partition"} -> ("network partition", "quorum reads and writes"); otherwise ("unknown", "gather more signals"). Also implement \`allowed_downtime_minutes(slo, minutes_per_month=43200)\`: \`(1 - slo) * minutes_per_month\`, rounded to 1 decimal.`,
    starter: String.raw`def classify_failure(symptoms):
    """Classify a failure from its symptom set.
    Returns (mode, defence); most specific rule wins."""
    raise NotImplementedError("classify_failure is not implemented yet")


def allowed_downtime_minutes(slo, minutes_per_month=43200):
    """Downtime allowed by an SLO, in minutes, rounded to 1 decimal."""
    raise NotImplementedError("allowed_downtime_minutes is not implemented yet")
`,
    solution: String.raw`def classify_failure(symptoms):
    """Classify a failure from its symptom set.
    Returns (mode, defence); most specific rule wins."""
    symptoms = set(symptoms)
    if {"latency spike", "all nodes"} <= symptoms:
        return ("cascading failure", "bulkheads and timeouts")
    if "retry spike" in symptoms:
        return ("retry storm", "backoff with jitter")
    if "same message" in symptoms:
        return ("poison message", "dead-letter queue")
    if "one node" in symptoms:
        return ("bad deploy or bad disk", "drain the node, roll back")
    if "clock" in symptoms:
        return ("clock skew", "NTP monitoring and bounded skew")
    if "partition" in symptoms:
        return ("network partition", "quorum reads and writes")
    return ("unknown", "gather more signals")


def allowed_downtime_minutes(slo, minutes_per_month=43200):
    """Downtime allowed by an SLO, in minutes, rounded to 1 decimal."""
    return round((1 - slo) * minutes_per_month, 1)
`,
    tests: String.raw`def test_cascading():
    assert classify_failure({"latency spike", "all nodes"}) == (
        "cascading failure", "bulkheads and timeouts")


def test_specific_beats_generic():
    # "all nodes" alone is not a rule; the pair is the specific one.
    assert classify_failure({"latency spike", "all nodes", "retry spike"})[0] == "cascading failure"


def test_retry_storm():
    assert classify_failure({"retry spike"}) == ("retry storm", "backoff with jitter")


def test_poison_message():
    assert classify_failure({"same message", "consumer crash"}) == (
        "poison message", "dead-letter queue")


def test_one_node():
    assert classify_failure({"one node", "errors"}) == (
        "bad deploy or bad disk", "drain the node, roll back")


def test_unknown():
    assert classify_failure({"weird smell"}) == ("unknown", "gather more signals")


def test_downtime_math():
    assert allowed_downtime_minutes(0.999) == 43.2
    assert allowed_downtime_minutes(0.99) == 432.0
    assert allowed_downtime_minutes(0.9999) == 4.3


def _run_tests():
    tests = [
        ("cascading failure", test_cascading),
        ("specific rule wins", test_specific_beats_generic),
        ("retry storm", test_retry_storm),
        ("poison message", test_poison_message),
        ("one node", test_one_node),
        ("unknown symptoms", test_unknown),
        ("downtime math", test_downtime_math),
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
      "Check the most specific symptom combination first \u2014 the pair {'latency spike', 'all nodes'} \u2014 before the single-symptom rules.",
      "Subset checks read naturally: {\"latency spike\", \"all nodes\"} <= symptoms means both are present.",
      "Minimal fix: test the two-symptom rule first, then retry spike, same message, one node, clock, partition, and fall through to unknown; downtime is round((1 - slo) * minutes_per_month, 1).",
    ],
  },
  bugHunt: {
    title: "The classifier that cried 'retry storm' at a cascade",
    prompt: `During a cascading failure the runbook said 'retry storm' and the team added jitter — which did nothing, because the problem was a slow dependency, not retries. The \`classify_failure\` below checks the generic rule before the specific one. Find the bug and fix it.`,
    starter: String.raw`def classify_failure(symptoms):
    symptoms = set(symptoms)
    if "retry spike" in symptoms:
        return ("retry storm", "backoff with jitter")
    if {"latency spike", "all nodes"} <= symptoms:
        return ("cascading failure", "bulkheads and timeouts")
    if "same message" in symptoms:
        return ("poison message", "dead-letter queue")
    if "one node" in symptoms:
        return ("bad deploy or bad disk", "drain the node, roll back")
    if "clock" in symptoms:
        return ("clock skew", "NTP monitoring and bounded skew")
    if "partition" in symptoms:
        return ("network partition", "quorum reads and writes")
    return ("unknown", "gather more signals")
`,
    solution: String.raw`def classify_failure(symptoms):
    symptoms = set(symptoms)
    if {"latency spike", "all nodes"} <= symptoms:
        return ("cascading failure", "bulkheads and timeouts")
    if "retry spike" in symptoms:
        return ("retry storm", "backoff with jitter")
    if "same message" in symptoms:
        return ("poison message", "dead-letter queue")
    if "one node" in symptoms:
        return ("bad deploy or bad disk", "drain the node, roll back")
    if "clock" in symptoms:
        return ("clock skew", "NTP monitoring and bounded skew")
    if "partition" in symptoms:
        return ("network partition", "quorum reads and writes")
    return ("unknown", "gather more signals")
`,
    tests: String.raw`def test_specific_wins_over_generic():
    assert classify_failure({"latency spike", "all nodes", "retry spike"})[0] == "cascading failure"


def test_retry_storm_alone():
    assert classify_failure({"retry spike"})[0] == "retry storm"


def test_cascade_alone():
    assert classify_failure({"latency spike", "all nodes"})[0] == "cascading failure"


def _run_tests():
    tests = [
        ("specific wins over generic", test_specific_wins_over_generic),
        ("retry storm alone", test_retry_storm_alone),
        ("cascade alone", test_cascade_alone),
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
      "Both rules match when the symptom set has all three signals. Which one should win?",
      "The generic single-symptom rule is checked first, so it shadows the specific two-symptom rule.",
      "Minimal fix: move the {'latency spike', 'all nodes'} check above the 'retry spike' check.",
    ],
  },
  quiz: [
    {
      question: "Errors spike on one node only, right after a deploy. What is the most likely cause?",
      options: [
        "A network partition",
        "A bad deploy or a bad disk on that node",
        "A retry storm",
        "Clock skew",
      ],
      answer: 1,
      explain: "The signature is the location: one node, not all of them, and timed with a deploy. Drain the node and roll back.",
    },
    {
      question: "What is a cascading failure?",
      options: [
        "Many services failing at once for unrelated reasons",
        "One slow dependency makes callers queue, their queues fill, and their callers time out \u2014 the failure walks up the graph",
        "A database crashing",
        "A bad certificate",
      ],
      answer: 1,
      explain: "The failure propagates upward through timeouts and full queues. The defence is bulkheads and timeouts that stop the spread, not more retries.",
    },
    {
      question: "The same message crashes every consumer that touches it, forever. What is it, and what stops it?",
      options: [
        "A retry storm; jitter",
        "A poison message; a dead-letter queue that parks it after N failures",
        "A partition; quorum writes",
        "Clock skew; NTP",
      ],
      answer: 1,
      explain: "A poison message is data that always fails processing. After a few attempts it goes to a dead-letter queue so the consumer can move on.",
    },
    {
      question: "An SLO of 99.9% allows how much downtime per 30-day month (43,200 minutes)?",
      options: [
        "4.3 minutes",
        "43.2 minutes",
        "432 minutes",
        "4,320 minutes",
      ],
      answer: 1,
      explain: "(1 - 0.999) * 43,200 = 43.2 minutes. That is the whole error budget for the month.",
    },
    {
      question: "Why is a post-mortem blameless?",
      options: [
        "Because nobody is ever at fault",
        "Because the useful question is what the system allowed, not who pressed the button \u2014 blame stops people reporting",
        "Because incidents are random",
        "Because the customer does not read it",
      ],
      answer: 1,
      explain: "Blame makes the next incident go unreported. The post-mortem fixes the system: the signature, the wrong assumption, and the action item with an owner.",
    },
  ],
};
