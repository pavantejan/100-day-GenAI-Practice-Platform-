import type { DayContent } from "../types";

/**
 * Day 54 — Health checks done right.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday54: DayContent = {
  day: 54,
  phase: 3,
  kind: "content",
  title: "Health checks done right",
  concept: "Liveness vs readiness",
  minutes: 80,
  sections: [
    {
      heading: "Two questions, not one",
      text: `A health check answers one of two questions, and mixing them up takes down healthy services. Liveness asks: is this process alive — is it stuck, deadlocked, or wedged? Readiness asks: is this process ready to take traffic — are its dependencies up, is the cache warm, has the config loaded?

Kubernetes acts on the answers differently. A failed liveness check restarts the container. A failed readiness check only removes it from load balancing. Get them backwards and a slow database causes a restart storm: every pod restarts, none becomes ready, and the service never recovers.`,
      examples: [
        {
          title: "Liveness restarts, readiness only unplugs",
          code: String.raw`actions = {"liveness failed": "restart the container", "readiness failed": "stop sending traffic, keep the container"}
for check, action in actions.items():
    print(check, "->", action)`,
          expectedOutput: "liveness failed -> restart the container\nreadiness failed -> stop sending traffic, keep the container",
        },
      ],
    },
    {
      heading: "What a good check looks like",
      text: `A liveness check is cheap and local: can the process answer at all, is the event loop turning, is memory within bounds. It must never depend on another service — a database outage must not make every pod look dead.

A readiness check is allowed to be deeper: can it reach the database, is the required cache loaded, did the startup migration finish. It should be fast (milliseconds, not seconds), and it should distinguish 'not ready yet' from 'broken' — a pod that is still warming up is not a pod that needs restarting.`,
      examples: [
        {
          title: "Readiness depends on dependencies; liveness does not",
          code: String.raw`checks = {"process responding": True, "database reachable": False, "cache warm": True}
liveness = checks["process responding"]
readiness = all(checks.values())
print("live:", liveness)
print("ready:", readiness)`,
          expectedOutput: "live: True\nready: False",
        },
      ],
    },
    {
      heading: "The restart storm, and how to avoid it",
      text: `The classic incident: the database slows down, readiness checks fail everywhere, and someone has wired readiness into liveness. Kubernetes restarts every pod. Each new pod hammers the database during startup, the database slows further, and the cycle repeats. The fix is boring and total: liveness checks only the process itself, readiness checks the dependencies, and startup has its own probe with a long timeout for slow warm-ups.

> Why it matters in production: health checks are the system's self-knowledge. A wrong check is worse than no check — it makes the orchestrator actively destroy a service that was recovering.`,
      examples: [
        {
          title: "A slow dependency must not look like a dead process",
          code: String.raw`process_ok = True
database_ok = False
# Correct wiring: liveness = process only.
print("liveness (process only):", process_ok)
print("readiness (process + deps):", process_ok and database_ok)`,
          expectedOutput: "liveness (process only): True\nreadiness (process + deps): False",
        },
      ],
    },
  ],
  challenge: {
    title: "Liveness and readiness from check results",
    prompt: `Implement \`health(checks, critical)\`: \`checks\` is a dict of check name -> bool, and \`critical\` is the set of checks that gate readiness ("process" is the liveness check and is always in \`checks\`). Return a dict \`{"live": bool, "ready": bool}\` where live is \`checks["process"]\` and ready is live AND every critical check is True. Also implement \`probe_decision(health)\` returning "restart" when not live, "remove from traffic" when live but not ready, and "serve traffic" when ready.`,
    starter: String.raw`def health(checks, critical):
    """Return {"live": bool, "ready": bool}.
    live = the process check; ready = live and all critical checks pass."""
    raise NotImplementedError("health is not implemented yet")


def probe_decision(health_result):
    """restart / remove from traffic / serve traffic."""
    raise NotImplementedError("probe_decision is not implemented yet")
`,
    solution: String.raw`def health(checks, critical):
    """Return {"live": bool, "ready": bool}.
    live = the process check; ready = live and all critical checks pass."""
    live = bool(checks.get("process", False))
    ready = live and all(bool(checks.get(name, False)) for name in critical)
    return {"live": live, "ready": ready}


def probe_decision(health_result):
    """restart / remove from traffic / serve traffic."""
    if not health_result["live"]:
        return "restart"
    if not health_result["ready"]:
        return "remove from traffic"
    return "serve traffic"
`,
    tests: String.raw`def test_healthy():
    h = health({"process": True, "db": True, "cache": True}, {"db", "cache"})
    assert h == {"live": True, "ready": True}
    assert probe_decision(h) == "serve traffic"


def test_db_down():
    h = health({"process": True, "db": False, "cache": True}, {"db", "cache"})
    assert h == {"live": True, "ready": False}
    assert probe_decision(h) == "remove from traffic"


def test_process_dead():
    h = health({"process": False, "db": True}, {"db"})
    assert h == {"live": False, "ready": False}
    assert probe_decision(h) == "restart"


def test_non_critical_failure_ok():
    # A non-critical check failing must not block readiness.
    h = health({"process": True, "db": True, "metrics": False}, {"db"})
    assert h == {"live": True, "ready": True}


def test_missing_check_counts_as_failed():
    h = health({"process": True}, {"db"})
    assert h == {"live": True, "ready": False}


def _run_tests():
    tests = [
        ("healthy serves traffic", test_healthy),
        ("db down removes from traffic", test_db_down),
        ("dead process restarts", test_process_dead),
        ("non-critical failure is ok", test_non_critical_failure_ok),
        ("missing check counts as failed", test_missing_check_counts_as_failed),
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
      "Liveness is one check: the process. Readiness is liveness plus every critical check.",
      "A missing check is a failed check \u2014 use .get(name, False) so a missing dependency blocks readiness instead of passing silently.",
      "Minimal fix: live = bool(checks.get('process', False)); ready = live and all(bool(checks.get(n, False)) for n in critical); decision follows live, then ready.",
    ],
  },
  bugHunt: {
    title: "The readiness check that passed with a dead database",
    prompt: `Traffic kept flowing to a pod whose database was down, because readiness stayed green. The \`health\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def health(checks, critical):
    live = bool(checks.get("process", False))
    ready = live and any(bool(checks.get(name, False)) for name in critical)
    return {"live": live, "ready": ready}


def probe_decision(health_result):
    if not health_result["live"]:
        return "restart"
    if not health_result["ready"]:
        return "remove from traffic"
    return "serve traffic"
`,
    solution: String.raw`def health(checks, critical):
    live = bool(checks.get("process", False))
    ready = live and all(bool(checks.get(name, False)) for name in critical)
    return {"live": live, "ready": ready}


def probe_decision(health_result):
    if not health_result["live"]:
        return "restart"
    if not health_result["ready"]:
        return "remove from traffic"
    return "serve traffic"
`,
    tests: String.raw`def test_one_critical_down_blocks_readiness():
    h = health({"process": True, "db": False, "cache": True}, {"db", "cache"})
    assert h["ready"] is False


def test_all_critical_up_is_ready():
    h = health({"process": True, "db": True, "cache": True}, {"db", "cache"})
    assert h["ready"] is True


def test_live_unaffected():
    h = health({"process": True, "db": False}, {"db"})
    assert h["live"] is True


def _run_tests():
    tests = [
        ("one critical down blocks readiness", test_one_critical_down_blocks_readiness),
        ("all critical up is ready", test_all_critical_up_is_ready),
        ("liveness unaffected", test_live_unaffected),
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
      "Readiness needs every critical dependency up. What does any() promise instead?",
      "With any(), one healthy dependency \u2014 the cache \u2014 masks the dead database, so readiness stays green.",
      "Minimal fix: replace any(...) with all(...) in the readiness computation.",
    ],
  },
  quiz: [
    {
      question: "What is the difference between liveness and readiness?",
      options: [
        "There is none \u2014 they are the same check",
        "Liveness asks if the process is alive; readiness asks if it is ready to take traffic",
        "Liveness is for databases, readiness for web servers",
        "Readiness restarts the container, liveness does not",
      ],
      answer: 1,
      explain: "Liveness failing restarts the container; readiness failing only removes it from load balancing. They answer different questions and must be wired differently.",
    },
    {
      question: "The database is down. What should happen to the pods?",
      options: [
        "They should all restart",
        "They should stay alive but stop receiving traffic, until the database recovers",
        "They should keep serving traffic",
        "They should be deleted",
      ],
      answer: 1,
      explain: "The processes are alive \u2014 only their dependency is down. Readiness fails, traffic stops, and they recover without a restart. Restarting them would hammer the database harder.",
    },
    {
      question: "Why must a liveness check never depend on another service?",
      options: [
        "It would be too slow",
        "A dependency outage would make every pod look dead and trigger a restart storm",
        "Liveness checks cannot use the network",
        "Kubernetes forbids it",
      ],
      answer: 1,
      explain: "If liveness depends on the database, a database outage restarts every pod \u2014 and each restarting pod hammers the database, making the outage worse.",
    },
    {
      question: "A pod is still warming its cache after startup. Which probe handles that?",
      options: [
        "Liveness",
        "Readiness",
        "A startup probe with a long timeout",
        "None \u2014 it should serve immediately",
      ],
      answer: 2,
      explain: "Startup probes exist for slow warm-ups: they give the pod time to become ready without liveness killing it for being slow to start.",
    },
    {
      question: "Readiness checks the database and the cache. The database is down but the cache is up. Is the pod ready?",
      options: [
        "Yes \u2014 one of them is up",
        "No \u2014 readiness needs every critical check to pass",
        "Yes \u2014 the cache matters more",
        "Only if the database is non-critical",
      ],
      answer: 1,
      explain: "Readiness is an AND over critical checks, not an OR. One healthy dependency cannot mask a dead one \u2014 that is exactly the bug that keeps traffic flowing to a broken pod.",
    },
  ],
};
