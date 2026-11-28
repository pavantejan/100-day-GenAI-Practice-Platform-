import type { DayContent } from "../types";

/**
 * Interview Day 38 — Capstone 2, day 1: build the graph library.
 * Capstone day: brief + guiding sections, no challenge, no bug hunt,
 * no quiz, per the frozen spec.
 */
export const iday38: DayContent = {
  day: 38,
  phase: 2,
  kind: "capstone",
  title: "Capstone 2 — graph library + timed mock",
  concept: "Tested graph library, graph and heap problems in 45 minutes",
  minutes: 80,
  brief: `Build a small tested graph library — BFS, DFS, Dijkstra, union-find and topological sort in one module — and then sit a timed 45-minute mock: one graph problem and one heap problem, no AI help. The library is portfolio artifact #2; the mock is the rehearsal. Day 39 is the mock write-up.`,
  sections: [
    {
      heading: "What to build: one module, five functions",
      text: `Build a small tested graph library — BFS, DFS, Dijkstra, union-find and topological sort in one module — and then sit a timed 45-minute mock: one graph problem and one heap problem, no AI help. The library is portfolio artifact #2; the mock is the rehearsal.

The library is a single Python module, \`graphlib.py\`, with five public functions and one class, each doing exactly one job:

- \`bfs_shortest_path(graph, start, goal)\` — shortest path on an unweighted graph (adjacency list), returning the distance or -1. Day 24.
- \`dfs_components(n, edges)\` — the connected components of an undirected graph, as a list of sorted lists. Days 25–26.
- \`dijkstra(graph, start)\` — shortest distances from \`start\` on a weighted graph (adjacency list of (neighbour, weight) pairs). Day 30.
- \`UnionFind\` — a class with \`find\` (with path compression) and \`union\`, plus a \`count()\` of distinct groups. Day 29.
- \`topological_order(num_courses, prerequisites)\` — Kahn's algorithm, returning an order or \`[]\` when a cycle makes it impossible. Day 28.

Keep the interface boring on purpose: plain functions, plain data structures in and out, no cleverness. A library is judged on whether someone else can use it without reading its insides.`,
      examples: [
        {
          title: "The library skeleton",
          code: String.raw`# graphlib.py — one module, five tools. Fill each one in from
# the day it was taught, then write the tests in test_graphlib.py.
def bfs_shortest_path(graph, start, goal):
    """Distance from start to goal on an unweighted graph, or -1."""
    raise NotImplementedError

def dfs_components(n, edges):
    """Connected components as a list of sorted lists."""
    raise NotImplementedError

def dijkstra(graph, start):
    """Shortest distances from start on a weighted graph."""
    raise NotImplementedError

class UnionFind:
    """find with path compression, union, count of groups."""
    def __init__(self, n):
        self.parent = list(range(n))

print("graphlib skeleton: five tools, one module")`,
          expectedOutput: "graphlib skeleton: five tools, one module",
        },
      ],
    },
    {
      heading: "Milestones: tests first, one function at a time",
      text: `Work in this order, and do not start the mock until the library is green.

**Milestone 1 — BFS and DFS (30 minutes).** Write \`bfs_shortest_path\` and \`dfs_components\` with tests for the edges that bit this phase: an unreachable goal (returns -1), a disconnected graph (every component found), an empty graph, a single node. These two are the most reused functions in the library; get them right first.

**Milestone 2 — Dijkstra and union-find (30 minutes).** \`dijkstra\` needs a test where the cheapest path is not the fewest edges — that is the case BFS gets wrong, so it is the case that proves Dijkstra is doing its job. \`UnionFind\` needs a test with a chain of unions (the depth-2 case from Day 29) and a redundant-edge check.

**Milestone 3 — Topological sort (20 minutes).** Kahn's algorithm with tests for a diamond (shared prerequisite, no false cycle), a real cycle (returns \`[]\`), and a disconnected graph with a cycle in one component.

Then run the whole test file and confirm everything passes. The library is done when a stranger could import it and trust it — that is the bar for a portfolio artifact.`,
      examples: [],
    },
    {
      heading: "What to deliver today",
      text: `By the end of today, deliver two things:

1. **\`graphlib.py\` + \`test_graphlib.py\`** — the five tools, each with tests that pass. Keep the test file next to the module so the pair can be shown as one artifact.
2. **Two mock problems picked, not solved.** Choose one graph problem and one heap problem you have not attempted before — from the phase's problem lists or a fresh source. Write their names down and stop. Do not read their solutions and do not start coding them; they are tomorrow's timed mock, and a peek now would waste the rehearsal.

Tomorrow (Day 39) is the mock itself plus the write-up: 45 minutes on the clock, then an honest account of what happened.`,
      examples: [],
    },
  ],
};
