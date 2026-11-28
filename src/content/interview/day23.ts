import type { DayContent } from "../types";

/**
 * Interview Day 23 — Tree recursion: depth, diameter, path sums.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of five bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday23: DayContent = {
  day: 23,
  phase: 2,
  kind: "content",
  title: "Tree recursion: depth, diameter, path sums",
  concept: "Diameter of a binary tree",
  minutes: 80,
  sections: [
    {
      heading: "Depth is the height of a subtree",
      text: `The depth (or height) of a node is the longest path from that node down to a leaf, counted in edges. A leaf has depth 0; an empty subtree has depth -1, which makes the arithmetic come out clean. The recursion is one line: \`depth(node) = 1 + max(depth(left), depth(right))\`.

Maximum depth of a whole tree is the classic first tree-recursion problem, and it is worth writing once by hand before moving on. Every later tree problem — diameter, path sums, balanced checks — is the same shape: recurse into both children, combine the two answers, and return something upward.

Note the counting convention before you write anything. Some definitions count nodes, some count edges. They differ by exactly one, and mixing them up is the most common off-by-one in tree problems. This track counts edges for diameter, matching the standard interview definition.`,
      examples: [
        {
          title: "Maximum depth, edges counted",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def max_depth(root):
    if not root:
        return -1  # empty subtree: -1 edges, so a leaf is 0
    return 1 + max(max_depth(root.left), max_depth(root.right))

#       4
#      / \
#     2   6
#    /     \
#   1       7
root = TreeNode(4,
                TreeNode(2, TreeNode(1)),
                TreeNode(6, None, TreeNode(7)))
print(max_depth(root))
print(max_depth(None))
print(max_depth(TreeNode(9)))`,
          expectedOutput: "2\n-1\n0",
        },
      ],
    },
    {
      heading: "Diameter: the longest path, wherever it lives",
      text: `The diameter of a tree is the longest path between any two nodes, counted in edges. The trick is that the longest path does not have to pass through the root. It can live entirely inside the left subtree, or entirely inside the right one — or it can pass through a node, joining its deepest left path to its deepest right path.

So the recursion has two jobs at once. The value it *returns* upward is the depth of the subtree: \`1 + max(left_depth, right_depth)\`. The value it *tracks* on the side is the best diameter seen so far: at every node, the path through that node is \`left_depth + right_depth + 2\`, and the running best is the maximum of those over all nodes.

That is the pattern to name in an interview: return one thing, track another. The same shape solves maximum path sum (return the best downward path, track the best path through the node) and the balanced-tree check (return the height, track whether any subtree is unbalanced).`,
      examples: [
        {
          title: "Diameter: return depth, track the best path",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def diameter(root):
    best = 0
    def depth(node):
        nonlocal best
        if not node:
            return -1
        left = depth(node.left)
        right = depth(node.right)
        best = max(best, left + right + 2)
        return 1 + max(left, right)
    depth(root)
    return best

# Diameter lives in the left subtree: 0 - 1 - 2 - 4 - 5 is 4 edges,
# while any path through the root is only 3.
root = TreeNode(9,
                TreeNode(2,
                         TreeNode(1, TreeNode(0), TreeNode(7)),
                         TreeNode(4, TreeNode(5), TreeNode(6))),
                None)
print(diameter(root))
print(diameter(TreeNode(7)))`,
          expectedOutput: "4\n0",
        },
        {
          title: "Path through the root can be the longest",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def diameter(root):
    best = 0
    def depth(node):
        nonlocal best
        if not node:
            return -1
        left = depth(node.left)
        right = depth(node.right)
        best = max(best, left + right + 2)
        return 1 + max(left, right)
    depth(root)
    return best

# Longest path: 1 - 2 - 4 - 6 - 7, four edges through the root.
root = TreeNode(4,
                TreeNode(2, TreeNode(1), TreeNode(3)),
                TreeNode(6, None, TreeNode(7)))
print(diameter(root))`,
          expectedOutput: "4",
        },
      ],
    },
    {
      heading: "Path sums: same shape, a target instead of a max",
      text: `Path-sum problems keep the same recursion and change the question. "Does a root-to-leaf path sum to a target?" recurses down, subtracting the node's value from the target, and checks at each leaf whether the target hit zero. "How many paths sum to a target?" is harder — paths can start anywhere, so the standard answer is a prefix-sum hash map walked down the tree, the same trick as subarray sums on Day 1, applied along each root-to-leaf path.

The production angle: tree recursion is how parsers, JSON walkers, org charts and file systems are traversed. Depth, diameter and path sums are the interview-sized versions of "how deep is this nesting", "what is the longest chain" and "does this branch add up". When the recursion returns one thing and tracks another, say so — interviewers recognise the pattern and will follow you to the harder variants.`,
      examples: [
        {
          title: "Does a root-to-leaf path sum to the target?",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def has_path_sum(root, target):
    if not root:
        return False
    if not root.left and not root.right:
        return root.val == target
    rest = target - root.val
    return (has_path_sum(root.left, rest)
            or has_path_sum(root.right, rest))

#       5
#      / \
#     4   8
#    /   / \
#   11  13  4
root = TreeNode(5,
                TreeNode(4, TreeNode(11)),
                TreeNode(8, TreeNode(13), TreeNode(4)))
print(has_path_sum(root, 20))  # 5 + 4 + 11
print(has_path_sum(root, 26))  # 5 + 8 + 13
print(has_path_sum(root, 99))`,
          expectedOutput: "True\nTrue\nFalse",
        },
      ],
    },
  ],
  challenge: {
    title: "Diameter of a binary tree",
    prompt: `Implement \`diameter_of_binary_tree(root)\`. Return the length of the longest path between any two nodes, counted in EDGES. An empty tree and a single node both have diameter 0. The longest path may pass through the root or live entirely inside one subtree. The tests define \`TreeNode\` for you, so do not redefine it; just write the function.`,
    starter: String.raw`def diameter_of_binary_tree(root):
    """Return the diameter of the tree: the longest path between any
    two nodes, counted in edges."""
    raise NotImplementedError("diameter_of_binary_tree is not implemented yet")
`,
    solution: String.raw`def diameter_of_binary_tree(root):
    """Return the diameter of the tree: the longest path between any
    two nodes, counted in edges."""
    best = 0

    def depth(node):
        nonlocal best
        if not node:
            return -1
        left = depth(node.left)
        right = depth(node.right)
        best = max(best, left + right + 2)
        return 1 + max(left, right)

    depth(root)
    return best
`,
    tests: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def test_empty():
    assert diameter_of_binary_tree(None) == 0


def test_single():
    assert diameter_of_binary_tree(TreeNode(1)) == 0


def test_through_root():
    root = TreeNode(4,
                    TreeNode(2, TreeNode(1), TreeNode(3)),
                    TreeNode(6, None, TreeNode(7)))
    assert diameter_of_binary_tree(root) == 4


def test_in_subtree():
    # Longest path lives in the left subtree: 0 - 1 - 2 - 4 - 5.
    root = TreeNode(9,
                    TreeNode(2,
                             TreeNode(1, TreeNode(0), TreeNode(7)),
                             TreeNode(4, TreeNode(5), TreeNode(6))),
                    None)
    assert diameter_of_binary_tree(root) == 4


def test_skewed():
    root = TreeNode(1, TreeNode(2, TreeNode(3, TreeNode(4))))
    assert diameter_of_binary_tree(root) == 3


def test_two_nodes():
    assert diameter_of_binary_tree(TreeNode(1, TreeNode(2))) == 1


def test_full_tree():
    root = TreeNode(1,
                    TreeNode(2, TreeNode(4), TreeNode(5)),
                    TreeNode(3, TreeNode(6), TreeNode(7)))
    assert diameter_of_binary_tree(root) == 4


def _run_tests():
    tests = [
        ("empty tree", test_empty),
        ("single node", test_single),
        ("diameter through the root", test_through_root),
        ("diameter inside a subtree", test_in_subtree),
        ("skewed tree", test_skewed),
        ("two nodes", test_two_nodes),
        ("full tree", test_full_tree),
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
      "The diameter through a node is its left depth plus its right depth plus 2 (counted in edges).",
      "One recursion must do two jobs: return the subtree depth upward, and update a running best diameter.",
      "Minimal fix: depth returns -1 for None, else 1 + max(left, right); at each node update best = max(best, left + right + 2).",
    ],
  },
  bugHunt: {
    title: "The diameter that only looks at the root",
    prompt: `This diameter function is correct when the longest path passes through the root — and wrong everywhere else. The tests below pin down the behaviour. Find the bug and fix it.`,
    starter: String.raw`def diameter_of_binary_tree(root):
    def depth(node):
        if not node:
            return -1
        return 1 + max(depth(node.left), depth(node.right))

    if not root:
        return 0
    return depth(root.left) + depth(root.right) + 2
`,
    solution: String.raw`def diameter_of_binary_tree(root):
    best = 0

    def depth(node):
        nonlocal best
        if not node:
            return -1
        left = depth(node.left)
        right = depth(node.right)
        best = max(best, left + right + 2)
        return 1 + max(left, right)

    depth(root)
    return best
`,
    tests: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def test_through_root():
    root = TreeNode(4,
                    TreeNode(2, TreeNode(1), TreeNode(3)),
                    TreeNode(6, None, TreeNode(7)))
    assert diameter_of_binary_tree(root) == 4


def test_in_subtree():
    root = TreeNode(9,
                    TreeNode(2,
                             TreeNode(1, TreeNode(0), TreeNode(7)),
                             TreeNode(4, TreeNode(5), TreeNode(6))),
                    None)
    assert diameter_of_binary_tree(root) == 4


def test_skewed():
    root = TreeNode(1, TreeNode(2, TreeNode(3, TreeNode(4))))
    assert diameter_of_binary_tree(root) == 3


def test_single():
    assert diameter_of_binary_tree(TreeNode(1)) == 0


def test_empty():
    assert diameter_of_binary_tree(None) == 0


def _run_tests():
    tests = [
        ("diameter through the root", test_through_root),
        ("diameter inside a subtree", test_in_subtree),
        ("skewed tree", test_skewed),
        ("single node", test_single),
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
      "Trace the subtree test: the longest path never touches the root, so what does the function measure there?",
      "The diameter must be considered at EVERY node, not just the root — the best path through any node is a candidate.",
      "Minimal fix: track a running best inside the depth recursion, updating it with left + right + 2 at each node.",
    ],
  },
  quiz: [
    {
      question: "In the diameter solution, what does the depth recursion return upward?",
      options: [
        "The diameter of the subtree",
        "The depth of the subtree (longest downward path in edges)",
        "The number of nodes in the subtree",
        "The longest path through the current node",
      ],
      answer: 1,
      explain: "The recursion returns the subtree depth so the parent can use it. The diameter is tracked separately in a running best variable.",
    },
    {
      question: "Why does the depth function return -1 for an empty subtree?",
      options: [
        "To signal an error",
        "So that a leaf node has depth 0 when you add 1",
        "To make the recursion terminate",
        "Because empty trees have negative diameter",
      ],
      answer: 1,
      explain: "Depth is counted in edges. A leaf's depth is 1 + max(-1, -1) = 0, which only works if the empty child returns -1.",
    },
    {
      question: "What is the diameter of a single-node tree, counted in edges?",
      options: ["-1", "0", "1", "2"],
      answer: 1,
      explain: "There is only one node, so the longest path between two nodes has no edges at all — diameter 0.",
    },
    {
      question: "What is the time complexity of the diameter algorithm?",
      options: ["O(log n)", "O(n)", "O(n log n)", "O(n²)"],
      answer: 1,
      explain: "Each node is visited once by the depth recursion, with O(1) work per node, so the whole pass is O(n).",
    },
    {
      question: "Which of these uses the same 'return one thing, track another' pattern as diameter?",
      options: [
        "Validating a BST with bounds",
        "Maximum path sum in a tree",
        "Level-order traversal",
        "Inserting into a BST",
      ],
      answer: 1,
      explain: "Maximum path sum returns the best downward path and tracks the best path through each node — exactly the diameter shape with values added instead of edges counted.",
    },
  ],
};
