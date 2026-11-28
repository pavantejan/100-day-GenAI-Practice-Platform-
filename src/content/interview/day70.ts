import type { DayContent } from "../types";

/**
 * Interview Day 70 — Advanced graphs: Bellman-Ford and MST.
 * Verified: the reference solution passes all tests, the buggy version
 * fails the stop-limit tests (see scripts/verify-content.mjs).
 */
export const iday70: DayContent = {
  day: 70,
  phase: 4,
  kind: "content",
  title: "Advanced graphs: Bellman-Ford and MST",
  concept: "Cheapest flights within K stops",
  minutes: 80,
  sections: [
    {
      heading: "Dijkstra does not count stops",
      text: `Dijkstra finds the cheapest path, but it does not care how many edges the path uses. Cheapest flights within K stops adds a hard constraint: at most K intermediate stops, i.e. at most K + 1 edges. A cheaper path with too many stops is not an answer.

Bellman-Ford fits because it works in rounds. One round relaxes every edge once, using the distances from the previous round only, and each round adds at most one more edge to the paths it can find. After K + 1 rounds, the distances are the cheapest prices using at most K + 1 edges — exactly the constraint. Run more rounds and the answer could use more stops than allowed.

The copy is the whole trick. Each round must read from a snapshot of the previous round's distances and write into a new array. If a round updates the array in place, a single round can chain several edges — 0 → 1 → 2 → 3 in one pass — and the stop limit silently breaks.`,
      examples: [
        {
          title: "One Bellman-Ford round adds one edge of range",
          code: String.raw`flights = [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]]
INF = float("inf")
dist = [0, INF, INF, INF]  # from city 0

for round_no in range(3):
    prev = dist[:]  # snapshot: this round reads only the previous round
    for u, v, w in flights:
        if prev[u] != INF:
            dist[v] = min(dist[v], prev[u] + w)
    print(f"after round {round_no + 1} (up to {round_no + 1} edges):", dist)`,
          expectedOutput: "after round 1 (up to 1 edges): [0, 100, inf, inf]\nafter round 2 (up to 2 edges): [0, 100, 200, 700]\nafter round 3 (up to 3 edges): [0, 100, 200, 400]",
        },
      ],
    },
    {
      heading: "The stop limit, worked through",
      text: `With K = 1, only two edges are allowed. The cheapest two-edge route to city 3 is 0 → 1 → 3 at 700. The three-edge route 0 → 1 → 2 → 3 costs only 400, but it has two stops — over the limit. With K = 2 the 400 route becomes legal and is the answer. With K = 0, only a direct flight counts, and there is none, so the answer is -1.

That is why the number of rounds is K + 1 and not "until nothing changes". Bellman-Ford normally runs until convergence; here convergence is the enemy, because a converged answer ignores the stop limit. The loop bound is the constraint, so state it before writing the loop.

> Why it matters in an interview: cheapest flights is the Bellman-Ford question. Interviewers want the K + 1 rounds, the snapshot copy per round, and the sentence "in-place updates would let one round use many edges".`,
      examples: [
        {
          title: "K stops means K + 1 rounds, no more",
          code: String.raw`def cheapest_price(n, flights, src, dst, k):
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    for _ in range(k + 1):
        prev = dist[:]
        for u, v, w in flights:
            if prev[u] != INF:
                dist[v] = min(dist[v], prev[u] + w)
    return -1 if dist[dst] == INF else dist[dst]

flights = [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]]
print(cheapest_price(4, flights, 0, 3, 1))  # 700: 0->1->3
print(cheapest_price(4, flights, 0, 3, 2))  # 400: 0->1->2->3
print(cheapest_price(4, flights, 0, 3, 0))  # -1: no direct flight`,
          expectedOutput: "700\n400\n-1",
        },
      ],
    },
    {
      heading: "MST: the cheapest way to connect everything",
      text: `The sibling problem is the minimum spanning tree: connect all n cities with the cheapest possible set of n - 1 roads, with no cycles. Two algorithms solve it, and both are greedy. Kruskal sorts all edges by weight and adds each one unless it would form a cycle — union-find (Day 29) detects the cycle in almost O(1). Prim grows one tree from a starting city, always adding the cheapest edge that reaches a new city, with a min-heap of frontier edges.

Kruskal is the one to write in an interview: sort the edges, union-find, skip edges whose endpoints are already connected. Its cost is dominated by the sort, O(E log E). Where Bellman-Ford constrains a path, MST constrains a tree — same graph, different question, and the interviewer who asks one often asks the other next.`,
      examples: [
        {
          title: "Kruskal: sort the edges, skip the ones that close a cycle",
          code: String.raw`def kruskal(n, edges):
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    total = 0
    used = 0
    for u, v, w in sorted(edges, key=lambda e: e[2]):
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[ru] = rv
            total += w
            used += 1
            if used == n - 1:
                break
    return total

print(kruskal(4, [[0, 1, 1], [0, 2, 4], [1, 2, 2], [1, 3, 5], [2, 3, 3]]))  # 6`,
          expectedOutput: "6",
        },
      ],
    },
  ],
  challenge: {
    title: "Cheapest flights within K stops",
    prompt: `Implement \`find_cheapest_price(n, flights, src, dst, k)\`. \`flights\` is a list of \`[from, to, price]\`. Return the cheapest price from \`src\` to \`dst\` using at most \`k\` stops (at most \`k + 1\` edges), or -1 when no such route exists. Use Bellman-Ford with exactly \`k + 1\` rounds, reading each round from a snapshot of the previous round's distances.`,
    starter: String.raw`def find_cheapest_price(n, flights, src, dst, k):
    """Cheapest price from src to dst with at most k stops, or -1."""
    raise NotImplementedError("find_cheapest_price is not implemented yet")
`,
    solution: String.raw`def find_cheapest_price(n, flights, src, dst, k):
    """Cheapest price from src to dst with at most k stops, or -1."""
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    for _ in range(k + 1):
        prev = dist[:]
        for u, v, w in flights:
            if prev[u] != INF:
                dist[v] = min(dist[v], prev[u] + w)
    return -1 if dist[dst] == INF else dist[dst]
`,
    tests: String.raw`def test_classic():
    flights = [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]]
    assert find_cheapest_price(4, flights, 0, 3, 1) == 700


def test_two_stops_allowed():
    flights = [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]]
    assert find_cheapest_price(4, flights, 0, 3, 2) == 400


def test_no_direct_flight():
    flights = [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]]
    assert find_cheapest_price(4, flights, 0, 3, 0) == -1


def test_direct_flight():
    flights = [[0, 1, 100], [0, 2, 500], [1, 2, 100]]
    assert find_cheapest_price(3, flights, 0, 2, 0) == 500
    assert find_cheapest_price(3, flights, 0, 2, 1) == 200


def test_unreachable():
    flights = [[0, 1, 100]]
    assert find_cheapest_price(3, flights, 0, 2, 2) == -1


def test_src_is_dst():
    flights = [[0, 1, 100], [1, 0, 100]]
    assert find_cheapest_price(2, flights, 0, 0, 1) == 0


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("two stops allowed", test_two_stops_allowed),
        ("no direct flight", test_no_direct_flight),
        ("direct flight", test_direct_flight),
        ("unreachable", test_unreachable),
        ("source is destination", test_src_is_dst),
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
      "One Bellman-Ford round relaxes every edge once and extends the reachable paths by at most one edge — so k stops needs exactly k + 1 rounds.",
      "Each round must read from a snapshot of the previous round: prev = dist[:] before the edge loop, and relax from prev, not dist.",
      "Minimal fix: for _ in range(k + 1): prev = dist[:]; for u, v, w in flights: if prev[u] != INF: dist[v] = min(dist[v], prev[u] + w). Return -1 when dist[dst] is still infinity.",
    ],
  },
  bugHunt: {
    title: "The flights that ignore the stop limit",
    prompt: `This cheapest-flights solver updates distances in place inside each round, so one round can chain several edges and a route with too many stops slips through. The tests below pin down the behaviour. Find the bug and fix it — one copy is missing.`,
    starter: String.raw`def find_cheapest_price(n, flights, src, dst, k):
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    for _ in range(k + 1):
        for u, v, w in flights:
            if dist[u] != INF:
                dist[v] = min(dist[v], dist[u] + w)
    return -1 if dist[dst] == INF else dist[dst]
`,
    solution: String.raw`def find_cheapest_price(n, flights, src, dst, k):
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    for _ in range(k + 1):
        prev = dist[:]
        for u, v, w in flights:
            if prev[u] != INF:
                dist[v] = min(dist[v], prev[u] + w)
    return -1 if dist[dst] == INF else dist[dst]
`,
    tests: String.raw`def test_one_stop_limit():
    flights = [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]]
    # The 400 route uses 2 stops; with k=1 only the 700 route is legal.
    assert find_cheapest_price(4, flights, 0, 3, 1) == 700


def test_two_stops_allowed():
    flights = [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]]
    assert find_cheapest_price(4, flights, 0, 3, 2) == 400


