import type { DayContent } from "../types";

/**
 * Interview Day 2 — Hash maps: counting and grouping.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of four bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday02: DayContent = {
  day: 2,
  phase: 1,
  kind: "content",
  title: "Hash maps: counting and grouping",
  concept: "Frequency maps and anagrams",
  minutes: 80,
  sections: [
    {
      heading: "Counting with a dictionary",
      text: `A hash map's most common interview job is counting. How many times does each character appear? Each word? Each number? The pattern is the same every time: walk the input once, and for each item do \`counts[item] = counts.get(item, 0) + 1\`.

Python's \`collections.Counter\` does exactly this, and you should know it exists — but in an interview, write the loop yourself first. It shows you understand what the Counter is doing, and it works when the counting rule is not plain frequency, like "count only the vowels" or "count pairs".

The cost is O(n) time and O(k) space, where k is the number of distinct items. For characters, k is at most 26 or 256 — effectively constant.`,
      examples: [
        {
          title: "Count the characters",
          code: String.raw`def count_chars(s):
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    return counts

print(count_chars("banana"))
print(count_chars("hello"))`,
          expectedOutput: "{'b': 1, 'a': 3, 'n': 2}\n{'h': 1, 'e': 1, 'l': 2, 'o': 1}",
        },
        {
          title: "The same thing with Counter",
          code: String.raw`from collections import Counter

print(Counter("banana"))
print(Counter("banana").most_common(1))`,
          expectedOutput: "Counter({'a': 3, 'n': 2, 'b': 1})\n[('a', 3)]",
        },
      ],
    },
    {
      heading: "Anagrams are equal frequency maps",
      text: `Two words are anagrams when they contain the same letters the same number of times. That is exactly "their frequency maps are equal". So the anagram test is: count both, compare the counts.

The naive way is to sort both words and compare — O(n log n). Counting is O(n), and it generalises: the same idea groups a whole list of words into anagram groups, by using the sorted word (or the count tuple) as a dictionary key.

> Why it matters in an interview: "group by a signature" is a pattern of its own. Anagrams group by sorted letters; points group by distance; strings group by their first letter. Whenever the task says "group things that are the same in some way", the grouping key goes in a dictionary.`,
      examples: [
        {
          title: "Anagram test by counting",
          code: String.raw`def is_anagram(a, b):
    if len(a) != len(b):
        return False
    counts = {}
    for ch in a:
        counts[ch] = counts.get(ch, 0) + 1
    for ch in b:
        if counts.get(ch, 0) == 0:
            return False
        counts[ch] -= 1
    return True

print(is_anagram("anagram", "nagaram"))
print(is_anagram("rat", "car"))
print(is_anagram("aab", "ab"))`,
          expectedOutput: "True\nFalse\nFalse",
        },
        {
          title: "Group words by their signature",
          code: String.raw`def group_anagrams(words):
    groups = {}
    for w in words:
        key = "".join(sorted(w))
        groups.setdefault(key, []).append(w)
    return list(groups.values())

print(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))`,
          expectedOutput: "[['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]",
        },
      ],
    },
    {
      heading: "First unique: count, then scan",
      text: `The first unique character is the first character whose count is 1. Two passes solve it: count everything in the first pass, then scan the string in order and return the first character with count 1. The two-pass shape is the point — the counting pass builds the knowledge, the scanning pass uses it in order.

A one-pass version exists (keep an ordered map and delete on the second sighting), but the two-pass version is clearer, and clarity beats cleverness when an interviewer is watching you think. The cost is the same: O(n) time, O(k) space.`,
      examples: [
        {
          title: "Two passes, first unique",
          code: String.raw`def first_unique(s):
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    for i, ch in enumerate(s):
        if counts[ch] == 1:
            return i
    return -1

print(first_unique("leetcode"))
print(first_unique("loveleetcode"))
print(first_unique("aabb"))`,
          expectedOutput: "0\n2\n-1",
        },
      ],
    },
  ],
  challenge: {
    title: "First unique character",
    prompt: `Implement \`first_unique_char(s)\`. Return the index of the first character that appears exactly once in \`s\`, or \`-1\` when every character repeats. Two passes, O(n) time.`,
    starter: String.raw`def first_unique_char(s):
    """Return the index of the first non-repeating character in s,
    or -1 when there is none."""
    raise NotImplementedError("first_unique_char is not implemented yet")
`,
    solution: String.raw`def first_unique_char(s):
    """Return the index of the first non-repeating character in s,
    or -1 when there is none."""
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    for i, ch in enumerate(s):
        if counts[ch] == 1:
            return i
    return -1
`,
    tests: String.raw`def test_first_is_unique():
    assert first_unique_char("leetcode") == 0


def test_later_unique():
    assert first_unique_char("loveleetcode") == 2


def test_none_unique():
    assert first_unique_char("aabb") == -1


def test_single_char():
    assert first_unique_char("z") == 0


def test_empty():
    assert first_unique_char("") == -1


def test_unique_at_end():
    assert first_unique_char("aabbc") == 4


def _run_tests():
    tests = [
        ("first character is unique", test_first_is_unique),
        ("unique character later", test_later_unique),
        ("nothing unique", test_none_unique),
        ("single character", test_single_char),
        ("empty string", test_empty),
        ("unique character at the end", test_unique_at_end),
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
      "You need the counts before you can judge any character — count first, then scan.",
      "One pass builds a dictionary of character to count; a second pass walks the string in order.",
      "Minimal fix: counts[ch] = counts.get(ch, 0) + 1 in the first pass, then return the first i with counts[s[i]] == 1, else -1.",
    ],
  },
  bugHunt: {
    title: "The anagram test that only checks the letters",
    prompt: `This anagram test passes most cases but accepts words that are not anagrams. The tests below pin down the behaviour. Find the bug and fix it — the comparison is too weak.`,
    starter: String.raw`def is_anagram(a, b):
    if len(a) != len(b):
        return False
    return set(a) == set(b)
`,
    solution: String.raw`def is_anagram(a, b):
    if len(a) != len(b):
        return False
    counts = {}
    for ch in a:
        counts[ch] = counts.get(ch, 0) + 1
    for ch in b:
        if counts.get(ch, 0) == 0:
            return False
        counts[ch] -= 1
    return True
`,
    tests: String.raw`def test_true_anagram():
    assert is_anagram("anagram", "nagaram") is True


def test_not_anagram():
    assert is_anagram("rat", "car") is False


def test_same_letters_wrong_counts():
    assert is_anagram("aab", "abb") is False


def test_repeated_letters():
    assert is_anagram("aabbcc", "abcabc") is True


def _run_tests():
    tests = [
        ("true anagram", test_true_anagram),
        ("different letters", test_not_anagram),
        ("same letters, wrong counts", test_same_letters_wrong_counts),
        ("repeated letters, same counts", test_repeated_letters),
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
      "Compare \"aab\" with \"ab\" by hand: what does set() see, and what does it miss?",
      "Sets throw away how many times each letter appears. Anagrams need the counts, not just the letters.",
      "Minimal fix: count the letters of a, then subtract the letters of b; any count that goes below zero means it is not an anagram.",
    ],
  },
  quiz: [
    {
      question: "What is the time complexity of counting characters with a dictionary?",
      options: ["O(n²)", "O(n log n)", "O(n)", "O(1)"],
      answer: 2,
      explain: "One pass over the string, one O(1) dictionary update per character: O(n).",
    },
    {
      question: "Why does set(a) == set(b) fail as an anagram test?",
      options: [
        "Sets are unordered",
        "Sets discard how many times each letter appears",
        "Sets cannot hold strings",
        "Sets are slower than dictionaries",
      ],
      answer: 1,
      explain: "set('aab') == set('ab') is True, but the words are not anagrams — 'aab' has two a's. Anagrams need equal counts, not equal letter sets.",
    },
    {
      question: "What is the grouping key when grouping anagrams?",
      options: [
        "The word itself",
        "The word's first letter",
        "The word's letters in sorted order",
        "The word's length",
      ],
      answer: 2,
      explain: "Anagrams share the same sorted letters, so the sorted word is the key that puts them in the same group.",
    },
    {
      question: "First unique character is best solved in how many passes?",
      options: [
        "One pass, always",
        "Two passes: count, then scan in order",
        "Three passes: count, sort, scan",
        "It needs sorting first",
      ],
      answer: 1,
      explain: "Count everything first, then scan in order for the first character with count 1. The second pass is what preserves the original order.",
    },
    {
      question: "Counting characters in a string costs how much extra space?",
      options: [
        "O(n), one entry per character",
        "O(k), one entry per distinct character",
        "O(1), always",
        "O(n²), one entry per pair",
      ],
      answer: 1,
      explain: "The dictionary holds one entry per distinct character. For letters that is at most 26 — effectively constant.",
    },
  ],
};
