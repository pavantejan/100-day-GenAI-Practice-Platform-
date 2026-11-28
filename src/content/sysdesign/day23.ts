import type { DayContent } from "../types";

/**
 * Day 23 — Fault tolerance.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday23: DayContent = {
  day: 23,
  phase: 2,
  kind: "content",
  title: "Fault tolerance",
  concept: "Redundancy, graceful degradation",
  minutes: 80,
  sections: [
    {
      heading: "Redundancy: the spare that saves you",
      text: `Fault tolerance starts with redundancy: two of everything that can fail. Two servers, two disks in RAID, two network paths, two availability zones. A single component failing must not take the system down, because a single component failing is not a question of if — it is a question of when.

Redundancy without failover is decoration. The spare must actually take over, automatically, and you must have tested that it does. An untested failover is a hope, and hopes do not survive incidents.`,
      examples: [
        {
          title: "Two of everything",
          code: String.raw`components = {"server": 2, "disk": 2, "network path": 2, "zone": 2}
for name, count in components.items():
    print(name, "x", count)`,
          expectedOutput: "server x 2\ndisk x 2\nnetwork path x 2\nzone x 2",
        },
      ],
    },
    {
      heading: "Graceful degradation: fail soft, not hard",
      text: `When a dependency dies, the system should get worse, not die. A recommendations service down means the homepage shows popular items instead of personal ones. A search index down means the site shows cached results with a note. That is graceful degradation: shed the feature, keep the core.

The alternative is a cascade: one slow dependency makes every request wait, threads pile up, and the whole system falls over because of one sick service. Timeouts, fallbacks and bulkheads are what stop the cascade.`,
      examples: [
        {
          title: "Fallback, not failure",
          code: String.raw`def recommendations(user, service_up):
    if service_up:
        return ["personal pick 1", "personal pick 2"]
    return ["popular item 1", "popular item 2"]

print(recommendations("alice", True))
print(recommendations("alice", False))`,
          expectedOutput: "['personal pick 1', 'personal pick 2']\n['popular item 1', 'popular item 2']",
        },
      ],
    },
    {
      heading: "Design for the failure you expect",
      text: `The catalogue of failures is short: a server dies, a disk dies, a network partitions, a dependency times out, a deploy is bad, a human runs the wrong command. For each one, the design should name the detection, the mitigation and the recovery — before the incident, not during it.

> Why it matters in production: fault tolerance is not a feature you add at the end. It is the shape of the system: redundancy in the topology, fallbacks in the code, and failover drills in the calendar.`,
      examples: [
        {
          title: "Name the failure, name the response",
          code: String.raw`failures = {"server dies": "load balancer routes around it", "dependency times out": "timeout + fallback", "bad deploy": "rollback to the previous version"}
for failure, response in failures.items():
    print(failure, "->", response)`,
          expectedOutput: "server dies -> load balancer routes around it\ndependency times out -> timeout + fallback\nbad deploy -> rollback to the previous version",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`with_fallback\` — try the primary, fall back to the secondary on failure.
- \`survives\` — given a set of components and a failure, say whether the system still serves.
- \`degraded_response\` — build a degraded response when a feature is down.`,
      examples: [
        {
          title: "A fallback is a plan, not a hope",
          code: String.raw`primary_up = False
print("serving:", "primary" if primary_up else "fallback (popular items)")`,
          expectedOutput: "serving: fallback (popular items)",
        },
      ],
    },
  ],
  challenge: {
    title: "Fallbacks and surviving failures",
    prompt: `Implement \`with_fallback\`, \`survives\` and \`degraded\`. \`with_fallback(primary_fn, fallback_fn)\` calls primary_fn and returns its result; when it raises any exception it returns fallback_fn() instead. \`survives(components, failed)\` takes a dict of component name to replica count and a set of failed component names, and returns True when every failed component still has at least one replica left — model this as: a component survives when its replica count is at least 2, or when it is not in the failed set. \`degraded(features, down)\` returns the list of features that are still up, in the original order.`,
    starter: String.raw`def with_fallback(primary_fn, fallback_fn):
    """Try primary; on any exception, use the fallback."""
    raise NotImplementedError("with_fallback is not implemented yet")


def survives(components, failed):
    """True when every failed component has a surviving replica."""
    raise NotImplementedError("survives is not implemented yet")


def degraded(features, down):
    """Features still up, in original order."""
    raise NotImplementedError("degraded is not implemented yet")
`,
    solution: String.raw`def with_fallback(primary_fn, fallback_fn):
    """Try primary; on any exception, use the fallback."""
    try:
        return primary_fn()
    except Exception:
        return fallback_fn()


def survives(components, failed):
    """True when every failed component has a surviving replica."""
    for name in failed:
        if components.get(name, 0) < 2:
            return False
    return True


def degraded(features, down):
    """Features still up, in original order."""
    return [f for f in features if f not in down]
`,
    tests: String.raw`def test_with_fallback():
    assert with_fallback(lambda: "primary", lambda: "fallback") == "primary"

    def boom():
        raise RuntimeError("down")

    assert with_fallback(boom, lambda: "fallback") == "fallback"


def test_survives():
    assert survives({"db": 2, "cache": 1}, {"db"}) is True
    assert survives({"db": 2, "cache": 1}, {"cache"}) is False
    assert survives({"db": 2}, set()) is True


def test_degraded():
    assert degraded(["search", "recs", "checkout"], {"recs"}) == ["search", "checkout"]
    assert degraded(["a", "b"], set()) == ["a", "b"]

def _run_tests():
    tests = [
        ("with fallback", test_with_fallback),
        ("survives", test_survives),
        ("degraded", test_degraded)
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
      "Try the primary in a try block; any exception means call the fallback.",
      "A failed component survives only when it has at least two replicas \u2014 one to lose, one to serve.",
      "Minimal fix: catch Exception around the primary; a component with fewer than 2 replicas cannot survive its own failure.",
    ],
  },
  bugHunt: {
    title: "The fallback that never runs",
    prompt: `The recommendations service went down and the homepage went down with it — no fallback appeared. The code below is the suspect. Only \`with_fallback\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def with_fallback(primary_fn, fallback_fn):
    result = primary_fn()
    return result
`,
    solution: String.raw`def with_fallback(primary_fn, fallback_fn):
    try:
        return primary_fn()
    except Exception:
        return fallback_fn()
`,
    tests: String.raw`def test_falls_back_on_error():
    def boom():
        raise RuntimeError("down")

    assert with_fallback(boom, lambda: "fallback") == "fallback"


def test_primary_still_wins():
    assert with_fallback(lambda: "ok", lambda: "fallback") == "ok"

def _run_tests():
    tests = [
        ("falls back on error", test_falls_back_on_error),
        ("primary still wins", test_primary_still_wins)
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
      "The fallback function is never called. What happens when the primary raises?",
      "There is no try/except at all \u2014 the exception propagates and the fallback never gets its chance.",
      "Minimal fix: wrap the primary call in try/except and return fallback_fn() on any exception.",
    ],
  },
  quiz: [
    {
      question: "What is redundancy for?",
      options: [
        "Speed",
        "So one component failing does not take the system down",
        "Cost saving",
        "Simpler code",
      ],
      answer: 1,
      explain: "Two of everything that can fail means a single failure is survivable \u2014 if failover actually works.",
    },
    {
      question: "Why is untested failover dangerous?",
      options: [
        "It is slow",
        "An untested failover is a hope \u2014 it may not work when the incident arrives",
        "It costs money",
        "It needs two servers",
      ],
      answer: 1,
      explain: "Failover that has never been drilled is not a capability; drills are what prove the spare takes over.",
    },
    {
      question: "What is graceful degradation?",
      options: [
        "Shutting down cleanly",
        "Shedding a feature and keeping the core working when a dependency dies",
        "Restarting fast",
        "Adding more servers",
      ],
      answer: 1,
      explain: "Degradation keeps the core alive with a fallback \u2014 popular items instead of personal ones \u2014 instead of failing everything.",
    },
    {
      question: "What stops a slow dependency from taking the whole system down?",
      options: [
        "More threads",
        "Timeouts, fallbacks and bulkheads that contain the blast radius",
        "A bigger database",
        "Faster networks",
      ],
      answer: 1,
      explain: "Without containment, one sick service queues up every requester and the failure cascades.",
    },
    {
      question: "A component has 1 replica and it fails. Does the system survive it?",
      options: [
        "Yes",
        "No \u2014 one replica means the failure takes it out entirely",
        "Only if it is cached",
        "Only at night",
      ],
      answer: 1,
      explain: "Survival needs at least two replicas: one to lose, one to keep serving.",
    },
  ],
};
