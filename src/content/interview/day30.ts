import type { DayContent } from "../types";

/**
 * Interview Day 30 — Dijkstra: weighted shortest path.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of five bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday30: DayContent = {
  day: 30,
  phase: 2,
  kind: "content",
  title: "Dijkstra: weighted shortest path",
  concept: "Network delay time",
  minutes: 80,
  sections: [
    {
      heading: "BFS breaks when edges have weights",
      text: `BFS finds the shortest path when every edge costs the same. The moment edges have different weights — latencies, prices, travel times — BFS stops being correct. A path with more edges can be cheaper than a path with fewer, and BFS, which counts edges, picks the wrong one.

Dijkstra's algorithm is BFS with a priority queue instead of a plain queue. Instead of expanding nodes in the order they were discovered, it always expands the node with the smallest known distance from the start. That one change makes the greedy choice correct: the first time a node is popped from the heap, its distance is final, because any other route to it would have to go through a node that is at least as far away.

The requirement is non-negative weights. A negative edge breaks the "first pop is final" guarantee, and Dijkstra silently returns wrong answers — that case needs Bellman-Ford (Day 70).`,
      examples: [
        {
          title: "BFS picks the wrong path once weights appear",
          code: String.raw`# A -> B costs 1, B -> D costs 100. A -> C costs 2, C -> D costs 2.
# BFS counts edges: A-B-D is 2 edges, A-C-D is 2 edges too, but the
# costs are 101 vs 4. Edge count is not the same as cost.
edges = [("A", "B", 1), ("B", "D", 100), ("A", "C", 2), ("C", "D", 2)]
print("A-B-D costs:", 1 + 100)
print("A-C-D costs:", 2 + 2)
print("BFS cannot tell them apart: both are 2 edges")`,
          expectedOutput: "A-B-D costs: 101\nA-C-D costs: 4\nBFS cannot tell them apart: both are 2 edges",
        },
      ],
    },
    {
      heading: "Dijkstra: a heap, distances, and relaxation",
      text: `The algorithm keeps a distance array, initialised to infinity except the start node at 0, and a min-heap of (distance, node) pairs. Pop the smallest pair. If the popped distance is stale — larger than the recorded distance for that node — skip it; a better entry for the same node is already in the heap. Otherwise, relax every outgoing edge: if going through this node gives a neighbour a shorter distance, update the neighbour's distance and push the new pair onto the heap.

"Relax" is the key verb: \`if dist[u] + w < dist[v]: dist[v] = dist[u] + w\`. The whole algorithm is that one comparison, repeated until the heap is empty. The bug hunt for this day is a version that computes the new distance but never writes it back — the relaxation that does nothing.

Complexity is O((V + E) log V): each edge can cause one heap push, and each heap operation costs log V. The stale-entry skip is what keeps it correct without a decrease-key operation, which Python's heapq does not offer.`,
      examples: [
        {
          title: "Dijkstra from scratch",
          code: String.raw`import heapq

def dijkstra(graph, start):
    dist = {node: float("inf") for node in graph}
    dist[start] = 0
    heap = [(0, start)]
    while heap:
        d, node = heapq.heappop(heap)
        if d > dist[node]:
            continue  # stale entry: a better distance is already known
        for nxt, w in graph[node]:
            new_dist = d + w
            if new_dist < dist[nxt]:
                dist[nxt] = new_dist
                heapq.heappush(heap, (new_dist, nxt))
    return dist

graph = {
    "A": [("B", 1), ("C", 2)],
    "B": [("D", 100)],
    "C": [("D", 2)],
    "D": [],
}
print(dijkstra(graph, "A"))`,
          expectedOutput: "{'A': 0, 'B': 1, 'C': 2, 'D': 4}",
        },
        {
          title: "Watch the heap pop in distance order",
          code: String.raw`import heapq

graph = {
    "A": [("B", 5), ("C", 1)],
    "B": [("D", 1)],
    "C": [("B", 1), ("D", 6)],
    "D": [],
}
dist = {n: float("inf") for n in graph}
dist["A"] = 0
heap = [(0, "A")]
while heap:
    d, node = heapq.heappop(heap)
    if d > dist[node]:
        continue
    print("settle", node, "at distance", d)
    for nxt, w in graph[node]:
        if d + w < dist[nxt]:
            dist[nxt] = d + w
            heapq.heappush(heap, (d + w, nxt))`,
          expectedOutput: "settle A at distance 0\nsettle C at distance 1\nsettle B at distance 2\nsettle D at distance 3",
        },
      ],
    },
    {
      heading: "Network delay time: the max of the distances",
      text: `Network delay time is Dijkstra with one extra step. Signals start at node \`k\` and travel along directed edges with travel times. Every node receives the signal after the shortest-path delay from \`k\`. The answer is the time when the *last* node receives it — the maximum of all shortest distances. If any node is unreachable, the answer is -1.

That "max of the minimums" shape is common: the time for a whole system to be ready is the slowest member, and the slowest member's time is its shortest path. The same shape appears in "minimum time for all workers to finish" and "when does the whole network sync".

> Why it matters in production: Dijkstra is the core of routing — OSPF, maps, delivery ETAs. The interview version is small, but the invariants are the same ones a routing protocol depends on: non-negative weights, relaxation, and never trusting a stale heap entry.`,
      examples: [
        {
          title: "Network delay time",
          code: String.raw`import heapq

def network_delay_time(times, n, k):
    graph = {i: [] for i in range(1, n + 1)}
    for u, v, w in times:
        graph[u].append((v, w))
    dist = {i: float("inf") for i in range(1, n + 1)}
    dist[k] = 0
    heap = [(0, k)]
    while heap:
        d, node = heapq.heappop(heap)
        if d > dist[node]:
            continue
        for nxt, w in graph[node]:
            if d + w < dist[nxt]:
                dist[nxt] = d + w
                heapq.heappush(heap, (d + w, nxt))
    worst = max(dist.values())
    return -1 if worst == float("inf") else worst

print(network_delay_time([[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2))
print(network_delay_time([[1, 2, 1]], 2, 2))`,
          expectedOutput: "2\n-1",
        },
      ],
    },
  ],
  challenge: {
    title: "Network delay time",
    prompt: `Implement \`network_delay_time(times, n, k)\`. There are \`n\` nodes labelled \`1\` to \`n\`. Each entry in \`times\` is \`[u, v, w]\`: a directed edge from \`u\` to \`v\` with travel time \`w\` (positive). A signal starts at node \`k\` at time 0. Return the time when the last node receives the signal — the maximum shortest-path distance from \`k\`. Return \`-1\` if any node is unreachable. Use Dijkstra with a heap.`,
    starter: String.raw`import heapq


def network_delay_time(times, n, k):
    """Return the time for a signal from k to reach every node,
    or -1 if some node is unreachable. times entries are [u, v, w]."""
    raise NotImplementedError("network_delay_time is not implemented yet")
`,
    solution: String.raw`import heapq


def network_delay_time(times, n, k):
    """Return the time for a signal from k to reach every node,
    or -1 if some node is unreachable. times entries are [u, v, w]."""
    graph = {i: [] for i in range(1, n + 1)}
    for u, v, w in times:
        graph[u].append((v, w))
    dist = {i: float("inf") for i in range(1, n + 1)}
    dist[k] = 0
    heap = [(0, k)]
    while heap:
        d, node = heapq.heappop(heap)
        if d > dist[node]:
            continue
        for nxt, w in graph[node]:
            new_dist = d + w
            if new_dist < dist[nxt]:
                dist[nxt] = new_dist
                heapq.heappush(heap, (new_dist, nxt))
    worst = max(dist.values())
    return -1 if worst == float("inf") else worst
`,
    tests: String.raw`def test_classic():
    assert network_delay_time([[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2) == 2


def test_unreachable():
    assert network_delay_time([[1, 2, 1]], 2, 2) == -1


def test_single_node():
    assert network_delay_time([], 1, 1) == 0


def test_shorter_indirect_path():
    # Direct 1->3 costs 10, but 1->2->3 costs 1 + 1 = 2.
    assert network_delay_time([[1, 3, 10], [1, 2, 1], [2, 3, 1]], 3, 1) == 2


def test_multiple_paths():
    # 1->2 (5), 1->3 (2), 3->2 (1), 2->4 (1), 3->4 (9).
    # Distances: 1:0, 3:2, 2:3, 4:4. Worst is 4.
    times = [[1, 2, 5], [1, 3, 2], [3, 2, 1], [2, 4, 1], [3, 4, 9]]
    assert network_delay_time(times, 4, 1) == 4


def test_two_nodes():
    assert network_delay_time([[1, 2, 7]], 2, 1) == 7


def test_diamond():
    times = [[1, 2, 1], [1, 3, 4], [2, 3, 1], [2, 4, 6], [3, 4, 1]]
    # Distances: 2:1, 3:2, 4:3.
    assert network_delay_time(times, 4, 1) == 3


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("unreachable node", test_unreachable),
        ("single node", test_single_node),
        ("shorter indirect path", test_shorter_indirect_path),
        ("multiple paths", test_multiple_paths),
        ("two nodes", test_two_nodes),
        ("diamond", test_diamond),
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
      "Dijkstra: a min-heap of (distance, node), always expanding the closest unprocessed node first.",
      "Relax each edge: if dist[u] + w is smaller than dist[v], update dist[v] and push the new pair.",
      "Minimal fix: after the heap empties, return -1 if any distance is still infinity, else the maximum distance.",
    ],
  },
  bugHunt: {
    title: "The Dijkstra that never relaxes an edge",
    prompt: `This Dijkstra computes the new distance for every edge — and then never writes it back. The distances stay at infinity, the heap never grows, and only the start node is ever "reached". The tests below pin down the behaviour. Find the bug and fix it.`,
    starter: String.raw`import heapq


def network_delay_time(times, n, k):
    graph = {i: [] for i in range(1, n + 1)}
    for u, v, w in times:
        graph[u].append((v, w))
    dist = {i: float("inf") for i in range(1, n + 1)}
    dist[k] = 0
    heap = [(0, k)]
    while heap:
        d, node = heapq.heappop(heap)
        if d > dist[node]:
            continue
        for nxt, w in graph[node]:
            new_dist = d + w
            if new_dist < dist[nxt]:
                heapq.heappush(heap, (new_dist, nxt))
    worst = max(dist.values())
    return -1 if worst == float("inf") else worst
`,
    solution: String.raw`import heapq


def network_delay_time(times, n, k):
    graph = {i: [] for i in range(1, n + 1)}
    for u, v, w in times:
        graph[u].append((v, w))
    dist = {i: float("inf") for i in range(1, n + 1)}
    dist[k] = 0
    heap = [(0, k)]
    while heap:
        d, node = heapq.heappop(heap)
        if d > dist[node]:
            continue
        for nxt, w in graph[node]:
            new_dist = d + w
            if new_dist < dist[nxt]:
                dist[nxt] = new_dist
                heapq.heappush(heap, (new_dist, nxt))
    worst = max(dist.values())
    return -1 if worst == float("inf") else worst
`,
    tests: String.raw`def test_classic():
    assert network_delay_time([[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2) == 2


def test_single_node():
    assert network_delay_time([], 1, 1) == 0


def test_two_nodes():
    assert network_delay_time([[1, 2, 7]], 2, 1) == 7


def test_unreachable():
    assert network_delay_time([[1, 2, 1]], 2, 2) == -1


def test_shorter_indirect_path():
    assert network_delay_time([[1, 3, 10], [1, 2, 1], [2, 3, 1]], 3, 1) == 2


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("single node", test_single_node),
        ("two nodes", test_two_nodes),
        ("unreachable node", test_unreachable),
        ("shorter indirect path", test_shorter_indirect_path),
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
      "Trace the two-node test: node 2's distance is computed as 7 — where is that value stored?",
      "Relaxation has two halves: computing the new distance AND writing it into dist. This code only does the first half.",
      "Minimal fix: add dist[nxt] = new_dist inside the if, before pushing onto the heap.",
    ],
  },
  quiz: [
    {
      question: "Why does BFS give the wrong answer on a weighted graph?",
      options: [
        "BFS is too slow on weighted graphs",
        "BFS counts edges, but a path with more edges can be cheaper",
        "BFS cannot handle directed edges",
        "BFS visits nodes in the wrong order",
      ],
      answer: 1,
      explain: "BFS minimises the number of edges. With weights, the cheapest path may use more edges, so edge count and cost disagree.",
    },
    {
      question: "What does 'relaxing' an edge mean in Dijkstra?",
      options: [
        "Removing the edge from the graph",
        "Checking whether going through the current node gives a neighbour a shorter distance, and updating it if so",
        "Marking the edge as visited",
        "Pushing the edge onto the heap",
      ],
      answer: 1,
      explain: "Relaxation is the comparison dist[u] + w < dist[v], followed by the update when the new route is shorter.",
    },
    {
      question: "Why is a popped heap entry skipped when its distance is larger than the recorded distance?",
      options: [
        "To save memory",
        "It is a stale entry — a better distance for that node was already found and pushed",
        "To avoid revisiting the start node",
        "Because the heap is not sorted",
      ],
      answer: 1,
      explain: "Python's heapq has no decrease-key, so a node can appear several times. The stale entries carry outdated, larger distances and must be ignored.",
    },
    {
      question: "What is the one requirement on edge weights for Dijkstra to be correct?",
      options: [
        "All weights must be equal",
        "All weights must be non-negative",
        "All weights must be integers",
        "All weights must be distinct",
      ],
      answer: 1,
      explain: "A negative edge breaks the guarantee that the first pop of a node is final. Negative weights need Bellman-Ford instead.",
    },
    {
      question: "In network delay time, why is the answer the MAXIMUM of the shortest distances?",
      options: [
        "Because the signal takes the longest route",
        "The signal must reach every node, so the answer is when the last (slowest) node receives it",
        "Because Dijkstra returns the maximum distance",
        "To account for unreachable nodes",
      ],
      answer: 1,
      explain: "Every node receives the signal after its own shortest delay. The whole network is done only when the last node is reached — the max over all nodes.",
    },
  ],
};
