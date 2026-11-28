import type { DayContent } from "../types";

/**
 * Day 64 — Deployment architecture.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday64: DayContent = {
  day: 64,
  phase: 4,
  kind: "content",
  title: "Deployment architecture",
  concept: "Blue-green, canary, rollbacks",
  minutes: 80,
  sections: [
    {
      heading: "Deploy without the outage",
      text: `A deployment is a risk event: new code, new bugs, and users watching. The deployment architecture decides how much of that risk lands at once. Big-bang deploys land all of it. Blue-green keeps two identical environments: green runs the old version, blue gets the new one, and traffic switches only when blue proves healthy. Rollback is a traffic switch back — seconds, not a redeploy.

Canary is the slower version of the same idea: send 1% of traffic to the new version, watch the error rate and latency, then 5%, 25%, 100%. A bad canary hurts 1% of users for a few minutes; a bad big-bang hurts all of them.`,
      examples: [
        {
          title: "Blue-green: rollback is a traffic switch",
          code: String.raw`traffic = {"blue": 0, "green": 100}
print("before:", traffic)
traffic = {"blue": 100, "green": 0}
print("after switch to new version:", traffic)
traffic = {"blue": 0, "green": 100}
print("rollback:", traffic)`,
          expectedOutput: "before: {'blue': 0, 'green': 100}\nafter switch to new version: {'blue': 100, 'green': 0}\nrollback: {'blue': 0, 'green': 100}",
        },
        {
          title: "Canary stages",
          code: String.raw`stages = [1, 5, 25, 100]
print("canary stages (% of traffic):", stages)`,
          expectedOutput: "canary stages (% of traffic): [1, 5, 25, 100]",
        },
      ],
    },
    {
      heading: "The canary gate: promote, hold, or roll back",
      text: `Each canary stage has a gate: the error rate and the p95 latency of the canary, compared with the baseline. Both within tolerance, promote to the next stage. One of them breaching, roll back. Borderline, hold and watch — do not promote on hope.

The gate needs a baseline, not a fixed number: a service whose normal error rate is 0.5% and a canary at 0.6% is fine; a service whose normal rate is 0.01% and a canary at 0.6% is on fire. Compare canary to baseline, and compare enough traffic that the numbers mean something — 1% of traffic for 30 seconds is not a sample.`,
      examples: [
        {
          title: "The canary gate, in numbers",
          code: String.raw`baseline_error, canary_error = 0.005, 0.006
tolerance = 0.002
print("error within tolerance:", canary_error - baseline_error <= tolerance)
print("decision:", "promote" if canary_error - baseline_error <= tolerance else "rollback")`,
          expectedOutput: "error within tolerance: True\ndecision: promote",
        },
      ],
    },
    {
      heading: "Rollbacks must be practised, not theorised",
      text: `A rollback plan that has never been run is a hope. Database migrations are the hard part: a migration that the old code cannot read makes rollback impossible until the data is migrated back — so migrations go in two steps, expand then contract. First deploy code that reads both the old and new shape; then migrate the data; then deploy code that drops the old shape. At every step, the previous version still works.

> Why it matters in production: the deploy that goes wrong at 2am is judged by the rollback, not by the deploy. Seconds to switch back, a migration the old code tolerates, and a gate that catches the problem at 1% — that is the architecture.`,
      examples: [
        {
          title: "Expand then contract: the safe migration",
          code: String.raw`steps = ["1. deploy code that reads old AND new shape",
           "2. migrate the data",
           "3. deploy code that drops the old shape"]
for s in steps:
    print(s)
print("at every step, the previous version still works")`,
          expectedOutput: "1. deploy code that reads old AND new shape\n2. migrate the data\n3. deploy code that drops the old shape\nat every step, the previous version still works",
        },
      ],
    },
  ],
  challenge: {
    title: "Canary gate and traffic shift",
    prompt: `Implement \`canary_gate(canary_error, baseline_error, canary_p95, baseline_p95, error_tolerance=0.002, latency_tolerance_ms=50)\`: return "rollback" when the canary error rate exceeds baseline + tolerance OR the canary p95 exceeds baseline + latency tolerance; "promote" when both are within half the tolerances; otherwise "hold". Also implement \`traffic_shift(stages, current_index)\` returning the next stage percentage, or the last stage when already at the end.`,
    starter: String.raw`def canary_gate(canary_error, baseline_error, canary_p95, baseline_p95,
                error_tolerance=0.002, latency_tolerance_ms=50):
    """promote / hold / rollback for one canary stage."""
    raise NotImplementedError("canary_gate is not implemented yet")


def traffic_shift(stages, current_index):
    """Next stage percentage, or the last stage when at the end."""
    raise NotImplementedError("traffic_shift is not implemented yet")
`,
    solution: String.raw`def canary_gate(canary_error, baseline_error, canary_p95, baseline_p95,
                error_tolerance=0.002, latency_tolerance_ms=50):
    """promote / hold / rollback for one canary stage."""
    error_delta = canary_error - baseline_error
    latency_delta = canary_p95 - baseline_p95
    if error_delta > error_tolerance or latency_delta > latency_tolerance_ms:
        return "rollback"
    if error_delta <= error_tolerance / 2 and latency_delta <= latency_tolerance_ms / 2:
        return "promote"
    return "hold"


def traffic_shift(stages, current_index):
    """Next stage percentage, or the last stage when at the end."""
    if current_index + 1 >= len(stages):
        return stages[-1]
    return stages[current_index + 1]
`,
    tests: String.raw`def test_promote():
    assert canary_gate(0.005, 0.005, 100, 100) == "promote"
    assert canary_gate(0.006, 0.005, 120, 100) == "promote"


def test_rollback_on_error():
    assert canary_gate(0.010, 0.005, 100, 100) == "rollback"


def test_rollback_on_latency():
    assert canary_gate(0.005, 0.005, 200, 100) == "rollback"


def test_hold_borderline():
    # Error delta 0.0015: over half the tolerance, under the full one.
    assert canary_gate(0.0065, 0.005, 100, 100) == "hold"


def test_traffic_shift():
    stages = [1, 5, 25, 100]
    assert traffic_shift(stages, 0) == 5
    assert traffic_shift(stages, 2) == 100
    assert traffic_shift(stages, 3) == 100


def _run_tests():
    tests = [
        ("promote when healthy", test_promote),
        ("rollback on error", test_rollback_on_error),
        ("rollback on latency", test_rollback_on_latency),
        ("hold when borderline", test_hold_borderline),
        ("traffic shift stages", test_traffic_shift),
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
      "Compare deltas, not absolutes: the canary is judged against the baseline, so a normally-noisy service does not trip its own gate.",
      "Promote needs both deltas within half the tolerances; rollback needs either delta over the full tolerance; everything in between is hold.",
      "Minimal fix: compute error_delta and latency_delta; rollback when either exceeds its tolerance, promote when both are within half, else hold; traffic_shift returns the next stage or the last one.",
    ],
  },
  bugHunt: {
    title: "The canary gate that promoted a broken release",
    prompt: `A canary with a 2% error rate was promoted to 100% of traffic. The gate below is the suspect: it compares the canary's error rate to the wrong side of the threshold. Find the bug and fix it.`,
    starter: String.raw`def canary_gate(canary_error, baseline_error, canary_p95, baseline_p95,
                error_tolerance=0.002, latency_tolerance_ms=50):
    error_delta = canary_error - baseline_error
    latency_delta = canary_p95 - baseline_p95
    if error_delta < error_tolerance or latency_delta < latency_tolerance_ms:
        return "promote"
    if error_delta <= error_tolerance / 2 and latency_delta <= latency_tolerance_ms / 2:
        return "promote"
    return "rollback"
`,
    solution: String.raw`def canary_gate(canary_error, baseline_error, canary_p95, baseline_p95,
                error_tolerance=0.002, latency_tolerance_ms=50):
    error_delta = canary_error - baseline_error
    latency_delta = canary_p95 - baseline_p95
    if error_delta > error_tolerance or latency_delta > latency_tolerance_ms:
        return "rollback"
    if error_delta <= error_tolerance / 2 and latency_delta <= latency_tolerance_ms / 2:
        return "promote"
    return "hold"
`,
    tests: String.raw`def test_high_error_rolls_back():
    assert canary_gate(0.025, 0.005, 100, 100) == "rollback"


def test_healthy_promotes():
    assert canary_gate(0.005, 0.005, 100, 100) == "promote"


def test_borderline_holds():
    assert canary_gate(0.0065, 0.005, 100, 100) == "hold"


def _run_tests():
    tests = [
        ("high error rolls back", test_high_error_rolls_back),
        ("healthy promotes", test_healthy_promotes),
        ("borderline holds", test_borderline_holds),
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
      "The buggy gate promotes whenever either delta is under its tolerance \u2014 and a delta under tolerance is the normal case, so almost everything promotes.",
      "The rollback condition is inverted: it should fire when a delta exceeds the tolerance, not when it is below it.",
      "Minimal fix: rollback when error_delta > error_tolerance or latency_delta > latency_tolerance_ms; promote only when both are within half the tolerances.",
    ],
  },
  quiz: [
    {
      question: "What is the main advantage of blue-green deployment?",
      options: [
        "It uses less hardware",
        "Rollback is a traffic switch back \u2014 seconds, not a redeploy",
        "It deploys faster",
        "It needs no testing",
      ],
      answer: 1,
      explain: "Both environments exist side by side. Switching traffic back to the old version takes seconds, so a bad deploy is a brief event, not a redeploy.",
    },
    {
      question: "Why is a canary released in stages \u2014 1%, 5%, 25%, 100%?",
      options: [
        "To save bandwidth",
        "So a bad release hurts a small slice of users first, and the gate can stop it before it reaches everyone",
        "To test the load balancer",
        "To slow down deploys",
      ],
      answer: 1,
      explain: "Staging bounds the blast radius. A bad canary at 1% is a few minutes of errors for a few users; a bad big-bang is all users at once.",
    },
    {
      question: "Why must the canary gate compare against the baseline, not a fixed number?",
      options: [
        "Fixed numbers are harder to compute",
        "A service whose normal error rate is 0.5% is healthy at 0.6%, but one whose normal rate is 0.01% is on fire at 0.6%",
        "Baselines change every deploy",
        "Fixed numbers are not allowed",
      ],
      answer: 1,
      explain: "The gate judges the change the deploy caused, not the absolute level. The same canary number is fine for one service and a fire for another.",
    },
    {
      question: "What is 'expand then contract' for database migrations?",
      options: [
        "A way to compress the database",
        "Deploy code that reads both shapes, migrate the data, then drop the old shape \u2014 so the previous version still works at every step",
        "A rollback technique for code only",
        "A backup strategy",
      ],
      answer: 1,
      explain: "A migration the old code cannot read makes rollback impossible. Expanding first keeps every intermediate version deployable and rollback possible.",
    },
    {
      question: "A canary's error rate is borderline \u2014 over half the tolerance but under the full tolerance. What should the gate do?",
      options: [
        "Promote \u2014 it is under the limit",
        "Roll back immediately",
        "Hold and watch \u2014 do not promote on hope",
        "Skip the gate",
      ],
      answer: 2,
      explain: "Borderline is not healthy; it is uncertain. Hold, gather more traffic, and let the numbers decide \u2014 promoting on hope is how a borderline canary becomes a full outage.",
    },
  ],
};
