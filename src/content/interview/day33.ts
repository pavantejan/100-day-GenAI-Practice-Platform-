import type { DayContent } from "../types";

/**
 * Interview Day 33 — Tree DP: house robber on a tree.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of five bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday33: DayContent = {
  day: 33,
  phase: 2,
  kind: "content",
  title: "Tree DP: house robber on a tree",
  concept: "House robber III",
  minutes: 80,
  sections: [
    {
      heading: "House robber, from a line to a tree",
      text: `House robber I (Day 42's neighbour) is a line of houses: rob a house and you cannot rob its neighbours. The DP keeps two numbers per house — the best total if you rob this house, and the best if you skip it — and the answer is the max of the two at the end.

House robber III moves the same problem onto a binary tree. Rob a node and you cannot rob its children; skip it and each child is free to be robbed or skipped independently. The constraint is still "no two adjacent nodes", but adjacency is now parent-child instead of left-right.

The structure of the solution is the same two-number DP, computed bottom-up: for each node, return a pair \` (rob, skip) \` — the best total for the subtree rooted at this node if you rob this node, and the best if you skip it. The parent combines the children's pairs, and the answer for the whole tree is \`max(rob, skip)\` at the root.`,
      examples: [
        {
          title: "House robber on a line, the warm-up",
          code: String.raw`def rob_line(nums):
    rob, skip = 0, 0
    for value in nums:
        rob, skip = skip + value, max(rob, skip)
    return max(rob, skip)

print(rob_line([2, 7, 9, 3, 1]))
print(rob_line([1, 2, 3, 1]))`,
          expectedOutput: "12\n4",
        },
      ],
    },
    {
      heading: "Two numbers per node: rob it, or skip it",
      text: `For a tree node, the pair is defined by the children's pairs. If you rob this node, you take its value plus the *skip* value of each child — the children cannot be robbed, so each contributes its best skip total. If you skip this node, each child contributes the better of its two numbers, \`max(rob, skip)\`, because the child is free to choose.

That is the whole recurrence:

- \`rob = node.val + left.skip + right.skip\`
- \`skip = max(left.rob, left.skip) + max(right.rob, right.skip)\`

The recursion returns the pair upward, and the answer is \`max(rob, skip)\` at the root. Time is O(n) — each node is visited once — and space is O(h) for the recursion. This is the same "return a pair, combine at the parent" shape as the diameter problem on Day 23, with values instead of depths.`,
      examples: [
        {
          title: "Robber III: the pair DP",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def rob(root):
    def helper(node):
        if not node:
            return (0, 0)  # (rob this node, skip this node)
        left_rob, left_skip = helper(node.left)
        right_rob, right_skip = helper(node.right)
        take = node.val + left_skip + right_skip
        leave = max(left_rob, left_skip) + max(right_rob, right_skip)
        return (take, leave)
    return max(helper(root))

#       3
#      / \
#     2   3
#      \   \
#       3   1
root = TreeNode(3,
                TreeNode(2, None, TreeNode(3)),
                TreeNode(3, None, TreeNode(1)))
print(rob(root))`,
          expectedOutput: "7",
        },
        {
          title: "Skipping the root can pay more",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def rob(root):
    def helper(node):
        if not node:
            return (0, 0)
        left_rob, left_skip = helper(node.left)
        right_rob, right_skip = helper(node.right)
        take = node.val + left_skip + right_skip
        leave = max(left_rob, left_skip) + max(right_rob, right_skip)
        return (take, leave)
    return max(helper(root))

#       3
#      / \
#     4   5
#    / \   \
#   1   3   1
root = TreeNode(3,
                TreeNode(4, TreeNode(1), TreeNode(3)),
                TreeNode(5, None, TreeNode(1)))
print(rob(root))  # 4 + 5 = 9 beats robbing the root (3 + 1 + 3 + 1 = 8)`,
          expectedOutput: "9",
        },
      ],
    },
    {
      heading: "Why the greedy version fails",
      text: `The tempting shortcut is greedy: rob the root, then rob the grandchildren, and repeat. It fails because the choice at each node is not local — robbing a node blocks its children, but skipping it frees *both* children, and the children's subtrees have their own trade-offs. A child with a huge value can outweigh the parent; a parent with a huge value can outweigh both children. Only the pair DP weighs both options at every node.

The same lesson generalises: whenever a decision at a node constrains its children, return the best result for each choice the parent might need. That is the tree-DP pattern, and it reappears in maximum path sum (Day 49), tree DP in Phase 3, and every "pick nodes with a constraint" problem.

> Why it matters in production: this is resource allocation under conflicts — scheduling jobs that cannot overlap, placing sensors that interfere with neighbours, selecting features with mutual exclusion. The pair DP is the shape of "best with this constraint on, best with it off".`,
      examples: [
        {
          title: "Greedy fails: the root is not worth it",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def rob_greedy(root):
    # Rob the root, then the grandchildren. Wrong in general.
    if not root:
        return 0
    take = root.val
    for child in (root.left, root.right):
        if child:
            for grand in (child.left, child.right):
                take += rob_greedy(grand)
    return take

def rob(root):
    def helper(node):
        if not node:
            return (0, 0)
        lr, ls = helper(node.left)
        rr, rs = helper(node.right)
        return (node.val + ls + rs, max(lr, ls) + max(rr, rs))
    return max(helper(root))

# Root 1, children 100 and 100: greedy takes 1, optimal takes 200.
root = TreeNode(1, TreeNode(100), TreeNode(100))
print("greedy:", rob_greedy(root))
print("optimal:", rob(root))`,
          expectedOutput: "greedy: 1\noptimal: 200",
        },
      ],
    },
  ],
  challenge: {
    title: "House robber III",
    prompt: `Implement \`rob(root)\`. Each node holds money; robbing a node means you cannot rob its direct children. Return the maximum money you can rob from the tree. Use the pair DP: for each node return \` (best if robbed, best if skipped) \`. The tests define \`TreeNode\` for you, so do not redefine it; just write the function. An empty tree yields 0.`,
    starter: String.raw`def rob(root):
    """Return the maximum money that can be robbed from the tree.
    Robbing a node forbids robbing its direct children."""
    raise NotImplementedError("rob is not implemented yet")
`,
    solution: String.raw`def rob(root):
    """Return the maximum money that can be robbed from the tree.
    Robbing a node forbids robbing its direct children."""
    def helper(node):
        if not node:
            return (0, 0)
        left_rob, left_skip = helper(node.left)
        right_rob, right_skip = helper(node.right)
        take = node.val + left_skip + right_skip
        leave = max(left_rob, left_skip) + max(right_rob, right_skip)
        return (take, leave)

    return max(helper(root))
`,
    tests: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def test_classic():
    root = TreeNode(3,
                    TreeNode(2, None, TreeNode(3)),
                    TreeNode(3, None, TreeNode(1)))
    assert rob(root) == 7


def test_skip_root():
    root = TreeNode(3,
                    TreeNode(4, TreeNode(1), TreeNode(3)),
                    TreeNode(5, None, TreeNode(1)))
    assert rob(root) == 9


def test_empty():
    assert rob(None) == 0


def test_single():
    assert rob(TreeNode(10)) == 10


def test_children_beat_root():
    root = TreeNode(1, TreeNode(100), TreeNode(100))
    assert rob(root) == 200


def test_chain():
    # 5 - 1 - 5 - 1: rob the two 5s.
    root = TreeNode(5, TreeNode(1, TreeNode(5, TreeNode(1))))
    assert rob(root) == 10


def test_all_equal():
    root = TreeNode(2,
                    TreeNode(2, TreeNode(2), TreeNode(2)),
                    TreeNode(2, TreeNode(2), TreeNode(2)))
    # Root + 4 grandchildren = 2 + 8 = 10 beats 6 children-level nodes.
    assert rob(root) == 10


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("skipping the root wins", test_skip_root),
        ("empty tree", test_empty),
        ("single node", test_single),
        ("children beat the root", test_children_beat_root),
        ("chain", test_chain),
        ("all equal values", test_all_equal),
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
      "For each node, compute two numbers: the best total if you rob this node, and the best if you skip it.",
      "Robbing a node takes its value plus each child's skip value; skipping it takes the max of each child's two values.",
      "Minimal fix: helper returns (node.val + left_skip + right_skip, max(left) + max(right)); the answer is max(helper(root)).",
    ],
  },
  bugHunt: {
    title: "The robber that robs parent and child together",
    prompt: `This robber's "take" total adds the children's *rob* values instead of their *skip* values — it counts money from a node and its children at the same time, which the rules forbid. The tests below pin down the behaviour. Find the bug and fix it.`,
    starter: String.raw`def rob(root):
    def helper(node):
        if not node:
            return (0, 0)
        left_rob, left_skip = helper(node.left)
        right_rob, right_skip = helper(node.right)
        take = node.val + left_rob + right_rob
        leave = max(left_rob, left_skip) + max(right_rob, right_skip)
        return (take, leave)

    return max(helper(root))
`,
    solution: String.raw`def rob(root):
    def helper(node):
        if not node:
            return (0, 0)
        left_rob, left_skip = helper(node.left)
        right_rob, right_skip = helper(node.right)
        take = node.val + left_skip + right_skip
        leave = max(left_rob, left_skip) + max(right_rob, right_skip)
        return (take, leave)

    return max(helper(root))
`,
    tests: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def test_classic():
    root = TreeNode(3,
                    TreeNode(2, None, TreeNode(3)),
                    TreeNode(3, None, TreeNode(1)))
    assert rob(root) == 7


def test_skip_root():
    root = TreeNode(3,
                    TreeNode(4, TreeNode(1), TreeNode(3)),
                    TreeNode(5, None, TreeNode(1)))
    assert rob(root) == 9


def test_children_beat_root():
    root = TreeNode(1, TreeNode(100), TreeNode(100))
    assert rob(root) == 200


def test_single():
    assert rob(TreeNode(10)) == 10


def test_empty():
    assert rob(None) == 0


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("skipping the root wins", test_skip_root),
        ("children beat the root", test_children_beat_root),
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
      "Trace the children-beat-root test: the buggy take at the root is 1 + 100 + 100 — what rule does that break?",
      "Robbing a node forbids robbing its children, so the take total must use the children's skip values, not their rob values.",
      "Minimal fix: change take to node.val + left_skip + right_skip.",
    ],
  },
  quiz: [
    {
      question: "In the pair DP, what does the 'rob' value of a node represent?",
      options: [
        "The money in the node's subtree",
        "The best total for the subtree if this node IS robbed",
        "The best total for the subtree if this node is skipped",
        "The value of the node itself",
      ],
      answer: 1,
      explain: "The pair is (best if robbed, best if skipped). The rob value includes the node's own value plus the children's skip values.",
    },
    {
      question: "Why does robbing a node add the children's SKIP values, not their ROB values?",
      options: [
        "Because the children are worth less",
        "Because robbing a node forbids robbing its direct children",
        "Because the skip values are always larger",
        "Because the children have no money",
      ],
      answer: 1,
      explain: "The rule is no two adjacent nodes. Robbing the parent blocks both children, so each child contributes only its best skip total.",
    },
    {
      question: "What does the 'skip' value of a node equal?",
      options: [
        "0",
        "The sum of the children's rob values",
        "max(left rob, left skip) + max(right rob, right skip)",
        "The node's value plus the children's values",
      ],
      answer: 2,
      explain: "Skipping a node frees each child to choose its own better option, so each child contributes the max of its two numbers.",
    },
    {
      question: "What is the time complexity of the pair DP on a tree with n nodes?",
      options: ["O(log n)", "O(n)", "O(n²)", "O(2^n)"],
      answer: 1,
      explain: "Each node is visited once and does O(1) work combining its children's pairs, so the total is O(n).",
    },
    {
      question: "Why does the greedy 'rob the root, then the grandchildren' strategy fail?",
      options: [
        "It is too slow",
        "The choice at each node is not local — a child with a huge value can outweigh the parent",
        "It cannot handle empty trees",
        "It visits nodes in the wrong order",
      ],
      answer: 1,
      explain: "Greedy commits to robbing the root without comparing it against the children's best totals. When the children are worth far more, skipping the root wins.",
    },
  ],
};
