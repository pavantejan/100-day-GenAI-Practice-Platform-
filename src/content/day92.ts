import type { DayContent } from "./types";

export const day92: DayContent = {
  day: 92,
  phase: 5,
  kind: "content",
  title: "Scaling: replicas, load balancing, async workers",
  concept: "Load-test and fix the bottleneck",
  minutes: 80,
  sections: [
    {
      heading: "Replicas: the same service, more copies",
      text: `When one instance cannot keep up, you run more copies of the same stateless service behind a load balancer. Stateless is the key word: any instance must be able to serve any request, which means no session data in process memory, no local files that matter, and shared state in the database or cache instead. A stateful service cannot scale by copying — the copies disagree with each other.`,
      examples: [
        {
          title: "Round-robin across three servers",
          code: String.raw`servers = ["a", "b", "c"]
i = 0

def next_server():
    global i
    server = servers[i % len(servers)]
    i += 1
    return server

print([next_server() for _ in range(5)])`,
          expectedOutput: "['a', 'b', 'c', 'a', 'b']",
        },
      ],
    },
    {
      heading: "Routing: round-robin and least-loaded",
      text: `Round-robin hands requests out in turn — simple and fair when requests cost roughly the same. Least-loaded sends each request to the currently emptiest server, which matters when requests vary wildly in cost (a two-word greeting versus a 100-page summary). Both beat a single server, and both are wrong if the bottleneck is downstream: balancing across app servers does nothing when the database is the slow part.`,
      examples: [
        {
          title: "Send to the emptiest server",
          code: String.raw`loads = {"a": 10, "b": 3, "c": 7}

def least_loaded(loads):
    return min(loads, key=lambda s: loads[s])

print("send to:", least_loaded(loads))`,
          expectedOutput: "send to: b",
        },
      ],
    },
    {
      heading: "Load-test, then fix the bottleneck you measured",
      text: `A load test sends realistic traffic at increasing rates and watches latency and errors. The bottleneck is the resource that saturates first — CPU, the database connection pool, the LLM rate limit. The fix follows the measurement: pool exhaustion means a bigger pool or fewer queries per request; LLM limits mean caching and batching. Scaling the wrong layer is the most expensive way to learn you guessed wrong.`,
      examples: [
        {
          title: "How many requests are slow?",
          code: String.raw`latencies = [50, 55, 60, 58, 400, 420, 390]

avg = sum(latencies) / len(latencies)
slow = [x for x in latencies if x > 200]
print("avg:", round(avg, 1), "slow requests:", len(slow))`,
          expectedOutput: "avg: 204.7 slow requests: 3",
        },
      ],
    },
  ],
  challenge: {
    title: "Load balancer and bottleneck finder",
    prompt: `Implement LoadBalancer: next_server() cycles through servers in order, wrapping around; least_loaded(loads) returns the server with the smallest load; bottleneck(latencies, threshold=200) returns the fraction of latencies above the threshold (0.0 when the list is empty).`,
    starter: String.raw`class LoadBalancer:
    """Round-robin plus least-connections routing.
    next_server(): cycles through servers in order.
    least_loaded(loads): returns the server with the
    smallest load. bottleneck(latencies, threshold): the
    fraction of requests slower than threshold."""

    def __init__(self, servers):
        self.servers = list(servers)
        self.index = 0

    def next_server(self):
        raise NotImplementedError("next_server is not implemented yet")

    def least_loaded(self, loads):
        raise NotImplementedError("least_loaded is not implemented yet")

    def bottleneck(self, latencies, threshold=200):
        raise NotImplementedError("bottleneck is not implemented yet")
`,
    solution: String.raw`class LoadBalancer:
    """Round-robin plus least-connections routing.
    next_server(): cycles through servers in order.
    least_loaded(loads): returns the server with the
    smallest load. bottleneck(latencies, threshold): the
    fraction of requests slower than threshold."""

    def __init__(self, servers):
        self.servers = list(servers)
        self.index = 0

    def next_server(self):
        server = self.servers[self.index % len(self.servers)]
        self.index += 1
        return server

    def least_loaded(self, loads):
        return min(loads, key=lambda s: loads[s])

    def bottleneck(self, latencies, threshold=200):
        if not latencies:
            return 0.0
        slow = sum(1 for x in latencies if x > threshold)
        return slow / len(latencies)
`,
    tests: String.raw`def test_round_robin_cycles():
    lb = LoadBalancer(["a", "b", "c"])
    assert [lb.next_server() for _ in range(5)] == ["a", "b", "c", "a", "b"]


def test_round_robin_single_server():
    lb = LoadBalancer(["only"])
    assert [lb.next_server() for _ in range(3)] == ["only", "only", "only"]


def test_least_loaded():
    lb = LoadBalancer(["a", "b", "c"])
    assert lb.least_loaded({"a": 10, "b": 3, "c": 7}) == "b"


def test_bottleneck_fraction():
    lb = LoadBalancer(["a"])
    assert lb.bottleneck([50, 60, 400, 420]) == 0.5
    assert lb.bottleneck([50, 60]) == 0.0
    assert lb.bottleneck([]) == 0.0


def test_bottleneck_threshold_param():
    lb = LoadBalancer(["a"])
    assert lb.bottleneck([50, 150, 250], threshold=100) == 2 / 3

def _run_tests():
    tests = [
        ("round robin cycles", test_round_robin_cycles),
        ("round robin single server", test_round_robin_single_server),
        ("least loaded picks emptiest", test_least_loaded),
        ("bottleneck fraction", test_bottleneck_fraction),
        ("bottleneck threshold param", test_bottleneck_threshold_param),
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
      "next_server picks servers[index % len(servers)] and then advances the index.",
      "least_loaded is min over the dict keys by their load value.",
      "Minimal fix: advance self.index in next_server; bottleneck counts latencies > threshold divided by the total.",
    ],
  },
  bugHunt: {
    title: "The load balancer that balanced nothing",
    prompt: `Three replicas are running, but one server is melting while the other two idle. The balancer is configured round-robin. Requests keep landing on the same server. Find the bug.`,
    starter: String.raw`class LoadBalancer:
    def __init__(self, servers):
        self.servers = list(servers)
        self.index = 0

    def next_server(self):
        server = self.servers[self.index % len(self.servers)]
        return server

    def least_loaded(self, loads):
        return min(loads, key=lambda s: loads[s])

    def bottleneck(self, latencies, threshold=200):
        if not latencies:
            return 0.0
        slow = sum(1 for x in latencies if x > threshold)
        return slow / len(latencies)
`,
    solution: String.raw`class LoadBalancer:
    """Round-robin plus least-connections routing.
    next_server(): cycles through servers in order.
    least_loaded(loads): returns the server with the
    smallest load. bottleneck(latencies, threshold): the
    fraction of requests slower than threshold."""

    def __init__(self, servers):
        self.servers = list(servers)
        self.index = 0

    def next_server(self):
        server = self.servers[self.index % len(self.servers)]
        self.index += 1
        return server

    def least_loaded(self, loads):
        return min(loads, key=lambda s: loads[s])

    def bottleneck(self, latencies, threshold=200):
        if not latencies:
            return 0.0
        slow = sum(1 for x in latencies if x > threshold)
        return slow / len(latencies)
`,
    tests: String.raw`def test_traffic_spreads_across_servers():
    lb = LoadBalancer(["a", "b", "c"])
    got = [lb.next_server() for _ in range(3)]
    assert got == ["a", "b", "c"], f"all traffic went to {got}"


def test_cycles_back_to_first():
    lb = LoadBalancer(["a", "b"])
    assert [lb.next_server() for _ in range(4)] == ["a", "b", "a", "b"]

def _run_tests():
    tests = [
        ("traffic spreads across servers", test_traffic_spreads_across_servers),
        ("cycles back to first", test_cycles_back_to_first),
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
      "next_server picks by index \u2014 but does the index ever change?",
      "The index is read and never incremented, so every request goes to servers[0].",
      "Minimal fix: self.index += 1 after picking the server, so the next call moves on.",
    ],
  },
  quiz: [
    {
      question: "Why must a service be stateless before you scale it with replicas?",
      options: [
        "Stateless services are faster",
        "Any instance must serve any request; state in process memory makes copies disagree",
        "Stateless code is shorter",
        "Load balancers require it",
      ],
      answer: 1,
      explain: "Session data stuck in one process means the next request must find that same process. Shared state lives in the DB or cache.",
    },
    {
      question: "When does least-loaded routing beat round-robin?",
      options: [
        "Always",
        "When requests vary wildly in cost \u2014 a greeting versus a 100-page summary",
        "When there is one server",
        "When traffic is low",
      ],
      answer: 1,
      explain: "Round-robin is fair by count, not by cost. Uneven work needs the emptiest server, not the next one in turn.",
    },
    {
      question: "Your app servers are idle but requests are slow. What is the bottleneck likely to be?",
      options: [
        "The app servers",
        "Something downstream \u2014 the database, the cache or the LLM rate limit",
        "The load balancer",
        "The clients",
      ],
      answer: 1,
      explain: "Idle app servers with slow requests point downstream. Scaling the app layer fixes nothing.",
    },
    {
      question: "What does a load test actually measure?",
      options: [
        "How fast one request is",
        "At what traffic rate latency and errors start to climb, and which resource saturates first",
        "How many users exist",
        "The cost per request",
      ],
      answer: 1,
      explain: "One request tells you nothing about scale. Ramp the rate and watch what breaks first.",
    },
    {
      question: "The connection pool is exhausted under load. What is the right fix?",
      options: [
        "Add more app replicas",
        "A bigger pool, fewer queries per request, or both \u2014 the pool is the bottleneck",
        "A faster load balancer",
        "More logging",
      ],
      answer: 1,
      explain: "More replicas sharing one exhausted pool just queue faster. Fix the resource that saturated.",
    },
  ],
};
