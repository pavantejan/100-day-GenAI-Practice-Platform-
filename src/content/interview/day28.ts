import type { DayContent } from "../types";

/**
 * Interview Day 28 — Topological sort: course schedule.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of five bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday28: DayContent = {
  day: 28,
  phase: 2,
  kind: "content",
  title: "Topological sort: course schedule",
  concept: "Can you finish all courses?",
  minutes: 80,
  sections: [
    {
      heading: "Prerequisites are a directed graph",
      text: `Course schedule is the interview classic for topological sort. You have \`n\` courses and a list of prerequisites: \`[a, b]\` means you must finish \`b\` before taking \`a\`. The question is whether you can finish all of them — which is the same as asking whether the prerequisite graph has a cycle.

Model it as a directed graph: an edge from \`b\` to \`a\` whenever \`b\` is a prerequisite of \`a\`. A cycle means a set of courses that each require another in the set, so none of them can ever start. No cycle means an ordering exists: a topological order, where every course comes after its prerequisites.

The edge direction matters and is easy to flip. \`[a, b]\` = "a needs b", so the edge points b → a: from the prerequisite to the course that depends on it. Get it backwards and the algorithm still runs — it just answers a different question.`,
      examples: [
        {
          title: "Build the prerequisite graph",
          code: String.raw`def build_graph(num_courses, prerequisites):
    graph = {i: [] for i in range(num_courses)}
    for course, prereq in prerequisites:
        graph[prereq].append(course)  # edge prereq -> course
    return graph

print(build_graph(4, [[1, 0], [2, 0], [3, 1], [3, 2]]))`,
          expectedOutput: "{0: [1, 2], 1: [3], 2: [3], 3: []}",
        },
      ],
    },
    {
      heading: "Kahn's algorithm: peel off the free nodes",
      text: `Kahn's algorithm works like a to-do list. Count each node's indegree — how many prerequisites it still has. Put every node with indegree 0 in a queue: those courses are free to take now. Pop one, "take" it, and decrement the indegree of everything it unlocks. When a course's indegree hits 0, it becomes free and joins the queue.

At the end, count how many courses were taken. If the count equals \`n\`, a full order exists and the answer is yes. If it is smaller, some courses were never freed — they sit in a cycle, each waiting on another. That count comparison is the whole cycle test.

Kahn's is O(V + E): each node enters the queue once and each edge is relaxed once. It also produces an actual ordering for free — the order courses leave the queue is a valid topological order, which is what you want when the follow-up asks "return the order, not just yes or no".`,
      examples: [
        {
          title: "Kahn's algorithm, step by step",
          code: String.raw`from collections import deque

def can_finish(num_courses, prerequisites):
    graph = {i: [] for i in range(num_courses)}
    indegree = {i: 0 for i in range(num_courses)}
    for course, prereq in prerequisites:
        graph[prereq].append(course)
        indegree[course] += 1
    queue = deque([c for c in range(num_courses) if indegree[c] == 0])
    taken = 0
    while queue:
        course = queue.popleft()
        taken += 1
        for nxt in graph[course]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                queue.append(nxt)
    return taken == num_courses

print(can_finish(2, [[1, 0]]))
print(can_finish(2, [[1, 0], [0, 1]]))
print(can_finish(4, [[1, 0], [2, 0], [3, 1], [3, 2]]))`,
          expectedOutput: "True\nFalse\nTrue",
        },
        {
          title: "Kahn's also returns an order",
          code: String.raw`from collections import deque

def course_order(num_courses, prerequisites):
    graph = {i: [] for i in range(num_courses)}
    indegree = {i: 0 for i in range(num_courses)}
    for course, prereq in prerequisites:
        graph[prereq].append(course)
        indegree[course] += 1
    queue = deque([c for c in range(num_courses) if indegree[c] == 0])
    order = []
    while queue:
        course = queue.popleft()
        order.append(course)
        for nxt in graph[course]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                queue.append(nxt)
    return order if len(order) == num_courses else []

print(course_order(4, [[1, 0], [2, 0], [3, 1], [3, 2]]))
print(course_order(2, [[1, 0], [0, 1]]))`,
          expectedOutput: "[0, 1, 2, 3]\n[]",
        },
      ],
    },
    {
      heading: "The DFS version: three colours",
      text: `The other standard solution is DFS with three states per node: unvisited (white), currently on the recursion stack (grey), and finished (black). When you follow an edge to a grey node, you have found a back edge — a cycle. When you finish a node, mark it black: it is done, and reaching it again from another path is not a cycle, it is just a shared prerequisite.

That distinction is the classic DFS bug: one visited set that never unmarks. On a diamond — A needs B and C, both need D — the DFS visits D through B and marks it visited; coming back through C it sees D already visited and wrongly reports a cycle. The three-state version separates "currently exploring" from "already finished", and the diamond works.

> Why it matters in production: topological sort is build order, migration order, task scheduling and package installation. A cycle in any of those is a real outage — the build that can never start, the migration that deadlocks.`,
      examples: [
        {
          title: "DFS with three states",
          code: String.raw`def can_finish_dfs(num_courses, prerequisites):
    graph = {i: [] for i in range(num_courses)}
    for course, prereq in prerequisites:
        graph[prereq].append(course)
    state = {}  # 0 = unvisited, 1 = on stack, 2 = finished

    def dfs(node):
        state[node] = 1
        for nxt in graph[node]:
            if state.get(nxt, 0) == 1:
                return False  # back edge: a cycle
            if state.get(nxt, 0) == 0:
                if not dfs(nxt):
                    return False
        state[node] = 2
        return True

    for node in range(num_courses):
        if state.get(node, 0) == 0:
            if not dfs(node):
                return False
    return True

# Diamond: 3 needs 1 and 2, both need 0. No cycle.
print(can_finish_dfs(4, [[1, 0], [2, 0], [3, 1], [3, 2]]))
print(can_finish_dfs(3, [[0, 1], [1, 2], [2, 0]]))`,
          expectedOutput: "True\nFalse",
        },
      ],
    },
  ],
  challenge: {
    title: "Can you finish all courses?",
    prompt: `Implement \`can_finish(num_courses, prerequisites)\`. There are \`num_courses\` courses labelled \`0\` to \`num_courses - 1\`. Each prerequisite \`[a, b]\` means you must take \`b\` before \`a\`. Return \`True\` if it is possible to finish all courses, else \`False\`. Use Kahn's algorithm or DFS — but handle shared prerequisites (diamonds) correctly: a course reached twice through different paths is not a cycle.`,
    starter: String.raw`from collections import deque


def can_finish(num_courses, prerequisites):
    """Return True if all courses can be finished given the
    prerequisites, else False. [a, b] means b must come before a."""
    raise NotImplementedError("can_finish is not implemented yet")
`,
    solution: String.raw`from collections import deque


def can_finish(num_courses, prerequisites):
    """Return True if all courses can be finished given the
    prerequisites, else False. [a, b] means b must come before a."""
    graph = {i: [] for i in range(num_courses)}
    indegree = {i: 0 for i in range(num_courses)}
    for course, prereq in prerequisites:
        graph[prereq].append(course)
        indegree[course] += 1
    queue = deque([c for c in range(num_courses) if indegree[c] == 0])
    taken = 0
    while queue:
        course = queue.popleft()
        taken += 1
        for nxt in graph[course]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                queue.append(nxt)
    return taken == num_courses
`,
    tests: String.raw`def test_simple_chain():
    assert can_finish(2, [[1, 0]]) is True


def test_two_cycle():
    assert can_finish(2, [[1, 0], [0, 1]]) is False


def test_diamond():
    # 3 needs 1 and 2; both need 0. No cycle — shared prereq is fine.
    assert can_finish(4, [[1, 0], [2, 0], [3, 1], [3, 2]]) is True


def test_three_cycle():
    assert can_finish(3, [[0, 1], [1, 2], [2, 0]]) is False


def test_self_loop():
    assert can_finish(2, [[1, 1]]) is False


def test_no_prerequisites():
    assert can_finish(3, []) is True


def test_disconnected_cycle():
    # A cycle in one component blocks the whole schedule.
    assert can_finish(4, [[1, 0], [3, 2], [2, 3]]) is False


def test_long_chain():
    prereqs = [[i, i - 1] for i in range(1, 6)]
    assert can_finish(6, prereqs) is True


def _run_tests():
    tests = [
        ("simple chain", test_simple_chain),
        ("two-course cycle", test_two_cycle),
        ("diamond, shared prerequisite", test_diamond),
        ("three-course cycle", test_three_cycle),
        ("self-loop", test_self_loop),
        ("no prerequisites", test_no_prerequisites),
        ("cycle in a disconnected component", test_disconnected_cycle),
        ("long chain", test_long_chain),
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
      "Count each course's indegree — how many prerequisites it still has — and start from the courses with indegree 0.",
      "When you take a course, decrement its neighbours' indegrees; any that reach 0 become free.",
      "Minimal fix: if the number of courses taken equals num_courses there is no cycle; fewer means some courses were never freed.",
    ],
  },
  bugHunt: {
    title: "The cycle check that cries wolf on diamonds",
    prompt: `This DFS cycle check works on chains and real cycles — but it reports a cycle on a diamond, where two paths share one prerequisite. The tests below pin down the behaviour. Find the bug and fix it.`,
    starter: String.raw`def can_finish(num_courses, prerequisites):
    graph = {i: [] for i in range(num_courses)}
    for course, prereq in prerequisites:
        graph[prereq].append(course)
    visited = set()

    def dfs(node):
        visited.add(node)
        for nxt in graph[node]:
            if nxt in visited:
                return False
            if not dfs(nxt):
                return False
        return True

    for node in range(num_courses):
        if node not in visited:
            if not dfs(node):
                return False
    return True
`,
    solution: String.raw`def can_finish(num_courses, prerequisites):
    graph = {i: [] for i in range(num_courses)}
    for course, prereq in prerequisites:
        graph[prereq].append(course)
    state = {}  # 0 = unvisited, 1 = on stack, 2 = finished

    def dfs(node):
        state[node] = 1
        for nxt in graph[node]:
            if state.get(nxt, 0) == 1:
                return False
            if state.get(nxt, 0) == 0:
                if not dfs(nxt):
                    return False
        state[node] = 2
        return True

    for node in range(num_courses):
        if state.get(node, 0) == 0:
            if not dfs(node):
                return False
    return True
`,
    tests: String.raw`def test_diamond():
    assert can_finish(4, [[1, 0], [2, 0], [3, 1], [3, 2]]) is True


def test_simple_chain():
    assert can_finish(2, [[1, 0]]) is True


def test_two_cycle():
    assert can_finish(2, [[1, 0], [0, 1]]) is False


def test_three_cycle():
    assert can_finish(3, [[0, 1], [1, 2], [2, 0]]) is False


def test_no_prerequisites():
    assert can_finish(3, []) is True


def _run_tests():
    tests = [
        ("diamond, shared prerequisite", test_diamond),
        ("simple chain", test_simple_chain),
        ("two-course cycle", test_two_cycle),
        ("three-course cycle", test_three_cycle),
        ("no prerequisites", test_no_prerequisites),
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
      "Trace the diamond: DFS from 0 visits 1, then 3, then... which node does it meet twice, and is that node still being explored?",
      "A node visited through an earlier, finished branch is not a cycle — only a node still on the current recursion stack is.",
      "Minimal fix: use three states — on-stack vs finished — and only report a cycle when you reach a node that is on the stack.",
    ],
  },
  quiz: [
    {
      question: "In course schedule, what does a cycle in the prerequisite graph mean?",
      options: [
        "The courses are too hard",
        "A set of courses each require another in the set, so none can start",
        "Two courses share a prerequisite",
        "There are more courses than prerequisites",
      ],
      answer: 1,
      explain: "A cycle is a circular dependency: every course in the cycle waits on another course in the cycle, so no course in it can ever be taken first.",
    },
    {
      question: "In Kahn's algorithm, when does a course become free to take?",
      options: [
        "When it has no neighbours",
        "When its indegree drops to 0",
        "When all its neighbours are taken",
        "When it is added to the queue",
      ],
      answer: 1,
      explain: "Indegree counts remaining prerequisites. Each taken prerequisite decrements it; at 0, nothing blocks the course and it joins the queue.",
    },
    {
      question: "How does Kahn's algorithm detect a cycle?",
      options: [
        "It throws an exception",
        "The queue becomes empty before all courses are taken",
        "It finds a node with indegree greater than 1",
        "It revisits a node",
      ],
      answer: 1,
      explain: "If courses remain but the queue is empty, every remaining course still has an unmet prerequisite — they form a cycle and can never be freed.",
    },
    {
      question: "Why does the one-visited-set DFS wrongly report a cycle on a diamond?",
      options: [
        "Because the diamond has too many edges",
        "Because a node finished through one branch is still marked visited when reached through another",
        "Because the DFS starts from the wrong node",
        "Because diamonds are always cyclic",
      ],
      answer: 1,
      explain: "A shared prerequisite is visited once and finished; reaching it again via a second path is not a cycle. Only a node still on the recursion stack signals one.",
    },
    {
      question: "What is the time complexity of Kahn's algorithm?",
      options: ["O(V)", "O(E)", "O(V + E)", "O(V x E)"],
      answer: 2,
      explain: "Each node enters the queue once and each edge is used once to decrement an indegree, so the total is O(V + E).",
    },
  ],
};
