import type { DayContent } from "../types";

/**
 * Interview Day 29 — Union-find: provinces and redundant edges.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of five bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday29: DayContent = {
  day: 29,
  phase: 2,
  kind: "content",
  title: "Union-find: provinces and redundant edges",
  concept: "Number of provinces",
  minutes: 80,
  sections: [
    {
      heading: "Union-find answers 'are these connected?'",
      text: `Union-find (also called disjoint set union, DSU) maintains a partition of nodes into groups. It supports two operations: \`find(x)\` returns the representative of x's group, and \`union(a, b)\` merges the groups of a and b. Two nodes are connected exactly when \`find(a) == find(b)\`.

The classic problem is number of provinces: an \`n x n\` matrix where \`isConnected[i][j] == 1\` means cities i and j are directly connected. Count the provinces — groups of cities joined by direct or indirect connections. That is connected components (Day 26) on a matrix, and union-find solves it in almost-linear time.

The structure is an array \`parent\` where \`parent[i]\` is i's parent, and a root is its own parent. \`find\` follows parent pointers to the root; \`union\` attaches one root under the other.`,
      examples: [
        {
          title: "Union-find from scratch",
          code: String.raw`class UnionFind:
    def __init__(self, n):
        self.parent = list(range(n))

    def find(self, x):
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra != rb:
            self.parent[rb] = ra
            return True  # merged two groups
        return False  # already in the same group

uf = UnionFind(5)
print(uf.union(0, 1))
print(uf.union(1, 2))
print(uf.union(0, 2))  # already connected
print(uf.find(2), uf.find(0))
print(uf.find(3))`,
          expectedOutput: "True\nTrue\nFalse\n0 0\n3",
        },
      ],
    },
    {
      heading: "Path compression makes find almost free",
      text: `The naive \`find\` follows parent pointers one by one. If unions build a long chain, \`find\` costs O(n). Path compression fixes it: while finding a root, re-point every node on the path directly at the root. The next \`find\` on any of those nodes is then O(1).

With path compression plus union by rank (always attach the shorter tree under the taller one), the amortised cost per operation is the inverse Ackermann function — effectively constant for any input you will ever see. Interviewers ask for both optimisations by name, but path compression alone is usually enough to pass the tests; union by rank is the follow-up.

The line to remember is \`self.parent[x] = self.find(self.parent[x])\`: find the root recursively, then point x straight at it on the way back up. Without that assignment, \`find\` still returns the right root — it just does not compress, and repeated finds stay slow.`,
      examples: [
        {
          title: "Path compression flattens the chain",
          code: String.raw`class UnionFind:
    def __init__(self, n):
        self.parent = list(range(n))

    def find(self, x):
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]

uf = UnionFind(5)
# Build a chain by hand: 0 -> 1 -> 2 -> 3 -> 4 (the root).
uf.parent = [1, 2, 3, 4, 4]
print("before find:", uf.parent)
print("find(0) =", uf.find(0))
print("after find(0):", uf.parent)`,
          expectedOutput: "before find: [1, 2, 3, 4, 4]\nfind(0) = 4\nafter find(0): [4, 4, 4, 4, 4]",
        },
      ],
    },
    {
      heading: "Provinces, and the redundant edge",
      text: `Number of provinces is one loop: for every \`isConnected[i][j] == 1\` with \`i < j\`, union i and j; then count the distinct roots. Each union that merges two groups reduces the province count by one, so you can also start from n and subtract on every successful union.

The same structure detects a redundant edge: in a graph that starts as a tree, the first edge whose endpoints are already connected is the one that creates a cycle. That is the "redundant connection" problem — union every edge, and the first \`union\` that returns False is the redundant one.

> Why it matters in production: union-find is the engine behind Kruskal's minimum spanning tree, network connectivity checks, and image labelling. Anywhere you merge groups incrementally and ask "same group yet?", it is the right tool — and it is faster than running a fresh DFS after every merge.`,
      examples: [
        {
          title: "Count provinces with union-find",
          code: String.raw`class UnionFind:
    def __init__(self, n):
        self.parent = list(range(n))

    def find(self, x):
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra != rb:
            self.parent[rb] = ra

def find_circle_num(is_connected):
    n = len(is_connected)
    uf = UnionFind(n)
    for i in range(n):
        for j in range(i + 1, n):
            if is_connected[i][j] == 1:
                uf.union(i, j)
    return len({uf.find(i) for i in range(n)})

print(find_circle_num([[1, 1, 0], [1, 1, 0], [0, 0, 1]]))
print(find_circle_num([[1, 0, 0], [0, 1, 0], [0, 0, 1]]))
print(find_circle_num([[1, 1, 1], [1, 1, 1], [1, 1, 1]]))`,
          expectedOutput: "2\n3\n1",
        },
        {
          title: "Find the redundant edge",
          code: String.raw`class UnionFind:
    def __init__(self, n):
        self.parent = list(range(n))

    def find(self, x):
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        self.parent[rb] = ra
        return True

edges = [[1, 2], [1, 3], [2, 3]]
uf = UnionFind(4)
for a, b in edges:
    if not uf.union(a, b):
        print("redundant:", [a, b])`,
          expectedOutput: "redundant: [2, 3]",
        },
      ],
    },
  ],
  challenge: {
    title: "Number of provinces",
    prompt: `Implement \`find_circle_num(is_connected)\`. \`is_connected\` is an \`n x n\` matrix where \`is_connected[i][j] == 1\` means cities \`i\` and \`j\` are directly connected (the matrix is symmetric, and \`is_connected[i][i] == 1\`). Return the number of provinces: groups of cities connected directly or indirectly. Use union-find with path compression.`,
    starter: String.raw`def find_circle_num(is_connected):
    """Return the number of provinces in the is_connected matrix.
    is_connected[i][j] == 1 means cities i and j are directly linked."""
    raise NotImplementedError("find_circle_num is not implemented yet")
`,
    solution: String.raw`def find_circle_num(is_connected):
    """Return the number of provinces in the is_connected matrix.
    is_connected[i][j] == 1 means cities i and j are directly linked."""
    n = len(is_connected)
    parent = list(range(n))

    def find(x):
        if parent[x] != x:
            parent[x] = find(parent[x])
        return parent[x]

    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    for i in range(n):
        for j in range(i + 1, n):
            if is_connected[i][j] == 1:
                union(i, j)
    return len({find(i) for i in range(n)})
`,
    tests: String.raw`def test_two_provinces():
    assert find_circle_num([[1, 1, 0], [1, 1, 0], [0, 0, 1]]) == 2


def test_all_isolated():
    assert find_circle_num([[1, 0, 0], [0, 1, 0], [0, 0, 1]]) == 3


def test_all_connected():
    assert find_circle_num([[1, 1, 1], [1, 1, 1], [1, 1, 1]]) == 1


def test_single_city():
    assert find_circle_num([[1]]) == 1


def test_empty():
    assert find_circle_num([]) == 0


def test_chain_connection():
    # 0-1 and 1-2 only: all three are one province via 1.
    assert find_circle_num([[1, 1, 0], [1, 1, 1], [0, 1, 1]]) == 1


def test_two_pairs():
    assert find_circle_num([
        [1, 1, 0, 0],
        [1, 1, 0, 0],
        [0, 0, 1, 1],
        [0, 0, 1, 1],
    ]) == 2


def test_long_chain():
    # 0-1-2-3-4: one province through a chain of unions.
    n = 5
    matrix = [[1 if i == j else 0 for j in range(n)] for i in range(n)]
    for i in range(n - 1):
        matrix[i][i + 1] = 1
        matrix[i + 1][i] = 1
    assert find_circle_num(matrix) == 1


def _run_tests():
    tests = [
        ("two provinces", test_two_provinces),
        ("all isolated", test_all_isolated),
        ("all connected", test_all_connected),
        ("single city", test_single_city),
        ("empty matrix", test_empty),
        ("chain connection", test_chain_connection),
        ("two pairs", test_two_pairs),
        ("long chain of unions", test_long_chain),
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
      "Start with n groups (every city its own parent) and union each directly connected pair.",
      "find must follow parent pointers to the root — and path compression points nodes straight at the root on the way back.",
      "Minimal fix: union(i, j) for every is_connected[i][j] == 1 with i < j, then count the distinct find(i) values.",
    ],
  },
  bugHunt: {
    title: "The find that only looks one step up",
    prompt: `This union-find returns the right answer on short chains, but its \`find\` only follows one parent pointer instead of walking to the root — so cities joined through a chain of unions end up counted as separate provinces. The tests below pin down the behaviour. Find the bug and fix it.`,
    starter: String.raw`def find_circle_num(is_connected):
    n = len(is_connected)
    parent = list(range(n))

    def find(x):
        return parent[x]

    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    for i in range(n):
        for j in range(i + 1, n):
            if is_connected[i][j] == 1:
                union(i, j)
    return len({find(i) for i in range(n)})
`,
    solution: String.raw`def find_circle_num(is_connected):
    n = len(is_connected)
    parent = list(range(n))

    def find(x):
        if parent[x] != x:
            parent[x] = find(parent[x])
        return parent[x]

    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    for i in range(n):
        for j in range(i + 1, n):
            if is_connected[i][j] == 1:
                union(i, j)
    return len({find(i) for i in range(n)})
`,
    tests: String.raw`def test_two_provinces():
    assert find_circle_num([[1, 1, 0], [1, 1, 0], [0, 0, 1]]) == 2


def test_all_connected():
    assert find_circle_num([[1, 1, 1], [1, 1, 1], [1, 1, 1]]) == 1


def test_chain_connection():
    assert find_circle_num([[1, 1, 0], [1, 1, 1], [0, 1, 1]]) == 1


def test_long_chain():
    n = 5
    matrix = [[1 if i == j else 0 for j in range(n)] for i in range(n)]
    for i in range(n - 1):
        matrix[i][i + 1] = 1
        matrix[i + 1][i] = 1
    assert find_circle_num(matrix) == 1


def test_star_through_middle():
    # Edges 0-2 and 1-2: all three are one province, but the unions
    # leave 0 pointing at 2 while 2 points at 1 — a chain of depth 2.
    assert find_circle_num([[1, 0, 1], [0, 1, 1], [1, 1, 1]]) == 1


def test_all_isolated():
    assert find_circle_num([[1, 0, 0], [0, 1, 0], [0, 0, 1]]) == 3


def _run_tests():
    tests = [
        ("two provinces", test_two_provinces),
        ("all connected", test_all_connected),
        ("chain connection", test_chain_connection),
        ("long chain of unions", test_long_chain),
        ("star through a middle node", test_star_through_middle),
        ("all isolated", test_all_isolated),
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
      "Trace the long chain: after union(0,1), union(1,2), union(2,3), union(3,4), what does find(4) return if it only reads parent[4]?",
      "find must walk up the parent chain until it reaches a node that is its own parent.",
      "Minimal fix: make find recursive — if parent[x] != x, set parent[x] = find(parent[x]) and return it.",
    ],
  },
  quiz: [
    {
      question: "What does find(x) return in union-find?",
      options: [
        "The number of nodes in x's group",
        "The representative (root) of x's group",
        "x's immediate parent only",
        "True if x is connected to anything",
      ],
      answer: 1,
      explain: "find follows parent pointers to the root of x's group. Two nodes are in the same group exactly when their finds return the same root.",
    },
    {
      question: "What does path compression do?",
      options: [
        "It deletes redundant edges",
        "It re-points nodes directly at the root during find, flattening the tree",
        "It sorts the parent array",
        "It merges the two largest groups first",
      ],
      answer: 1,
      explain: "During find, every node on the path to the root is re-pointed straight at the root, so later finds on those nodes are O(1).",
    },
    {
      question: "How do you count provinces after all unions?",
      options: [
        "Count the edges",
        "Count the distinct roots: len({find(i) for i in range(n)})",
        "Count the nodes with parent[i] == i before any find",
        "Divide n by the number of unions",
      ],
      answer: 1,
      explain: "Each province has exactly one root. Counting distinct find results counts the provinces.",
    },
    {
      question: "How does union-find detect a redundant edge?",
      options: [
        "The edge connects nodes with different roots",
        "The edge's endpoints already share the same root before the union",
        "The edge appears twice in the input",
        "The edge forms a triangle",
      ],
      answer: 1,
      explain: "If find(a) == find(b), a and b are already connected, so the edge adds nothing — it is the redundant one that closes a cycle.",
    },
    {
      question: "With path compression and union by rank, what is the amortised cost per operation?",
      options: [
        "O(n)",
        "O(log n)",
        "Effectively O(1) — the inverse Ackermann function",
        "O(n log n)",
      ],
      answer: 2,
      explain: "The amortised cost is the inverse Ackermann function, which is below 5 for any input size that fits in the universe — effectively constant.",
    },
  ],
};
