import type { DayContent } from "../types";

/**
 * Interview Day 9 — Linked lists II: merge and remove-nth.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of three bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday09: DayContent = {
  day: 9,
  phase: 1,
  kind: "content",
  title: "Linked lists II: merge and remove-nth",
  concept: "Merging sorted lists, dummy nodes, two-pointer gaps",
  minutes: 80,
  sections: [
    {
      heading: "The dummy node removes the special case",
      text: `Merging two sorted lists is simple except for one question: what is the head of the result? The first node comes from whichever list is smaller, and handling that as a special case makes the code awkward. The standard answer is a dummy node: a throwaway node before the result, so every real node — including the first — is appended the same way. Return \`dummy.next\`.

The merge itself is a two-pointer walk: compare the two heads, append the smaller one, advance that list. When one list runs out, append the other wholesale — it is already sorted. The dummy node costs one allocation and removes an entire branch of edge cases.`,
      examples: [
        {
          title: "Merge two sorted lists",
          code: String.raw`class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def merge_two_lists(l1, l2):
    dummy = ListNode()
    tail = dummy
    while l1 and l2:
        if l1.val <= l2.val:
            tail.next = l1
            l1 = l1.next
        else:
            tail.next = l2
            l2 = l2.next
        tail = tail.next
    tail.next = l1 or l2
    return dummy.next

def show(head):
    out = []
    while head:
        out.append(str(head.val))
        head = head.next
    print(" -> ".join(out))

a = ListNode(1, ListNode(2, ListNode(4)))
b = ListNode(1, ListNode(3, ListNode(4)))
show(merge_two_lists(a, b))`,
          expectedOutput: "1 -> 1 -> 2 -> 3 -> 4 -> 4",
        },
      ],
    },
    {
      heading: "Remove-nth: keep a fixed gap",
      text: `Removing the nth node from the end is a two-pointer problem with a gap of n. Send a fast pointer n steps ahead, then move slow and fast together until fast reaches the end. Slow is then one node before the target — the node to remove is \`slow.next\`, and you skip it with \`slow.next = slow.next.next\`.

Two details: the gap is measured from the start, so fast moves n steps from the head, not n+1; and removing the head itself is the special case — when fast is \`None\` after the n steps, the target is the head, so return \`head.next\`. A dummy node in front of the head removes that special case too, the same trick as the merge.`,
      examples: [
        {
          title: "Remove the 2nd node from the end",
          code: String.raw`class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def remove_nth_from_end(head, n):
    dummy = ListNode(0, head)
    fast = slow = dummy
    for _ in range(n + 1):
        fast = fast.next
    while fast:
        fast = fast.next
        slow = slow.next
    slow.next = slow.next.next
    return dummy.next

def show(head):
    out = []
    while head:
        out.append(str(head.val))
        head = head.next
    print(" -> ".join(out))

head = ListNode(1, ListNode(2, ListNode(3, ListNode(4, ListNode(5)))))
show(remove_nth_from_end(head, 2))`,
          expectedOutput: "1 -> 2 -> 3 -> 5",
        },
      ],
    },
    {
      heading: "The gap is the algorithm",
      text: `Both of today's problems are the same idea in different clothes: two pointers with a fixed relationship. In the merge, the pointers walk two lists and the smaller value wins. In remove-nth, the pointers walk one list with a gap of n, and the gap turns "nth from the end" into "one node behind the target".

When a question says "from the end", think gap. When it says "two sorted lists", think dummy node plus a merge walk. The patterns are small; the skill is recognising which one the question is asking for.`,
      examples: [
        {
          title: "Same idea, two shapes",
          code: String.raw`print("merge: two pointers, one per list, smaller value wins")
print("remove-nth: two pointers, one list, gap of n between them")
print("both: a dummy node removes the head special case")`,
          expectedOutput: "merge: two pointers, one per list, smaller value wins\nremove-nth: two pointers, one list, gap of n between them\nboth: a dummy node removes the head special case",
        },
      ],
    },
  ],
  challenge: {
    title: "Merge two sorted lists",
    prompt: `Implement \`merge_two_lists(l1, l2)\` and return the head of the merged sorted list. Reuse the existing nodes — do not build new ones. The tests define \`ListNode\` for you, so do not redefine it; just write the function.`,
    starter: String.raw`def merge_two_lists(l1, l2):
    """Merge two sorted linked lists into one sorted list, reusing
    the existing nodes, and return its head."""
    raise NotImplementedError("merge_two_lists is not implemented yet")
`,
    solution: String.raw`def merge_two_lists(l1, l2):
    """Merge two sorted linked lists into one sorted list, reusing
    the existing nodes, and return its head."""
    dummy = ListNode()
    tail = dummy
    while l1 and l2:
        if l1.val <= l2.val:
            tail.next = l1
            l1 = l1.next
        else:
            tail.next = l2
            l2 = l2.next
        tail = tail.next
    tail.next = l1 or l2
    return dummy.next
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


def test_classic():
    a = _from_list([1, 2, 4])
    b = _from_list([1, 3, 4])
    assert _to_list(merge_two_lists(a, b)) == [1, 1, 2, 3, 4, 4]


def test_one_empty():
    a = _from_list([1, 2])
    assert _to_list(merge_two_lists(a, None)) == [1, 2]


def test_both_empty():
    assert merge_two_lists(None, None) is None


def test_single_each():
    a = _from_list([2])
    b = _from_list([1])
    assert _to_list(merge_two_lists(a, b)) == [1, 2]


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("one empty list", test_one_empty),
        ("both empty", test_both_empty),
        ("one node each", test_single_each),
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
      "Use a dummy node so the first real node is appended like every other.",
      "Compare the two heads, append the smaller, advance that list; when one list ends, append the other wholesale.",
      "Minimal fix: dummy = ListNode(); tail = dummy; while l1 and l2: attach the smaller head, advance it, move tail; tail.next = l1 or l2; return dummy.next.",
    ],
  },
  bugHunt: {
    title: "The removal that misses by one",
    prompt: `This remove-nth-from-end moves fast n steps instead of n + 1, so slow stops one node too early and the wrong node is removed. The tests below pin down the behaviour. Find the bug and fix it — the gap is one short.`,
    starter: String.raw`def remove_nth_from_end(head, n):
    dummy = ListNode(0, head)
    fast = slow = dummy
    for _ in range(n):
        fast = fast.next
    while fast:
        fast = fast.next
        slow = slow.next
    slow.next = slow.next.next
    return dummy.next
`,
    solution: String.raw`def remove_nth_from_end(head, n):
    dummy = ListNode(0, head)
    fast = slow = dummy
    for _ in range(n + 1):
        fast = fast.next
    while fast:
        fast = fast.next
        slow = slow.next
    slow.next = slow.next.next
    return dummy.next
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


def test_remove_second_from_end():
    head = _from_list([1, 2, 3, 4, 5])
    assert _to_list(remove_nth_from_end(head, 2)) == [1, 2, 3, 5]


def test_remove_last():
    head = _from_list([1, 2, 3])
    assert _to_list(remove_nth_from_end(head, 1)) == [1, 2]


def test_remove_head():
    head = _from_list([1, 2, 3])
    assert _to_list(remove_nth_from_end(head, 3)) == [2, 3]


def _run_tests():
    tests = [
        ("remove 2nd from the end", test_remove_second_from_end),
        ("remove the last node", test_remove_last),
        ("remove the head", test_remove_head),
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
      "Trace it on [1, 2, 3, 4, 5] with n = 2: which node does slow stop at?",
      "Slow must stop one node BEFORE the target, so fast needs a gap of n + 1 from the dummy.",
      "Minimal fix: for _ in range(n + 1): fast = fast.next.",
    ],
  },
  quiz: [
    {
      question: "What does the dummy node buy you in a merge?",
      options: [
        "It makes the merge faster",
        "The first real node is appended the same way as every other — no head special case",
        "It sorts the lists",
        "It prevents cycles",
      ],
      answer: 1,
      explain: "Without a dummy, the first node needs its own branch to set the head. With one, every node is just tail.next = node.",
    },
    {
      question: "In remove-nth-from-end with a dummy, how far ahead does fast start?",
      options: [
        "n steps from the head",
        "n + 1 steps from the dummy",
        "n steps from the dummy",
        "To the end of the list",
      ],
      answer: 1,
      explain: "Fast starts at the dummy and moves n + 1 steps, so when it reaches the end, slow is one node before the target — the node whose next pointer must be rewired.",
    },
    {
      question: "Why reuse the existing nodes in the merge instead of building new ones?",
      options: [
        "It is required by the tests",
        "It keeps the merge O(1) in extra space",
        "New nodes would be unsorted",
        "It makes the code shorter",
      ],
      answer: 1,
      explain: "Rewiring existing nodes allocates nothing extra — O(1) space. Building new nodes would copy the whole list.",
    },
    {
      question: "After the merge loop ends, what happens to the remaining list?",
      options: [
        "It is discarded",
        "It is appended wholesale — it is already sorted",
        "It is reversed first",
        "It is merged one node at a time",
      ],
      answer: 1,
      explain: "When one list is exhausted, everything left in the other is already in order and bigger than everything merged so far — attach it in one step.",
    },
    {
      question: "Remove-nth with n = 1 removes which node?",
      options: [
        "The head",
        "The last node",
        "The middle node",
        "Nothing — n = 1 is invalid",
      ],
      answer: 1,
      explain: "The 1st node from the end is the last node.",
    },
  ],
};
