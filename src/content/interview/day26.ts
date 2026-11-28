import type { DayContent } from "../types";

/**
 * Interview Day 26 — Graphs: adjacency lists and components.
 * Verified: the reference solution passes all tests, the buggy version
 * fails three of five bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday26: DayContent = {
  day: 26,
  phase: 2,
  kind: "content",
  title: "Graphs: adjacency lists and components",
  concept: "Connected components in an undirected graph",
  minutes: 80,
  sections: [
    {
      heading: "A graph is nodes plus edges",
      text: `A graph is a set of nodes connected by edges. In an undirected graph, an edge between A and B can be travelled in either direction. In a directed graph it can only go one way — that distinction decides which algorithms apply, so state it before you write anything.

The standard representation in interviews is the adjacency list: a dictionary (or list of lists) mapping each node to its neighbours. Building it from an edge list means adding each edge twice — once for each endpoint — because the graph is undirected. Forgetting one direction is the most common graph bug there is, and it is the bug hunt for this day.

An adjacency list costs O(V + E) space and lets you list a node's neighbours in time proportional to its degree. The alternative, an adjacency matrix, is O(V²) space and is only worth it for dense graphs or constant-time edge lookups.`,
      examples: [
        {
          title: "Build an adjacency list from edges",
          code: String.raw`def build_graph(n, edges):
    graph = {i: [] for i in range(n)}
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)  # undirected: add both directions
    return graph

print(build_graph(5, [[0, 1], [1, 2], [3, 4]]))`,
          expectedOutput: "{0: [1], 1: [0, 2], 2: [1], 3: [4], 4: [3]}",
        },
        {
          title: "The same edges, one direction only — broken",
          code: String.raw`def build_graph_broken(n, edges):
    graph = {i: [] for i in range(n)}
    for a, b in edges:
        graph[a].append(b)  # missing the reverse edge
    return graph

print(build_graph_broken(5, [[0, 1], [1, 2], [3, 4]]))`,
          expectedOutput: "{0: [1], 1: [2], 2: [], 3: [4], 4: []}",
        },
      ],
    },
    {
      heading: "Components: one DFS per unvisited node",
      text: `A connected component is a maximal group of nodes joined by edges — every node in the group can reach every other, and no edge leads out of the group. Counting components is the graph version of counting islands: scan all nodes, and each time you find an unvisited one, start a DFS from it and mark everything it reaches. Each DFS is one component.

The DFS itself is the same as Day 25's flood fill, with neighbours coming from the adjacency list instead of grid directions. The scan must cover *all* nodes, including isolated ones with no edges — an isolated node is a component of one, and a graph with no edges at all has n components.

This pattern — outer scan, inner DFS, count the starts — is the skeleton for bipartite checks, cycle detection and topological sort too. Learn it as one shape, not as separate algorithms.`,
      examples: [
        {
          title: "Count connected components",
          code: String.raw`def count_components(n, edges):
    graph = {i: [] for i in range(n)}
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)
    visited = set()

    def dfs(node):
        visited.add(node)
        for nxt in graph[node]:
            if nxt not in visited:
                dfs(nxt)

    count = 0
    for node in range(n):
        if node not in visited:
            count += 1
            dfs(node)
    return count

print(count_components(5, [[0, 1], [1, 2], [3, 4]]))
print(count_components(4, []))
print(count_components(3, [[0, 1], [1, 2], [0, 2]]))`,
          expectedOutput: "2\n4\n1",
        },
      ],
    },
    {
      heading: "List the components, not just the count",
      text: `The count is often just the warm-up. The more useful version collects the members of each component — that is how you find friend groups in a social graph, clusters in a network, or the set of files one bad deploy touched.

The change is small: the DFS accumulates nodes into a list instead of only marking them visited, and the outer scan appends each finished list. The same code also answers "which component is node X in?" and "are X and Y connected?" — both are one lookup once the components are built.

> Why it matters in production: connected components are how you find isolated services in a dependency graph, orphaned records after a migration, and separate networks in infrastructure. The algorithm is twenty lines; the bugs are always the adjacency list or the visited set.`,
      examples: [
        {
          title: "Return the components themselves",
          code: String.raw`def components(n, edges):
    graph = {i: [] for i in range(n)}
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)
    visited = set()
    result = []

    def dfs(node, group):
        visited.add(node)
        group.append(node)
        for nxt in graph[node]:
            if nxt not in visited:
                dfs(nxt, group)

    for node in range(n):
        if node not in visited:
            group = []
            dfs(node, group)
            result.append(sorted(group))
    return result

print(components(5, [[0, 1], [1, 2], [3, 4]]))`,
          expectedOutput: "[[0, 1, 2], [3, 4]]",
        },
      ],
    },
  ],
  challenge: {
    title: "Connected components in an undirected graph",
    prompt: `Implement \`connected_components(n, edges)\`. There are \`n\` nodes labelled \`0\` to \`n - 1\`, and \`edges\` is a list of \`[a, b]\` pairs. Return the number of connected components. An isolated node counts as a component of one. Build the adjacency list with both directions of every edge.`,
    starter: String.raw`def connected_components(n, edges):
    """Return the number of connected components in the undirected
    graph with n nodes (0..n-1) and the given edges."""
    raise NotImplementedError("connected_components is not implemented yet")
`,
    solution: String.raw`def connected_components(n, edges):
    """Return the number of connected components in the undirected
    graph with n nodes (0..n-1) and the given edges."""
    graph = {i: [] for i in range(n)}
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)
    visited = set()

    def dfs(node):
        visited.add(node)
        for nxt in graph[node]:
            if nxt not in visited:
                dfs(nxt)

    count = 0
    for node in range(n):
        if node not in visited:
            count += 1
            dfs(node)
    return count
`,
    tests: String.raw`def test_two_components():
    assert connected_components(5, [[0, 1], [1, 2], [3, 4]]) == 2


def test_no_edges():
    assert connected_components(4, []) == 4


def test_fully_connected():
    assert connected_components(3, [[0, 1], [1, 2], [0, 2]]) == 1


def test_no_nodes():
    assert connected_components(0, []) == 0


def test_single_node():
    assert connected_components(1, []) == 1


def test_chain():
    assert connected_components(5, [[0, 1], [1, 2], [2, 3], [3, 4]]) == 1


def test_isolated_plus_pair():
    assert connected_components(3, [[0, 1]]) == 2


def test_reverse_edge_order():
    # Edges listed "backwards" must still connect both ways.
    assert connected_components(3, [[2, 1], [1, 0]]) == 1


def _run_tests():
    tests = [
        ("two components", test_two_components),
        ("no edges, all isolated", test_no_edges),
        ("fully connected", test_fully_connected),
        ("no nodes", test_no_nodes),
        ("single node", test_single_node),
        ("chain", test_chain),
        ("isolated node plus a pair", test_isolated_plus_pair),
        ("edges listed backwards", test_reverse_edge_order),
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
      "Build an adjacency list first: every edge [a, b] adds b to a's neighbours and a to b's.",
      "Scan all nodes; each unvisited node starts a new component and a DFS that marks everything reachable.",
      "Minimal fix: visited set + recursive DFS over the adjacency list, counting one component per DFS started from the outer scan.",
    ],
  },
  bugHunt: {
    title: "The graph that only goes one way",
    prompt: `This component counter builds its adjacency list with each edge in one direction only. On some edge lists it still gives the right answer — on others it splits one component into several. The tests below pin down the behaviour. Find the bug and fix it.`,
    starter: String.raw`def connected_components(n, edges):
    graph = {i: [] for i in range(n)}
    for a, b in edges:
        graph[a].append(b)
    visited = set()

    def dfs(node):
        visited.add(node)
        for nxt in graph[node]:
            if nxt not in visited:
                dfs(nxt)

    count = 0
    for node in range(n):
        if node not in visited:
            count += 1
            dfs(node)
    return count
`,
    solution: String.raw`def connected_components(n, edges):
    graph = {i: [] for i in range(n)}
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)
    visited = set()

    def dfs(node):
        visited.add(node)
        for nxt in graph[node]:
            if nxt not in visited:
                dfs(nxt)

    count = 0
    for node in range(n):
        if node not in visited:
            count += 1
            dfs(node)
    return count
`,
    tests: String.raw`def test_two_components():
    assert connected_components(5, [[0, 1], [1, 2], [3, 4]]) == 2


def test_reverse_edge_order():
    assert connected_components(3, [[2, 1], [1, 0]]) == 1


def test_single_reversed_edge():
    assert connected_components(2, [[1, 0]]) == 1


def test_no_edges():
    assert connected_components(4, []) == 4


def test_fully_connected():
    assert connected_components(3, [[0, 1], [1, 2], [0, 2]]) == 1


def _run_tests():
    tests = [
        ("two components", test_two_components),
        ("edges listed backwards", test_reverse_edge_order),
        ("single reversed edge", test_single_reversed_edge),
        ("no edges", test_no_edges),
        ("fully connected", test_fully_connected),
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
      "Trace the single reversed edge [1, 0]: from node 0, which neighbours does the graph list?",
      "An undirected edge must be traversable from both ends — the adjacency list needs the edge in both directions.",
      "Minimal fix: in the build loop, add graph[b].append(a) next to graph[a].append(b).",
    ],
  },
  quiz: [
    {
      question: "How is an undirected edge [a, b] stored in an adjacency list?",
      options: [
        "Only as b in a's list",
        "As b in a's list AND a in b's list",
        "As a single entry in a separate edges list",
        "Only as a in b's list",
      ],
      answer: 1,
      explain: "Undirected means traversable both ways, so the edge appears in both endpoints' neighbour lists.",
    },
    {
      question: "How many connected components does a graph with n nodes and no edges have?",
      options: ["0", "1", "n", "n - 1"],
      answer: 2,
      explain: "With no edges, every node is isolated, and each isolated node is a component of one — n components in total.",
    },
    {
      question: "What is the time complexity of counting components with DFS?",
      options: ["O(V)", "O(E)", "O(V + E)", "O(V x E)"],
      answer: 2,
      explain: "Building the adjacency list touches every edge once, and the DFS visits every node and every edge once — O(V + E) overall.",
    },
    {
      question: "Why does the component scan loop over ALL nodes, not just nodes that appear in edges?",
      options: [
        "To sort the components",
        "Because isolated nodes are components too and never appear in any edge",
        "To make the DFS faster",
        "Because the graph may be directed",
      ],
      answer: 1,
      explain: "A node with no edges appears in no edge list, but it is still a component of one. Only a scan over all node labels finds it.",
    },
    {
      question: "What does an adjacency matrix cost in space for a graph with V nodes?",
      options: ["O(V)", "O(V + E)", "O(V²)", "O(E²)"],
      answer: 2,
      explain: "A matrix stores one entry per pair of nodes, V x V, regardless of how few edges the graph actually has.",
    },
  ],
};
