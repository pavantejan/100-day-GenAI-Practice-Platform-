import type { DayContent } from "../types";

/**
 * Interview Day 6 — Stacks: valid parentheses and the min stack.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of four bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday06: DayContent = {
  day: 6,
  phase: 1,
  kind: "content",
  title: "Stacks: valid parentheses and the min stack",
  concept: "LIFO and the min stack",
  minutes: 80,
  sections: [
    {
      heading: "A stack is last in, first out",
      text: `A stack is a list with one rule: you add and remove from the same end. Push adds to the top, pop removes from the top. In Python that is just a list — \`append\` pushes, \`pop\` pops — both O(1).

The classic stack question is valid parentheses: every opening bracket must be closed by the same kind of bracket, in the right order. Walk the string: push every opener, and on a closer, pop the top and check it matches. If the stack is empty when a closer arrives, or anything is left at the end, the string is invalid.

> Why it matters in an interview: "matching pairs in order" is the stack signal — parentheses, HTML tags, function calls. Whenever the most recent opener must be closed first, the data structure is a stack.`,
      examples: [
        {
          title: "Valid parentheses",
          code: String.raw`def is_valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack

print(is_valid("()[]{}"))
print(is_valid("(]"))
print(is_valid("([)]"))
print(is_valid("{[]}"))`,
          expectedOutput: "True\nFalse\nFalse\nTrue",
        },
      ],
    },
    {
      heading: "The min stack: store the minimum with each value",
      text: `A min stack supports push, pop, top and get_min — all in O(1). The trick is to store a pair on the stack: each entry is \`(value, minimum_so_far)\`. When you push a value, the minimum so far is the smaller of the new value and the previous entry's minimum. Then get_min just reads the top entry's minimum.

The invariant: the second element of the top pair is always the minimum of everything currently in the stack. Pop restores the previous minimum for free, because the pair below it still holds it. No second stack, no rescanning — the information travels with the data.`,
      examples: [
        {
          title: "Min stack with pairs",
          code: String.raw`class MinStack:
    def __init__(self):
        self.stack = []

    def push(self, x):
        current_min = x if not self.stack else min(x, self.stack[-1][1])
        self.stack.append((x, current_min))

    def pop(self):
        self.stack.pop()

    def top(self):
        return self.stack[-1][0]

    def get_min(self):
        return self.stack[-1][1]

s = MinStack()
s.push(-2)
s.push(0)
s.push(-3)
print(s.get_min())
s.pop()
print(s.top(), s.get_min())`,
          expectedOutput: "-3\n0 -2",
        },
      ],
    },
    {
      heading: "The empty-stack guard",
      text: `Every stack bug in interviews is the same bug: popping or peeking an empty stack. Python raises \`IndexError\` on \`[].pop()\`, which in a test harness reads as a crash, not a wrong answer. So the guard comes before the pop, every time: \`if not stack: return False\`.

Write the guard as part of the pattern, not as an afterthought. In valid parentheses it is the check before \`stack.pop()\`; in a min stack it is the reason the operations assume a non-empty stack and the tests never call them on one.`,
      examples: [
        {
          title: "The guard that saves the run",
          code: String.raw`# Without the guard, ")(" crashes with IndexError.
# With it, the closer finds an empty stack and returns False.
def is_valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack

print(is_valid(")("))
print(is_valid(""))`,
          expectedOutput: "False\nTrue",
        },
      ],
    },
  ],
  challenge: {
    title: "Min stack",
    prompt: `Implement a \`MinStack\` class with \`push(x)\`, \`pop()\`, \`top()\` and \`get_min()\`. Every operation must be O(1). The tests never call \`top\`, \`pop\` or \`get_min\` on an empty stack.`,
    starter: String.raw`class MinStack:
    """A stack where get_min() returns the smallest element,
    in O(1) time."""
    def __init__(self):
        raise NotImplementedError("MinStack is not implemented yet")

    def push(self, x):
        raise NotImplementedError("push is not implemented yet")

    def pop(self):
        raise NotImplementedError("pop is not implemented yet")

    def top(self):
        raise NotImplementedError("top is not implemented yet")

    def get_min(self):
        raise NotImplementedError("get_min is not implemented yet")
`,
    solution: String.raw`class MinStack:
    """A stack where get_min() returns the smallest element,
    in O(1) time."""
    def __init__(self):
        self.stack = []

    def push(self, x):
        current_min = x if not self.stack else min(x, self.stack[-1][1])
        self.stack.append((x, current_min))

    def pop(self):
        self.stack.pop()

    def top(self):
        return self.stack[-1][0]

    def get_min(self):
        return self.stack[-1][1]
`,
    tests: String.raw`def test_classic():
    s = MinStack()
    s.push(-2)
    s.push(0)
    s.push(-3)
    assert s.get_min() == -3
    s.pop()
    assert s.top() == 0
    assert s.get_min() == -2


def test_increasing():
    s = MinStack()
    for x in [1, 2, 3]:
        s.push(x)
    assert s.get_min() == 1
    assert s.top() == 3


def test_decreasing():
    s = MinStack()
    for x in [3, 2, 1]:
        s.push(x)
    assert s.get_min() == 1
    s.pop()
    assert s.get_min() == 2


def test_duplicates():
    s = MinStack()
    s.push(2)
    s.push(2)
    assert s.get_min() == 2
    s.pop()
    assert s.get_min() == 2


def _run_tests():
    tests = [
        ("classic sequence", test_classic),
        ("increasing pushes", test_increasing),
        ("decreasing pushes", test_decreasing),
        ("duplicate minimum", test_duplicates),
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
      "get_min must be O(1), so the minimum has to be stored — not recomputed.",
      "Store a pair on each stack entry: the value and the minimum of everything below it.",
      "Minimal fix: push (x, min(x, stack[-1][1])) — or x when the stack is empty; get_min returns stack[-1][1].",
    ],
  },
  bugHunt: {
    title: "The parentheses checker that crashes",
    prompt: `This valid-parentheses checker works on balanced strings but crashes on strings that start with a closer. The tests below pin down the behaviour. Find the bug and fix it — one guard is missing.`,
    starter: String.raw`def is_valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if stack.pop() != pairs[ch]:
                return False
    return not stack
`,
    solution: String.raw`def is_valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack
`,
    tests: String.raw`def test_balanced():
    assert is_valid("()[]{}") is True


def test_wrong_kind():
    assert is_valid("(]") is False


def test_wrong_order():
    assert is_valid("([)]") is False


def test_closer_first():
    assert is_valid(")(") is False


def test_empty():
    assert is_valid("") is True


def _run_tests():
    tests = [
        ("balanced", test_balanced),
        ("wrong kind", test_wrong_kind),
        ("wrong order", test_wrong_order),
        ("closer first", test_closer_first),
        ("empty string", test_empty),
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
      "Trace it on \")(\": what happens at the very first character?",
      "Popping an empty list raises IndexError — the test reads that as a failure, not an answer.",
      "Minimal fix: check `not stack` before popping, and return False when the stack is empty.",
    ],
  },
  quiz: [
    {
      question: "What makes a stack last in, first out?",
      options: [
        "It sorts its elements",
        "You add and remove from the same end",
        "It only holds one kind of value",
        "It never shrinks",
      ],
      answer: 1,
      explain: "Push and pop both happen at the top, so the most recently added item is the first one out.",
    },
    {
      question: "Why does the min stack store a pair (value, minimum so far)?",
      options: [
        "To save memory",
        "So get_min can read the answer in O(1) without scanning",
        "To make push faster",
        "To support duplicate values",
      ],
      answer: 1,
      explain: "The pair carries the minimum with the value. The top pair's second element is always the current minimum — no scan needed.",
    },
    {
      question: "After popping the minimum off a min stack, how is the new minimum known?",
      options: [
        "It is recomputed by scanning the stack",
        "The pair below it still holds the minimum of what remains",
        "It is always the next smallest value pushed",
        "The stack keeps a separate sorted list",
      ],
      answer: 1,
      explain: "Each pair stores the minimum of everything up to and including itself, so popping just reveals the pair below — which already knows the right minimum.",
    },
    {
      question: "What happens when you pop an empty Python list?",
      options: [
        "It returns None",
        "It returns the last element anyway",
        "It raises IndexError",
        "It returns an empty list",
      ],
      answer: 2,
      explain: "list.pop() on an empty list raises IndexError. Guard the pop with `if not stack` first.",
    },
    {
      question: "Which problem is a stack problem?",
      options: [
        "Finding the shortest path in a graph",
        "Checking whether brackets are balanced",
        "Finding the maximum sum of k elements",
        "Sorting by frequency",
      ],
      answer: 1,
      explain: "Balanced brackets need the most recent opener closed first — last in, first out. The others are windows, graphs and hash maps.",
    },
  ],
};
