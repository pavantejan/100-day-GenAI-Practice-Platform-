import type { DayContent } from "../types";

/**
 * Interview Day 5 — Sliding window: variable size.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of three bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday05: DayContent = {
  day: 5,
  phase: 1,
  kind: "content",
  title: "Sliding window: variable size",
  concept: "Longest substring without repeating characters",
  minutes: 80,
  sections: [
    {
      heading: "The window grows and shrinks",
      text: `Yesterday the window had a fixed size. Today it doesn't: find the *longest* substring with no repeating characters. The window expands to the right as long as the substring stays valid, and shrinks from the left when a repeat appears.

The window is defined by two pointers, \`left\` and \`right\`, and one invariant: the substring between them never contains a duplicate. \`right\` moves forward one step at a time, adding a character. If that character is already in the window, \`left\` moves forward until the duplicate is gone. The longest valid window seen along the way is the answer.

The key fact: \`left\` only ever moves forward. Each character enters the window once and leaves once, so the whole pass is O(n) even though the window changes size.`,
      examples: [
        {
          title: "Grow, then shrink on a repeat",
          code: String.raw`s = "abcabcbb"
seen = set()
left = 0
best = 0
for right, ch in enumerate(s):
    while ch in seen:
        seen.remove(s[left])
        left += 1
    seen.add(ch)
    best = max(best, right - left + 1)
    print(f"right={right} ({ch}) window={s[left:right + 1]!r} best={best}")
print("answer:", best)`,
          expectedOutput: "right=0 (a) window='a' best=1\nright=1 (b) window='ab' best=2\nright=2 (c) window='abc' best=3\nright=3 (a) window='bca' best=3\nright=4 (b) window='cab' best=3\nright=5 (c) window='abc' best=3\nright=6 (b) window='cb' best=3\nright=7 (b) window='b' best=3\nanswer: 3",
        },
      ],
    },
    {
      heading: "The last-seen shortcut",
      text: `Removing characters one at a time works, but it is slow to say out loud. The faster version keeps a dictionary of each character's *last seen index*. When a repeat appears at \`right\`, jump \`left\` straight to one past the previous occurrence of that character.

One detail makes or breaks this version: \`left\` must never move backwards. If the previous occurrence of the character is already outside the window — behind \`left\` — the jump would move \`left\` back and let a duplicate back in. So the update is \`left = max(left, last_seen[ch] + 1)\`. That \`max\` is the whole bug class for this problem, and it is what the bug hunt tests.

> Why it matters in an interview: "longest substring with at most K distinct characters", "minimum window substring", "longest subarray with sum at most K" — all of these are the same window with a different validity rule. Learn the window once, change the rule.`,
      examples: [
        {
          title: "Jump left with last-seen indices",
          code: String.raw`def longest_substring(s):
    last_seen = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in last_seen:
            left = max(left, last_seen[ch] + 1)
        last_seen[ch] = right
        best = max(best, right - left + 1)
    return best

print(longest_substring("abcabcbb"))
print(longest_substring("pwwkew"))
print(longest_substring("abba"))`,
          expectedOutput: "3\n3\n2",
        },
      ],
    },
    {
      heading: "Why left never moves back",
      text: `Take \`"abba"\`. The correct answer is 2 ("ab" or "ba"). Watch what happens without the \`max\`: at index 2 the second 'b' moves \`left\` to 2; at index 3 the second 'a' was last seen at index 0, so a naive jump sets \`left = 0 + 1 = 1\` — backwards. The window becomes "bba", length 3, with a duplicate 'b' inside it. The invariant is broken and the answer is wrong.

The rule to remember: \`left\` is a high-water mark. It records the furthest the window has ever had to shrink, and it never goes back.`,
      examples: [
        {
          title: "The 'abba' trap",
          code: String.raw`# Without max(): left jumps backwards at the last 'a'.
s = "abba"
last_seen = {}
left = 0
for right, ch in enumerate(s):
    if ch in last_seen:
        left = last_seen[ch] + 1  # BUG: no max()
    last_seen[ch] = right
    print(f"right={right} ({ch}) left={left} window={s[left:right + 1]!r}")`,
          expectedOutput: "right=0 (a) left=0 window='a'\nright=1 (b) left=0 window='ab'\nright=2 (b) left=2 window='b'\nright=3 (a) left=1 window='bba'",
        },
      ],
    },
  ],
  challenge: {
    title: "Longest substring without repeating characters",
    prompt: `Implement \`length_of_longest_substring(s)\`. Return the length of the longest substring with no repeating characters. One pass, O(n) time. Watch out for "abba" — the left pointer must never move backwards.`,
    starter: String.raw`def length_of_longest_substring(s):
    """Return the length of the longest substring of s with no
    repeating characters."""
    raise NotImplementedError("length_of_longest_substring is not implemented yet")
`,
    solution: String.raw`def length_of_longest_substring(s):
    """Return the length of the longest substring of s with no
    repeating characters."""
    last_seen = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in last_seen:
            left = max(left, last_seen[ch] + 1)
        last_seen[ch] = right
        best = max(best, right - left + 1)
    return best
`,
    tests: String.raw`def test_basic():
    assert length_of_longest_substring("abcabcbb") == 3


def test_all_same():
    assert length_of_longest_substring("bbbbb") == 1


def test_middle():
    assert length_of_longest_substring("pwwkew") == 3


def test_empty():
    assert length_of_longest_substring("") == 0


def test_no_repeats():
    assert length_of_longest_substring("abcdef") == 6


def test_abba():
    assert length_of_longest_substring("abba") == 2


def _run_tests():
    tests = [
        ("basic", test_basic),
        ("all the same character", test_all_same),
        ("repeat in the middle", test_middle),
        ("empty string", test_empty),
        ("no repeats at all", test_no_repeats),
        ("abba trap", test_abba),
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
      "Two pointers: right expands the window, left shrinks it when a repeat appears.",
      "Keep a dictionary of each character's last seen index so left can jump instead of stepping.",
      "Minimal fix: left = max(left, last_seen[ch] + 1) when ch repeats; update last_seen[ch] = right every step; track the max window length.",
    ],
  },
  bugHunt: {
    title: "The window that slides backwards",
    prompt: `This longest-substring solution passes most tests but fails on "abba". The tests below pin down the behaviour. Find the bug and fix it — one pointer moves in a direction it must never move.`,
    starter: String.raw`def length_of_longest_substring(s):
    last_seen = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in last_seen:
            left = last_seen[ch] + 1
        last_seen[ch] = right
        best = max(best, right - left + 1)
    return best
`,
    solution: String.raw`def length_of_longest_substring(s):
    last_seen = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in last_seen:
            left = max(left, last_seen[ch] + 1)
        last_seen[ch] = right
        best = max(best, right - left + 1)
    return best
`,
    tests: String.raw`def test_abba():
    assert length_of_longest_substring("abba") == 2


def test_basic():
    assert length_of_longest_substring("abcabcbb") == 3


def test_no_repeats():
    assert length_of_longest_substring("abcdef") == 6


def _run_tests():
    tests = [
        ("abba trap", test_abba),
        ("basic", test_basic),
        ("no repeats", test_no_repeats),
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
      "Trace it on \"abba\" by hand: what is left when the last 'a' arrives?",
      "The previous 'a' was seen at index 0 — but left is already at 2 by then.",
      "Minimal fix: left = max(left, last_seen[ch] + 1).",
    ],
  },
  quiz: [
    {
      question: "What is the time complexity of the longest-substring window?",
      options: ["O(n²)", "O(n)", "O(n log n)", "O(n·k)"],
      answer: 1,
      explain: "Each character enters the window once and leaves once, and left only moves forward — O(n) total.",
    },
    {
      question: "Why must left be updated with max(left, last_seen[ch] + 1)?",
      options: [
        "To make the code faster",
        "So left never moves backwards into a duplicate",
        "To handle empty strings",
        "To count characters correctly",
      ],
      answer: 1,
      explain: "The previous occurrence may already be outside the window (behind left). Without max(), left jumps backwards and lets a duplicate back in — the 'abba' trap.",
    },
    {
      question: "What is the window invariant in the variable-size window?",
      options: [
        "The window always has the same size",
        "The substring in the window never contains a duplicate",
        "The window starts at index 0",
        "The window holds the whole string",
      ],
      answer: 1,
      explain: "At every step, the substring between left and right has no repeating characters. That invariant is what makes the recorded best length correct.",
    },
    {
      question: "Which question uses a variable-size window?",
      options: [
        "Maximum sum of 4 consecutive elements",
        "Longest substring without repeating characters",
        "Average of every window of size 3",
        "Does any window of size k sum to 10?",
      ],
      answer: 1,
      explain: "\"Longest\" means the size is not fixed — the window grows and shrinks. The others fix the size.",
    },
    {
      question: "Longest substring of \"bbbbb\" is what?",
      options: ["5", "1", "0", "2"],
      answer: 1,
      explain: "Every character repeats the previous one, so no valid window is longer than 1.",
    },
  ],
};
