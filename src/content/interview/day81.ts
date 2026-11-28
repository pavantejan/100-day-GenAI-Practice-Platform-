import type { DayContent } from "../types";

export const iday81: DayContent = {
  day: 81,
  phase: 5,
  kind: "content",
  title: "Mixed revision: arrays and strings, timed",
  concept: "3 problems, 30 minutes",
  minutes: 80,
  sections: [
    {
      heading: "Thirty minutes, three problems, no notes",
      text: `Today is a rehearsal, not a lesson. You get three problems from Phase 1 and 30 minutes on the clock: 10 minutes each. Set a timer before you start, and stop when it rings, even mid-solution. In a real interview the clock does not wait for you to finish a thought.

The point is not to get all three right. The point is to find out where your time goes. Most candidates lose minutes in the same places: re-reading the question, choosing between two approaches, and debugging a solution they never tested on a small example first.

Work the problems in the challenge below in order. Say the approach out loud before you type, even if you are alone — thinking aloud is a skill, and it is graded in the mock days that follow.`,
      examples: [
        {
          title: "Run the clock, not the problem",
          code: String.raw`import time

print("Problem 1: anagram check — 10 minutes")
print("Problem 2: common prefix — 10 minutes")
print("Problem 3: best stock profit — 10 minutes")
print("Total: 30 minutes. Timer starts now.")`,
          expectedOutput: "Problem 1: anagram check \u2014 10 minutes\nProblem 2: common prefix \u2014 10 minutes\nProblem 3: best stock profit \u2014 10 minutes\nTotal: 30 minutes. Timer starts now.",
        },
      ],
    },
    {
      heading: "Problem 1 and 2: anagrams and prefixes",
      text: `An anagram check is a frequency question. Two strings are anagrams when every character appears the same number of times in both. Sort both strings and compare, or count with a dictionary — either is fine at interview speed, but say which one you picked and why.

The longest common prefix is a scanning question. Take the first string as the candidate prefix, then shrink it against every other string until it matches the start of that string. The moment the prefix becomes empty, you are done.

Both problems are easy on purpose. Easy problems in a timed set test something else: can you write clean code fast, without a silly bug, and move on? A candidate who spends 15 minutes on an easy problem has already lost the round.`,
      examples: [
        {
          title: "Anagram check, two ways",
          code: String.raw`def is_anagram_sort(s, t):
    return sorted(s) == sorted(t)

def is_anagram_count(s, t):
    if len(s) != len(t):
        return False
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    for ch in t:
        if counts.get(ch, 0) == 0:
            return False
        counts[ch] -= 1
    return True

print(is_anagram_sort("listen", "silent"))
print(is_anagram_count("rat", "car"))`,
          expectedOutput: "True\nFalse",
        },
        {
          title: "Longest common prefix",
          code: String.raw`def longest_common_prefix(strs):
    if not strs:
        return ""
    prefix = strs[0]
    for s in strs[1:]:
        while not s.startswith(prefix):
            prefix = prefix[:-1]
            if not prefix:
                return ""
    return prefix

print(longest_common_prefix(["flower", "flow", "flight"]))
print(longest_common_prefix(["dog", "racecar", "car"]))`,
          expectedOutput: "fl\n",
        },
      ],
    },
    {
      heading: "Problem 3: one pass for the best profit",
      text: `Best stock profit is a one-pass scan. Track the lowest price seen so far and the best profit seen so far. For each new price, the profit if you sold today is the price minus the lowest price so far. Update the best profit, then update the lowest price. One pass, O(1) extra memory.

The classic mistake is buying and selling on the same scan without tracking the minimum separately — or trying every buy/sell pair, which is O(n squared) and will be called out. If you catch yourself writing a nested loop for this problem, stop: there is a one-pass version, and the interviewer is waiting for it.`,
      examples: [
        {
          title: "Best profit in one pass",
          code: String.raw`def max_profit(prices):
    lowest = prices[0]
    best = 0
    for price in prices[1:]:
        best = max(best, price - lowest)
        lowest = min(lowest, price)
    return best

print(max_profit([7, 1, 5, 3, 6, 4]))
print(max_profit([7, 6, 4, 3, 1]))`,
          expectedOutput: "5\n0",
        },
      ],
    },
  ],
  challenge: {
    title: "Timed set: anagram, prefix, profit",
    prompt: `Three functions, 30 minutes total. Implement valid_anagram(s, t) (True when the two strings are anagrams), longest_common_prefix(strs) (the longest prefix shared by every string, or empty string), and max_profit(prices) (the best profit from one buy and one sell, or 0 when no profit is possible).`,
    starter: String.raw`def valid_anagram(s, t):
    """True when s and t are anagrams of each other."""
    raise NotImplementedError("valid_anagram is not implemented yet")


def longest_common_prefix(strs):
    """Longest prefix shared by every string in strs."""
    raise NotImplementedError("longest_common_prefix is not implemented yet")


def max_profit(prices):
    """Best profit from one buy and one sell, or 0."""
    raise NotImplementedError("max_profit is not implemented yet")
`,
    solution: String.raw`def valid_anagram(s, t):
    """True when s and t are anagrams of each other."""
    if len(s) != len(t):
        return False
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    for ch in t:
        if counts.get(ch, 0) == 0:
            return False
        counts[ch] -= 1
    return True


def longest_common_prefix(strs):
    """Longest prefix shared by every string in strs."""
    if not strs:
        return ""
    prefix = strs[0]
    for s in strs[1:]:
        while not s.startswith(prefix):
            prefix = prefix[:-1]
            if not prefix:
                return ""
    return prefix


def max_profit(prices):
    """Best profit from one buy and one sell, or 0."""
    if not prices:
        return 0
    lowest = prices[0]
    best = 0
    for price in prices[1:]:
        best = max(best, price - lowest)
        lowest = min(lowest, price)
    return best
`,
    tests: String.raw`def test_anagram_true():
    assert valid_anagram("listen", "silent") is True

def test_anagram_false():
    assert valid_anagram("rat", "car") is False

def test_prefix_common():
    assert longest_common_prefix(["flower", "flow", "flight"]) == "fl"

def test_prefix_none():
    assert longest_common_prefix(["dog", "racecar", "car"]) == ""

def test_profit_classic():
    assert max_profit([7, 1, 5, 3, 6, 4]) == 5

def test_profit_falling():
    assert max_profit([7, 6, 4, 3, 1]) == 0


def _run_tests():
    tests = [
        ("anagram true", test_anagram_true),
        ("anagram false", test_anagram_false),
        ("prefix common", test_prefix_common),
        ("prefix none", test_prefix_none),
        ("profit classic", test_profit_classic),
        ("profit falling", test_profit_falling),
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
      "Anagram: count characters with a dictionary, or sort both strings and compare.",
      "Prefix: start with the first string and shrink it until every other string starts with it.",
      "Profit: track the lowest price so far and the best profit so far in a single pass.",
    ],
  },
  bugHunt: {
    title: "The maximum subarray that forgets to add",
    prompt: `This Kadane implementation passes some tests but returns the wrong answer on others. The tests below pin down the behaviour. Find the bug and fix it — one line accumulates the running sum incorrectly.`,
    starter: String.raw`def max_subarray(nums):
    best = nums[0]
    cur = nums[0]
    for x in nums[1:]:
        cur = max(x, cur)
        best = max(best, cur)
    return best
`,
    solution: String.raw`def max_subarray(nums):
    best = nums[0]
    cur = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best
`,
    tests: String.raw`def test_classic():
    assert max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]) == 6

