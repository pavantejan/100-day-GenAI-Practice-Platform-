import type { DayContent } from "../types";

/**
 * Interview Day 15 — Backtracking, part 2 (permutations of distinct numbers).
 * Verified: see scripts/verify-content.mjs.
 */
export const iday15: DayContent = {
  day: 15,
  phase: 1,
  kind: "content",
  title: "Backtracking, part 2",
  concept: "Permutations of distinct numbers",
  minutes: 80,
  sections: [
    {
      heading: "Permutations are ordering decisions",
      text: `Subsets asked "in or out" for each element. Permutations ask a different question: "which element goes next?" A permutation of n distinct numbers is an ordering of all n, and there are n! of them — n choices for the first position, n - 1 for the second, and so on.

The backtracking skeleton is the same as yesterday: choose, recurse, undo. The choice is different: at each step, pick any element that has not been used yet. That is why permutations need a \`used\` array — a boolean per element, marking which ones are already in the current ordering. The recursion stops when the current ordering holds all n elements, and that ordering is one permutation.

The work is O(n * n!): n! permutations, each n elements long. Nobody asks for permutations of 20 elements — 20! is about 2.4 quintillion — but n = 8 or 9 is a normal interview size, and the pattern is what matters, not the size.`,
      examples: [
        {
          title: "All permutations of [1, 2]",
          code: String.raw`def permute(nums):
    result = []
    current = []
    used = [False] * len(nums)

    def backtrack():
        if len(current) == len(nums):
            result.append(current[:])
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True
            current.append(nums[i])
            backtrack()
            current.pop()
            used[i] = False

    backtrack()
    return result

print(permute([1, 2]))
print(len(permute([1, 2, 3])), "permutations of three elements")`,
          expectedOutput: "[[1, 2], [2, 1]]\n6 permutations of three elements",
        },
      ],
    },
    {
      heading: "The used array is the whole trick",
      text: `The \`used\` array answers one question: is this element already in the current ordering? Without it, the recursion would happily pick the same element twice and produce [1, 1] — not a permutation at all. With it, each level of the recursion picks from the elements that remain, and the number of choices shrinks by one at each level: n, then n - 1, then n - 2. That shrinking is exactly where n! comes from.

Notice the undo has two parts now, not one. The choice "use element i next" changes two pieces of state: it appends to \`current\` and it sets \`used[i]\` to True. So the undo must reverse both: pop the element and set \`used[i]\` back to False. Forgetting either half breaks the algorithm — and forgetting the second half is the bug hunt below.

> Why it matters in an interview: when the interviewer asks "how do you avoid reusing an element?", the answer is the used array, said before the code. And when they ask "what do you undo?", the answer is both halves of the choice.`,
      examples: [
        {
          title: "All six permutations of [1, 2, 3]",
          code: String.raw`def permute(nums):
    result = []
    current = []
    used = [False] * len(nums)

    def backtrack():
        if len(current) == len(nums):
            result.append(current[:])
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True
            current.append(nums[i])
            backtrack()
            current.pop()
            used[i] = False

    backtrack()
    return result

print(permute([1, 2, 3]))`,
          expectedOutput: "[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]",
        },
      ],
    },
    {
      heading: "Subsets vs permutations: same skeleton, different choice",
      text: `Put the two days side by side and the pattern is clear. Both are depth-first walks of a decision tree with choose, recurse, undo. The difference is only what the choice is:

- Subsets: at index i, include nums[i] or skip it. The state is the index. The tree has 2^n leaves.
- Permutations: at each step, pick any unused element. The state is the used array. The tree has n! leaves.

That is the whole backtracking pattern, and it generalises: combinations pick k elements, N-queens places queens row by row, word search walks a grid. Learn the skeleton once — choose, recurse, undo, copy at the leaf — and each new problem is a new choice rule, not a new algorithm. Day 16's pattern map is where you practise recognising which skeleton a new problem wants.`,
      examples: [],
    },
  ],
  challenge: {
    title: "Permutations of distinct numbers",
    prompt: `Implement \`permute(nums)\`: return all n! permutations of the distinct numbers in nums, in any order. Use backtracking with a used array: at each step, try every unused element, mark it used, recurse, then undo both the append and the used flag. Record a copy of the current ordering at every leaf.`,
    starter: String.raw`def permute(nums):
    """Return all permutations of nums, in any order.
    Backtracking with a used array; undo both halves of each choice."""
    raise NotImplementedError("permute is not implemented yet")
`,
    solution: String.raw`def permute(nums):
    """Return all permutations of nums, in any order.
    Backtracking with a used array; undo both halves of each choice."""
    result = []
    current = []
    used = [False] * len(nums)

    def backtrack():
        if len(current) == len(nums):
            result.append(current[:])
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True
            current.append(nums[i])
            backtrack()
            current.pop()
            used[i] = False

    backtrack()
    return result
`,
    tests: String.raw`def test_two_elements():
    result = [tuple(p) for p in permute([1, 2])]
    assert sorted(result) == [(1, 2), (2, 1)]


def test_empty():
    assert permute([]) == [[]]


def test_single():
    assert permute([7]) == [[7]]


def test_three_elements():
    result = [tuple(p) for p in permute([1, 2, 3])]
    assert len(result) == 6
    assert len(set(result)) == 6
    assert (1, 2, 3) in result
    assert (3, 2, 1) in result


def test_each_uses_every_element_once():
    for p in permute([1, 2, 3]):
        assert sorted(p) == [1, 2, 3]


def _run_tests():
    tests = [
        ("two elements", test_two_elements),
        ("empty input", test_empty),
        ("single element", test_single),
        ("three elements, all 6", test_three_elements),
        ("every permutation uses each element once", test_each_uses_every_element_once),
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
      "Keep a used array, one boolean per element, and a current list for the ordering being built.",
      "At each step, loop over every element: skip used ones, otherwise mark it used, append it, recurse — then undo both, popping and unmarking.",
      "Minimal fix: at the leaf, when len(current) == len(nums), append current[:] — a copy, not the shared list.",
    ],
  },
  bugHunt: {
    title: "The permutations that stopped after one",
    prompt: `This permutations solution returns only one permutation instead of all of them. The tests below pin down the behaviour. Find the bug and fix it — only the undo step is wrong.`,
    starter: String.raw`def permute(nums):
    result = []
    current = []
    used = [False] * len(nums)

    def backtrack():
        if len(current) == len(nums):
            result.append(current[:])
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True
            current.append(nums[i])
            backtrack()
            current.pop()

    backtrack()
    return result
`,
    solution: String.raw`def permute(nums):
    result = []
    current = []
    used = [False] * len(nums)

    def backtrack():
        if len(current) == len(nums):
            result.append(current[:])
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True
            current.append(nums[i])
            backtrack()
            current.pop()
            used[i] = False

    backtrack()
    return result
`,
    tests: String.raw`def test_two_elements():
    result = [tuple(p) for p in permute([1, 2])]
    assert sorted(result) == [(1, 2), (2, 1)]


def test_three_elements():
    assert len(permute([1, 2, 3])) == 6


def test_single():
    assert permute([7]) == [[7]]


def _run_tests():
    tests = [
        ("two elements", test_two_elements),
        ("three elements, all 6", test_three_elements),
        ("single element", test_single),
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
      "Trace permute([1, 2]): after the first permutation [1, 2] is recorded, which elements are still marked used?",
      "The undo pops the element from current but never unmarks it — so every element stays used forever and no second permutation can start.",
      "Minimal fix: after current.pop(), add used[i] = False.",
    ],
  },
  quiz: [
    {
      question: "How many permutations do n distinct numbers have, and why?",
      options: [
        "2^n — each element is in or out",
        "n! — n choices for the first position, n - 1 for the second, and so on",
        "n² — every pair is a permutation",
        "n — one per element",
      ],
      answer: 1,
      explain: "The first position has n choices, the second has n - 1 remaining, down to 1 — the product is n factorial.",
    },
    {
      question: "What is the used array for?",
      options: [
        "To remember which permutations have been found",
        "To mark which elements are already in the current ordering, so none is used twice",
        "To sort the input before permuting",
        "To count how many permutations exist",
      ],
      answer: 1,
      explain: "Each element may appear once per permutation. The used array tracks which ones are already placed, so the recursion only picks from the rest.",
    },
    {
      question: "The undo step in permutations must reverse how many changes?",
      options: [
        "One — popping the element from current",
        "Two — popping the element and unmarking used[i]",
        "Three — popping, unmarking, and clearing the result",
        "None — the recursion handles it",
      ],
      answer: 1,
      explain: "The choice changed two pieces of state: current gained an element and used[i] became True. The undo must reverse both, or elements stay used forever.",
    },
    {
      question: "What is the difference between the subsets tree and the permutations tree?",
      options: [
        "Subsets use a used array and permutations use an index",
        "Subsets branch on include-or-skip at an index; permutations branch on which unused element goes next",
        "Subsets have n! leaves and permutations have 2^n",
        "There is no difference — the code is identical",
      ],
      answer: 1,
      explain: "Subsets decide in-or-out per index (2^n leaves); permutations decide which unused element goes next (n! leaves). Same skeleton, different choice rule.",
    },
    {
      question: "Why is the leaf recorded as current[:] and not current?",
      options: [
        "Slicing sorts the permutation",
        "current is one shared list — without a copy, every recorded permutation would end up empty after the undo steps",
        "The tests check for slices specifically",
        "It makes the code run faster",
      ],
      answer: 1,
      explain: "The same aliasing bug as subsets: every entry would reference the shared list, which the pops empty by the end. The copy freezes the permutation as it was at the leaf.",
    },
  ],
};
