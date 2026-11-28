import type { DayContent } from "../types";

/**
 * Interview Day 49 — DP on trees: maximum path sum.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of four bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday49: DayContent = {
  day: 49,
  phase: 3,
  kind: "content",
  title: "DP on trees: maximum path sum",
  concept: "Maximum path sum in a tree",
  minutes: 80,
  sections: [
    {
      heading: "Two values per node: the gain, and the best",
      text: `Maximum path sum asks for the largest sum of any path in a binary tree, where a path is any sequence of connected nodes — it does not have to pass through the root, and it does not have to reach a leaf. For \`[-10, 9, 20, null, null, 15, 7]\` the answer is 42: the path \`15 → 20 → 7\`.

Each node returns one value to its parent: the best gain from a path that starts at this node and goes down one side only — \`node.val + max(left_gain, right_gain, 0)\`. That is the value a parent can use, because a path through the parent can only continue down one side of this node. But the best path overall might pass through this node using both sides: \`left_gain + node.val + right_gain\`. So each node computes two things: the gain it returns upward, and the best through-path it has seen, tracked in a running maximum.

> Why it matters in an interview: "return one thing, track another" is the tree-DP pattern. House robber III from Day 33 was the same shape — a pair of values per node. If you can say which value goes up and which value is tracked, the code writes itself.`,
      examples: [
        {
          title: "Maximum path sum, small tree",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def max_path_sum(root):
    best = [float("-inf")]

    def gain(node):
        if node is None:
            return 0
        left = max(gain(node.left), 0)
        right = max(gain(node.right), 0)
        best[0] = max(best[0], left + node.val + right)
        return node.val + max(left, right)

    gain(root)
    return best[0]

print(max_path_sum(TreeNode(1, TreeNode(2), TreeNode(3))))
print(max_path_sum(TreeNode(-3)))`,
          expectedOutput: "6\n-3",
        },
      ],
    },
    {
      heading: "Negative branches are dropped, not carried",
      text: `The \`max(..., 0)\` on each side is doing real work. A path that goes down into a negative subtree is worse than not going down at all — a path is allowed to stop at the current node. So a negative gain is clamped to 0 before it is used, in both the through-path and the returned gain.

That is also why the running best starts at negative infinity rather than 0. If every node is negative, the answer is the least negative single node — a path of one node — and starting the best at 0 would wrongly report 0 for an all-negative tree. The single node \`[-3]\` has answer -3, and the code must say so.

The recursion visits each node once, so the time is O(n) and the space is O(height) for the call stack — O(n) in the worst case of a skewed tree.`,
      examples: [
        {
          title: "The classic tree, traced",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


# [-10, 9, 20, null, null, 15, 7]
# Best path is 15 -> 20 -> 7 = 42. It never touches the root.
root = TreeNode(-10, TreeNode(9), TreeNode(20, TreeNode(15), TreeNode(7)))
print("left gain at root:", 9)
print("right gain at root:", 20 + 15)
print("best through 20:", 15 + 20 + 7)`,
          expectedOutput: "left gain at root: 9\nright gain at root: 35\nbest through 20: 42",
        },
      ],
    },
    {
      heading: "The same shape solves the tree family",
      text: `Diameter of a binary tree (Day 23) is the same code with a different combine: the gain is the longest downward path in edges, and the best through-path is \`left_height + right_height\`. House robber III returns a pair — rob this node vs skip it — instead of one gain. The pattern is always: recurse, combine the children's answers at this node, return one value upward, track the best anywhere.

When you see a tree problem asking for "the best path anywhere in the tree", reach for this shape before anything else. The interview check is whether you keep the two values separate — the gain that goes up, and the best that is tracked. Merging them, or forgetting the clamp to 0, is how the answer goes wrong.`,
      examples: [
        {
          title: "Diameter is the same shape",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def diameter(root):
    best = [0]

    def height(node):
        if node is None:
            return 0
        left = height(node.left)
        right = height(node.right)
        best[0] = max(best[0], left + right)
        return 1 + max(left, right)

    height(root)
    return best[0]

# 1 -> 2 -> 3 chain, plus a leaf: diameter 3 edges.
root = TreeNode(1, TreeNode(2, TreeNode(3)), TreeNode(4))
print(diameter(root))`,
          expectedOutput: "3",
        },
      ],
    },
  ],
  challenge: {
    title: "Maximum path sum in a tree",
    prompt: `Implement \`max_path_sum(root)\`. \`root\` is a TreeNode with \`val\`, \`left\` and \`right\` (or None for an empty tree, which scores 0 — but a non-empty tree always has a path, even if all values are negative). Return the largest sum of any path between any two nodes.`,
    starter: String.raw`def max_path_sum(root):
    """Return the maximum path sum in the binary tree."""
    raise NotImplementedError("max_path_sum is not implemented yet")
`,
    solution: String.raw`def max_path_sum(root):
    """Return the maximum path sum in the binary tree."""
    if root is None:
        return 0
    best = [float("-inf")]

    def gain(node):
        if node is None:
            return 0
        left = max(gain(node.left), 0)
        right = max(gain(node.right), 0)
        best[0] = max(best[0], left + node.val + right)
        return node.val + max(left, right)

    gain(root)
    return best[0]
`,
    tests: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def build(values):
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0])
    queue = [root]
    i = 1
    while queue and i < len(values):
        node = queue.pop(0)
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        i += 1
        if i < len(values) and values[i] is not None:
            node.right = TreeNode(values[i])
            queue.append(node.right)
        i += 1
    return root


def test_small():
    assert max_path_sum(build([1, 2, 3])) == 6


def test_classic():
    assert max_path_sum(build([-10, 9, 20, None, None, 15, 7])) == 42


def test_all_negative():
    assert max_path_sum(build([-3])) == -3


def test_negative_child():
    assert max_path_sum(build([2, -1])) == 2


def test_mixed():
    assert max_path_sum(build([1, -2, 3])) == 4


def _run_tests():
    tests = [
        ("small tree", test_small),
        ("classic tree", test_classic),
        ("all negative", test_all_negative),
        ("negative child", test_negative_child),
        ("mixed signs", test_mixed),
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
      "Each node returns the best downward gain to its parent, and tracks the best path passing through itself.",
      "A negative gain is worse than stopping: clamp each side with max(gain, 0). Start the running best at negative infinity.",
      "Minimal fix: gain(node) returns node.val + max(left, right) with left/right clamped at 0; best = max(best, left + node.val + right). Return best after one traversal.",
    ],
  },
  bugHunt: {
    title: "The path sum that carries negative branches",
    prompt: `This maximum path sum forgets to clamp negative gains to 0, so a negative subtree drags down every path above it. The tests below pin down the behaviour. Find the bug and fix it — the gains need a floor of 0.`,
    starter: String.raw`def max_path_sum(root):
    if root is None:
        return 0
    best = [float("-inf")]

    def gain(node):
        if node is None:
            return 0
        left = gain(node.left)
        right = gain(node.right)
        best[0] = max(best[0], left + node.val + right)
        return node.val + max(left, right)

    gain(root)
    return best[0]
`,
    solution: String.raw`def max_path_sum(root):
    if root is None:
        return 0
    best = [float("-inf")]

    def gain(node):
        if node is None:
            return 0
        left = max(gain(node.left), 0)
        right = max(gain(node.right), 0)
        best[0] = max(best[0], left + node.val + right)
        return node.val + max(left, right)

    gain(root)
    return best[0]
`,
    tests: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def build(values):
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0])
    queue = [root]
    i = 1
    while queue and i < len(values):
        node = queue.pop(0)
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        i += 1
        if i < len(values) and values[i] is not None:
            node.right = TreeNode(values[i])
            queue.append(node.right)
        i += 1
    return root


def test_small():
    assert max_path_sum(build([1, 2, 3])) == 6


def test_classic():
    assert max_path_sum(build([-10, 9, 20, None, None, 15, 7])) == 42


def test_negative_child():
    assert max_path_sum(build([2, -1])) == 2


def test_mixed():
    assert max_path_sum(build([1, -2, 3])) == 4


def _run_tests():
    tests = [
        ("small tree", test_small),
        ("classic tree", test_classic),
        ("negative child", test_negative_child),
        ("mixed signs", test_mixed),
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
      "Trace it on [2, -1]: what gain does the -1 node return, and what does the root do with it?",
      "A path is allowed to stop at a node — going down into a negative subtree is never better than stopping.",
      "Minimal fix: clamp both sides with max(gain(...), 0) before using them.",
    ],
  },
  quiz: [
    {
      question: "In maximum path sum, what does a node return to its parent?",
      options: [
        "The best path anywhere in its subtree",
        "The best downward gain starting at this node, going down one side only",
        "The sum of its whole subtree",
        "The best path through the node using both sides",
      ],
      answer: 1,
      explain: "A path through the parent can only continue down one side of this node, so the returned gain uses one side. The two-sided path is tracked separately in the running best.",
    },
    {
      question: "Why is each side clamped with max(gain, 0)?",
      options: [
        "To avoid an infinite loop",
        "A negative subtree is worse than stopping the path at the current node",
        "To keep the numbers positive",
        "To make the recursion terminate",
      ],
      answer: 1,
      explain: "A path may end anywhere, so extending into a negative branch only makes it worse — clamping to 0 means 'don't go that way'.",
    },
    {
      question: "Why does the running best start at negative infinity, not 0?",
      options: [
        "It is faster",
        "An all-negative tree's answer is the least negative single node, and 0 would be wrong",
        "Infinity is the default for floats",
        "The tree might be empty",
      ],
      answer: 1,
      explain: "If every value is negative, the best path is one node with the largest (least negative) value. Starting at 0 would report a path that does not exist.",
    },
    {
      question: "What is the maximum path sum of [-10, 9, 20, null, null, 15, 7]?",
      options: ["34", "42", "35", "24"],
      answer: 1,
      explain: "The best path is 15 -> 20 -> 7 = 42. It passes through 20, not through the root.",
    },
    {
      question: "Which other tree problem uses the same 'return one value, track another' shape?",
      options: [
        "Level-order traversal",
        "Diameter of a binary tree",
        "Validating a BST",
        "Serialising a tree",
      ],
      answer: 1,
      explain: "Diameter returns the height upward and tracks the best through-path (left height + right height) — the same two-value pattern.",
    },
  ],
};
