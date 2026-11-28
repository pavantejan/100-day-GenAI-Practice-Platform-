import type { DayContent } from "../types";

/**
 * Interview Day 24 — BFS: level order and shortest path.
 * Verified: the reference solution passes all tests, the buggy version
 * fails three of five bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday24: DayContent = {
  day: 24,
  phase: 2,
  kind: "content",
  title: "BFS: level order and shortest path",
  concept: "Level-order traversal",
  minutes: 80,
  sections: [
    {
      heading: "BFS visits level by level",
      text: `Breadth-first search explores a tree or graph in layers: the root first, then all nodes one step away, then all nodes two steps away, and so on. The data structure that makes that happen is a queue — first in, first out. Push the root, then repeatedly take from the front, visit it, and push its children at the back.

Level-order traversal is BFS on a tree, grouped by depth: the result is a list of lists, one list per level. The trick for grouping is to snapshot the queue size at the start of each level. That size is exactly the number of nodes in the current level, so a \`for\` loop over that many pops processes one whole level before moving to the next.

BFS is O(n) time and O(n) space — the queue can hold a whole level, which on a wide tree is most of the nodes. Compare with DFS, which is O(h) space: BFS trades memory for the level-by-level order.`,
      examples: [
        {
          title: "Level order with a queue",
          code: String.raw`from collections import deque

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def level_order(root):
    if not root:
        return []
    result = []
    queue = deque([root])
    while queue:
        level_size = len(queue)
        level = []
        for _ in range(level_size):
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        result.append(level)
    return result

root = TreeNode(4,
                TreeNode(2, TreeNode(1), TreeNode(3)),
                TreeNode(6, None, TreeNode(7)))
print(level_order(root))`,
          expectedOutput: "[[4], [2, 6], [1, 3, 7]]",
        },
      ],
    },
    {
      heading: "Why BFS gives the shortest path",
      text: `On an unweighted graph — every edge costs the same — the first time BFS reaches a node, it has arrived by the shortest possible route. That is the whole reason BFS exists: it expands outward in rings of equal distance, so no shorter path can be hiding in a later ring.

That makes BFS the answer to "shortest path in an unweighted graph", "minimum steps to reach a target" and "how many hops away is X". The moment weights appear, BFS stops being correct and Dijkstra takes over — Day 30.

Two details matter. First, mark a node visited when you *enqueue* it, not when you pop it — otherwise the same node can be queued many times through different neighbours. Second, track distance alongside the node: either store (node, distance) pairs in the queue, or count levels the same way level order does, one level per step.`,
      examples: [
        {
          title: "Shortest path in an unweighted graph",
          code: String.raw`from collections import deque

# Undirected graph as an adjacency list.
graph = {
    "A": ["B", "C"],
    "B": ["A", "D", "E"],
    "C": ["A", "F"],
    "D": ["B"],
    "E": ["B", "F"],
    "F": ["C", "E"],
}

def shortest_path(graph, start, goal):
    queue = deque([(start, 0)])
    visited = {start}
    while queue:
        node, dist = queue.popleft()
        if node == goal:
            return dist
        for nxt in graph[node]:
            if nxt not in visited:
                visited.add(nxt)
                queue.append((nxt, dist + 1))
    return -1

print(shortest_path(graph, "A", "F"))
print(shortest_path(graph, "A", "D"))
print(shortest_path(graph, "D", "C"))`,
          expectedOutput: "2\n2\n3",
        },
        {
          title: "Mark visited when you enqueue",
          code: String.raw`from collections import deque

# A diamond: A connects to B and C, both connect to D.
# If D is marked visited only when popped, it gets queued twice.
graph = {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": []}
queue = deque(["A"])
visited = {"A"}
order = []
while queue:
    node = queue.popleft()
    order.append(node)
    for nxt in graph[node]:
        if nxt not in visited:
            visited.add(nxt)
            queue.append(nxt)
print(order)`,
          expectedOutput: "['A', 'B', 'C', 'D']",
        },
      ],
    },
    {
      heading: "BFS vs DFS: which one, when",
      text: `BFS and DFS both visit every node, but they answer different questions. BFS is for distance: shortest path, nearest node, level-by-level processing. DFS is for shape: does a path exist, how many connected pieces, what lives in this branch. Day 25 uses DFS for islands precisely because the question is "what is connected to what", not "how far away is it".

In production, BFS shows up in friend suggestions ("people two hops away"), crawl depth limits, and network broadcast. DFS shows up in dependency resolution, maze solving and anything that needs to explore one branch fully before backtracking. The interview check is simple: if the problem says "shortest" and the edges are unweighted, say BFS before you write a line.

> A note on the queue: use \`collections.deque\` and \`popleft()\`. A plain list with \`pop(0)\` is O(n) per pop and turns an O(n) algorithm into O(n²) — an easy thing for an interviewer to spot.`,
      examples: [
        {
          title: "Same tree, BFS order vs DFS order",
          code: String.raw`from collections import deque

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

root = TreeNode(4,
                TreeNode(2, TreeNode(1), TreeNode(3)),
                TreeNode(6, None, TreeNode(7)))

queue = deque([root])
bfs = []
while queue:
    node = queue.popleft()
    bfs.append(node.val)
    if node.left:
        queue.append(node.left)
    if node.right:
        queue.append(node.right)
print("BFS:", bfs)

stack = [root]
dfs = []
while stack:
    node = stack.pop()
    dfs.append(node.val)
    if node.right:
        stack.append(node.right)
    if node.left:
        stack.append(node.left)
print("DFS preorder:", dfs)`,
          expectedOutput: "BFS: [4, 2, 6, 1, 3, 7]\nDFS preorder: [4, 2, 1, 3, 6, 7]",
        },
      ],
    },
  ],
  challenge: {
    title: "Level-order traversal",
    prompt: `Implement \`level_order(root)\`. Return the node values grouped by depth: a list of lists, one inner list per level, left to right within each level. An empty tree returns \`[]\`. Use a queue (\`collections.deque\`). The tests define \`TreeNode\` for you, so do not redefine it; just write the function.`,
    starter: String.raw`from collections import deque


def level_order(root):
    """Return the values of the tree level by level, as a list of
    lists, left to right within each level."""
    raise NotImplementedError("level_order is not implemented yet")
`,
    solution: String.raw`from collections import deque


def level_order(root):
    """Return the values of the tree level by level, as a list of
    lists, left to right within each level."""
    if not root:
        return []
    result = []
    queue = deque([root])
    while queue:
        level_size = len(queue)
        level = []
        for _ in range(level_size):
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        result.append(level)
    return result
`,
    tests: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def test_balanced():
    root = TreeNode(4,
                    TreeNode(2, TreeNode(1), TreeNode(3)),
                    TreeNode(6, None, TreeNode(7)))
    assert level_order(root) == [[4], [2, 6], [1, 3, 7]]


def test_empty():
    assert level_order(None) == []


def test_single():
    assert level_order(TreeNode(9)) == [[9]]


def test_left_skewed():
    root = TreeNode(3, TreeNode(2, TreeNode(1)))
    assert level_order(root) == [[3], [2], [1]]


def test_full_tree():
    root = TreeNode(1,
                    TreeNode(2, TreeNode(4), TreeNode(5)),
                    TreeNode(3, TreeNode(6), TreeNode(7)))
    assert level_order(root) == [[1], [2, 3], [4, 5, 6, 7]]


def test_ragged():
    root = TreeNode(1,
                    TreeNode(2, None, TreeNode(5)),
                    TreeNode(3))
    assert level_order(root) == [[1], [2, 3], [5]]


def _run_tests():
    tests = [
        ("balanced tree", test_balanced),
        ("empty tree", test_empty),
        ("single node", test_single),
        ("left-skewed tree", test_left_skewed),
        ("full tree", test_full_tree),
        ("ragged tree", test_ragged),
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
      "A queue gives level-by-level order: pop from the front, push children at the back.",
      "Snapshot len(queue) before processing a level — that is how many nodes belong to this level.",
      "Minimal fix: while queue: level_size = len(queue); pop level_size nodes, collect their values, enqueue their children; append the level.",
    ],
  },
  bugHunt: {
    title: "The level order that comes out depth-first",
    prompt: `This traversal visits every node and returns the right values — but grouped into the wrong levels, because it pops from the wrong end of the queue. The tests below pin down the behaviour. Find the bug and fix it.`,
    starter: String.raw`from collections import deque


def level_order(root):
    if not root:
        return []
    result = []
    queue = deque([root])
    while queue:
        level_size = len(queue)
        level = []
        for _ in range(level_size):
            node = queue.pop()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        result.append(level)
    return result
`,
    solution: String.raw`from collections import deque


def level_order(root):
    if not root:
        return []
    result = []
    queue = deque([root])
    while queue:
        level_size = len(queue)
        level = []
        for _ in range(level_size):
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        result.append(level)
    return result
`,
    tests: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def test_balanced():
    root = TreeNode(4,
                    TreeNode(2, TreeNode(1), TreeNode(3)),
                    TreeNode(6, None, TreeNode(7)))
    assert level_order(root) == [[4], [2, 6], [1, 3, 7]]


def test_single():
    assert level_order(TreeNode(9)) == [[9]]


def test_left_skewed():
    root = TreeNode(3, TreeNode(2, TreeNode(1)))
    assert level_order(root) == [[3], [2], [1]]


def test_full_tree():
    root = TreeNode(1,
                    TreeNode(2, TreeNode(4), TreeNode(5)),
                    TreeNode(3, TreeNode(6), TreeNode(7)))
    assert level_order(root) == [[1], [2, 3], [4, 5, 6, 7]]


def test_empty():
    assert level_order(None) == []


def _run_tests():
    tests = [
        ("balanced tree", test_balanced),
        ("single node", test_single),
        ("left-skewed tree", test_left_skewed),
        ("full tree", test_full_tree),
        ("empty tree", test_empty),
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
      "Trace the balanced tree: after the root, which node comes out of the queue first?",
      "A queue is FIFO — the node that has waited longest must come out first. Popping from the end turns it into a stack.",
      "Minimal fix: replace queue.pop() with queue.popleft().",
    ],
  },
  quiz: [
    {
      question: "What data structure does BFS use, and why?",
      options: [
        "A stack, because depth-first is faster",
        "A queue, because FIFO order visits nodes level by level",
        "A hash map, because lookups are O(1)",
        "A heap, because the smallest node comes first",
      ],
      answer: 1,
      explain: "A queue is first-in, first-out: nodes discovered first are processed first, so all nodes at distance d are visited before any node at distance d + 1.",
    },
    {
      question: "How do you split BFS output into one list per level?",
      options: [
        "Count the total nodes first",
        "Snapshot len(queue) at the start of each level and pop that many nodes",
        "Sort the output by depth afterwards",
        "Use a separate queue per level",
      ],
      answer: 1,
      explain: "When a level starts, the queue holds exactly that level's nodes. Popping that many gives one complete level before the next level's nodes are touched.",
    },
    {
      question: "When should you mark a node visited in BFS?",
      options: [
        "When you pop it from the queue",
        "When you enqueue it",
        "After the whole search finishes",
        "Only for the start node",
      ],
      answer: 1,
      explain: "Marking on enqueue prevents the same node being added many times through different neighbours. Marking on pop lets duplicates pile up in the queue.",
    },
    {
      question: "BFS finds the shortest path only when the graph is...",
      options: [
        "A tree",
        "Directed",
        "Unweighted — every edge costs the same",
        "Fully connected",
      ],
      answer: 2,
      explain: "BFS expands in rings of equal edge count. With different edge weights, the first arrival is not necessarily the cheapest — that needs Dijkstra.",
    },
    {
      question: "What is the space complexity of BFS on a tree with n nodes?",
      options: ["O(1)", "O(log n)", "O(h) where h is the height", "O(n) — the queue can hold a whole level"],
      answer: 3,
      explain: "The queue can hold an entire level at once, and the widest level of a tree can contain O(n) nodes.",
    },
  ],
};
