import type { DayContent } from "../types";

export const iday82: DayContent = {
  day: 82,
  phase: 5,
  kind: "content",
  title: "Mixed revision: hash maps and two pointers, timed",
  concept: "3 problems, 30 minutes",
  minutes: 80,
  sections: [
    {
      heading: "The two tools that cover half of all interviews",
      text: `Hash maps and two pointers are the workhorses of Phase 1. A hash map answers 'have I seen this before?' in O(1). Two pointers answer 'which end do I move?' on sorted data in O(n). Most array and string questions are one of those two questions in disguise.

Today's set mixes them on purpose. Before you write code, name the tool out loud: hash map or two pointers, and why. If you cannot name it in ten seconds, you are guessing, and guessing is what the timer punishes.

Same rules as yesterday: 30 minutes, three problems, stop when the timer rings. Score yourself honestly afterwards — a problem finished at 14 minutes is a problem you need to drill again.`,
      examples: [
        {
          title: "Name the tool first",
          code: String.raw`print("two sum, unsorted -> hash map (complement)")
print("two sum, sorted   -> two pointers (ends move)")
print("first unique char -> hash map (counts)")
print("longest substring -> hash map + sliding window")`,
          expectedOutput: "two sum, unsorted -> hash map (complement)\ntwo sum, sorted   -> two pointers (ends move)\nfirst unique char -> hash map (counts)\nlongest substring -> hash map + sliding window",
        },
      ],
    },
    {
      heading: "Problem 1 and 2: counting and complements",
      text: `First unique character is a counting problem with a twist: you need the index of the first character whose count is exactly one. Count everything in one pass, then scan the string in order and return the first index with count one. A single pass that returns the first count-one character it meets is wrong — a later duplicate can still disqualify it.

Two sum is the complement pattern from Day 1. For each number x, the partner is target minus x. Check the dictionary before storing x, so a number never pairs with itself.

Both problems reward the same habit: finish the counting pass before you decide anything. Decisions made on partial counts are the most common source of wrong answers in timed sets.`,
      examples: [
        {
          title: "First unique character",
          code: String.raw`def first_unique_char(s):
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    for i, ch in enumerate(s):
        if counts[ch] == 1:
            return i
    return -1

print(first_unique_char("leetcode"))
print(first_unique_char("loveleetcode"))
print(first_unique_char("aabb"))`,
          expectedOutput: "0\n2\n-1",
        },
        {
          title: "Two sum, one pass",
          code: String.raw`def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []

print(two_sum([2, 7, 11, 15], 9))
print(two_sum([3, 3], 6))`,
          expectedOutput: "[0, 1]\n[0, 1]",
        },
      ],
    },
    {
      heading: "Problem 3: the window that never repeats",
      text: `Longest substring without repeating characters is a variable sliding window with a hash map of last-seen positions. Expand the right edge one character at a time. When the new character was seen inside the current window, jump the left edge just past its last occurrence. Track the longest window seen.

The subtle part is the jump: the left edge only ever moves forward, never backward. If the last occurrence is before the current left edge, it does not matter — it is already outside the window. Forgetting that guard makes the window shrink backwards and the answer too small.`,
      examples: [
        {
          title: "Longest substring without repeats",
          code: String.raw`def longest_substring(s):
    last = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best

print(longest_substring("abcabcbb"))
print(longest_substring("bbbbb"))
print(longest_substring("pwwkew"))`,
          expectedOutput: "3\n1\n3",
        },
      ],
    },
  ],
  challenge: {
    title: "Timed set: first unique, two sum, longest substring",
    prompt: `Three functions, 30 minutes total. Implement first_unique_char(s) (index of the first non-repeating character, or -1), two_sum(nums, target) (indices of the pair adding to target, or empty list), and longest_substring(s) (length of the longest substring without repeating characters).`,
    starter: String.raw`def first_unique_char(s):
    """Index of the first non-repeating character, or -1."""
    raise NotImplementedError("first_unique_char is not implemented yet")


def two_sum(nums, target):
    """Indices [i, j] with nums[i] + nums[j] == target, or []."""
    raise NotImplementedError("two_sum is not implemented yet")


def longest_substring(s):
    """Length of the longest substring without repeating characters."""
    raise NotImplementedError("longest_substring is not implemented yet")
`,
    solution: String.raw`def first_unique_char(s):
    """Index of the first non-repeating character, or -1."""
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    for i, ch in enumerate(s):
        if counts[ch] == 1:
            return i
    return -1


def two_sum(nums, target):
    """Indices [i, j] with nums[i] + nums[j] == target, or []."""
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []


def longest_substring(s):
    """Length of the longest substring without repeating characters."""
    last = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best
`,
    tests: String.raw`def test_first_unique_basic():
    assert first_unique_char("leetcode") == 0

def test_first_unique_later():
    assert first_unique_char("loveleetcode") == 2

def test_two_sum_basic():
    assert two_sum([2, 7, 11, 15], 9) == [0, 1]

def test_two_sum_duplicates():
    assert two_sum([3, 3], 6) == [0, 1]

def test_substring_classic():
    assert longest_substring("abcabcbb") == 3

def test_substring_all_same():
    assert longest_substring("bbbbb") == 1


def _run_tests():
    tests = [
        ("first unique basic", test_first_unique_basic),
        ("first unique later", test_first_unique_later),
        ("two sum basic", test_two_sum_basic),
        ("two sum duplicates", test_two_sum_duplicates),
        ("substring classic", test_substring_classic),
        ("substring all same", test_substring_all_same),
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
      "First unique: count everything first, then scan in order for count one.",
      "Two sum: for x, look up target - x before storing x.",
      "Substring: jump left past the last occurrence, but only if that occurrence is inside the window.",
    ],
  },
  bugHunt: {
    title: "The anagram groups that never group",
    prompt: `This group_anagrams passes the trivial cases but returns every word in its own group. The tests below pin down the behaviour. Find the bug and fix it — the grouping key is wrong.`,
    starter: String.raw`def group_anagrams(words):
    groups = {}
    for w in words:
        key = w
        groups.setdefault(key, []).append(w)
    return list(groups.values())
`,
    solution: String.raw`def group_anagrams(words):
    groups = {}
    for w in words:
        key = "".join(sorted(w))
        groups.setdefault(key, []).append(w)
    return list(groups.values())
`,
    tests: String.raw`def test_groups_anagrams():
    assert sorted([sorted(g) for g in group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"])]) == [["ate", "eat", "tea"], ["bat"], ["nat", "tan"]]

def test_single_word():
    assert group_anagrams(["abc"]) == [["abc"]]

def test_empty():
    assert group_anagrams([]) == []


def _run_tests():
    tests = [
        ("groups anagrams", test_groups_anagrams),
        ("single word", test_single_word),
        ("empty", test_empty),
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
      "What should two anagrams share that two different words do not?",
      "Anagrams have the same letters in a different order — what key makes that visible?",
      "Minimal fix: key = the sorted letters of the word, not the word itself.",
    ],
  },
  quiz: [
    {
      question: "First unique character on loveleetcode is at which index?",
      options: [
        "0",
        "1",
        "2",
        "4",
      ],
      answer: 2,
      explain: "l and o repeat; v at index 2 is the first character with count exactly one.",
    },
    {
      question: "Why check the complement before storing the current number in two sum?",
      options: [
        "To keep the dictionary small",
        "So a number cannot pair with itself",
        "To handle negative numbers",
        "To make the loop faster",
      ],
      answer: 1,
      explain: "Storing first lets x find itself as its own complement when target is 2x.",
    },
    {
      question: "In the longest-substring window, when a repeat is found the left edge does what?",
      options: [
        "Moves to the start",
        "Jumps just past the last occurrence",
        "Moves one step right",
        "Stays where it is",
      ],
      answer: 1,
      explain: "Left jumps to last occurrence plus one — every character before that is now outside the window.",
    },
    {
      question: "Two pointers need what precondition to work on pair sums?",
      options: [
        "The list is sorted",
        "The list has no duplicates",
        "The target is positive",
        "The list is short",
      ],
      answer: 0,
      explain: "Only a sorted list tells you which pointer to move from the sum being too small or too big.",
    },
    {
      question: "Grouping anagrams by their sorted letters works because what is true?",
      options: [
        "Anagrams sort to the same string",
        "Anagrams have the same length only",
        "Sorting is faster than counting",
        "Anagrams start with the same letter",
      ],
      answer: 0,
      explain: "Anagrams are the same letters rearranged, so sorting both gives the identical key.",
    },
  ],
};
