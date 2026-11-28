import type { DayContent } from "../types";

/**
 * Interview Day 22 — Binary search trees: validate, insert, kth smallest.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of five bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday22: DayContent = {
  day: 22,
  phase: 2,
  kind: "content",
  title: "Binary search trees: validate, insert, kth smallest",
  concept: "Validate a BST",
  minutes: 80,
  sections: [
    {
      heading: "The BST rule is about the whole subtree",
      text: `A binary search tree adds one rule to a binary tree: for every node, everything in its left subtree is smaller than the node, and everything in its right subtree is larger. The key words are *everything* and *subtree* — not just the immediate children.

That distinction is where the classic bug lives. A tree can satisfy the rule at every parent-child pair and still not be a BST. Put a 6 in the right subtree of a 3 that sits under a 5: the 6 is larger than its parent 3, but it is in the left subtree of 5, so it breaks the rule for 5. A check that only compares each node with its children passes that tree. A real validation must carry the allowed range down the tree.

The clean way: validate with a low and high bound. The root may be anything. Its left child must be below the root's value; its right child above it. Each level tightens the bounds, and a node is valid only if it sits strictly inside its range.`,
      examples: [
        {
          title: "A tree that fools the parent-only check",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

#       5
#      / \
#     3   8
#      \
#       6   <- larger than its parent 3, but it sits
#              in the LEFT subtree of 5. Not a BST.
bad = TreeNode(5,
               TreeNode(3, None, TreeNode(6)),
               TreeNode(8))

# Parent-only check: 3 < 5 ok, 6 > 3 ok, 8 > 5 ok -> says valid. Wrong.
def parent_only(node):
    if not node:
        return True
    if node.left and not node.left.val < node.val:
        return False
    if node.right and not node.right.val > node.val:
        return False
    return parent_only(node.left) and parent_only(node.right)

print(parent_only(bad))`,
          expectedOutput: "True",
        },
      ],
    },
    {
      heading: "Validate with bounds that tighten as you go",
      text: `Pass each node the range it is allowed to live in: \`low < node.val < high\`. Start with low and high as negative and positive infinity. When you go left, the node's value becomes the new high bound. When you go right, it becomes the new low bound. If a node ever falls outside its range, the tree is not a BST.

This is O(n) time — every node is visited once — and O(h) space for the recursion, where h is the height. Duplicates are rejected by the strict inequality: a value equal to an ancestor is outside the open interval, so a tree with duplicate values is not a valid BST under the usual definition.

An alternative check is to run an inorder traversal and confirm the result is strictly increasing. That works and is easy to remember, but it costs O(n) extra space for the list, while the bounds version is O(h). In an interview, mention both and write the bounds version.`,
      examples: [
        {
          title: "Bounds validation",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def is_valid_bst(root):
    def check(node, low, high):
        if not node:
            return True
        if not (low < node.val < high):
            return False
        return (check(node.left, low, node.val)
                and check(node.right, node.val, high))
    return check(root, float("-inf"), float("inf"))

bad = TreeNode(5,
               TreeNode(3, None, TreeNode(6)),
               TreeNode(8))
good = TreeNode(5,
                TreeNode(3, TreeNode(2), TreeNode(4)),
                TreeNode(8, TreeNode(6), TreeNode(9)))
print(is_valid_bst(bad))
print(is_valid_bst(good))
print(is_valid_bst(None))`,
          expectedOutput: "False\nTrue\nTrue",
        },
        {
          title: "Inorder must be strictly increasing",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def inorder(root):
    if not root:
        return []
    return inorder(root.left) + [root.val] + inorder(root.right)

good = TreeNode(5,
                TreeNode(3, TreeNode(2), TreeNode(4)),
                TreeNode(8, TreeNode(6), TreeNode(9)))
values = inorder(good)
print(values)
print(all(values[i] < values[i + 1] for i in range(len(values) - 1)))`,
          expectedOutput: "[2, 3, 4, 5, 6, 8, 9]\nTrue",
        },
      ],
    },
    {
      heading: "Insert and kth smallest ride on the same order",
      text: `Insert walks down the tree comparing values: go left while the new value is smaller, right while it is larger, and attach it where a child is missing. The walk is O(h), which is O(log n) on a balanced tree and O(n) on a degenerate one. That is why real BSTs are balanced — an unbalanced BST is a linked list with extra steps.

Kth smallest is inorder with a counter. Walk inorder, count nodes as you visit them, and return the value when the count hits k. You can stop early instead of traversing the whole tree — the counter version below returns as soon as it finds the kth value, which matters when k is small and the tree is large.

> Why it matters in production: BSTs are the shape behind ordered maps, database indexes and sorted sets. Validation is the interview version of "is this index still consistent after a bad write?" — a question that shows up in real systems work.`,
      examples: [
        {
          title: "Insert, then kth smallest",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def insert(root, val):
    if not root:
        return TreeNode(val)
    if val < root.val:
        root.left = insert(root.left, val)
    else:
        root.right = insert(root.right, val)
    return root

def kth_smallest(root, k):
    count = 0
    answer = None
    def walk(node):
        nonlocal count, answer
        if not node or answer is not None:
            return
        walk(node.left)
        count += 1
        if count == k:
            answer = node.val
            return
        walk(node.right)
    walk(root)
    return answer

root = None
for v in [5, 3, 8, 2, 4, 6, 9]:
    root = insert(root, v)
print(kth_smallest(root, 1))
print(kth_smallest(root, 4))
print(kth_smallest(root, 7))`,
          expectedOutput: "2\n5\n9",
        },
      ],
    },
  ],
  challenge: {
    title: "Validate a BST",
    prompt: `Implement \`is_valid_bst(root)\`. Return \`True\` only if the tree is a valid binary search tree: every value in a node's left subtree is smaller than the node, and every value in its right subtree is larger. The tests define \`TreeNode\` for you, so do not redefine it; just write the function. An empty tree is valid. Duplicates make a tree invalid.`,
    starter: String.raw`def is_valid_bst(root):
    """Return True if root is a valid binary search tree, else False.
    Check the whole subtree, not just the immediate children."""
    raise NotImplementedError("is_valid_bst is not implemented yet")
`,
    solution: String.raw`def is_valid_bst(root):
    """Return True if root is a valid binary search tree, else False.
    Check the whole subtree, not just the immediate children."""
    def check(node, low, high):
        if not node:
            return True
        if not (low < node.val < high):
            return False
        return (check(node.left, low, node.val)
                and check(node.right, node.val, high))
    return check(root, float("-inf"), float("inf"))
`,
    tests: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def test_valid():
    root = TreeNode(5,
                    TreeNode(3, TreeNode(2), TreeNode(4)),
                    TreeNode(8, TreeNode(6), TreeNode(9)))
    assert is_valid_bst(root) is True


def test_empty():
    assert is_valid_bst(None) is True


def test_single():
    assert is_valid_bst(TreeNode(7)) is True


def test_deep_violation():
    # 6 is larger than its parent 3, but sits in 5's left subtree.
    root = TreeNode(5,
                    TreeNode(3, None, TreeNode(6)),
                    TreeNode(8))
    assert is_valid_bst(root) is False


def test_deep_violation_right():
    # 4 is smaller than its parent 7, but sits in 5's right subtree.
    root = TreeNode(5,
                    TreeNode(3),
                    TreeNode(7, TreeNode(4), TreeNode(9)))
    assert is_valid_bst(root) is False


def test_duplicate():
    root = TreeNode(5, TreeNode(3), TreeNode(5))
    assert is_valid_bst(root) is False


def test_left_skewed_valid():
    root = TreeNode(3, TreeNode(2, TreeNode(1)))
    assert is_valid_bst(root) is True


def test_swapped_children():
    root = TreeNode(5, TreeNode(8), TreeNode(3))
    assert is_valid_bst(root) is False


def _run_tests():
    tests = [
        ("valid BST", test_valid),
        ("empty tree is valid", test_empty),
        ("single node", test_single),
        ("deep violation on the left", test_deep_violation),
        ("deep violation on the right", test_deep_violation_right),
        ("duplicate value", test_duplicate),
        ("left-skewed valid BST", test_left_skewed_valid),
        ("swapped children", test_swapped_children),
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
      "A node is only valid if it sits inside a range set by its ancestors, not just next to its parent.",
      "Pass a low and high bound down the recursion: going left, the node's value becomes the new high; going right, the new low.",
      "Minimal fix: check low < node.val < high at each node, recurse left with (low, node.val) and right with (node.val, high), starting from (-inf, +inf).",
    ],
  },
  bugHunt: {
    title: "The BST check that only looks at the parent",
    prompt: `This validator passes every tree where each node is ordered against its immediate children — and accepts trees that are not BSTs at all. The tests below pin down the behaviour. Find the bug and fix it.`,
    starter: String.raw`def is_valid_bst(root):
    if not root:
        return True
    if root.left and not root.left.val < root.val:
        return False
    if root.right and not root.right.val > root.val:
        return False
    return is_valid_bst(root.left) and is_valid_bst(root.right)
`,
    solution: String.raw`def is_valid_bst(root):
    def check(node, low, high):
        if not node:
            return True
        if not (low < node.val < high):
            return False
        return (check(node.left, low, node.val)
                and check(node.right, node.val, high))
    return check(root, float("-inf"), float("inf"))
`,
    tests: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def test_valid():
    root = TreeNode(5,
                    TreeNode(3, TreeNode(2), TreeNode(4)),
                    TreeNode(8, TreeNode(6), TreeNode(9)))
    assert is_valid_bst(root) is True


def test_deep_violation_left():
    root = TreeNode(5,
                    TreeNode(3, None, TreeNode(6)),
                    TreeNode(8))
    assert is_valid_bst(root) is False


def test_deep_violation_right():
    root = TreeNode(5,
                    TreeNode(3),
                    TreeNode(7, TreeNode(4), TreeNode(9)))
    assert is_valid_bst(root) is False


def test_swapped_children():
    root = TreeNode(5, TreeNode(8), TreeNode(3))
    assert is_valid_bst(root) is False


def test_empty():
    assert is_valid_bst(None) is True


def _run_tests():
    tests = [
        ("valid BST", test_valid),
        ("deep violation on the left", test_deep_violation_left),
        ("deep violation on the right", test_deep_violation_right),
        ("swapped children", test_swapped_children),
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
      "Trace the deep-violation tree: every parent-child pair is ordered, so what rule is the 6 actually breaking?",
      "The rule binds a node to ALL of its ancestors, not just its parent.",
      "Minimal fix: carry a (low, high) range down the recursion and check low < node.val < high at each node.",
    ],
  },
  quiz: [
    {
      question: "Why is a parent-only check not enough to validate a BST?",
      options: [
        "It is too slow",
        "A value can be ordered against its parent but violate an ancestor's range",
        "It fails on empty trees",
        "It cannot handle duplicate values",
      ],
      answer: 1,
      explain: "A node in the left subtree of 5 must be below 5 no matter how deep it sits. A parent-only check never sees that constraint, so a 6 under a 3 under a 5 slips through.",
    },
    {
      question: "In the bounds version, what range does the left child of a node with value v inherit?",
      options: [
        "(low, v)",
        "(v, high)",
        "(low, high)",
        "(v, v)",
      ],
      answer: 0,
      explain: "Going left keeps the old low bound and tightens the high bound to v: the left child must be above low and below v.",
    },
    {
      question: "What is the time complexity of validating a BST with n nodes?",
      options: ["O(log n)", "O(n)", "O(n log n)", "O(n²)"],
      answer: 1,
      explain: "Every node is visited exactly once, so validation is O(n) time and O(h) space for the recursion.",
    },
    {
      question: "How do you find the kth smallest value in a BST?",
      options: [
        "Preorder traversal, take the kth value",
        "Inorder traversal, take the kth value",
        "Level-order traversal, take the kth value",
        "Postorder traversal, take the kth value",
      ],
      answer: 1,
      explain: "Inorder visits a BST in sorted order, so the kth node visited is the kth smallest value.",
    },
    {
      question: "A BST with duplicate values — is it valid under the strict definition?",
      options: [
        "Yes, duplicates are always allowed",
        "No — the strict low < val < high range rejects equal values",
        "Yes, but only on the left side",
        "Only if the duplicates are leaves",
      ],
      answer: 1,
      explain: "The standard definition uses strict inequalities, so a value equal to an ancestor falls outside the open interval and the tree is invalid.",
    },
  ],
};
