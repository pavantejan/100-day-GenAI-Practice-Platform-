import type { DayContent } from "../types";

/**
 * Interview Day 1 — Arrays and strings: the two-sum pattern.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of three bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday01: DayContent = {
  day: 1,
  phase: 1,
  kind: "content",
  title: "Arrays and strings: the two-sum pattern",
  concept: "Two sum with a hash map",
  minutes: 80,
  sections: [
    {
      heading: "The brute force is the baseline",
      text: `Two sum asks: given a list of numbers and a target, find two numbers that add up to the target and return their indices. The first version anyone writes checks every pair:

For each number, look at every number after it. That is two nested loops, so it costs O(n²) time. On a list of 10,000 numbers that is about 50 million checks — too slow for an interview, and too slow in production.

The brute force is still worth writing down first. It is the baseline every better solution is measured against, and interviewers expect you to say it out loud before improving it.`,
      examples: [
        {
          title: "Brute force two sum",
          code: String.raw`def two_sum_brute(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []

print(two_sum_brute([2, 7, 11, 15], 9))
print(two_sum_brute([3, 2, 4], 6))`,
          expectedOutput: "[0, 1]\n[1, 2]",
        },
      ],
    },
    {
      heading: "One pass with a hash map",
      text: `For each number \`x\`, the partner it needs is \`target - x\`. Call that the *complement*. If you have seen the complement before, you are done. So keep a dictionary of the numbers you have seen, mapping each value to its index.

Walk the list once. For each number, look up its complement in the dictionary — a hash-map lookup costs O(1) on average. If it is there, return both indices. If not, store the current number and move on.

> Why it matters in an interview: this is the complement pattern. It shows up again in pair sums, three sum, subarray sums and more. The moment a problem says "find two things that combine to a target", reach for the complement and a hash map.`,
      examples: [
        {
          title: "The complement lookup",
          code: String.raw`nums = [2, 7, 11, 15]
target = 9
seen = {}
for i, x in enumerate(nums):
    need = target - x
    print(i, "x =", x, "needs", need, "seen so far:", seen)
    if need in seen:
        print("found:", [seen[need], i])
        break
    seen[x] = i`,
          expectedOutput: "0 x = 2 needs 7 seen so far: {}\n1 x = 7 needs 2 seen so far: {2: 0}\nfound: [0, 1]",
        },
        {
          title: "One pass, full function",
          code: String.raw`def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []

print(two_sum([2, 7, 11, 15], 9))
print(two_sum([3, 3], 6))
print(two_sum([1, 2, 3], 7))`,
          expectedOutput: "[0, 1]\n[0, 1]\n[]",
        },
      ],
    },
    {
      heading: "Why the hash map works",
      text: `The trade is space for time. The brute force uses no extra memory but does O(n²) work. The hash-map version stores up to n entries — O(n) extra space — and does O(n) work. Interviewers want that trade named out loud.

Two details matter. First, check for the complement *before* storing the current number. If you store first, a number can pair with itself: for \`[3, 3]\` and target 6, storing 3 first and then finding its complement would return \`[0, 0]\`. Second, the dictionary maps values to indices, and the last index wins when a value repeats — that is fine, because any valid pair is accepted.

The same shape solves "find two numbers with a given difference", "find a pair that multiplies to a target" — anywhere the partner can be computed from the current value.`,
      examples: [
        {
          title: "Store after checking, not before",
          code: String.raw`# Wrong order: storing first lets a number pair with itself.
def two_sum_wrong(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        seen[x] = i
        if target - x in seen:
            return [seen[target - x], i]
    return []

print(two_sum_wrong([3, 3], 6))  # [0, 0] — the same element twice`,
          expectedOutput: "[0, 0]",
        },
      ],
    },
  ],
  challenge: {
    title: "Two sum",
    prompt: `Implement \`two_sum(nums, target)\`. Return the indices of the two numbers that add up to \`target\`, or \`[]\` when no such pair exists. Exactly one pair is guaranteed when a pair exists. Aim for one pass and O(n) time.`,
    starter: String.raw`def two_sum(nums, target):
    """Return [i, j] with nums[i] + nums[j] == target, or [] if none.
    One pass, O(n) time."""
    raise NotImplementedError("two_sum is not implemented yet")
`,
    solution: String.raw`def two_sum(nums, target):
    """Return [i, j] with nums[i] + nums[j] == target, or [] if none.
    One pass, O(n) time."""
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []
`,
    tests: String.raw`def test_basic():
    assert two_sum([2, 7, 11, 15], 9) == [0, 1]


def test_duplicates():
    assert two_sum([3, 3], 6) == [0, 1]


def test_later_pair():
    assert two_sum([3, 2, 4], 6) == [1, 2]


def test_negatives():
    assert two_sum([-1, -2, -3, -4, -5], -8) == [2, 4]


def test_no_pair():
    assert two_sum([1, 2, 3], 7) == []


def test_empty():
    assert two_sum([], 0) == []


def _run_tests():
    tests = [
        ("basic pair", test_basic),
        ("duplicate values", test_duplicates),
        ("pair later in the list", test_later_pair),
        ("negative numbers", test_negatives),
        ("no pair returns empty", test_no_pair),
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
      "For each number x, the partner it needs is target - x. Look that up, don't search for it.",
      "Keep a dictionary from value to index as you walk the list once.",
      "Minimal fix: check whether target - x is already in the dictionary before storing x; return [seen[target - x], i] when it is, and [] at the end.",
    ],
  },
  bugHunt: {
    title: "The two sum that uses one number twice",
    prompt: `This two sum passes most tests but fails on lists with duplicate values. The tests below pin down the behaviour. Find the bug and fix it — only the order of two lines is wrong.`,
    starter: String.raw`def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        seen[x] = i
        if target - x in seen:
            return [seen[target - x], i]
    return []
`,
    solution: String.raw`def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []
`,
    tests: String.raw`def test_duplicates():
    assert two_sum([3, 3], 6) == [0, 1]


def test_basic():
    assert two_sum([2, 7, 11, 15], 9) == [0, 1]


def test_later_pair():
    assert two_sum([3, 2, 4], 6) == [1, 2]


def _run_tests():
    tests = [
        ("duplicate values", test_duplicates),
        ("basic pair", test_basic),
        ("pair later in the list", test_later_pair),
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
      "Trace it on [3, 3] with target 6: what does seen contain when the first 3 is processed?",
      "A number should only pair with numbers seen before it, never with itself.",
      "Minimal fix: move the seen[x] = i line after the complement check.",
    ],
  },
  quiz: [
    {
      question: "What is the time complexity of the one-pass hash-map two sum?",
      options: ["O(n²)", "O(n)", "O(n log n)", "O(1)"],
      answer: 1,
      explain: "Each number is visited once and each hash-map lookup is O(1) on average, so the whole pass is O(n).",
    },
    {
      question: "Why must you check for the complement before storing the current number?",
      options: [
        "To keep the dictionary small",
        "So a number cannot pair with itself",
        "To make the loop run faster",
        "To handle negative numbers",
      ],
      answer: 1,
      explain: "If you store first, the complement of x is x itself whenever target is 2x — two_sum([3, 3], 6) would return [0, 0].",
    },
    {
      question: "What does the hash map trade for the O(n) time?",
      options: [
        "Nothing — it is free",
        "O(n) extra space",
        "O(n²) worst-case time",
        "Correctness on duplicates",
      ],
      answer: 1,
      explain: "The dictionary holds up to n entries, so the one-pass version costs O(n) extra space to buy O(n) time.",
    },
    {
      question: "Two sum on [1, 2, 3, 4] with target 8 returns what?",
      options: ["[2, 3]", "[1, 3]", "[0, 3]", "[]"],
      answer: 3,
      explain: "No two numbers in [1, 2, 3, 4] add to 8, so the correct answer is the empty list.",
    },
    {
      question:
        "Which of these is the same complement pattern as two sum?",
      options: [
        "Sorting the list first",
        "Finding two numbers whose difference is a target",
        "Counting how many numbers are even",
        "Reversing the list in place",
      ],
      answer: 1,
      explain: "For a target difference d, each number x needs x + d (or x - d) — a partner computed from the current value, looked up in a hash map.",
    },
  ],
};
