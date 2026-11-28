import type { DayContent } from "../types";

/**
 * Day 62 — Capacity planning and autoscaling.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday62: DayContent = {
  day: 62,
  phase: 4,
  kind: "content",
  title: "Capacity planning and autoscaling",
  concept: "Queues, Little's law",
  minutes: 80,
  sections: [
    {
      heading: "Little's law: the one formula that never lies",
      text: `Little's law says: the average number of things in a system equals the arrival rate times the average time each thing spends in it. L = λW. A checkout handling 100 requests per second, each taking 0.2 seconds, has 20 requests in flight on average. That is the whole formula, and it is exact — no assumptions about distributions, just counting.

It is the capacity planner's ruler. It sizes thread pools, connection pools, queues and replica counts, because all of those are 'things in the system' under a different name.`,
      examples: [
        {
          title: "Little's law sizes the pool",
          code: String.raw`arrival_rate = 100   # requests per second
latency = 0.2        # seconds per request
in_flight = arrival_rate * latency
print("requests in flight:", in_flight)
print("pool needs at least:", int(in_flight), "permits")`,
          expectedOutput: "requests in flight: 20.0\npool needs at least: 20 permits",
        },
      ],
    },
    {
      heading: "Queues grow without bound when arrival beats service",
      text: `A queue is stable only when the service rate exceeds the arrival rate. The moment arrivals outpace service — even slightly — the queue grows forever, and latency grows with it. The fix is not a bigger queue: a bigger queue only delays the same failure and makes the latency worse when it happens. The fix is more capacity, less work per request, or shedding load.

Utilisation is the warning light. Past about 70–80% utilisation, queueing delay explodes — the same traffic, the same service, but waits that are ten times longer. Plan headroom, not just averages.`,
      examples: [
        {
          title: "Utilisation past 80% explodes the wait",
          code: String.raw`# Rough queueing delay multiplier: 1 / (1 - utilisation).
for util in (0.5, 0.7, 0.8, 0.9, 0.95):
    print(f"utilisation {util:.0%}: wait multiplier {1 / (1 - util):.1f}x")`,
          expectedOutput: "utilisation 50%: wait multiplier 2.0x\nutilisation 70%: wait multiplier 3.3x\nutilisation 80%: wait multiplier 5.0x\nutilisation 90%: wait multiplier 10.0x\nutilisation 95%: wait multiplier 20.0x",
        },
      ],
    },
    {
      heading: "Autoscaling: scale on the signal that matters",
      text: `Autoscaling adds replicas when a signal crosses a threshold and removes them when it falls. The signal must be the one that tracks the load: requests per second per replica, queue depth, or CPU when CPU is the bottleneck. Scaling on the wrong signal — memory when the bottleneck is CPU — adds replicas that do not help.

Two details decide whether autoscaling works: the cooldown (so it does not flap, adding and removing replicas every minute) and the startup time (a replica that takes three minutes to warm up cannot save a spike that lasts two). Scale early, on a leading signal, or the spike is over before the replicas arrive.

> Why it matters in production: capacity planning is the difference between 'we handled Black Friday' and 'we handled Black Friday until 10:04'. Little's law sizes the system; the autoscaler keeps it sized as the load moves.`,
      examples: [
        {
          title: "Replicas from Little's law",
          code: String.raw`import math
rate, latency, per_replica = 1000, 0.2, 50  # rps, seconds, concurrent reqs per replica
in_flight = rate * latency
replicas = math.ceil(in_flight / per_replica)
print("in flight:", in_flight)
print("replicas needed:", replicas)`,
          expectedOutput: "in flight: 200.0\nreplicas needed: 4",
        },
      ],
    },
  ],
  challenge: {
    title: "Capacity planning with Little's law",
    prompt: `Implement \`in_flight(arrival_rate, latency_seconds)\` returning \`arrival_rate * latency_seconds\`; \`replicas_needed(arrival_rate, latency_seconds, per_replica_concurrency)\` returning \`ceil(in_flight / per_replica_concurrency)\`; \`queue_stable(arrival_rate, service_rate)\` returning True when \`service_rate > arrival_rate\`; \`scale_decision(current_replicas, arrival_rate, latency_seconds, per_replica_concurrency)\` returning "scale up" when more replicas are needed, "scale down" when at least 2 fewer would suffice, else "hold".`,
    starter: String.raw`import math


def in_flight(arrival_rate, latency_seconds):
    """Average requests in the system: Little's law, L = λW."""
    raise NotImplementedError("in_flight is not implemented yet")


def replicas_needed(arrival_rate, latency_seconds, per_replica_concurrency):
    """Replicas to hold the in-flight load, rounded up."""
    raise NotImplementedError("replicas_needed is not implemented yet")


def queue_stable(arrival_rate, service_rate):
    """True when the service rate exceeds the arrival rate."""
    raise NotImplementedError("queue_stable is not implemented yet")


def scale_decision(current_replicas, arrival_rate, latency_seconds, per_replica_concurrency):
    """scale up / scale down / hold."""
    raise NotImplementedError("scale_decision is not implemented yet")
`,
    solution: String.raw`import math


def in_flight(arrival_rate, latency_seconds):
    """Average requests in the system: Little's law, L = λW."""
    return arrival_rate * latency_seconds


def replicas_needed(arrival_rate, latency_seconds, per_replica_concurrency):
    """Replicas to hold the in-flight load, rounded up."""
    return math.ceil(in_flight(arrival_rate, latency_seconds) / per_replica_concurrency)


def queue_stable(arrival_rate, service_rate):
    """True when the service rate exceeds the arrival rate."""
    return service_rate > arrival_rate


def scale_decision(current_replicas, arrival_rate, latency_seconds, per_replica_concurrency):
    """scale up / scale down / hold."""
    needed = replicas_needed(arrival_rate, latency_seconds, per_replica_concurrency)
    if needed > current_replicas:
        return "scale up"
    if needed <= current_replicas - 2:
        return "scale down"
    return "hold"
`,
    tests: String.raw`def test_littles_law():
    assert in_flight(100, 0.2) == 20.0
    assert in_flight(1000, 0.2) == 200.0


def test_replicas_round_up():
    assert replicas_needed(1000, 0.2, 50) == 4
    # 201 in flight over 50 per replica: 4 is not enough, 5 is.
    assert replicas_needed(1005, 0.2, 50) == 5


def test_queue_stability():
    assert queue_stable(100, 120) is True
    assert queue_stable(100, 100) is False
    assert queue_stable(120, 100) is False


def test_scale_decisions():
    assert scale_decision(2, 1000, 0.2, 50) == "scale up"
    assert scale_decision(10, 100, 0.2, 50) == "scale down"
    assert scale_decision(4, 1000, 0.2, 50) == "hold"


def test_scale_down_needs_two_spare():
    # Needed is 4, current is 5: only one spare, so hold, not scale down.
    assert scale_decision(5, 1000, 0.2, 50) == "hold"


def _run_tests():
    tests = [
        ("Little's law", test_littles_law),
        ("replicas round up", test_replicas_round_up),
        ("queue stability", test_queue_stability),
        ("scale decisions", test_scale_decisions),
        ("scale down needs two spare", test_scale_down_needs_two_spare),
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
      "In-flight load is arrival rate times latency \u2014 that is Little's law, and everything else divides by the per-replica concurrency.",
      "Replicas round up, never down: 201 in flight over 50 per replica needs 5 replicas, because 4 can only hold 200.",
      "Minimal fix: in_flight = rate * latency; replicas = ceil(in_flight / per_replica); stable when service > arrival; scale up when needed > current, scale down when needed <= current - 2, else hold.",
    ],
  },
  bugHunt: {
    title: "The autoscaler that under-provisioned by one",
    prompt: `A service ran with 4 replicas for a load that needed 5, and requests queued until they timed out. The \`replicas_needed\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`import math


def in_flight(arrival_rate, latency_seconds):
    return arrival_rate * latency_seconds


def replicas_needed(arrival_rate, latency_seconds, per_replica_concurrency):
    return int(in_flight(arrival_rate, latency_seconds) / per_replica_concurrency)
`,
    solution: String.raw`import math


def in_flight(arrival_rate, latency_seconds):
    return arrival_rate * latency_seconds


def replicas_needed(arrival_rate, latency_seconds, per_replica_concurrency):
    return math.ceil(in_flight(arrival_rate, latency_seconds) / per_replica_concurrency)
`,
    tests: String.raw`def test_rounds_up():
    assert replicas_needed(1005, 0.2, 50) == 5


def test_exact_fit():
    assert replicas_needed(1000, 0.2, 50) == 4


def _run_tests():
    tests = [
        ("rounds up", test_rounds_up),
        ("exact fit stays", test_exact_fit),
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
      "201 in flight over 50 per replica: how many replicas can actually hold that load?",
      "int() truncates \u2014 4.02 becomes 4, and the 0.02 of load has nowhere to go except a queue.",
      "Minimal fix: use math.ceil instead of int.",
    ],
  },
  quiz: [
    {
      question: "Little's law says L = \u03bbW. What is L?",
      options: [
        "The latency",
        "The average number of requests in the system",
        "The arrival rate",
        "The queue length at peak",
      ],
      answer: 1,
      explain: "L is the average number in the system: arrival rate times average time in the system. It sizes pools, queues and replica counts.",
    },
    {
      question: "Arrival rate is 100/s and each request takes 0.2s. How many requests are in flight on average?",
      options: [
        "500",
        "20",
        "100",
        "0.2",
      ],
      answer: 1,
      explain: "L = 100 \u00d7 0.2 = 20. The system holds 20 requests on average, so a pool of 20 permits is the steady-state size.",
    },
    {
      question: "The service rate falls below the arrival rate. What happens to the queue?",
      options: [
        "It stays the same",
        "It grows without bound, and latency grows with it",
        "It shrinks",
        "It empties",
      ],
      answer: 1,
      explain: "A queue is stable only when service exceeds arrivals. Below that, every second adds more work than is completed, so the queue \u2014 and the wait \u2014 grow forever.",
    },
    {
      question: "Why is a bigger queue not the fix for overload?",
      options: [
        "Queues cannot be resized",
        "It only delays the same failure and makes latency worse when it happens \u2014 the fix is capacity, less work, or shedding load",
        "Bigger queues are slower",
        "Queues do not hold requests",
      ],
      answer: 1,
      explain: "A queue stores waiting work. A bigger queue stores more waiting work for longer \u2014 the latency at failure gets worse, not better.",
    },
    {
      question: "Why does an autoscaler need a cooldown?",
      options: [
        "To save money on metrics",
        "To stop it flapping \u2014 adding and removing replicas every minute as the signal wobbles",
        "To let replicas warm up",
        "To wait for the next deploy",
      ],
      answer: 1,
      explain: "Without a cooldown, a noisy signal makes the scaler add a replica, then remove it, then add it again. The cooldown damps the oscillation.",
    },
  ],
};
