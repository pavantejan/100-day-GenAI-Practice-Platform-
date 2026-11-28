import type { DayContent } from "../types";

/**
 * Interview Day 65 — String algorithms: KMP and Rabin-Karp.
 * Verified: the reference solution passes all tests, the buggy version
 * fails the overlapping-pattern tests (see scripts/verify-content.mjs).
 */
export const iday65: DayContent = {
  day: 65,
  phase: 4,
  kind: "content",
  title: "String algorithms: KMP and Rabin-Karp",
  concept: "Implement KMP substring search",
  minutes: 80,
  sections: [
    {
      heading: "The naive search redoes work",
      text: `Substring search asks: where does \`needle\` first occur in \`haystack\`? The naive version tries every start position and compares character by character. When a mismatch happens, it moves one step right and starts the comparison over from the needle's first character.

That restart is the waste. Suppose the needle is \`aabaaac\` and the text has \`aabaaa\` followed by a mismatch. The naive search has already matched six characters; it throws all of that away and starts again at the next position, re-comparing characters it already knows match. On text like \`aaaaa…\` with needle \`aaaab\`, that is O(n·m) work.

KMP — Knuth-Morris-Pratt — never moves the text pointer backwards and never re-compares a text character. When a mismatch happens, it uses what it already knows about the needle to jump the needle pointer to the longest prefix of the needle that is also a suffix of what matched so far. The text pointer only ever moves forward, so the whole search is O(n + m).`,
      examples: [
        {
          title: "Naive search restarts after every mismatch",
          code: String.raw`def naive_search(text, pattern):
    for i in range(len(text) - len(pattern) + 1):
        match = True
        for j in range(len(pattern)):
            if text[i + j] != pattern[j]:
                match = False
                break
        if match:
            return i
    return -1

print(naive_search("ababcabcab", "abc"))  # 2
print(naive_search("aaaaa", "bba"))        # -1
print(naive_search("hello", "ll"))         # 2`,
          expectedOutput: "2\n-1\n2",
        },
      ],
    },
    {
      heading: "The prefix function is the whole trick",
      text: `The prefix function \`pi\` answers one question for every position in the needle: what is the length of the longest proper prefix of the needle up to here that is also a suffix? For \`ababaca\`, \`pi\` is \`[0, 0, 1, 2, 3, 0, 1]\` — at index 4, the prefix \`aba\` (length 3) is also a suffix of \`ababa\`.

Computing \`pi\` is itself a KMP-style walk: keep a length \`j\` of the current matching prefix. For each new character, while it mismatches the next prefix character, fall back with \`j = pi[j - 1]\` — that is the same "longest prefix that is also a suffix" idea, applied one step back. When it matches, extend \`j\` by one. That is O(m).

The search uses \`pi\` the same way. Walk the text with \`j\` tracking how much of the needle matches. On a mismatch, fall back with \`j = pi[j - 1]\` instead of restarting — the text pointer never moves back. On a full match, return the start index. Both halves are the same idea: a mismatch does not erase the partial match, it shortens it to the longest prefix that still fits.

> Why it matters in an interview: KMP is the string-algorithm question. Interviewers want the prefix function built correctly — the \`pi[j - 1]\` fallback, not a reset to zero — and the search that never moves the text pointer backwards.`,
      examples: [
        {
          title: "The prefix function, step by step",
          code: String.raw`def prefix_function(s):
    pi = [0] * len(s)
    j = 0
    for i in range(1, len(s)):
        while j > 0 and s[i] != s[j]:
            j = pi[j - 1]
        if s[i] == s[j]:
            j += 1
        pi[i] = j
    return pi

print(prefix_function("ababaca"))  # [0, 0, 1, 2, 3, 0, 1]
print(prefix_function("aaaa"))     # [0, 1, 2, 3]
print(prefix_function("abcab"))    # [0, 0, 0, 1, 2]`,
          expectedOutput: "[0, 0, 1, 2, 3, 0, 1]\n[0, 1, 2, 3]\n[0, 0, 0, 1, 2]",
        },
        {
          title: "KMP search: the text pointer never moves back",
          code: String.raw`def prefix_function(s):
    pi = [0] * len(s)
    j = 0
    for i in range(1, len(s)):
        while j > 0 and s[i] != s[j]:
            j = pi[j - 1]
        if s[i] == s[j]:
            j += 1
        pi[i] = j
    return pi

def kmp_search(text, pattern):
    if pattern == "":
        return 0
    pi = prefix_function(pattern)
    j = 0
    for i in range(len(text)):
        while j > 0 and text[i] != pattern[j]:
            j = pi[j - 1]
        if text[i] == pattern[j]:
            j += 1
        if j == len(pattern):
            return i - j + 1
    return -1

print(kmp_search("ababcabcab", "abc"))  # 2
print(kmp_search("hello", "ll"))        # 2
print(kmp_search("aaaaa", "bba"))       # -1
print(kmp_search("abc", ""))            # 0`,
          expectedOutput: "2\n2\n-1\n0",
        },
      ],
    },
    {
      heading: "Overlapping matches, and Rabin-Karp",
      text: `Overlapping matches are where KMP earns its keep. In \`aaaa\`, the pattern \`aa\` occurs at 0, 1 and 2. A search that resets to zero after a match misses the overlaps; KMP continues with \`j = pi[j - 1]\` after a match and finds all of them. The same fallback is what makes the prefix function itself correct.

Rabin-Karp is the other classic string search. Instead of comparing characters, it hashes every window of the text with a rolling hash — the hash of the next window is computed from the previous one in O(1) — and only compares characters when the hashes match. It is O(n + m) on average and shines when you search for many patterns in one text, but a hash collision can force a full comparison, so its worst case is O(n·m). KMP has no such caveat: its O(n + m) is guaranteed.

In production, substring search shows up in log scanning, plagiarism checks, DNA sequence matching and intrusion detection — anywhere a pattern must be found in a stream without re-reading it.`,
      examples: [
        {
          title: "KMP finds overlapping matches",
          code: String.raw`def prefix_function(s):
    pi = [0] * len(s)
    j = 0
    for i in range(1, len(s)):
        while j > 0 and s[i] != s[j]:
            j = pi[j - 1]
        if s[i] == s[j]:
            j += 1
        pi[i] = j
    return pi

def kmp_find_all(text, pattern):
    pi = prefix_function(pattern)
    j = 0
    found = []
    for i in range(len(text)):
        while j > 0 and text[i] != pattern[j]:
            j = pi[j - 1]
        if text[i] == pattern[j]:
            j += 1
        if j == len(pattern):
            found.append(i - j + 1)
            j = pi[j - 1]  # keep going: overlaps count
    return found

print(kmp_find_all("aaaa", "aa"))    # [0, 1, 2]
print(kmp_find_all("ababab", "aba"))  # [0, 2]`,
          expectedOutput: "[0, 1, 2]\n[0, 2]",
        },
      ],
    },
  ],
  challenge: {
    title: "KMP substring search",
    prompt: `Implement \`str_str(haystack, needle)\` using KMP. Return the index of the first occurrence of \`needle\` in \`haystack\`, or -1 when it does not occur. Return 0 when \`needle\` is empty. Build the prefix function with the \`pi[j - 1]\` fallback, and never move the text pointer backwards.`,
    starter: String.raw`def str_str(haystack, needle):
    """Return the first index of needle in haystack, or -1. KMP, O(n + m)."""
    raise NotImplementedError("str_str is not implemented yet")
`,
    solution: String.raw`def _prefix_function(s):
    pi = [0] * len(s)
    j = 0
    for i in range(1, len(s)):
        while j > 0 and s[i] != s[j]:
            j = pi[j - 1]
        if s[i] == s[j]:
            j += 1
        pi[i] = j
    return pi


def str_str(haystack, needle):
    """Return the first index of needle in haystack, or -1. KMP, O(n + m)."""
    if needle == "":
        return 0
    pi = _prefix_function(needle)
    j = 0
    for i in range(len(haystack)):
        while j > 0 and haystack[i] != needle[j]:
            j = pi[j - 1]
        if haystack[i] == needle[j]:
            j += 1
        if j == len(needle):
            return i - j + 1
    return -1
`,
    tests: String.raw`def test_classic():
    assert str_str("sadbutsad", "sad") == 0
    assert str_str("ababcabcab", "abc") == 2
    assert str_str("hello", "ll") == 2


def test_not_found():
    assert str_str("aaaaa", "bba") == -1
    assert str_str("abc", "d") == -1


def test_empty_needle():
    assert str_str("abc", "") == 0
    assert str_str("", "") == 0


def test_needle_longer_than_haystack():
    assert str_str("ab", "abc") == -1


def test_overlapping_prefix():
    # The partial match "aabaaa" must not be thrown away.
    assert str_str("aabaaab", "aabaaac") == -1
    assert str_str("aabaaac", "aabaaac") == 0
    assert str_str("xaabaaac", "aabaaac") == 1


def test_repeated_chars():
    assert str_str("aaaaa", "aaa") == 0
    assert str_str("mississippi", "issip") == 4


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("not found", test_not_found),
        ("empty needle", test_empty_needle),
        ("needle longer than haystack", test_needle_longer_than_haystack),
        ("overlapping prefix", test_overlapping_prefix),
        ("repeated characters", test_repeated_chars),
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
      "Build the prefix function first: pi[i] is the length of the longest proper prefix of needle[:i+1] that is also a suffix.",
      "In both the prefix function and the search, a mismatch falls back with j = pi[j - 1] — never reset j to 0.",
      "Minimal fix: in the search loop, while j > 0 and haystack[i] != needle[j]: j = pi[j - 1]; then if they match, j += 1; return i - j + 1 when j reaches len(needle).",
    ],
  },
  bugHunt: {
    title: "The KMP that forgets its partial match",
    prompt: `This KMP search resets the needle pointer to zero on every mismatch instead of falling back through the prefix table, so it misses matches that overlap a partial match. The tests below pin down the behaviour. Find the bug and fix it — one fallback line is wrong.`,
    starter: String.raw`def _prefix_function(s):
    pi = [0] * len(s)
    j = 0
    for i in range(1, len(s)):
        while j > 0 and s[i] != s[j]:
            j = pi[j - 1]
        if s[i] == s[j]:
            j += 1
        pi[i] = j
    return pi


def str_str(haystack, needle):
    if needle == "":
        return 0
    pi = _prefix_function(needle)
    j = 0
    for i in range(len(haystack)):
        while j > 0 and haystack[i] != needle[j]:
            j = 0
        if haystack[i] == needle[j]:
            j += 1
        if j == len(needle):
            return i - j + 1
    return -1
`,
    solution: String.raw`def _prefix_function(s):
    pi = [0] * len(s)
    j = 0
    for i in range(1, len(s)):
        while j > 0 and s[i] != s[j]:
            j = pi[j - 1]
        if s[i] == s[j]:
            j += 1
        pi[i] = j
    return pi


def str_str(haystack, needle):
    if needle == "":
        return 0
    pi = _prefix_function(needle)
    j = 0
    for i in range(len(haystack)):
        while j > 0 and haystack[i] != needle[j]:
            j = pi[j - 1]
        if haystack[i] == needle[j]:
            j += 1
        if j == len(needle):
            return i - j + 1
    return -1
`,
    tests: String.raw`def test_overlapping_prefix():
    # After matching "ababa" and mismatching, the "aba" prefix must survive.
    assert str_str("abababac", "ababac") == 2
    assert str_str("aaab", "aab") == 1
    assert str_str("aabaaab", "aabaaac") == -1


def test_repeated_chars():
    assert str_str("aaaaa", "aaa") == 0
    assert str_str("mississippi", "issip") == 4


def test_classic():
    assert str_str("ababcabcab", "abc") == 2
    assert str_str("hello", "ll") == 2


def _run_tests():
    tests = [
        ("overlapping prefix", test_overlapping_prefix),
        ("repeated characters", test_repeated_chars),
        ("classic", test_classic),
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
      "Trace str_str(\"xaabaaac\", \"aabaaac\"): after matching six characters, the seventh mismatches. What should j become — and what does the buggy code set it to?",
      "Resetting j to 0 throws away the partial match. The prefix table exists precisely so a mismatch shortens the match instead of erasing it.",
      "Minimal fix: in the search loop, replace j = 0 with j = pi[j - 1] inside the mismatch while loop.",
    ],
  },
  quiz: [
    {
      question: "What does the prefix function pi[i] store?",
      options: [
        "The number of times the character appears",
        "The length of the longest proper prefix of needle[:i+1] that is also a suffix",
        "The index of the first match",
        "The hash of the prefix",
      ],
      answer: 1,
      explain: "pi[i] is the longest proper prefix of the needle up to i that is also a suffix of that prefix — the fallback length after a mismatch.",
    },
    {
      question: "On a mismatch, KMP sets j to what?",
      options: ["0", "j - 1", "pi[j - 1]", "len(needle) - 1"],
      answer: 2,
      explain: "j = pi[j - 1] shortens the partial match to the longest prefix that still fits. Resetting to 0 would throw the partial match away.",
    },
    {
      question: "What is KMP's time complexity for a text of length n and a pattern of length m?",
      options: ["O(n·m)", "O(n + m)", "O(n log m)", "O(n²)"],
      answer: 1,
      explain: "The text pointer never moves backwards and the prefix function is O(m), so the total is O(n + m).",
    },
    {
      question: "Why does KMP find overlapping matches like \"aa\" in \"aaaa\" at 0, 1 and 2?",
      options: [
        "It restarts the search at every position",
        "After a match it continues with j = pi[j - 1] instead of resetting",
        "It compares the pattern backwards",
        "It hashes every window",
      ],
      answer: 1,
      explain: "Falling back through the prefix table after a match keeps the overlapping prefix alive, so the next occurrence is found without re-scanning.",
    },
    {
      question: "How does Rabin-Karp differ from KMP?",
      options: [
        "It uses a rolling hash and compares characters only when hashes match",
        "It is always faster than KMP",
        "It never needs a prefix table because it sorts the text",
        "It only works on binary strings",
      ],
      answer: 0,
      explain: "Rabin-Karp hashes each window in O(1) via the rolling hash and verifies on hash equality. A collision can force a full comparison, so its worst case is O(n·m) while KMP's O(n + m) is guaranteed.",
    },
  ],
};
