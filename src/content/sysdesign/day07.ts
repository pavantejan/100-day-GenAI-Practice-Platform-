import type { DayContent } from "../types";

/**
 * Day 7 — Load balancing.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday07: DayContent = {
  day: 7,
  phase: 1,
  kind: "content",
  title: "Load balancing",
  concept: "Algorithms, LB vs reverse proxy",
  minutes: 80,
  sections: [
    {
      heading: "Why a load balancer exists",
      text: `One server has a limit: CPU, memory, connections. A load balancer sits in front of a pool of servers and spreads requests across them, so the system scales by adding servers instead of buying a bigger one. It also hides failures: when a server dies, the balancer stops sending it traffic and the users never notice.

The balancer is also the place where TLS terminates, where health checks run, and where the public IP lives. The servers behind it can be plain, private, and replaceable.`,
      examples: [
        {
          title: "Spread the load",
          code: String.raw`servers = ["s1", "s2", "s3"]
requests = 90
print("each server gets", requests // len(servers), "requests")
print("add a server:", requests // 4, "each")`,
          expectedOutput: "each server gets 30 requests\nadd a server: 22 each",
        },
      ],
    },
    {
      heading: "The algorithms, and when each wins",
      text: `Round-robin is the default: request 1 to server A, 2 to B, 3 to C, then back to A. It is fair when requests cost the same. Least-connections sends each request to the server with the fewest active connections — better when requests cost different amounts. Weighted round-robin gives bigger servers a bigger share. Consistent hashing sends the same key to the same server, which is what you want when the server holds a cache.

The algorithm is a trade-off, not a ranking. Round-robin is simple and wrong for uneven work; least-connections is smarter and needs live state; hashing is sticky and can unbalance the pool.`,
      examples: [
        {
          title: "Round-robin assignment",
          code: String.raw`servers = ["A", "B", "C"]
for i in range(6):
    print("request", i, "->", servers[i % len(servers)])`,
          expectedOutput: "request 0 -> A\nrequest 1 -> B\nrequest 2 -> C\nrequest 3 -> A\nrequest 4 -> B\nrequest 5 -> C",
        },
        {
          title: "Least connections picks the emptiest",
          code: String.raw`connections = {"A": 5, "B": 2, "C": 3}
print("next request goes to:", min(connections, key=connections.get))`,
          expectedOutput: "next request goes to: B",
        },
      ],
    },
    {
      heading: "Load balancer vs reverse proxy",
      text: `A reverse proxy and a load balancer overlap but are not the same job. A reverse proxy stands in front of servers and handles one request at a time: it terminates TLS, serves static files, rewrites paths, caches responses. A load balancer distributes across a pool and watches health.

In practice one box does both — nginx and Envoy are proxies that balance, and cloud load balancers proxy too. The distinction matters in interviews because it shows you know which responsibility you are talking about when you say "put a load balancer in front of it".

> Why it matters in production: the balancer is a single point of failure unless it is itself redundant. Real systems run balancers in pairs, with a floating IP, because a balancer that dies takes the whole pool with it.`,
      examples: [
        {
          title: "Health checks remove dead servers",
          code: String.raw`health = {"A": True, "B": False, "C": True}
alive = [s for s, ok in health.items() if ok]
print("traffic goes to:", alive)`,
          expectedOutput: "traffic goes to: ['A', 'C']",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`round_robin\` — assign N requests across a list of servers.
- \`least_connections\` — pick the server with the fewest active connections, skipping unhealthy ones.
- \`weighted_pick\` — pick a server by weight, deterministically, for testing.`,
      examples: [
        {
          title: "Weights change the share",
          code: String.raw`weights = {"A": 3, "B": 1}
total = sum(weights.values())
print("A gets", weights["A"] / total, "of the traffic")`,
          expectedOutput: "A gets 0.75 of the traffic",
        },
      ],
    },
  ],
  challenge: {
    title: "Balance the load, skip the dead",
    prompt: `Implement \`round_robin\`, \`least_connections\` and \`weighted_pick\`. \`round_robin(servers, n)\` returns the list of servers for requests 0..n-1, cycling in order. \`least_connections(connections, healthy)\` returns the healthy server with the fewest connections, or None when none is healthy; ties break by the order the servers appear in the dict. \`weighted_pick(weights, index)\` returns the server owning position \`index\` in the weighted sequence (weights repeat in dict order, e.g. {"A": 2, "B": 1} gives A, A, B, A, A, B...).`,
    starter: String.raw`def round_robin(servers, n):
    """Server for each of n requests, cycling in order."""
    raise NotImplementedError("round_robin is not implemented yet")


def least_connections(connections, healthy):
    """Healthy server with fewest connections, or None."""
    raise NotImplementedError("least_connections is not implemented yet")


def weighted_pick(weights, index):
    """Server owning position index in the weighted sequence."""
    raise NotImplementedError("weighted_pick is not implemented yet")
`,
    solution: String.raw`def round_robin(servers, n):
    """Server for each of n requests, cycling in order."""
    return [servers[i % len(servers)] for i in range(n)]


def least_connections(connections, healthy):
    """Healthy server with fewest connections, or None."""
    best = None
    for server, count in connections.items():
        if server not in healthy:
            continue
        if best is None or count < connections[best]:
            best = server
    return best


def weighted_pick(weights, index):
    """Server owning position index in the weighted sequence."""
    expanded = []
    for server, weight in weights.items():
        expanded.extend([server] * weight)
    return expanded[index % len(expanded)]
`,
    tests: String.raw`def test_round_robin():
    assert round_robin(["A", "B", "C"], 7) == ["A", "B", "C", "A", "B", "C", "A"]
    assert round_robin(["A"], 3) == ["A", "A", "A"]


def test_least_connections():
    assert least_connections({"A": 5, "B": 2, "C": 3}, {"A", "B", "C"}) == "B"
    assert least_connections({"A": 5, "B": 2, "C": 3}, {"A", "C"}) == "C"
    assert least_connections({"A": 5}, set()) is None


def test_weighted_pick():
    assert weighted_pick({"A": 2, "B": 1}, 0) == "A"
    assert weighted_pick({"A": 2, "B": 1}, 2) == "B"
    assert weighted_pick({"A": 2, "B": 1}, 3) == "A"

def _run_tests():
    tests = [
        ("round robin", test_round_robin),
        ("least connections", test_least_connections),
        ("weighted pick", test_weighted_pick)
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
      "Round-robin is modulo arithmetic: request i goes to servers[i % len(servers)].",
      "Least-connections scans the healthy servers only and keeps the smallest count.",
      "Minimal fix: expand the weights into a repeating sequence and index into it modulo its length.",
    ],
  },
  bugHunt: {
    title: "The balancer that keeps sending traffic to a dead server",
    prompt: `A server crashed, but it still receives requests and they all time out. The \`least_connections\` below is the suspect. Only \`least_connections\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def least_connections(connections, healthy):
    best = None
    for server, count in connections.items():
        if best is None or count < connections[best]:
            best = server
    return best
`,
    solution: String.raw`def least_connections(connections, healthy):
    best = None
    for server, count in connections.items():
        if server not in healthy:
            continue
        if best is None or count < connections[best]:
            best = server
    return best
`,
    tests: String.raw`def test_skips_unhealthy():
    assert least_connections({"A": 0, "B": 2}, {"B"}) == "B"


def test_none_when_all_dead():
    assert least_connections({"A": 0}, set()) is None

def _run_tests():
    tests = [
        ("skips unhealthy", test_skips_unhealthy),
        ("none when all dead", test_none_when_all_dead)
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
      "The dead server has the fewest connections \u2014 of course it does, it is not serving anything. What should the loop check first?",
      "The healthy set is never consulted. The balancer picks the emptiest server whether it is alive or not.",
      "Minimal fix: skip any server that is not in the healthy set.",
    ],
  },
  quiz: [
    {
      question: "What is the load balancer's main job?",
      options: [
        "To store data",
        "To spread requests across a pool of servers and hide failures",
        "To encrypt traffic",
        "To write logs",
      ],
      answer: 1,
      explain: "It distributes load and routes around dead servers so the pool scales and survives failures.",
    },
    {
      question: "When does least-connections beat round-robin?",
      options: [
        "When all requests cost the same",
        "When requests cost different amounts, so a fair count is not a fair load",
        "When there is one server",
        "When requests are cached",
      ],
      answer: 1,
      explain: "Round-robin is fair in count only; least-connections accounts for uneven work by watching active connections.",
    },
    {
      question: "Why use consistent hashing at a load balancer?",
      options: [
        "It is faster",
        "The same key always lands on the same server, so that server's cache stays warm",
        "It balances perfectly",
        "It needs no health checks",
      ],
      answer: 1,
      explain: "Sticky routing keeps per-key state \u2014 like a cache \u2014 on one server instead of scattering it.",
    },
    {
      question: "What is the difference between a reverse proxy and a load balancer?",
      options: [
        "There is none",
        "A proxy handles a request (TLS, caching, rewriting); a balancer distributes across a pool and watches health",
        "A proxy is slower",
        "A balancer cannot terminate TLS",
      ],
      answer: 1,
      explain: "They overlap in one box, but the responsibilities differ: per-request handling versus distribution and health.",
    },
    {
      question: "The load balancer itself is a single point of failure. What fixes that?",
      options: [
        "A bigger balancer",
        "Run balancers in pairs with a floating IP",
        "More servers behind it",
        "A faster network",
      ],
      answer: 1,
      explain: "Redundancy applies to the balancer too \u2014 a pair with failover, so one dying does not take the pool down.",
    },
  ],
};
