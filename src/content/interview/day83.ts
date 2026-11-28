import type { DayContent } from "../types";

export const iday83: DayContent = {
  day: 83,
  phase: 5,
  kind: "content",
  title: "Mixed revision: trees and graphs, timed",
  concept: "3 problems, 30 minutes",
  minutes: 80,
  sections: [
    {
      heading: "Trees and graphs: say the traversal first",
      text: `Every tree and graph problem starts with the same decision: which traversal, and why. Depth-first goes deep and is natural for recursion — depth, paths, validation. Breadth-first goes level by level and is natural for shortest paths and level order.

Today's three problems use all three shapes: depth of a tree, level order of a tree, and validating a binary search tree. Before you code each one, say the traversal out loud. If you start coding before you have named it, you will write a traversal that almost works and debug it for ten minutes.

Same timed rules: 30 minutes, three problems, timer on. Trees are drawn on paper in real interviews — sketch the small example first, then code it.`,
      examples: [
        {
          title: "Name the traversal first",
          code: String.raw`print("max depth        -> DFS, recursion")
print("level order      -> BFS, queue")
print("validate BST     -> DFS with low/high bounds")
print("shortest path    -> BFS, queue")`,
          expectedOutput: "max depth        -> DFS, recursion\nlevel order      -> BFS, queue\nvalidate BST     -> DFS with low/high bounds\nshortest path    -> BFS, queue",
        },
      ],
    },
    {
      heading: "Problem 1 and 2: depth and level order",
      text: `Maximum depth is the simplest tree recursion: the depth of a tree is one plus the deeper of its two subtrees, and an empty tree has depth zero. That is the whole function. If your version is longer than four lines, you are overcomplicating it.

Level order is breadth-first with a queue. Process one level at a time: take the current queue size, pop that many nodes, record their values, and push their children. The level size snapshot is the trick — without it, nodes from different levels mix together in one list.

Both are warm-ups for the third problem. If either takes more than eight minutes, your tree basics need another drill day before the mocks.`,
      examples: [
        {
          title: "Max depth and level order",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def max_depth(root):
    if root is None:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))

def level_order(root):
    if root is None:
        return []
    from collections import deque
    queue = deque([root])
    out = []
    while queue:
        level = []
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        out.append(level)
    return out

root = TreeNode(3, TreeNode(9), TreeNode(20, TreeNode(15), TreeNode(7)))
print(max_depth(root))
print(level_order(root))`,
          expectedOutput: "3\n[[3], [9, 20], [15, 7]]",
        },
      ],
    },
    {
      heading: "Problem 3: validating a BST needs bounds",
      text: `A binary search tree is valid when every node sits between a low bound and a high bound inherited from its ancestors — not just between its parent and itself. Checking only the parent is the classic mistake: a node can be bigger than its parent and still break a rule set by its grandparent.

Pass the bounds down the recursion. A left child inherits the same low bound and takes the parent's value as its high bound. A right child takes the parent's value as its low bound. A node is valid when low is less than its value is less than high, and both subtrees are valid.

Say the bounds out loud while you trace the example. Interviewers listen for exactly that sentence.`,
      examples: [
        {
          title: "Validate a BST with bounds",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def is_valid_bst(root, low=None, high=None):
    if root is None:
        return True
    if low is not None and root.val <= low:
        return False
    if high is not None and root.val >= high:
        return False
    return is_valid_bst(root.left, low, root.val) and is_valid_bst(root.right, root.val, high)

print(is_valid_bst(TreeNode(2, TreeNode(1), TreeNode(3))))
print(is_valid_bst(TreeNode(5, TreeNode(1), TreeNode(4, TreeNode(3), TreeNode(6)))))`,
          expectedOutput: "True\nFalse",
        },
      ],
    },
  ],
  challenge: {
    title: "Timed set: tree depth, level order, BST validation",
    prompt: `Three functions, 30 minutes total. The TreeNode class is given. Implement max_depth(root) (longest root-to-leaf path, 0 for an empty tree), level_order(root) (values level by level as a list of lists), and is_valid_bst(root) (True when the tree is a valid binary search tree).`,
    starter: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def max_depth(root):
    """Longest root-to-leaf path; 0 for an empty tree."""
    raise NotImplementedError("max_depth is not implemented yet")


def level_order(root):
    """Values level by level, as a list of lists."""
    raise NotImplementedError("level_order is not implemented yet")


def is_valid_bst(root):
    """True when root is a valid binary search tree."""
    raise NotImplementedError("is_valid_bst is not implemented yet")
`,
    solution: String.raw`from collections import deque


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def max_depth(root):
    """Longest root-to-leaf path; 0 for an empty tree."""
    if root is None:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))


