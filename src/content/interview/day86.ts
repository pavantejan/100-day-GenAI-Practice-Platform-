import type { DayContent } from "../types";

export const iday86: DayContent = {
  day: 86,
  phase: 5,
  kind: "content",
  title: "Mock interview 2: two problems, 45 minutes",
  concept: "Think aloud, no hints",
  minutes: 80,
  sections: [
    {
      heading: "Second mock, same clock, new problems",
      text: `Yesterday was the first full mock. Today you run it again, with different problems and one new rule: you may not look at yesterday's notes during the round. In a real loop, each round starts cold — the interviewer does not know what you practised yesterday, and neither do you, under pressure.

The two problems are valid parentheses and top-k frequent elements. One is a stack, one is a heap with a hash map. Both are fifteen-minute problems when you know the pattern — and both are forty-minute problems when you do not. The mock measures which one you are today.

Same 45-minute shape: 5 minutes to clarify, 20 minutes per problem, 5 to review. If you finish early, use the time to test edge cases out loud — empty input, single element, all duplicates. That is what strong candidates do with spare minutes.`,
      examples: [
        {
          title: "Today's pair",
          code: String.raw`print("Problem 1: valid parentheses — stack, 20 minutes")
print("Problem 2: top-k frequent — hash map plus heap, 20 minutes")
print("Spare minutes: edge cases, out loud.")`,
          expectedOutput: "Problem 1: valid parentheses \u2014 stack, 20 minutes\nProblem 2: top-k frequent \u2014 hash map plus heap, 20 minutes\nSpare minutes: edge cases, out loud.",
        },
      ],
    },
    {
      heading: "Problem 1: the stack that checks itself",
      text: `Valid parentheses is a stack problem with a matching rule. Push every opening bracket. When a closing bracket arrives, the top of the stack must be its matching opener — pop it. If the stack is empty when a closer arrives, or the top does not match, the string is invalid. At the end, the stack must be empty: every opener was closed.

The two failure modes are the whole test: a closer with nothing to match, and an opener that never gets closed. Say both out loud before you code, and write a test for each. Candidates who only test the happy path get surprised by the edge cases the interviewer adds.`,
      examples: [
        {
          title: "Valid parentheses",
          code: String.raw`def is_valid_parentheses(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif not stack or stack.pop() != pairs[ch]:
            return False
    return not stack

print(is_valid_parentheses("()[]{}"))
print(is_valid_parentheses("(]"))
print(is_valid_parentheses("([)]"))
print(is_valid_parentheses("{[]}"))`,
          expectedOutput: "True\nFalse\nFalse\nTrue",
        },
      ],
    },
    {
      heading: "Problem 2: counting, then the top k",
      text: `Top-k frequent elements is two steps: count with a hash map, then take the k biggest counts. The counting is the easy half — the interview question is how you take the top k. A heap of size k gives O(n log k). Sorting the counts gives O(n log n) and is fine to say out loud as a first version, then improve.

Watch the tie-breaking: when two numbers have the same count, either order is usually accepted, but your tests must not depend on one. In the challenge tests, results are compared as sets, so any valid top-k passes.

If you finish both problems early, do the follow-up out loud: what changes if the stream never ends? That is the streaming version, and it is a common second question.`,
      examples: [
        {
          title: "Top-k frequent elements",
          code: String.raw`from collections import Counter
import heapq

def top_k_frequent(nums, k):
    counts = Counter(nums)
    heap = []
    for num, c in counts.items():
        heapq.heappush(heap, (c, num))
        if len(heap) > k:
            heapq.heappop(heap)
    return [num for _, num in heap]

print(sorted(top_k_frequent([1, 1, 1, 2, 2, 3], 2)))
print(sorted(top_k_frequent([1], 1)))`,
          expectedOutput: "[1, 2]\n[1]",
        },
      ],
    },
  ],
  challenge: {
    title: "Mock 2: valid parentheses, then top-k frequent",
    prompt: `Two problems, 45 minutes, no hints. Implement is_valid_parentheses(s) (True when every bracket is correctly closed and nested) and top_k_frequent(nums, k) (the k most frequent elements, in any order). Talk through your approach out loud before you type.`,
    starter: String.raw`def is_valid_parentheses(s):
    """True when every bracket is correctly closed and nested."""
    raise NotImplementedError("is_valid_parentheses is not implemented yet")


def top_k_frequent(nums, k):
    """The k most frequent elements, in any order."""
    raise NotImplementedError("top_k_frequent is not implemented yet")
`,
    solution: String.raw`import heapq
from collections import Counter


def is_valid_parentheses(s):
    """True when every bracket is correctly closed and nested."""
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif not stack or stack.pop() != pairs[ch]:
            return False
    return not stack


def top_k_frequent(nums, k):
    """The k most frequent elements, in any order."""
    counts = Counter(nums)
    heap = []
    for num, c in counts.items():
        heapq.heappush(heap, (c, num))
        if len(heap) > k:
            heapq.heappop(heap)
    return [num for _, num in heap]
`,
    tests: String.raw`def test_parens_valid():
    assert is_valid_parentheses("()[]{}") is True

def test_parens_wrong_type():
    assert is_valid_parentheses("(]") is False

def test_parens_crossed():
    assert is_valid_parentheses("([)]") is False

def test_topk_classic():
    assert sorted(top_k_frequent([1, 1, 1, 2, 2, 3], 2)) == [1, 2]

def test_topk_single():
    assert top_k_frequent([1], 1) == [1]

def test_topk_all():
    assert sorted(top_k_frequent([4, 4, 5, 5, 6], 3)) == [4, 5, 6]


def _run_tests():
    tests = [
        ("parens valid", test_parens_valid),
        ("parens wrong type", test_parens_wrong_type),
        ("parens crossed", test_parens_crossed),
        ("topk classic", test_topk_classic),
        ("topk single", test_topk_single),
        ("topk all", test_topk_all),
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
      "Parentheses: push openers, and a closer must match the stack top.",
      "Top-k: count first with a Counter, then keep a heap of size k.",
      "A heap of (count, num) with size capped at k leaves exactly the k biggest counts.",
    ],
  },
  bugHunt: {
    title: "The parentheses checker that never matches",
    prompt: `This valid-parentheses check passes the empty string but fails every valid input. The tests below pin down the behaviour. Find the bug and fix it — the comparison is against the wrong character.`,
    starter: String.raw`def is_valid_parentheses(s):
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif not stack or stack[-1] != ch:
            return False
        else:
            stack.pop()
    return not stack
`,
    solution: String.raw`def is_valid_parentheses(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif not stack or stack.pop() != pairs[ch]:
            return False
    return not stack
`,
    tests: String.raw`def test_parens_valid():
    assert is_valid_parentheses("()[]{}") is True

def test_parens_nested():
    assert is_valid_parentheses("{[]}") is True

def test_parens_wrong():
    assert is_valid_parentheses("(]") is False


def _run_tests():
    tests = [
        ("parens valid", test_parens_valid),
        ("parens nested", test_parens_nested),
        ("parens wrong", test_parens_wrong),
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
      "Trace it on (): what is on the stack when ) arrives, and what is it compared with?",
      "An opening bracket never equals its closing bracket — the check needs a matching table.",
      "Minimal fix: compare the popped opener with pairs[ch], the opener that matches this closer.",
    ],
  },
  quiz: [
    {
      question: "Valid parentheses on ([)] returns what, and why?",
      options: [
        "True — all brackets close",
        "False — the brackets cross",
        "True — counts match",
        "False — too many openers",
      ],
      answer: 1,
      explain: "The ] closes while ( is on top, so the nesting crosses — order matters, not just counts.",
    },
    {
      question: "At the end of a valid parentheses string, the stack must be what?",
      options: [
        "Full",
        "Empty",
        "Half full",
        "Unchanged",
      ],
      answer: 1,
      explain: "Every opener must have been popped by its matching closer, leaving the stack empty.",
    },
    {
      question: "Top-k frequent with a heap of size k costs what?",
      options: [
        "O(n log n)",
        "O(n log k)",
        "O(n squared)",
        "O(k)",
      ],
      answer: 1,
      explain: "Counting is O(n); each of the n pushes into a size-k heap costs O(log k).",
    },
    {
      question: "Why compare top-k results as sets in tests?",
      options: [
        "Sets are faster",
        "Ties make the order unspecified, so any valid top-k must pass",
        "Heaps return sets",
        "Sorting is banned",
      ],
      answer: 1,
      explain: "Two elements with equal counts can come back in either order — the test must accept both.",
    },
    {
      question: "What should you do with spare minutes at the end of a mock round?",
      options: [
        "Stop early",
        "Test edge cases out loud — empty input, single element, duplicates",
        "Start the next problem",
        "Rewrite the solution",
      ],
      answer: 1,
      explain: "Spare minutes spent on edge cases out loud is exactly what strong candidates are graded on.",
    },
  ],
};
