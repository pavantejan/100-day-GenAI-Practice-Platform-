import type { DayContent } from "../types";

/**
 * Interview Day 21 — Trees: traversals, recursive and iterative.
 * Verified: the reference solution passes all tests, the buggy version
 * fails three of five bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday21: DayContent = {
  day: 21,
  phase: 2,
  kind: "content",
  title: "Trees: traversals, recursive and iterative",
  concept: "Inorder traversal without recursion",
  minutes: 80,
  sections: [
    {
      heading: "A tree is nodes with left and right pointers",
      text: `A binary tree is made of nodes. Each node holds a value and two pointers, \`left\` and \`right\`, either of which may be \`None\`. The top node is the root; nodes with no children are leaves. Almost every tree problem is a traversal plus one extra idea, so the traversal itself has to be automatic.

The three classic orders differ only in when the node itself is visited. Preorder visits the node, then left, then right. Inorder visits left, then the node, then right — which reads a binary search tree out in sorted order. Postorder visits left, then right, then the node — which is how you delete or summarise a tree bottom-up.

In Python the node is a tiny class, and the tests build trees from it. The functions you write take the root and return a list of values.`,
      examples: [
        {
          title: "Build a tree, print it",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

#       4
#      / \
#     2   6
#    / \   \
#   1   3   7
root = TreeNode(4,
                TreeNode(2, TreeNode(1), TreeNode(3)),
                TreeNode(6, None, TreeNode(7)))
print(root.val, root.left.val, root.right.val)
print(root.left.left.val, root.right.right.val)`,
          expectedOutput: "4 2 6\n1 7",
        },
        {
          title: "Recursive inorder, the baseline",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def inorder(root):
    if not root:
        return []
    return inorder(root.left) + [root.val] + inorder(root.right)

root = TreeNode(4,
                TreeNode(2, TreeNode(1), TreeNode(3)),
                TreeNode(6, None, TreeNode(7)))
print(inorder(root))`,
          expectedOutput: "[1, 2, 3, 4, 6, 7]",
        },
      ],
    },
    {
      heading: "Iterative inorder: your own stack",
      text: `Recursion uses the call stack. The iterative version makes that stack explicit: a Python list you push nodes onto and pop from. The pattern is the same shape every time, so learn it once and reuse it.

Walk down the left edge, pushing every node you pass. When you hit \`None\`, pop the top node — that is the next inorder value — append it, and move to its right child. Then repeat: walk down the right child's left edge, pushing as you go.

The loop condition is \`while stack or node\`: either there are nodes waiting on the stack, or you are still walking down. The moment both are empty, the traversal is done. This is O(n) time and O(h) space, where h is the tree height — O(n) on a skewed tree, O(log n) on a balanced one.

> Why it matters in an interview: "without recursion" is the follow-up to every recursive traversal question. The interviewer is checking whether you understand what the call stack was doing for you.`,
      examples: [
        {
          title: "Iterative inorder with an explicit stack",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def inorder_iterative(root):
    result = []
    stack = []
    node = root
    while stack or node:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        result.append(node.val)
        node = node.right
    return result

root = TreeNode(4,
                TreeNode(2, TreeNode(1), TreeNode(3)),
                TreeNode(6, None, TreeNode(7)))
print(inorder_iterative(root))
print(inorder_iterative(None))`,
          expectedOutput: "[1, 2, 3, 4, 6, 7]\n[]",
        },
        {
          title: "Watch the stack move",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

root = TreeNode(2, TreeNode(1), TreeNode(3))
stack = []
node = root
while stack or node:
    while node:
        stack.append(node)
        node = node.left
    node = stack.pop()
    print("visit", node.val, "| stack now:", [n.val for n in stack])
    node = node.right`,
          expectedOutput: "visit 1 | stack now: [2]\nvisit 2 | stack now: []\nvisit 3 | stack now: []",
        },
      ],
    },
    {
      heading: "Same stack, different orders",
      text: `Preorder iterative is even simpler: push the root, then while the stack is non-empty, pop a node, visit it, and push its right child then its left child. Right goes first so left comes off the top first.

Postorder iterative is the awkward one. The clean trick is to do a modified preorder — visit node, then right, then left — and reverse the result at the end. That gives left, right, node, which is postorder. In an interview, say that trick out loud rather than wrestling with a two-stack version under pressure.

One more detail: a skewed tree makes the explicit stack grow to O(n), exactly like the call stack would. Iterative does not save space — it saves you from the recursion depth limit, which in Python defaults to 1000 frames. A tree 2000 nodes deep crashes the recursive version and runs fine iteratively.`,
      examples: [
        {
          title: "Preorder and postorder, iterative",
          code: String.raw`class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def preorder(root):
    if not root:
        return []
    result = []
    stack = [root]
    while stack:
        node = stack.pop()
        result.append(node.val)
        if node.right:
            stack.append(node.right)
        if node.left:
            stack.append(node.left)
    return result

def postorder(root):
    if not root:
        return []
    result = []
    stack = [root]
    while stack:
        node = stack.pop()
        result.append(node.val)
        if node.left:
            stack.append(node.left)
        if node.right:
            stack.append(node.right)
    return result[::-1]

root = TreeNode(4,
                TreeNode(2, TreeNode(1), TreeNode(3)),
                TreeNode(6, None, TreeNode(7)))
print(preorder(root))
print(postorder(root))`,
          expectedOutput: "[4, 2, 1, 3, 6, 7]\n[1, 3, 2, 7, 6, 4]",
        },
      ],
    },
  ],
  challenge: {
    title: "Inorder traversal without recursion",
    prompt: `Implement \`inorder_traversal(root)\` using an explicit stack — no recursion. Return the node values in inorder (left, node, right). The tests define \`TreeNode\` for you, so do not redefine it; just write the function. An empty tree returns \`[]\`.`,
    starter: String.raw`def inorder_traversal(root):
    """Return the inorder traversal of the tree as a list of values.
    Iterative only — use an explicit stack, no recursion."""
    raise NotImplementedError("inorder_traversal is not implemented yet")
`,
    solution: String.raw`def inorder_traversal(root):
    """Return the inorder traversal of the tree as a list of values.
    Iterative only — use an explicit stack, no recursion."""
    result = []
    stack = []
    node = root
    while stack or node:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        result.append(node.val)
        node = node.right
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
    assert inorder_traversal(root) == [1, 2, 3, 4, 6, 7]


def test_empty():
    assert inorder_traversal(None) == []


def test_single():
    assert inorder_traversal(TreeNode(9)) == [9]


def test_left_skewed():
    root = TreeNode(3, TreeNode(2, TreeNode(1)))
    assert inorder_traversal(root) == [1, 2, 3]


def test_right_skewed():
    root = TreeNode(1, None, TreeNode(2, None, TreeNode(3)))
    assert inorder_traversal(root) == [1, 2, 3]


def test_bst_sorted():
    root = TreeNode(5,
                    TreeNode(3, TreeNode(2), TreeNode(4)),
                    TreeNode(8, TreeNode(6), TreeNode(9)))
    assert inorder_traversal(root) == [2, 3, 4, 5, 6, 8, 9]


def _run_tests():
    tests = [
        ("balanced tree", test_balanced),
        ("empty tree", test_empty),
        ("single node", test_single),
        ("left-skewed tree", test_left_skewed),
        ("right-skewed tree", test_right_skewed),
        ("BST reads out sorted", test_bst_sorted),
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
      "Walk down the left edge pushing nodes; when you hit None, pop one, visit it, then go right.",
      "The loop runs while the stack is non-empty OR the current node is not None.",
      "Minimal fix: while stack or node: push left spine, then node = stack.pop(), append node.val, node = node.right.",
    ],
  },
  bugHunt: {
    title: "The traversal that never visits the right side",
    prompt: `This iterative inorder looks right and passes the left-skewed test, but it drops every right subtree. The tests below pin down the behaviour. Find the bug and fix it.`,
    starter: String.raw`def inorder_traversal(root):
    result = []
    stack = []
    node = root
    while stack or node:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        result.append(node.val)
        node = None
    return result
`,
    solution: String.raw`def inorder_traversal(root):
    result = []
    stack = []
    node = root
    while stack or node:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        result.append(node.val)
        node = node.right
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
    assert inorder_traversal(root) == [1, 2, 3, 4, 6, 7]


def test_left_skewed():
    root = TreeNode(3, TreeNode(2, TreeNode(1)))
    assert inorder_traversal(root) == [1, 2, 3]


def test_right_skewed():
    root = TreeNode(1, None, TreeNode(2, None, TreeNode(3)))
    assert inorder_traversal(root) == [1, 2, 3]


def test_single_right_child():
    root = TreeNode(5, None, TreeNode(8))
    assert inorder_traversal(root) == [5, 8]


def test_empty():
    assert inorder_traversal(None) == []


def _run_tests():
    tests = [
        ("balanced tree", test_balanced),
        ("left-skewed tree", test_left_skewed),
        ("right-skewed tree", test_right_skewed),
        ("single right child", test_single_right_child),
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
      "Trace it on a root with only a right child: after visiting the root, where does the loop go next?",
      "After popping and visiting a node, the traversal must continue into that node's right subtree.",
      "Minimal fix: replace the line that sets node to None with node = node.right.",
    ],
  },
  quiz: [
    {
      question: "What does inorder traversal print for a binary search tree?",
      options: [
        "The values in sorted order",
        "The values in insertion order",
        "The values level by level",
        "The values in reverse sorted order",
      ],
      answer: 0,
      explain: "Inorder visits left, then node, then right. In a BST every left descendant is smaller and every right descendant is larger, so the output is sorted.",
    },
    {
      question: "In the iterative inorder loop, what is the correct loop condition?",
      options: [
        "while stack:",
        "while node:",
        "while stack or node:",
        "while stack and node:",
      ],
      answer: 2,
      explain: "You must keep going while there are nodes waiting on the stack OR you are still walking down a branch. Either one alone stops too early.",
    },
    {
      question: "Why write inorder iteratively instead of recursively?",
      options: [
        "It is always faster",
        "It avoids Python's recursion depth limit on deep trees",
        "It uses less memory on balanced trees",
        "It visits nodes in a different order",
      ],
      answer: 1,
      explain: "The order and the asymptotic cost are the same. The win is that a tree deeper than ~1000 nodes crashes the recursive version but runs fine with an explicit stack.",
    },
    {
      question: "In iterative preorder, why is the right child pushed before the left child?",
      options: [
        "To keep the stack balanced",
        "Because a stack is LIFO, so the left child must be pushed last to be popped first",
        "To visit the right subtree first",
        "It does not matter; either order works",
      ],
      answer: 1,
      explain: "A stack pops the most recently pushed item. Pushing right first means left sits on top and is visited first, giving node-left-right order.",
    },
    {
      question: "What is the space complexity of iterative inorder on a balanced tree with n nodes?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      answer: 1,
      explain: "The stack holds at most one path from the root to a leaf, which is the tree height — O(log n) when balanced, O(n) when skewed.",
    },
  ],
};
