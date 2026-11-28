import type { DayContent } from "../types";

/**
 * Interview Day 14 — Recursion: backtracking, part 1 (all subsets of a set).
 * Verified: see scripts/verify-content.mjs.
 */
export const iday14: DayContent = {
  day: 14,
  phase: 1,
  kind: "content",
  title: "Recursion: backtracking, part 1",
  concept: "All subsets of a set",
  minutes: 80,
  sections: [
    {
      heading: "Backtracking is a walk through decisions",
      text: `A set of n elements has 2^n subsets, because each element faces one binary decision: in, or out. Backtracking walks that decision tree depth-first: decide about the first element, then the second, and so on, until every element has been decided — and that path from the root to a leaf is one subset.

The shape is always the same three parts. The *choice*: include the current element or skip it. The *recursion*: move to the next element with the choice made. The *undo*: after the recursive call returns, remove the choice you made, so the next branch starts clean. That undo step is what makes it backtracking instead of plain recursion — you explore one branch, rewind, and explore the other.

For subsets the order does not matter, so the tree is simple: at each index, branch twice. The work is O(n * 2^n) — 2^n subsets, each up to n elements long.`,
      examples: [
        {
          title: "All subsets of [1, 2]",
          code: String.raw`def subsets(nums):
    result = []
    current = []

    def backtrack(i):
        if i == len(nums):
            result.append(current[:])
            return
        current.append(nums[i])
        backtrack(i + 1)
        current.pop()
        backtrack(i + 1)

    backtrack(0)
    return result

print(subsets([1, 2]))
print(len(subsets([1, 2, 3])), "subsets of three elements")`,
          expectedOutput: "[[1, 2], [1], [2], []]\n8 subsets of three elements",
        },
      ],
    },
    {
      heading: "The include-or-exclude tree",
      text: `Trace subsets([1, 2]) by hand and the tree is visible. Start with an empty current list. Decide about 1: include it, and recurse to decide about 2 — include it too, and you reach a leaf: [1, 2]. Undo the 2, skip it, and you reach [1]. Undo the 1, skip it, and decide about 2: include it for [2], skip it for [].

Every leaf is a subset, and every subset is exactly one leaf. That one-to-one mapping is the proof the algorithm is complete: nothing is missed, nothing is duplicated. The recursion depth is n, so the call stack stays shallow even though the output is exponential.

> Why it matters in an interview: interviewers do not want the code first. They want the tree: "each element is a binary choice, so there are 2^n leaves, and I walk the tree depth-first, undoing each choice after I explore it." The code is the tree, written down.`,
      examples: [
        {
          title: "Watch the decisions happen",
          code: String.raw`def subsets(nums):
    result = []
    current = []

    def backtrack(i):
        if i == len(nums):
            print("leaf:", current)
            result.append(current[:])
            return
        current.append(nums[i])
        backtrack(i + 1)
        current.pop()
        backtrack(i + 1)

    backtrack(0)
    return result

subsets([1, 2])`,
          expectedOutput: "leaf: [1, 2]\nleaf: [1]\nleaf: [2]\nleaf: []",
        },
      ],
    },
    {
      heading: "Copy the answer, or lose it",
      text: `The classic subsets bug is appending the list instead of a copy: \`result.append(current)\` instead of \`result.append(current[:])\`. Every entry in the result then points at the same list object, and by the time the recursion finishes, that list has been emptied by the undo steps — so the result is 2^n copies of [].

The rule: whenever a recursive call records a partial answer that will keep changing, record a copy. \`current[:]\` is the copy here; \`list(current)\` is the same thing written out. The same bug appears in permutations tomorrow, in path-finding in Phase 2, and in every backtracking problem after that — it is the single most common backtracking mistake, and the bug hunt below is exactly it.`,
      examples: [
        {
          title: "A copy survives; a reference does not",
          code: String.raw`current = [1, 2]
saved_reference = current
saved_copy = current[:]
current.pop()
current.pop()
print("reference now:", saved_reference)
print("copy still:", saved_copy)`,
          expectedOutput: "reference now: []\ncopy still: [1, 2]",
        },
      ],
    },
  ],
  challenge: {
    title: "All subsets of a set",
    prompt: `Implement \`subsets(nums)\`: return all 2^n subsets of the distinct numbers in nums, in any order. Use backtracking: at each index, branch on including or excluding nums[i], and undo each choice after exploring it. Record a copy of the current subset at every leaf.`,
    starter: String.raw`def subsets(nums):
    """Return all subsets of nums, in any order.
    Backtracking: include or exclude each element in turn."""
    raise NotImplementedError("subsets is not implemented yet")
`,
    solution: String.raw`def subsets(nums):
    """Return all subsets of nums, in any order.
    Backtracking: include or exclude each element in turn."""
    result = []
    current = []

    def backtrack(i):
        if i == len(nums):
            result.append(current[:])
            return
        current.append(nums[i])
        backtrack(i + 1)
        current.pop()
        backtrack(i + 1)

    backtrack(0)
    return result
`,
    tests: String.raw`def test_two_elements():
    result = [tuple(sorted(s)) for s in subsets([1, 2])]
    assert sorted(result) == [(), (1,), (1, 2), (2,)]


def test_empty():
    assert subsets([]) == [[]]


def test_single():
    result = [tuple(sorted(s)) for s in subsets([5])]
    assert sorted(result) == [(), (5,)]


def test_three_elements():
    result = subsets([1, 2, 3])
    assert len(result) == 8
    as_sets = [set(s) for s in result]
    assert len({tuple(sorted(s)) for s in result}) == 8
    assert set() in as_sets
    assert {1, 2, 3} in as_sets


def test_no_aliasing():
    result = subsets([1, 2])
    result[0].append(99)
    assert result[1] != result[0]


def _run_tests():
    tests = [
        ("two elements", test_two_elements),
        ("empty input", test_empty),
        ("single element", test_single),
        ("three elements, all 8", test_three_elements),
        ("subsets are independent copies", test_no_aliasing),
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
      "A helper backtrack(i) handles element i: if i is past the end, record a copy of the current subset and return.",
      "Otherwise, include nums[i], recurse, undo with pop(), then recurse again without it — the two branches are include and exclude.",
      "Minimal fix: append current[:] at the leaf, not current — the copy is what survives the undo steps.",
    ],
  },
  bugHunt: {
    title: "The subsets that all came back empty",
    prompt: `This subsets solution returns the right number of subsets, but every one of them is empty. The tests below pin down the behaviour. Find the bug and fix it — only the line that records a subset is wrong.`,
    starter: String.raw`def subsets(nums):
    result = []
    current = []

    def backtrack(i):
        if i == len(nums):
            result.append(current)
            return
        current.append(nums[i])
        backtrack(i + 1)
        current.pop()
        backtrack(i + 1)

    backtrack(0)
    return result
`,
    solution: String.raw`def subsets(nums):
    result = []
    current = []

    def backtrack(i):
        if i == len(nums):
            result.append(current[:])
            return
        current.append(nums[i])
        backtrack(i + 1)
        current.pop()
        backtrack(i + 1)

    backtrack(0)
    return result
`,
    tests: String.raw`def test_two_elements():
    result = [tuple(sorted(s)) for s in subsets([1, 2])]
    assert sorted(result) == [(), (1,), (1, 2), (2,)]


def test_single():
    result = [tuple(sorted(s)) for s in subsets([5])]
    assert sorted(result) == [(), (5,)]


def test_empty():
    assert subsets([]) == [[]]


def _run_tests():
    tests = [
        ("two elements", test_two_elements),
        ("single element", test_single),
        ("empty input", test_empty),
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
      "The result has the right length but the wrong contents. What does every entry in the result point at?",
      "result.append(current) stores a reference to the one shared list — and the undo steps empty that list before the function returns.",
      "Minimal fix: append current[:] so each recorded subset is an independent copy.",
    ],
  },
  quiz: [
    {
      question: "How many subsets does a set of n distinct elements have, and why?",
      options: [
        "n — one per element",
        "2^n — each element faces an independent in-or-out decision",
        "n! — every ordering is a subset",
        "n² — every pair is a subset",
      ],
      answer: 1,
      explain: "Each of the n elements is independently in or out, so there are 2 x 2 x ... x 2 = 2^n combinations.",
    },
    {
      question: "What is the undo step in backtracking, and why does it exist?",
      options: [
        "It deletes the result when it gets too big",
        "It removes the choice just explored, so the next branch starts from a clean state",
        "It is an optimisation that skips duplicate branches",
        "It returns the answer early",
      ],
      answer: 1,
      explain: "After exploring the 'include' branch, the element must be removed before exploring the 'exclude' branch — otherwise the second branch inherits the first branch's choice.",
    },
    {
      question: "Why must you append current[:] and not current at a leaf?",
      options: [
        "Slicing is faster than appending",
        "current is the same list object throughout — appending it stores a reference that the undo steps later empty",
        "The tests require a slice",
        "current[:] sorts the subset",
      ],
      answer: 1,
      explain: "Every entry would point at the one shared list, which ends up empty after all the pops. The slice is an independent copy that survives.",
    },
    {
      question: "In the subsets decision tree, what does a leaf represent?",
      options: [
        "One element of the input",
        "One complete subset — every element has been decided",
        "A duplicate subset to skip",
        "The empty set only",
      ],
      answer: 1,
      explain: "A leaf is reached when every element has been decided in or out, so the path from the root is exactly one subset.",
    },
    {
      question: "What is the time complexity of generating all subsets?",
      options: ["O(n)", "O(n log n)", "O(n * 2^n)", "O(n!)"],
      answer: 2,
      explain: "There are 2^n subsets and each one can be up to n elements long, so writing them all out costs O(n * 2^n).",
    },
  ],
};