def test_all_positive_run():
    assert max_subarray([5, 4, -1, 7, 8]) == 23

def test_single():
    assert max_subarray([3]) == 3


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("all positive run", test_all_positive_run),
        ("single", test_single),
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
      "Trace it on [5, 4, -1, 7, 8]: what should the running sum be after the 7?",
      "Kadane asks at each step: extend the current subarray, or start fresh here?",
      "Minimal fix: cur = max(x, cur + x) — the running sum must add x before comparing.",
    ],
  },
  quiz: [
    {
      question: "In a 30-minute three-problem set, how long should the first problem take?",
      options: [
        "As long as it takes — accuracy first",
        "About 10 minutes, then move on",
        "Under 2 minutes",
        "The whole 30 minutes if it is hard",
      ],
      answer: 1,
      explain: "Ten minutes each is the budget. Overrunning on problem one starves problems two and three.",
    },
    {
      question: "Two strings are anagrams when what is true?",
      options: [
        "They have the same length",
        "They contain the same characters with the same counts",
        "They start with the same letter",
        "One is the reverse of the other",
      ],
      answer: 1,
      explain: "Anagrams are a frequency question: same characters, same counts, in any order.",
    },
    {
      question: "Longest common prefix on [flower, flow, flight] is what?",
      options: [
        "flow",
        "fl",
        "f",
        "flower",
      ],
      answer: 1,
      explain: "flower and flow share flow, but flight only shares fl, so the common prefix is fl.",
    },
    {
      question: "Best stock profit on [7, 1, 5, 3, 6, 4] is what?",
      options: [
        "7",
        "6",
        "5",
        "4",
      ],
      answer: 2,
      explain: "Buy at 1, sell at 6: profit 5. Buying at 7 first can never beat that.",
    },
    {
      question: "Kadane's algorithm at each step chooses between what two options?",
      options: [
        "Extend the current subarray or start a new one at x",
        "Sort or reverse the array",
        "Take x or skip x forever",
        "Add x or subtract x",
      ],
      answer: 0,
      explain: "cur = max(x, cur + x): either the best subarray ending here extends the previous one, or it starts fresh at x.",
    },
  ],
};
