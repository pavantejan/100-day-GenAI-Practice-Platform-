import type { DayContent } from "../types";

/**
 * Interview Day 55 — Advanced sliding window: minimum window.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of four bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday55: DayContent = {
  day: 55,
  phase: 3,
  kind: "content",
  title: "Advanced sliding window: minimum window",
  concept: "Minimum window substring",
  minutes: 80,
  sections: [
    {
      heading: "Expand until valid, then shrink until it breaks",
      text: `Minimum window substring: given \`s\` and \`t\`, find the shortest substring of \`s\` that contains every character of \`t\` (with multiplicity). For \`s = "ADOBECODEBANC"\` and \`t = "ABC"\`, the answer is "BANC". The window is variable-size, like Day 5's longest substring — but the goal is the shortest valid window, not the longest invalid-free one.

The algorithm has two phases inside one loop. Expand the right edge until the window is valid — it contains every character \`t\` needs, in the required counts. Then shrink the left edge, one character at a time, while the window stays valid, recording the shortest valid window seen. When the window breaks, expand again. Each edge moves only forward, so the whole pass is O(n).

> Why it matters in an interview: "expand until valid, shrink until it breaks" is the variable-window template. It solves minimum window, longest substring with k distinct characters, and every "shortest subarray with a property" question. Learn the template, not the problem.`,
      examples: [
        {
          title: "The classic example",
          code: String.raw`def min_window(s, t):
    from collections import Counter
    need = Counter(t)
    window = Counter()
    formed = 0
    required = len(need)
    left = 0
    best = ""
    for right, ch in enumerate(s):
        window[ch] += 1
        if ch in need and window[ch] == need[ch]:
            formed += 1
        while formed == required:
            if not best or right - left + 1 < len(best):
                best = s[left:right + 1]
            out = s[left]
            window[out] -= 1
            if out in need and window[out] < need[out]:
                formed -= 1
            left += 1
    return best

print(min_window("ADOBECODEBANC", "ABC"))
print(min_window("a", "a"))
print(min_window("a", "aa"))`,
          expectedOutput: "BANC\na\n",
        },
      ],
    },
    {
      heading: "formed counts satisfied characters, not characters",
      text: `The bookkeeping is the whole problem. \`need\` is the count of each character \`t\` requires. \`window\` is the count of each character currently in the window. \`formed\` is the number of distinct characters whose window count has reached their required count — not the number of characters, and not the total count. The window is valid exactly when \`formed == len(need)\`.

The check \`window[ch] == need[ch]\` on arrival is what makes \`formed\` exact: a character only increments \`formed\` at the moment its count reaches the requirement, never before and never again for extra copies. And on the way out, \`formed\` decrements exactly when a count drops below its requirement. That pair of checks is today's bug hunt — drop the decrement and \`formed\` stays satisfied forever, so the window keeps shrinking past validity and records windows that are not valid at all.

Edge cases: \`t\` longer than \`s\` (impossible, return ""), \`t\` with a character \`s\` never has (impossible), and \`t\` empty — not in the tests, but worth asking about.`,
      examples: [
        {
          title: "Watch formed change",
          code: String.raw`# s = "ADOBECODEBANC", t = "ABC". need = {A: 1, B: 1, C: 1}.
# right = 5 ("ADOBEC"): window has A, B, C once each — formed = 3, valid.
# Shrink: drop A -> formed = 2, invalid. Expand again.
# right = 10 ("...BANC"): window "BANC" is valid and shorter.
print("need: A=1, B=1, C=1")
print("first valid window: ADOBEC (length 6)")
print("shortest valid window: BANC (length 4)")`,
          expectedOutput: "need: A=1, B=1, C=1\nfirst valid window: ADOBEC (length 6)\nshortest valid window: BANC (length 4)",
        },
      ],
    },
    {
      heading: "The same template, other problems",
      text: `Change the validity condition and the template solves a different problem. Longest substring with at most k distinct characters: expand until the distinct count exceeds k, then shrink until it is k again, tracking the longest. Smallest subarray with sum at least K (positive numbers only): expand until the sum reaches K, shrink while it stays above K, tracking the shortest. The structure — expand, shrink, record — never changes; only the condition does.

Complexity is O(n) time: each index enters the window once (right edge) and leaves once (left edge). Space is O(1) in the alphabet sense — the counters hold at most the distinct characters of \`s\` and \`t\`, which for ASCII is a constant 128, and for the general case is O(|s| + |t|) distinct characters.`,
      examples: [
        {
          title: "Same template, longest with k distinct",
          code: String.raw`def longest_k_distinct(s, k):
    from collections import Counter
    window = Counter()
    left = 0
    best = 0
    for right, ch in enumerate(s):
        window[ch] += 1
        while len(window) > k:
            window[s[left]] -= 1
            if window[s[left]] == 0:
                del window[s[left]]
            left += 1
        best = max(best, right - left + 1)
    return best

print(longest_k_distinct("eceba", 2))
print(longest_k_distinct("aa", 1))`,
          expectedOutput: "3\n2",
        },
      ],
    },
  ],
  challenge: {
    title: "Minimum window substring",
    prompt: `Implement \`min_window(s, t)\`. Return the shortest substring of \`s\` containing every character of \`t\` (counting duplicates). Return "" if no such substring exists. If several windows tie for shortest, any one is accepted.`,
    starter: String.raw`def min_window(s, t):
    """Return the shortest substring of s containing all chars of t."""
    raise NotImplementedError("min_window is not implemented yet")
`,
    solution: String.raw`from collections import Counter


def min_window(s, t):
    """Return the shortest substring of s containing all chars of t."""
    need = Counter(t)
    window = Counter()
    formed = 0
    required = len(need)
    left = 0
    best = ""
    for right, ch in enumerate(s):
        window[ch] += 1
        if ch in need and window[ch] == need[ch]:
            formed += 1
        while formed == required:
            if not best or right - left + 1 < len(best):
                best = s[left:right + 1]
            out = s[left]
            window[out] -= 1
            if out in need and window[out] < need[out]:
                formed -= 1
            left += 1
    return best
`,
    tests: String.raw`def test_classic():
    assert min_window("ADOBECODEBANC", "ABC") == "BANC"


def test_single():
    assert min_window("a", "a") == "a"


def test_impossible():
    assert min_window("a", "aa") == ""


def test_exact():
    assert min_window("aa", "aa") == "aa"


def test_end():
    assert min_window("ab", "b") == "b"


def test_middle():
    assert min_window("abc", "ac") == "abc"


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("single character", test_single),
        ("impossible", test_impossible),
        ("exact match", test_exact),
        ("window at the end", test_end),
        ("whole string", test_middle),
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
      "Two counters: need (what t requires) and window (what the current window holds). When is the window valid?",
      "Track formed: the number of distinct characters whose window count has reached its required count. Expand until formed == len(need), then shrink while it stays true.",
      "Minimal fix: on expanding, formed += 1 when window[ch] == need[ch]; on shrinking, formed -= 1 when a needed count drops below its requirement. Record the shortest valid window.",
    ],
  },
  bugHunt: {
    title: "The window that never stops shrinking",
    prompt: `This minimum window forgets to decrement formed when a needed character leaves the window, so the window stays "valid" forever and shrinks past the point where it still contains t. The tests below pin down the behaviour. Find the bug and fix it — one check is missing on the way out.`,
    starter: String.raw`from collections import Counter


def min_window(s, t):
    need = Counter(t)
    window = Counter()
    formed = 0
    required = len(need)
    left = 0
    best = ""
    for right, ch in enumerate(s):
        window[ch] += 1
        if ch in need and window[ch] == need[ch]:
            formed += 1
        while formed == required:
            if not best or right - left + 1 < len(best):
                best = s[left:right + 1]
            out = s[left]
            window[out] -= 1
            left += 1
    return best
`,
    solution: String.raw`from collections import Counter


def min_window(s, t):
    need = Counter(t)
    window = Counter()
    formed = 0
    required = len(need)
    left = 0
    best = ""
    for right, ch in enumerate(s):
        window[ch] += 1
        if ch in need and window[ch] == need[ch]:
            formed += 1
        while formed == required:
            if not best or right - left + 1 < len(best):
                best = s[left:right + 1]
            out = s[left]
            window[out] -= 1
            if out in need and window[out] < need[out]:
                formed -= 1
            left += 1
    return best
`,
    tests: String.raw`def test_classic():
    assert min_window("ADOBECODEBANC", "ABC") == "BANC"


def test_single():
    assert min_window("a", "a") == "a"


def test_impossible():
    assert min_window("a", "aa") == ""


def test_exact():
    assert min_window("aa", "aa") == "aa"


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("single character", test_single),
        ("impossible", test_impossible),
        ("exact match", test_exact),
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
      "Trace it on 'a' with t = 'a': after the window is recorded, what happens when the 'a' leaves the window?",
      "formed is only ever incremented here — nothing ever brings it back down when a needed character drops out.",
      "Minimal fix: after window[out] -= 1, add: if out in need and window[out] < need[out]: formed -= 1.",
    ],
  },
  quiz: [
    {
      question: "What does formed count in minimum window?",
      options: [
        "The number of characters in the window",
        "The number of distinct characters whose window count has reached its required count",
        "The number of characters in t",
        "The length of the best window so far",
      ],
      answer: 1,
      explain: "formed counts satisfied distinct characters. The window is valid exactly when formed == len(need).",
    },
    {
      question: "What is the minimum window of 'ADOBECODEBANC' for 'ABC'?",
      options: ["ADOBEC", "BANC", "CODEBA", "ANC"],
      answer: 1,
      explain: "BANC contains A, B and C in 4 characters — shorter than the first valid window ADOBEC (6).",
    },
    {
      question: "Why must formed decrement when a needed character leaves the window?",
      options: [
        "To keep the counters small",
        "Otherwise the window stays 'valid' after it stops containing t, and shrinking records invalid windows",
        "To make the loop terminate",
        "To handle duplicate characters",
      ],
      answer: 1,
      explain: "formed is the validity signal. If it never drops, the shrink loop keeps going and records windows that no longer contain all of t.",
    },
    {
      question: "What is the time complexity of minimum window?",
      options: ["O(n²)", "O(n log n)", "O(n)", "O(n × |t|)"],
      answer: 2,
      explain: "Each edge moves only forward — every character enters once and leaves once — so the whole pass is O(n).",
    },
    {
      question: "Minimum window of 'a' for 'aa' is what?",
      options: ["'a'", "''", "'aa'", "None"],
      answer: 1,
      explain: "t needs two a's and s has only one, so no valid window exists and the answer is the empty string.",
    },
  ],
};
