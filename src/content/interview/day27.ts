import type { DayContent } from "../types";

/**
 * Interview Day 27 — Graph BFS/DFS: bipartite check.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of five bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday27: DayContent = {
  day: 27,
  phase: 2,
  kind: "content",
  title: "Graph BFS/DFS: bipartite check",
  concept: "Is the graph bipartite?",
  minutes: 80,
  sections: [
    {
      heading: "Two colours, no edge inside one colour",
      text: `A graph is bipartite if its nodes can be split into two groups so that every edge joins a node from one group to a node from the other. No edge may connect two nodes of the same group. Equivalently, the graph can be coloured with two colours so that neighbours always differ.

That is the same idea as a chessboard: a bishop's moves never land on the same colour twice. Real uses: assigning two shifts so that conflicting workers never share one, splitting a set of tasks across two machines with no conflicts, or checking whether a seating plan with "must sit apart" pairs is possible at all.

The test is constructive: colour the graph and see whether you ever get stuck. Start a node at colour 0; every neighbour must be colour 1; their neighbours must be colour 0, and so on. If you ever find a neighbour that already has the *same* colour as the current node, the graph is not bipartite.`,
      examples: [
        {
          title: "A square is bipartite, a triangle is not",
          code: String.raw`from collections import deque

def is_bipartite(graph):
    color = {}

    def bfs(start):
        queue = deque([start])
        color[start] = 0
        while queue:
            node = queue.popleft()
            for nxt in graph[node]:
                if nxt not in color:
                    color[nxt] = 1 - color[node]
                    queue.append(nxt)
                elif color[nxt] == color[node]:
                    return False
        return True

    for node in range(len(graph)):
        if node not in color:
            if not bfs(node):
                return False
    return True

square = [[1, 3], [0, 2], [1, 3], [0, 2]]
triangle = [[1, 2], [0, 2], [0, 1]]
print(is_bipartite(square))
print(is_bipartite(triangle))`,
          expectedOutput: "True\nFalse",
        },
      ],
    },
    {
      heading: "Colouring is BFS with a rule",
      text: `The algorithm is BFS with one extra step: when you discover a neighbour, give it the opposite colour of the current node. When you meet a neighbour that is already coloured, check it — same colour means a conflict, different colour means all is well.

Note the two cases in the neighbour loop, and do not merge them. "Not coloured yet" means colour it and enqueue it. "Already coloured" means compare. The bug that bites here is treating an already-coloured neighbour as a fresh one and recolouring it — that overwrites the earlier assignment and can hide a conflict.

The outer loop matters as much as the BFS: a disconnected graph has several components, and each one needs its own starting colour. Checking only from node 0 leaves later components unexamined, and an odd cycle hiding in a later component goes unnoticed. That is the bug hunt for this day.`,
      examples: [
        {
          title: "Two components, one bad",
          code: String.raw`from collections import deque

def is_bipartite(graph):
    color = {}

    def bfs(start):
        queue = deque([start])
        color[start] = 0
        while queue:
            node = queue.popleft()
            for nxt in graph[node]:
                if nxt not in color:
                    color[nxt] = 1 - color[node]
                    queue.append(nxt)
                elif color[nxt] == color[node]:
                    return False
        return True

    for node in range(len(graph)):
        if node not in color:
            if not bfs(node):
                return False
    return True

# Component 1: a square (fine). Component 2: a triangle (not bipartite).
graph = [[1, 3], [0, 2], [1, 3], [0, 2], [5, 6], [4, 6], [4, 5]]
print(is_bipartite(graph))`,
          expectedOutput: "False",
        },
        {
          title: "DFS colouring works too",
          code: String.raw`def is_bipartite_dfs(graph):
    color = {}

    def dfs(node, c):
        color[node] = c
        for nxt in graph[node]:
            if nxt not in color:
                if not dfs(nxt, 1 - c):
                    return False
            elif color[nxt] == c:
                return False
        return True

    for node in range(len(graph)):
        if node not in color:
            if not dfs(node, 0):
                return False
    return True

print(is_bipartite_dfs([[1, 2], [0, 2], [0, 1]]))
print(is_bipartite_dfs([[1, 3], [0, 2], [1, 3], [0, 2]]))`,
          expectedOutput: "False\nTrue",
        },
      ],
    },
    {
      heading: "Odd cycles are the only obstruction",
      text: `A graph is bipartite exactly when it has no odd-length cycle. An even cycle colours fine — go around it alternating colours and you return to the start on the right colour. An odd cycle forces a clash: after an odd number of alternations you come back to the start needing the opposite colour to the one it already has.

That gives you a fast way to reason in an interview before writing code: look for triangles, pentagons, any odd ring. If you can find one, the answer is no. If the graph is a tree, the answer is always yes — a tree has no cycles at all, so nothing can clash.

The colouring algorithm is just the mechanical version of that reasoning, and it runs in O(V + E): every node is coloured once, every edge is examined twice.`,
      examples: [
        {
          title: "Trees are always bipartite",
          code: String.raw`from collections import deque

def is_bipartite(graph):
    color = {}
    for start in range(len(graph)):
        if start in color:
            continue
        queue = deque([start])
        color[start] = 0
        while queue:
            node = queue.popleft()
            for nxt in graph[node]:
                if nxt not in color:
                    color[nxt] = 1 - color[node]
                    queue.append(nxt)
                elif color[nxt] == color[node]:
                    return False
    return True

# A tree: 0 - 1 - 2 and 1 - 3 - 4.
tree = [[1], [0, 2, 3], [1], [1, 4], [3]]
print(is_bipartite(tree))`,
          expectedOutput: "True",
        },
      ],
    },
  ],
  challenge: {
    title: "Is the graph bipartite?",
    prompt: `Implement \`is_bipartite(graph)\`. The graph is an adjacency list: \`graph[i]\` is the list of neighbours of node \`i\`. Return \`True\` if the nodes can be coloured with two colours so that no edge joins two nodes of the same colour, else \`False\`. Check every connected component, not just the one containing node 0. An empty graph is bipartite.`,
    starter: String.raw`from collections import deque


def is_bipartite(graph):
    """Return True if the graph is bipartite, else False.
    graph[i] is the list of neighbours of node i."""
    raise NotImplementedError("is_bipartite is not implemented yet")
`,
    solution: String.raw`from collections import deque


def is_bipartite(graph):
    """Return True if the graph is bipartite, else False.
    graph[i] is the list of neighbours of node i."""
    color = {}

    def bfs(start):
        queue = deque([start])
        color[start] = 0
        while queue:
            node = queue.popleft()
            for nxt in graph[node]:
                if nxt not in color:
                    color[nxt] = 1 - color[node]
                    queue.append(nxt)
                elif color[nxt] == color[node]:
                    return False
        return True

    for node in range(len(graph)):
        if node not in color:
            if not bfs(node):
                return False
    return True
`,
    tests: String.raw`def test_square():
    assert is_bipartite([[1, 3], [0, 2], [1, 3], [0, 2]]) is True


def test_triangle():
    assert is_bipartite([[1, 2], [0, 2], [0, 1]]) is False


def test_empty():
    assert is_bipartite([]) is True


def test_single_node():
    assert is_bipartite([[]]) is True


def test_two_components_second_bad():
    # First component is a square (fine); second is a triangle (bad).
    graph = [[1, 3], [0, 2], [1, 3], [0, 2], [5, 6], [4, 6], [4, 5]]
    assert is_bipartite(graph) is False


def test_two_components_both_good():
    graph = [[1], [0], [3], [2]]
    assert is_bipartite(graph) is True


def test_pentagon():
    # A 5-cycle is an odd cycle: not bipartite.
    graph = [[1, 4], [0, 2], [1, 3], [2, 4], [3, 0]]
    assert is_bipartite(graph) is False


def test_hexagon():
    # A 6-cycle is an even cycle: bipartite.
    graph = [[1, 5], [0, 2], [1, 3], [2, 4], [3, 5], [4, 0]]
    assert is_bipartite(graph) is True


def _run_tests():
    tests = [
        ("square is bipartite", test_square),
        ("triangle is not", test_triangle),
        ("empty graph", test_empty),
        ("single node", test_single_node),
        ("bad second component", test_two_components_second_bad),
        ("two good components", test_two_components_both_good),
        ("pentagon (odd cycle)", test_pentagon),
        ("hexagon (even cycle)", test_hexagon),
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
      "Colour node 0 with colour 0; every neighbour gets the opposite colour, and so on.",
      "A neighbour that is already coloured must have the opposite colour — same colour means a conflict.",
      "Minimal fix: BFS from every uncoloured node (the graph may be disconnected), colouring neighbours 1 - color[node] and returning False on a same-colour edge.",
    ],
  },
  bugHunt: {
    title: "The bipartite check that only looks at the first component",
    prompt: `This bipartite check colours correctly — but it only starts from node 0. A bad cycle hiding in a later component goes unnoticed. The tests below pin down the behaviour. Find the bug and fix it.`,
    starter: String.raw`from collections import deque


def is_bipartite(graph):
    if not graph:
        return True
    color = {}
    queue = deque([0])
    color[0] = 0
    while queue:
        node = queue.popleft()
        for nxt in graph[node]:
            if nxt not in color:
                color[nxt] = 1 - color[node]
                queue.append(nxt)
            elif color[nxt] == color[node]:
                return False
    return True
`,
    solution: String.raw`from collections import deque


def is_bipartite(graph):
    color = {}

    def bfs(start):
        queue = deque([start])
        color[start] = 0
        while queue:
            node = queue.popleft()
            for nxt in graph[node]:
                if nxt not in color:
                    color[nxt] = 1 - color[node]
                    queue.append(nxt)
                elif color[nxt] == color[node]:
                    return False
        return True

    for node in range(len(graph)):
        if node not in color:
            if not bfs(node):
                return False
    return True
`,
    tests: String.raw`def test_square():
    assert is_bipartite([[1, 3], [0, 2], [1, 3], [0, 2]]) is True


def test_triangle():
    assert is_bipartite([[1, 2], [0, 2], [0, 1]]) is False


def test_two_components_second_bad():
    graph = [[1, 3], [0, 2], [1, 3], [0, 2], [5, 6], [4, 6], [4, 5]]
    assert is_bipartite(graph) is False


def test_two_components_both_good():
    graph = [[1], [0], [3], [2]]
    assert is_bipartite(graph) is True


def test_empty():
    assert is_bipartite([]) is True


def _run_tests():
    tests = [
        ("square is bipartite", test_square),
        ("triangle is not", test_triangle),
        ("bad second component", test_two_components_second_bad),
        ("two good components", test_two_components_both_good),
        ("empty graph", test_empty),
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
      "Trace the two-component test: which nodes does the BFS from node 0 ever reach?",
      "A graph can have several disconnected components, and each one needs its own starting colour.",
      "Minimal fix: wrap the BFS in a loop over all nodes, starting a fresh BFS from every node that has no colour yet.",
    ],
  },
  quiz: [
    {
      question: "What does it mean for a graph to be bipartite?",
      options: [
        "It has exactly two nodes",
        "Its nodes split into two groups with every edge joining the groups",
        "It has no cycles at all",
        "Every node has exactly two neighbours",
      ],
      answer: 1,
      explain: "Bipartite means two-colourable: every edge connects a node from group A to a node from group B, never two nodes of the same group.",
    },
    {
      question: "A graph is bipartite exactly when it has...",
      options: [
        "An even number of nodes",
        "No odd-length cycles",
        "No cycles at all",
        "All nodes of degree 2",
      ],
      answer: 1,
      explain: "Even cycles colour fine; odd cycles force a clash when the colouring wraps around. No odd cycle means two colours always suffice.",
    },
    {
      question: "When colouring, what do you do with a neighbour that already has a colour?",
      options: [
        "Recolour it to the opposite colour",
        "Compare: it must differ from the current node's colour, or the graph is not bipartite",
        "Skip it without checking",
        "Enqueue it again",
      ],
      answer: 1,
      explain: "An already-coloured neighbour is a check, not a fresh assignment. Same colour as the current node is a conflict and proves the graph is not bipartite.",
    },
    {
      question: "Why must the bipartite check loop over all nodes, not just start from node 0?",
      options: [
        "To colour node 0 last",
        "The graph may be disconnected, and a bad cycle can hide in another component",
        "To make the BFS faster",
        "Node 0 might not exist",
      ],
      answer: 1,
      explain: "BFS from node 0 only reaches its own component. A disconnected graph needs a fresh start in every uncoloured component.",
    },
    {
      question: "Is a tree always bipartite?",
      options: [
        "No — trees can contain odd cycles",
        "Yes — a tree has no cycles, so nothing can clash",
        "Only if it is balanced",
        "Only if it has an even number of nodes",
      ],
      answer: 1,
      explain: "A tree has no cycles at all, so the two-colouring never wraps around to a conflict. Every tree is bipartite.",
    },
  ],
};
