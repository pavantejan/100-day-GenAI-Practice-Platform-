import type { DayContent } from "../types";

/**
 * Interview Day 8 — Linked lists I: reversal and cycle detection.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of three bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday08: DayContent = {
  day: 8,
  phase: 1,
  kind: "content",
  title: "Linked lists I: reversal and cycles",
  concept: "Reversing a list, Floyd's cycle detection",
  minutes: 80,
  sections: [
    {
      heading: "A node is a value plus a next pointer",
      text: `A linked list is a chain of nodes. Each node holds a value and a pointer to the next node; the last node points to \`None\`. Unlike a Python list, there is no indexing — to reach the fifth node you walk four pointers. The trade-off is insertion and deletion: unhook one pointer and a node is gone, no shifting.

In interview code the node is a tiny class, and the tests build lists from it. The functions you write take the head node and return the head node. Everything else — printing, comparing — is test scaffolding.

> Why it matters in an interview: linked lists test pointer discipline. The bugs are always the same — losing a reference before you rewire it, or walking off the end. The fix is always the same too: save the next pointer first.`,
      examples: [
        {
          title: "Build a list, walk it",
          code: String.raw`class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

head = ListNode(1, ListNode(2, ListNode(3)))
node = head
while node:
    print(node.val, end=" -> ")
    node = node.next
print("None")`,
          expectedOutput: "1 -> 2 -> 3 -> None",
        },
      ],
    },
    {
      heading: "Reverse it with three pointers",
      text: `Reversing a list in place takes three pointers: \`prev\`, \`curr\`, and \`nxt\`. At each step, save \`curr.next\` first — that is the reference you are about to overwrite — then point \`curr.next\` at \`prev\`, then move both pointers one step forward.

The order matters. If you rewire \`curr.next\` before saving it, the rest of the list is unreachable and gone. Say the three steps out loud in an interview: save, rewire, advance. That is the whole algorithm.

The invariant: \`prev\` is the head of the reversed prefix, \`curr\` is the head of the unreversed remainder. When \`curr\` is \`None\`, \`prev\` is the new head.`,
      examples: [
        {
          title: "Reverse a list in place",
          code: String.raw`class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def reverse_list(head):
    prev = None
    curr = head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev

head = ListNode(1, ListNode(2, ListNode(3)))
node = reverse_list(head)
while node:
    print(node.val, end=" -> ")
    node = node.next
print("None")`,
          expectedOutput: "3 -> 2 -> 1 -> None",
        },
      ],
    },
    {
      heading: "Floyd: two pointers, different speeds",
      text: `Cycle detection uses the slow/fast pointer pair from Day 3 — but now fast moves *two* steps per round. If there is a cycle, fast laps slow and they meet; if there is no cycle, fast reaches \`None\` first.

Why they must meet: once both pointers are inside the cycle, fast closes the gap by one node per step. The gap is finite, so they meet within one lap. And the loop condition guards both moves: \`while fast and fast.next\` — fast moves two steps, so both must exist before it moves.`,
      examples: [
        {
          title: "Floyd's cycle detection",
          code: String.raw`class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False

a = ListNode(1, ListNode(2, ListNode(3)))
print(has_cycle(a))
b = ListNode(1, ListNode(2))
b.next.next = b  # cycle: 1 -> 2 -> 1 ...
print(has_cycle(b))`,
          expectedOutput: "False\nTrue",
        },
      ],
    },
  ],
  challenge: {
    title: "Reverse a linked list",
    prompt: `Implement \`reverse_list(head)\` and return the new head. Do it in place — O(1) extra space, one pass. The tests define \`ListNode\` for you, so do not redefine it; just write the function.`,
    starter: String.raw`def reverse_list(head):
    """Reverse the list starting at head, in place, and return
    the new head."""
    raise NotImplementedError("reverse_list is not implemented yet")
`,
    solution: String.raw`def reverse_list(head):
    """Reverse the list starting at head, in place, and return
    the new head."""
    prev = None
    curr = head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev
`,
    tests: String.raw`class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


def _to_list(head):
    out = []
    node = head
    while node:
        out.append(node.val)
        node = node.next
    return out


def _from_list(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head


def test_three():
    assert _to_list(reverse_list(_from_list([1, 2, 3]))) == [3, 2, 1]


def test_one():
    assert _to_list(reverse_list(_from_list([1]))) == [1]


def test_empty():
    assert reverse_list(None) is None


def test_five():
    assert _to_list(reverse_list(_from_list([1, 2, 3, 4, 5]))) == [5, 4, 3, 2, 1]


def _run_tests():
    tests = [
        ("three nodes", test_three),
        ("one node", test_one),
        ("empty list", test_empty),
        ("five nodes", test_five),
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
      "Three pointers: prev, curr, nxt. Save curr.next before you overwrite it.",
      "Each step: nxt = curr.next; curr.next = prev; prev = curr; curr = nxt.",
      "Minimal fix: while curr: nxt = curr.next; curr.next = prev; prev = curr; curr = nxt; return prev.",
    ],
  },
  bugHunt: {
    title: "The cycle detector that never catches up",
    prompt: `This Floyd cycle detector moves both pointers one step at a time — so fast never catches slow, and a cycle is missed. The tests below pin down the behaviour. Find the bug and fix it — one pointer must move faster.`,
    starter: String.raw`def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next
        if slow is fast:
            return True
    return False
`,
    solution: String.raw`def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False
`,
    tests: String.raw`class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


def test_no_cycle():
    head = ListNode(1, ListNode(2, ListNode(3)))
    assert has_cycle(head) is False


def test_cycle_at_head():
    head = ListNode(1, ListNode(2))
    head.next.next = head
    assert has_cycle(head) is True


def test_cycle_in_middle():
    a = ListNode(1)
    b = ListNode(2)
    c = ListNode(3)
    a.next = b
    b.next = c
    c.next = b
    assert has_cycle(a) is True


def test_empty():
    assert has_cycle(None) is False


def _run_tests():
    tests = [
        ("no cycle", test_no_cycle),
        ("cycle back to the head", test_cycle_at_head),
        ("cycle in the middle", test_cycle_in_middle),
        ("empty list", test_empty),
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
      "Both pointers move at the same speed, so the gap between them never changes.",
      "Fast must close the gap by one node per step — it has to move two steps.",
      "Minimal fix: fast = fast.next.next (the loop guard already makes that safe).",
    ],
  },
  quiz: [
    {
      question: "Why save curr.next before rewiring it in a reversal?",
      options: [
        "To make the code faster",
        "Otherwise the rest of the list becomes unreachable",
        "To avoid a cycle",
        "Python requires it",
      ],
      answer: 1,
      explain: "curr.next is the only reference to the rest of the list. Overwrite it first and the remaining nodes are lost.",
    },
    {
      question: "In Floyd's algorithm, why does fast move two steps?",
      options: [
        "To reach the end sooner",
        "So it closes the gap to slow by one node per step and must meet inside a cycle",
        "To skip duplicates",
        "Because slow moves backwards",
      ],
      answer: 1,
      explain: "Inside a cycle, fast gains one node per round on slow. The gap is finite, so they meet within one lap.",
    },
    {
      question: "What does `while fast and fast.next` guard?",
      options: [
        "That the list is not empty",
        "That fast can safely move two steps",
        "That slow is not None",
        "That there is no cycle",
      ],
      answer: 1,
      explain: "fast moves two steps (fast.next.next), so both fast and fast.next must exist before the move.",
    },
    {
      question: "Reversing a list of n nodes takes what time and extra space?",
      options: [
        "O(n) time, O(n) space",
        "O(n) time, O(1) space",
        "O(n²) time, O(1) space",
        "O(log n) time, O(1) space",
      ],
      answer: 1,
      explain: "One pass over n nodes, three pointers — O(n) time, O(1) extra space.",
    },
    {
      question: "Two pointers move at the same speed in a cycle. Do they meet?",
      options: [
        "Yes, after one lap",
        "No — the gap between them never changes",
        "Yes, at the cycle entry",
        "Only if the cycle is even",
      ],
      answer: 1,
      explain: "Same speed means a constant gap. They only meet if they started together — which is why Floyd's fast pointer moves two steps.",
    },
  ],
};
