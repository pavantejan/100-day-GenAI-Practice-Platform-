import type { DayContent } from "../types";

/**
 * Interview Day 31 — Heaps, part 2: merge k sorted lists.
 * Verified: the reference solution passes all tests, the buggy version
 * fails three of five bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday31: DayContent = {
  day: 31,
  phase: 2,
  kind: "content",
  title: "Heaps, part 2: merge k sorted lists",
  concept: "Merge k sorted linked lists",
  minutes: 80,
  sections: [
    {
      heading: "Merging two lists is the building block",
      text: `Merging two sorted linked lists (Day 9) walks both lists with one pointer each, always taking the smaller head. The dummy-node trick removes the special case for the first element: start with a dummy node, attach the winner to its tail, advance, and at the end return \`dummy.next\`.

Merging k lists the naive way is to merge them one pair at a time: merge list 1 and 2, then merge the result with 3, and so on. That works, but each merge re-walks the growing result, so the total cost is O(k × N) where N is the total number of nodes — with 100 lists of 100 nodes each, that is a million steps for ten thousand nodes.

The heap version does it in O(N log k): at any moment the heap holds exactly k heads, one per list, and the smallest head is always on top.`,
      examples: [
        {
          title: "Merge two lists, the Day 9 recap",
          code: String.raw`class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def merge_two(l1, l2):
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

def to_list(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out

a = ListNode(1, ListNode(2, ListNode(4)))
b = ListNode(1, ListNode(3, ListNode(4)))
print(to_list(merge_two(a, b)))`,
          expectedOutput: "[1, 1, 2, 3, 4, 4]",
        },
      ],
    },
    {
      heading: "A heap of k heads",
      text: `Put the head of every non-empty list into a min-heap. Pop the smallest head, attach it to the result, and push that list's next node into the heap. Repeat until the heap is empty. At every step the heap's minimum is the smallest value among all remaining nodes, so the output comes out sorted — and each node is pushed and popped once, at O(log k) per operation.

One Python gotcha: \`heapq\` compares tuples element by element. If you push \` (node.val, node) \` and two values tie, Python compares the two ListNode objects — and ListNode has no ordering, so it raises \`TypeError\`. The fix is a tiebreaker: push \` (node.val, index, node) \`, where index is the list's position. Equal values then fall through to comparing the indices, which are unique integers, and the node is never compared.

That tiebreaker is a classic interview tripwire. Say it before the interviewer has to ask.`,
      examples: [
        {
          title: "Merge k lists with a heap",
          code: String.raw`import heapq

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def merge_k(lists):
    heap = []
    for i, head in enumerate(lists):
        if head:
            heapq.heappush(heap, (head.val, i, head))
    dummy = ListNode()
    tail = dummy
    while heap:
        _, i, node = heapq.heappop(heap)
        tail.next = node
        tail = node
        if node.next:
            heapq.heappush(heap, (node.next.val, i, node.next))
    return dummy.next

def to_list(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out

def from_list(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head

lists = [from_list([1, 4, 5]), from_list([1, 3, 4]), from_list([2, 6])]
print(to_list(merge_k(lists)))`,
          expectedOutput: "[1, 1, 2, 3, 4, 4, 5, 6]",
        },
        {
          title: "The tiebreaker that saves you from TypeError",
          code: String.raw`import heapq

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

# Two heads with the same value: (1, node) vs (1, node) would compare
# the nodes and crash. The index breaks the tie first.
heap = []
heapq.heappush(heap, (1, 0, ListNode(1)))
heapq.heappush(heap, (1, 1, ListNode(1)))
heapq.heappush(heap, (1, 2, ListNode(1)))
print([item[1] for item in heap])
print(heapq.heappop(heap)[1])`,
          expectedOutput: "[0, 1, 2]\n0",
        },
      ],
    },
    {
      heading: "Divide and conquer is the other answer",
      text: `The heap is not the only good solution. Divide and conquer merges pairs of lists: merge lists 0 and 1, 2 and 3, and so on, halving the number of lists each round until one remains. Each round costs O(N) total work, and there are log k rounds, so the total is also O(N log k) — the same as the heap, with no heap and no tiebreaker to remember.

Which to write in an interview? The heap version is shorter and the one most interviewers expect first. The divide-and-conquer version is the follow-up when they ask "can you do it without a heap?" — and it reuses the Day 9 merge-two function unchanged, which is a nice thing to point out.

> Why it matters in production: merging sorted streams is log merging, external sort, and any system that combines ordered feeds — search results from shards, timelines from services. The k-way merge is the primitive; the heap is how it stays fast when k grows.`,
      examples: [
        {
          title: "Divide and conquer: merge pairs",
          code: String.raw`class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def merge_two(l1, l2):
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

def merge_k_dc(lists):
    if not lists:
        return None
    while len(lists) > 1:
        merged = []
        for i in range(0, len(lists), 2):
            second = lists[i + 1] if i + 1 < len(lists) else None
            merged.append(merge_two(lists[i], second))
        lists = merged
    return lists[0]

def to_list(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out

def from_list(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head

lists = [from_list([1, 4, 5]), from_list([1, 3, 4]), from_list([2, 6])]
print(to_list(merge_k_dc(lists)))`,
          expectedOutput: "[1, 1, 2, 3, 4, 4, 5, 6]",
        },
      ],
    },
  ],
  challenge: {
    title: "Merge k sorted linked lists",
    prompt: `Implement \`merge_k_lists(lists)\`. \`lists\` is a list of heads of sorted linked lists (some may be \`None\`, and the list itself may be empty). Merge them into one sorted list and return its head. Reuse the existing nodes — do not build new ones. Use a heap, and remember the tiebreaker: heap entries must be \` (value, index, node) \`. The tests define \`ListNode\` for you, so do not redefine it; just write the function.`,
    starter: String.raw`import heapq


def merge_k_lists(lists):
    """Merge k sorted linked lists into one sorted list and return
    its head. Reuse the existing nodes."""
    raise NotImplementedError("merge_k_lists is not implemented yet")
`,
    solution: String.raw`import heapq


def merge_k_lists(lists):
    """Merge k sorted linked lists into one sorted list and return
    its head. Reuse the existing nodes."""
    heap = []
    for i, head in enumerate(lists):
        if head:
            heapq.heappush(heap, (head.val, i, head))
    dummy = ListNode()
    tail = dummy
    while heap:
        _, i, node = heapq.heappop(heap)
        tail.next = node
        tail = node
        if node.next:
            heapq.heappush(heap, (node.next.val, i, node.next))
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
    lists = [_from_list([1, 4, 5]), _from_list([1, 3, 4]), _from_list([2, 6])]
    assert _to_list(merge_k_lists(lists)) == [1, 1, 2, 3, 4, 4, 5, 6]


def test_empty_input():
    assert merge_k_lists([]) is None


def test_all_none():
    assert merge_k_lists([None, None]) is None


def test_single_list():
    assert _to_list(merge_k_lists([_from_list([1, 2, 3])])) == [1, 2, 3]


def test_with_empty_lists():
    lists = [None, _from_list([1]), None, _from_list([0, 5])]
    assert _to_list(merge_k_lists(lists)) == [0, 1, 5]


def test_many_ties():
    # Every list starts with 1: the heap must not compare nodes.
    lists = [_from_list([1, 1]), _from_list([1, 1]), _from_list([1])]
    assert _to_list(merge_k_lists(lists)) == [1, 1, 1, 1, 1]


def test_negatives():
    lists = [_from_list([-3, -1]), _from_list([-2, 0]), _from_list([-4])]
    assert _to_list(merge_k_lists(lists)) == [-4, -3, -2, -1, 0]


def _run_tests():
    tests = [
        ("classic three lists", test_classic),
        ("empty input", test_empty_input),
        ("all lists empty", test_all_none),
        ("single list", test_single_list),
        ("empty lists mixed in", test_with_empty_lists),
        ("many tied values", test_many_ties),
        ("negative values", test_negatives),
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
      "Push one head per list into a min-heap; the smallest head is always the next output node.",
      "After popping a node, push that list's next node so the heap always holds the current head of each list.",
      "Minimal fix: heap entries are (node.val, list index, node) — the index breaks ties so heapq never compares two nodes.",
    ],
  },
  bugHunt: {
    title: "The merge that only takes the heads",
    prompt: `This k-way merge pops the smallest head and attaches it — but it never pushes the next node from that list into the heap. Each list contributes only its first element. The tests below pin down the behaviour. Find the bug and fix it.`,
    starter: String.raw`import heapq


def merge_k_lists(lists):
    heap = []
    for i, head in enumerate(lists):
        if head:
            heapq.heappush(heap, (head.val, i, head))
    dummy = ListNode()
    tail = dummy
    while heap:
        _, i, node = heapq.heappop(heap)
        tail.next = node
        tail = node
    return dummy.next
`,
    solution: String.raw`import heapq


def merge_k_lists(lists):
    heap = []
    for i, head in enumerate(lists):
        if head:
            heapq.heappush(heap, (head.val, i, head))
    dummy = ListNode()
    tail = dummy
    while heap:
        _, i, node = heapq.heappop(heap)
        tail.next = node
        tail = node
        if node.next:
            heapq.heappush(heap, (node.next.val, i, node.next))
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
    lists = [_from_list([1, 4, 5]), _from_list([1, 3, 4]), _from_list([2, 6])]
    assert _to_list(merge_k_lists(lists)) == [1, 1, 2, 3, 4, 4, 5, 6]


def test_single_list():
    assert _to_list(merge_k_lists([_from_list([1, 2, 3])])) == [1, 2, 3]


def test_singletons():
    # Every list has one node, so the bug is invisible here.
    lists = [_from_list([3]), _from_list([1]), _from_list([2])]
    assert _to_list(merge_k_lists(lists)) == [1, 2, 3]


def test_empty_input():
    assert merge_k_lists([]) is None


def test_many_ties():
    lists = [_from_list([1, 1]), _from_list([1, 1]), _from_list([1])]
    assert _to_list(merge_k_lists(lists)) == [1, 1, 1, 1, 1]


def _run_tests():
    tests = [
        ("classic three lists", test_classic),
        ("single list", test_single_list),
        ("singleton lists", test_singletons),
        ("empty input", test_empty_input),
        ("many tied values", test_many_ties),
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
      "Trace the single-list test: after popping 1, what is left in the heap?",
      "The heap must always hold the current head of every list — popping a node has to be followed by pushing its successor.",
      "Minimal fix: after attaching the popped node, if node.next exists, push (node.next.val, i, node.next).",
    ],
  },
  quiz: [
    {
      question: "What is the time complexity of merging k sorted lists with a heap?",
      options: ["O(N)", "O(N log k)", "O(k log N)", "O(N x k)"],
      answer: 1,
      explain: "Each of the N nodes is pushed and popped once at O(log k), since the heap holds at most k heads — O(N log k) total.",
    },
    {
      question: "Why do heap entries need the list index as a tiebreaker?",
      options: [
        "To sort the lists by length",
        "So that equal values fall through to comparing integers instead of comparing ListNode objects, which raises TypeError",
        "To remember which list a node came from for the output order",
        "To make the heap a max-heap",
      ],
      answer: 1,
      explain: "heapq compares tuples element by element. On tied values it would compare the nodes themselves, and ListNode defines no ordering — the index, a unique integer, prevents that.",
    },
    {
      question: "What is the space complexity of the heap merge, besides the output list?",
      options: ["O(1)", "O(k)", "O(N)", "O(N log k)"],
      answer: 1,
      explain: "The heap holds one head per list, so it is O(k). The output reuses the input nodes, so no extra list storage is needed.",
    },
    {
      question: "How does the divide-and-conquer merge achieve the same O(N log k)?",
      options: [
        "It sorts all the values first",
        "It merges pairs of lists, halving the list count each round, for log k rounds of O(N) work",
        "It uses a bigger heap",
        "It merges the lists one at a time from the shortest",
      ],
      answer: 1,
      explain: "Each round merges every node once (O(N)), and the number of lists halves per round, so there are log k rounds — O(N log k) with no heap.",
    },
    {
      question: "What does the dummy node buy you in the merge?",
      options: [
        "It makes the merge faster",
        "It removes the special case for the first attached node",
        "It holds the smallest value",
        "It lets you merge without a heap",
      ],
      answer: 1,
      explain: "With a dummy head, every node — including the first — is attached the same way (tail.next = node). The result is dummy.next.",
    },
  ],
};