def level_order(root):
    """Values level by level, as a list of lists."""
    if root is None:
        return []
    queue = deque([root])
    out = []
    while queue:
        level = []
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        out.append(level)
    return out


def _valid(root, low, high):
    if root is None:
        return True
    if low is not None and root.val <= low:
        return False
    if high is not None and root.val >= high:
        return False
    return _valid(root.left, low, root.val) and _valid(root.right, root.val, high)


def is_valid_bst(root):
    """True when root is a valid binary search tree."""
    return _valid(root, None, None)
`,
    tests: String.raw`def test_depth_classic():
    assert max_depth(TreeNode(3, TreeNode(9), TreeNode(20, TreeNode(15), TreeNode(7)))) == 3

def test_depth_empty():
    assert max_depth(None) == 0

def test_level_order():
    assert level_order(TreeNode(3, TreeNode(9), TreeNode(20, TreeNode(15), TreeNode(7)))) == [[3], [9, 20], [15, 7]]

def test_level_order_empty():
    assert level_order(None) == []

def test_bst_valid():
    assert is_valid_bst(TreeNode(2, TreeNode(1), TreeNode(3))) is True

def test_bst_invalid_grandchild():
    assert is_valid_bst(TreeNode(5, TreeNode(1), TreeNode(4, TreeNode(3), TreeNode(6)))) is False


def _run_tests():
    tests = [
        ("depth classic", test_depth_classic),
        ("depth empty", test_depth_empty),
        ("level order", test_level_order),
        ("level order empty", test_level_order_empty),
        ("bst valid", test_bst_valid),
        ("bst invalid grandchild", test_bst_invalid_grandchild),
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
      "Depth: 1 plus the deeper subtree; empty tree is 0.",
      "Level order: snapshot the queue size before each level so levels do not mix.",
      "BST: pass low and high bounds down; a node must sit strictly between them.",
    ],
  },
  bugHunt: {
    title: "The tree depth that only looks left",
    prompt: `This max_depth passes balanced trees but returns the wrong depth on right-heavy trees. The tests below pin down the behaviour. Find the bug and fix it — one subtree is ignored.`,
    starter: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def max_depth(root):
    if root is None:
        return 0
    return 1 + max_depth(root.left)
`,
    solution: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def max_depth(root):
    if root is None:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))
`,
    tests: String.raw`def test_right_heavy():
    assert max_depth(TreeNode(1, None, TreeNode(2, None, TreeNode(3)))) == 3

def test_balanced():
    assert max_depth(TreeNode(3, TreeNode(9), TreeNode(20, TreeNode(15), TreeNode(7)))) == 3

def test_single():
    assert max_depth(TreeNode(1)) == 1


def _run_tests():
    tests = [
        ("right heavy", test_right_heavy),
        ("balanced", test_balanced),
        ("single", test_single),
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
      "Which tree shape passes and which fails — what is different about them?",
      "Depth is one plus the deeper side. This version only ever looks at one side.",
      "Minimal fix: return 1 + max(max_depth(root.left), max_depth(root.right)).",
    ],
  },
  quiz: [
    {
      question: "Maximum depth of an empty tree is what?",
      options: [
        "1",
        "0",
        "-1",
        "It raises an error",
      ],
      answer: 1,
      explain: "The base case is depth zero for None; every real node adds one above it.",
    },
    {
      question: "In level order, why snapshot the queue size before each level?",
      options: [
        "To save memory",
        "So nodes from different levels do not mix in one list",
        "To make it faster",
        "Queues require it",
      ],
      answer: 1,
      explain: "The queue grows as children are added; the snapshot marks exactly which nodes belong to this level.",
    },
    {
      question: "Why does BST validation need bounds from ancestors, not just the parent?",
      options: [
        "Parents are unreliable",
        "A node can pass its parent check and still break a grandparent rule",
        "Bounds make it faster",
        "Recursion requires bounds",
      ],
      answer: 1,
      explain: "The classic trap: a right grandchild of 5 can be greater than its parent 4 yet still less than 5 is false — it must be greater than 5.",
    },
    {
      question: "Breadth-first search is the natural choice for what?",
      options: [
        "Tree depth",
        "Shortest path in an unweighted graph",
        "Validating a BST",
        "Sorting a list",
      ],
      answer: 1,
      explain: "BFS expands level by level, so the first time it reaches a node is by the shortest path.",
    },
    {
      question: "A right-heavy tree with depth 3 has what shape?",
      options: [
        "Each node has only a right child",
        "Each node has two children",
        "It is a single node",
        "It is perfectly balanced",
      ],
      answer: 0,
      explain: "Right-heavy means the longest path runs down right children only.",
    },
  ],
};