def test_no_direct_flight():
    flights = [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]]
    assert find_cheapest_price(4, flights, 0, 3, 0) == -1


def _run_tests():
    tests = [
        ("one stop limit", test_one_stop_limit),
        ("two stops allowed", test_two_stops_allowed),
        ("no direct flight", test_no_direct_flight),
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
      "Trace round 1 with k=1: after relaxing 0->1, the same round relaxes 1->2 and then 2->3. How many edges did that one round just use?",
      "A round must only extend paths by one edge, so it has to read the distances as they were when the round started.",
      "Minimal fix: at the top of each round, take prev = dist[:] and relax from prev[u] instead of dist[u].",
    ],
  },
  quiz: [
    {
      question: "Why does cheapest flights use Bellman-Ford instead of Dijkstra?",
      options: [
        "Dijkstra is slower",
        "Dijkstra does not limit the number of edges, and Bellman-Ford's rounds count edges exactly",
        "Bellman-Ford handles negative weights only",
        "Dijkstra cannot handle directed graphs",
      ],
      answer: 1,
      explain: "Each Bellman-Ford round adds at most one edge to the paths it finds, so k + 1 rounds enforce the stop limit exactly. Dijkstra's cheapest path may use any number of edges.",
    },
    {
      question: "What goes wrong when a round updates dist in place?",
      options: [
        "Nothing — it is faster",
        "One round can chain several edges, so a route with too many stops slips through",
        "The distances become negative",
        "The algorithm never terminates",
      ],
      answer: 1,
      explain: "In-place updates let a round relax 0->1, then use the fresh distance to relax 1->2, then 2->3 — three edges in a round that should allow only one.",
    },
    {
      question: "With k = 1, how many Bellman-Ford rounds run, and why?",
      options: [
        "1 round, because k is the number of rounds",
        "k + 1 = 2 rounds, because k stops means k + 1 edges",
        "k - 1 rounds, because the source needs no round",
        "Until convergence",
      ],
      answer: 1,
      explain: "One stop means two flights: src -> stop -> dst. In general, k stops allow k + 1 edges, so the loop runs k + 1 rounds.",
    },
    {
      question: "In Kruskal's MST algorithm, when is an edge skipped?",
      options: [
        "When it is the heaviest edge",
        "When its endpoints are already connected — adding it would form a cycle",
        "When it touches the starting city",
        "When it is longer than the current tree",
      ],
      answer: 1,
      explain: "Kruskal adds edges lightest-first and skips any edge whose endpoints are already in the same component, detected with union-find. A tree has no cycles.",
    },
    {
      question: "Flights 0->1 (100), 1->2 (100), 1->3 (600), 2->3 (200), with k=1, src=0, dst=3. What is the answer?",
      options: ["400", "700", "800", "-1"],
      answer: 1,
      explain: "The 400 route 0->1->2->3 uses two stops, over the limit. The only legal route with at most one stop is 0->1->3 at 700.",
    },
  ],
};
