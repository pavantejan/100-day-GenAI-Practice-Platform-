import type { DayContent } from "../types";

/**
 * Day 21 — Scalability.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday21: DayContent = {
  day: 21,
  phase: 2,
  kind: "content",
  title: "Scalability",
  concept: "Horizontal vs vertical, stateless services",
  minutes: 80,
  sections: [
    {
      heading: "Vertical vs horizontal",
      text: `Vertical scaling buys a bigger machine: more CPU, more RAM, a faster disk. It is simple, it needs no code changes, and it has a ceiling — there is no machine big enough for a billion users, and the biggest machine costs more than ten medium ones.

Horizontal scaling adds more machines. It has no ceiling, but it demands a design that can use them: stateless services, a load balancer, a shared database or a sharded one. The interview answer is not "horizontal always" — it is "vertical until the ceiling, horizontal after, and the design must be ready before the ceiling arrives.`,
      examples: [
        {
          title: "The ceiling is real",
          code: String.raw`biggest_machine_cpus = 128
needed = 1000
print("one machine:", biggest_machine_cpus, "CPUs")
print("needed:", needed, "CPUs — no single machine does this")`,
          expectedOutput: "one machine: 128 CPUs\nneeded: 1000 CPUs \u2014 no single machine does this",
        },
      ],
    },
    {
      heading: "Stateless services are the precondition",
      text: `A service is stateless when any instance can handle any request, because all state lives outside it — in the database, the cache, or the client's token. A stateful service keeps sessions in memory, and then a request must return to the same server, and that server becomes a single point of failure for those sessions.

Making a service stateless is usually one change: move the session out of memory and into a shared store. That one change is what turns "we can add servers" from a hope into a fact.`,
      examples: [
        {
          title: "State lives outside the service",
          code: String.raw`sessions_in_memory = {"server A": ["alice", "bob"]}
sessions_in_store = {"alice": "cart: 3 items", "bob": "cart: 1 item"}
print("in memory: only server A can serve Alice")
print("in a shared store: any server can serve anyone")`,
          expectedOutput: "in memory: only server A can serve Alice\nin a shared store: any server can serve anyone",
        },
      ],
    },
    {
      heading: "Scale the bottleneck, not the system",
      text: `Scaling is not "add servers everywhere". Profile first: the bottleneck is the one resource at 100% while the others idle — the database's CPU, a single hot key, one slow downstream call. Adding application servers when the database is the bottleneck makes the database slower, not the system faster.

> Why it matters in production: every scaling story in an interview starts with "where is the bottleneck?" The engineer who scales the bottleneck fixes the problem; the engineer who scales everything spends the budget and keeps the problem.`,
      examples: [
        {
          title: "Find the saturated resource",
          code: String.raw`usage = {"app cpu": 40, "db cpu": 98, "cache": 30, "network": 20}
print("bottleneck:", max(usage, key=usage.get), "at", max(usage.values()), "%")`,
          expectedOutput: "bottleneck: db cpu at 98 %",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`servers_for_load\` — how many servers a load needs, with a headroom margin.
- \`is_stateless\` — check whether a request handler touches server-local state.
- \`bottleneck\` — find the saturated resource in a usage map.`,
      examples: [
        {
          title: "Headroom is not waste",
          code: String.raw`needed = 8
headroom = 1.25
import math
print("provision:", math.ceil(needed * headroom), "servers for", needed, "needed")`,
          expectedOutput: "provision: 10 servers for 8 needed",
        },
      ],
    },
  ],
  challenge: {
    title: "Scale the bottleneck, not the system",
    prompt: `Implement \`servers_for_load\`, \`bottleneck\` and \`stateless_check\`. \`servers_for_load(load_qps, per_server_qps, headroom)\` returns the ceiling of load / per_server * headroom, with headroom defaulting to 1.25. \`bottleneck(usage)\` returns the name of the resource with the highest usage percentage, or None for an empty map. \`stateless_check(handler_uses)\` takes a list of state kinds a handler touches (e.g. "memory", "db", "cache") and returns True when none of them is "memory" or "local_disk" — state that lives on one server.`,
    starter: String.raw`import math


def servers_for_load(load_qps, per_server_qps, headroom=1.25):
    """Servers needed for the load, with headroom, rounded up."""
    raise NotImplementedError("servers_for_load is not implemented yet")


def bottleneck(usage):
    """Name of the most saturated resource, or None."""
    raise NotImplementedError("bottleneck is not implemented yet")


def stateless_check(handler_uses):
    """True when the handler keeps no state on the server itself."""
    raise NotImplementedError("stateless_check is not implemented yet")
`,
    solution: String.raw`import math


def servers_for_load(load_qps, per_server_qps, headroom=1.25):
    """Servers needed for the load, with headroom, rounded up."""
    return math.ceil(load_qps / per_server_qps * headroom)


def bottleneck(usage):
    """Name of the most saturated resource, or None."""
    if not usage:
        return None
    return max(usage, key=usage.get)


def stateless_check(handler_uses):
    """True when the handler keeps no state on the server itself."""
    return not any(kind in ("memory", "local_disk") for kind in handler_uses)
`,
    tests: String.raw`def test_servers_for_load():
    assert servers_for_load(800, 100) == 10
    assert servers_for_load(800, 100, 1.0) == 8
    assert servers_for_load(801, 100) == 11


def test_bottleneck():
    assert bottleneck({"app": 40, "db": 98, "cache": 30}) == "db"
    assert bottleneck({}) is None


def test_stateless_check():
    assert stateless_check(["db", "cache"]) is True
    assert stateless_check(["db", "memory"]) is False
    assert stateless_check(["local_disk"]) is False
    assert stateless_check([]) is True

def _run_tests():
    tests = [
        ("servers for load", test_servers_for_load),
        ("bottleneck", test_bottleneck),
        ("stateless check", test_stateless_check)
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
      "Servers are load over capacity, times headroom, rounded up with math.ceil.",
      "The bottleneck is the max of the usage map; an empty map has none.",
      "Minimal fix: any 'memory' or 'local_disk' in the handler's state makes it stateful.",
    ],
  },
  bugHunt: {
    title: "The scaler that provisions for the average, not the peak",
    prompt: `The service falls over every evening even though the daily average fits comfortably. The scaler below is the suspect. Only \`servers_for_load\` is wrong. Find the bug and fix it.`,
    starter: String.raw`import math


def servers_for_load(load_qps, per_server_qps, headroom=1.25):
    return math.ceil(load_qps / per_server_qps)
`,
    solution: String.raw`import math


def servers_for_load(load_qps, per_server_qps, headroom=1.25):
    return math.ceil(load_qps / per_server_qps * headroom)
`,
    tests: String.raw`def test_headroom_applied():
    assert servers_for_load(800, 100) == 10


def test_no_headroom():
    assert servers_for_load(800, 100, 1.0) == 8

def _run_tests():
    tests = [
        ("headroom applied", test_headroom_applied),
        ("no headroom", test_no_headroom)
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
      "The function takes a headroom argument. Where is it used?",
      "Headroom is accepted and ignored \u2014 the provision has no margin for bursts or a server dying.",
      "Minimal fix: multiply by headroom before rounding up.",
    ],
  },
  quiz: [
    {
      question: "What limits vertical scaling?",
      options: [
        "Cost only",
        "There is a ceiling \u2014 no single machine is big enough, and the biggest costs more than many medium ones",
        "It needs code changes",
        "It is slower",
      ],
      answer: 1,
      explain: "Vertical scaling ends at the biggest machine you can buy; horizontal scaling has no such ceiling.",
    },
    {
      question: "What makes a service stateless?",
      options: [
        "It has no database",
        "All state lives outside it \u2014 in a database, cache, or client token",
        "It runs on one server",
        "It never writes",
      ],
      answer: 1,
      explain: "Stateless means any instance can serve any request, because no state lives in the server's memory.",
    },
    {
      question: "Why move sessions out of server memory?",
      options: [
        "To save RAM",
        "So any server can serve any user, and a server dying loses no sessions",
        "To make logins faster",
        "To encrypt them",
      ],
      answer: 1,
      explain: "In-memory sessions pin a user to one server; a shared store frees the routing and survives a server death.",
    },
    {
      question: "The database is at 98% CPU and the app servers at 40%. What do you scale?",
      options: [
        "The app servers",
        "The database \u2014 scaling the app servers only makes the database slower",
        "The cache",
        "The network",
      ],
      answer: 1,
      explain: "Scale the bottleneck. More app servers send more queries to an already saturated database.",
    },
    {
      question: "What is headroom for?",
      options: [
        "Waste",
        "Margin for bursts and for losing a server without falling over",
        "Faster deploys",
        "Cheaper bills",
      ],
      answer: 1,
      explain: "Headroom absorbs peaks and failures; provisioning exactly the average leaves nothing for either.",
    },
  ],
};
