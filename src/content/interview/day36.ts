import type { DayContent } from "../types";

/**
 * Interview Day 36 — Capstone prep: graph problem map.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of five bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday36: DayContent = {
  day: 36,
  phase: 2,
  kind: "content",
  title: "Capstone prep",
  concept: "Graph problem map: BFS vs DFS vs Dijkstra vs union-find",
  minutes: 80,
  sections: [
    {
      heading: "Name the question before you pick the tool",
      text: `Phase 2 taught five graph tools, and the interview skill is not any one of them — it is knowing which one the problem is asking for. The fastest way to choose is to name the question the problem is really asking, in one sentence, before writing code.

- "How far away is it?" on an unweighted graph → BFS. Distance is measured in edges, and BFS expands in rings of equal distance.
- "What is connected to this?" → DFS. Reachability, components, islands, flood fill — explore one branch fully, then backtrack.
- "What is the cheapest route?" with weights → Dijkstra. BFS stops being correct the moment edges have different costs.
- "Are these in the same group?" asked repeatedly → union-find. Merging groups incrementally and testing membership is what it is for.
- "Is there an ordering that respects these dependencies?" → topological sort. A cycle means no ordering exists.
- "Can this be split into two groups with no conflicts?" → bipartite colouring, BFS or DFS with two colours.

If you cannot name the question, you cannot pick the tool — and picking the tool is half the interview.`,
      examples: [
        {
          title: "The map, as a decision list",
          code: String.raw`print("shortest path, unweighted -> BFS")
print("shortest path, weighted -> Dijkstra")
print("connected? components? islands? -> DFS")
print("same group, asked many times -> union-find")
print("ordering under prerequisites -> topological sort")
print("two groups, no conflicts inside a group -> bipartite check")`,
          expectedOutput: "shortest path, unweighted -> BFS\nshortest path, weighted -> Dijkstra\nconnected? components? islands? -> DFS\nsame group, asked many times -> union-find\nordering under prerequisites -> topological sort\ntwo groups, no conflicts inside a group -> bipartite check",
        },
      ],
    },
    {
      heading: "The traps that separate the tools",
      text: `The tools overlap, and the overlaps are where interviewers probe. BFS and Dijkstra both find shortest paths — the difference is weights, and the test is whether you ask about them before choosing. DFS and union-find both answer connectivity — the difference is repetition: one query is a DFS, many queries over merges is union-find. Topological sort and cycle detection overlap too — Kahn's algorithm is both at once, and the count comparison at the end is the cycle test.

Three traps from this phase are worth naming out loud:

1. BFS on a weighted graph gives the wrong answer, confidently. If the problem mentions costs, times or weights, BFS is out.
2. DFS with one visited set reports false cycles on diamonds. Shared prerequisites are not cycles — only a node still on the recursion stack is.
3. Union-find without path compression is correct but slow. The operations are still right; the tree just grows into a chain. Compression is a one-line fix.

One more, from building the classifier itself: the word "unweighted" contains "weighted" as a substring, so a naive keyword check for "weighted" matches unweighted descriptions too. Check for "unweighted" first, or the classifier sends every unweighted problem to Dijkstra.

In the capstone you will build all five into one small library. The point of the library is not the code — it is that each function has one job, one name, and one question it answers.`,
      examples: [
        {
          title: "One question, one tool — four examples",
          code: String.raw`def pick_tool(question):
    q = question.lower()
    if "unweighted" in q and "shortest" in q:
        return "bfs"
    if "weighted" in q and "shortest" in q:
        return "dijkstra"
    if "shortest" in q:
        return "bfs"
    if "same group" in q or "connected" in q and "many" in q:
        return "union-find"
    if "connected" in q or "component" in q:
        return "dfs"
    if "order" in q or "prerequisite" in q:
        return "topological-sort"
    if "two groups" in q or "bipartite" in q:
        return "bipartite-check"
    return "unknown"

print(pick_tool("shortest path in a weighted network"))
print(pick_tool("shortest path in an unweighted maze"))
print(pick_tool("are these two users in the same group, asked many times"))
print(pick_tool("find an order to take courses with prerequisites"))`,
          expectedOutput: "dijkstra\nbfs\nunion-find\ntopological-sort",
        },
      ],
    },
    {
      heading: "How the capstone mock will run",
      text: `Days 38–39 are the capstone: a small tested graph library (BFS, DFS, Dijkstra, union-find, topological sort) plus a timed 45-minute mock — one graph problem, one heap problem. The library is the portfolio artifact; the mock is the rehearsal.

Prepare for the mock the way you will sit it. Pick two problems you have not solved before — one graph, one heap — set a 45-minute timer, and work with no AI help and no peeking at solutions. Talk out loud as you go: name the question, pick the tool from the map, state the complexity, then write the code. When the timer ends, write up what happened: what you solved, where you got stuck, which tool you reached for first and whether it was the right one.

That write-up is Day 39. It is the most valuable part of the capstone, because it turns one mock into a diagnosis: the next thing to drill is whatever the write-up says you hesitated on.`,
      examples: [
        {
          title: "The mock checklist",
          code: String.raw`print("1. Name the question in one sentence")
print("2. Pick the tool from the map — and say why")
print("3. State the time and space complexity")
print("4. Write the code, test the edges (empty, single, cycle)")
print("5. Timer ends: write up what happened, honestly")`,
          expectedOutput: "1. Name the question in one sentence\n2. Pick the tool from the map — and say why\n3. State the time and space complexity\n4. Write the code, test the edges (empty, single, cycle)\n5. Timer ends: write up what happened, honestly",
        },
      ],
    },
  ],
  challenge: {
    title: "Pick the right graph tool",
    prompt: `Implement \`pick_tool(problem)\`. Given a one-sentence problem description (a string), return the name of the right tool as a string: \`"bfs"\`, \`"dfs"\`, \`"dijkstra"\`, \`"union-find"\`, \`"topological-sort"\`, or \`"bipartite-check"\`. Match on keywords in the description (case-insensitive). The traps matter: a *weighted* shortest path is Dijkstra, not BFS; a *same group asked many times* question is union-find, not DFS. Return \`"unknown"\` when no keyword matches.`,
    starter: String.raw`def pick_tool(problem):
    """Return the right graph tool for the problem description:
    'bfs', 'dfs', 'dijkstra', 'union-find', 'topological-sort',
    'bipartite-check', or 'unknown'."""
    raise NotImplementedError("pick_tool is not implemented yet")
`,
    solution: String.raw`def pick_tool(problem):
    """Return the right graph tool for the problem description:
    'bfs', 'dfs', 'dijkstra', 'union-find', 'topological-sort',
    'bipartite-check', or 'unknown'."""
    q = problem.lower()
    if "unweighted" in q and "shortest" in q:
        return "bfs"
    if "weighted" in q and "shortest" in q:
        return "dijkstra"
    if "shortest" in q:
        return "bfs"
    if "same group" in q and "many" in q:
        return "union-find"
    if "two groups" in q or "bipartite" in q:
        return "bipartite-check"
    if "order" in q or "prerequisite" in q:
        return "topological-sort"
    if "connected" in q or "component" in q or "island" in q:
        return "dfs"
    return "unknown"
`,
    tests: String.raw`def test_weighted_shortest():
    assert pick_tool("shortest path in a weighted network") == "dijkstra"


def test_unweighted_shortest():
    assert pick_tool("shortest path in an unweighted maze") == "bfs"


def test_same_group_many():
    assert pick_tool("are these two users in the same group, asked many times") == "union-find"


def test_components():
    assert pick_tool("count the connected components") == "dfs"


def test_islands():
    assert pick_tool("count the islands in the grid") == "dfs"


def test_ordering():
    assert pick_tool("find an order to take courses with prerequisites") == "topological-sort"


def test_bipartite():
    assert pick_tool("can the graph be split into two groups with no conflicts") == "bipartite-check"


def test_unknown():
    assert pick_tool("sort the numbers") == "unknown"


def _run_tests():
    tests = [
        ("weighted shortest path", test_weighted_shortest),
        ("unweighted shortest path", test_unweighted_shortest),
        ("same group, many queries", test_same_group_many),
        ("connected components", test_components),
        ("islands", test_islands),
        ("ordering with prerequisites", test_ordering),
        ("two groups", test_bipartite),
        ("no match", test_unknown),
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
      "Check the most specific cases first: 'weighted' + 'shortest' must beat plain 'shortest'.",
      "Lowercase the description once, then test keywords in order from most specific to most general.",
      "Minimal fix: unweighted+shortest -> bfs first ('unweighted' contains 'weighted', so check it before the weighted rule); weighted+shortest -> dijkstra; shortest -> bfs; same group + many -> union-find; two groups/bipartite -> bipartite-check; order/prerequisite -> topological-sort; connected/component/island -> dfs; else unknown.",
    ],
  },
  bugHunt: {
    title: "The classifier that answers BFS for weighted graphs",
    prompt: `This tool picker works on most descriptions — but it checks "shortest" before "weighted", so every weighted shortest-path problem is answered with BFS, which gives the wrong answer on weighted graphs. The tests below pin down the behaviour. Find the bug and fix it.`,
    starter: String.raw`def pick_tool(problem):
    q = problem.lower()
    if "shortest" in q:
        return "bfs"
    if "weighted" in q and "shortest" in q:
        return "dijkstra"
    if "same group" in q and "many" in q:
        return "union-find"
    if "two groups" in q or "bipartite" in q:
        return "bipartite-check"
    if "order" in q or "prerequisite" in q:
        return "topological-sort"
    if "connected" in q or "component" in q or "island" in q:
        return "dfs"
    return "unknown"
`,
    solution: String.raw`def pick_tool(problem):
    q = problem.lower()
    if "unweighted" in q and "shortest" in q:
        return "bfs"
    if "weighted" in q and "shortest" in q:
        return "dijkstra"
    if "shortest" in q:
        return "bfs"
    if "same group" in q and "many" in q:
        return "union-find"
    if "two groups" in q or "bipartite" in q:
        return "bipartite-check"
    if "order" in q or "prerequisite" in q:
        return "topological-sort"
    if "connected" in q or "component" in q or "island" in q:
        return "dfs"
    return "unknown"
`,
    tests: String.raw`def test_weighted_shortest():
    assert pick_tool("shortest path in a weighted network") == "dijkstra"


def test_unweighted_shortest():
    assert pick_tool("shortest path in an unweighted maze") == "bfs"


def test_same_group_many():
    assert pick_tool("are these two users in the same group, asked many times") == "union-find"


def test_ordering():
    assert pick_tool("find an order to take courses with prerequisites") == "topological-sort"


def test_unknown():
    assert pick_tool("sort the numbers") == "unknown"


def _run_tests():
    tests = [
        ("weighted shortest path", test_weighted_shortest),
        ("unweighted shortest path", test_unweighted_shortest),
        ("same group, many queries", test_same_group_many),
        ("ordering with prerequisites", test_ordering),
        ("no match", test_unknown),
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
      "Trace 'shortest path in a weighted network': which if-branch fires first?",
      "When two rules overlap, the more specific one has to be checked first — the general rule swallows it otherwise.",
      "Minimal fix: move the weighted + shortest check above the plain shortest check.",
    ],
  },
  quiz: [
    {
      question: "Shortest path in an unweighted graph — which tool?",
      options: ["DFS", "BFS", "Dijkstra", "Union-find"],
      answer: 1,
      explain: "BFS expands in rings of equal edge count, so the first arrival is the shortest path when every edge costs the same.",
    },
    {
      question: "Shortest path in a weighted graph — which tool?",
      options: ["BFS", "DFS", "Dijkstra", "Topological sort"],
      answer: 2,
      explain: "With different edge weights, the cheapest path may use more edges. Dijkstra's heap always expands the closest node, which BFS cannot do.",
    },
    {
      question: "You must answer 'are these two nodes connected?' many times while edges keep being added. Which tool?",
      options: ["BFS each time", "DFS each time", "Union-find", "Dijkstra"],
      answer: 2,
      explain: "Union-find answers membership in almost-constant time after incremental merges. Re-running BFS or DFS per query repeats the whole traversal every time.",
    },
    {
      question: "A problem asks for an ordering of tasks with prerequisites. Which tool, and what does failure mean?",
      options: [
        "BFS; failure means the graph is disconnected",
        "Topological sort; failure means the prerequisites contain a cycle",
        "Dijkstra; failure means a negative weight",
        "Union-find; failure means two tasks share a group",
      ],
      answer: 1,
      explain: "Topological sort produces an order respecting prerequisites; if Kahn's algorithm cannot free all nodes, the remaining ones form a cycle and no order exists.",
    },
    {
      question: "Counting islands in a grid — BFS or DFS, and why?",
      options: [
        "BFS, because islands are about distance",
        "DFS, because the question is what is connected to what, not how far away it is",
        "Dijkstra, because the grid is weighted",
        "Union-find, because islands are groups",
      ],
      answer: 1,
      explain: "Islands are a connectivity question: flood-fill one branch fully, then move on. Distance never matters, so BFS's level order buys nothing.",
    },
  ],
};
