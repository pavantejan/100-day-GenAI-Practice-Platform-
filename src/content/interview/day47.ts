import type { DayContent } from "../types";

/**
 * Interview Day 47 — DP on strings: palindromes.
 * Verified: the reference solution passes all tests, the buggy version
 * fails three of four bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday47: DayContent = {
  day: 47,
  phase: 3,
  kind: "content",
  title: "DP on strings: palindromes",
  concept: "Longest palindromic substring",
  minutes: 80,
  sections: [
    {
      heading: "Expand around the centre",
      text: `A palindrome reads the same forwards and backwards, so every palindrome has a centre and two matching sides. "babad" has "bab" centred at index 1 and "aba" centred at index 2. The longest palindromic substring is found by trying every centre and expanding outwards while the two sides match.

There are two kinds of centre: a single character (odd-length palindromes like "bab") and the gap between two characters (even-length palindromes like "bb" in "cbbd"). That is \`2n - 1\` centres for a string of length \`n\`, and each expansion is O(n) in the worst case, so the whole algorithm is O(n²) time and O(1) space.

> Why it matters in an interview: expand-around-centre is the expected answer — simpler than the DP table, and it shows you understand the structure of palindromes instead of just filling a table. Name both centre types before you write code.`,
      examples: [
        {
          title: "Expand around every centre",
          code: String.raw`def longest_palindrome(s):
    best = ""
    for centre in range(len(s)):
        for left, right in ((centre, centre), (centre, centre + 1)):
            l, r = left, right
            while l >= 0 and r < len(s) and s[l] == s[r]:
                l -= 1
                r += 1
            if r - l - 1 > len(best):
                best = s[l + 1:r]
    return best

print(longest_palindrome("babad"))
print(longest_palindrome("cbbd"))`,
          expectedOutput: "bab\nbb",
        },
      ],
    },
    {
      heading: "The DP table version",
      text: `The same problem as a table: \`dp[i][j]\` is True when \`s[i:j+1]\` is a palindrome. A single character is a palindrome (\`dp[i][i] = True\`); two equal adjacent characters are a palindrome (\`dp[i][i+1] = s[i] == s[i+1]\`); and a longer substring is a palindrome when its outer characters match and the inside is a palindrome (\`s[i] == s[j] and dp[i+1][j-1]\`).

The fill order matters: substrings of length 1 first, then length 2, then length 3, and so on — because \`dp[i][j]\` depends on the strictly shorter substring \`dp[i+1][j-1]\`. Fill by increasing length and the dependency is always ready. The answer is the longest substring with \`dp[i][j]\` True, which you track as you fill.

The table costs O(n²) space against O(1) for expansion, so expansion is the better answer in an interview — but the table is the version that generalises to counting palindromic substrings and to longest palindromic subsequence, so know both shapes.`,
      examples: [
        {
          title: "The palindrome table",
          code: String.raw`def longest_palindrome_dp(s):
    n = len(s)
    if n == 0:
        return ""
    dp = [[False] * n for _ in range(n)]
    best = s[0]
    for i in range(n):
        dp[i][i] = True
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            if s[i] == s[j] and (length == 2 or dp[i + 1][j - 1]):
                dp[i][j] = True
                if length > len(best):
                    best = s[i:j + 1]
    return best

print(longest_palindrome_dp("babad"))
print(longest_palindrome_dp("cbbd"))
print(longest_palindrome_dp("racecar"))`,
          expectedOutput: "bab\nbb\nracecar",
        },
      ],
    },
    {
      heading: "Off-by-one is the whole bug class",
      text: `Palindrome code is almost entirely boundary arithmetic: after the expansion loop stops, the palindrome is \`s[l + 1:r]\`, not \`s[l:r]\` — the loop overshoots by one on both sides before the mismatch stops it. Return \`s[l:r]\` and you drop the last character; return \`s[l + 1:r + 1]\` and you include the mismatching one. That single slice is today's bug hunt.

The other classic mistake is forgetting the even centres. A solution that only expands around single characters finds "bab" but never "bb", and fails every even-length test. When you write the two centre types as a pair — \`(centre, centre)\` and \`(centre, centre + 1)\` — the even case cannot be forgotten, because it is in the loop structure rather than in your memory.`,
      examples: [
        {
          title: "Both centre types, one loop",
          code: String.raw`# "cbbd": the answer "bb" is centred BETWEEN indices 1 and 2.
# A loop over single-character centres only would never find it.
s = "cbbd"
print(s[1:3])
print("odd centre 1:", s[1])
print("even centre 1-2:", s[1:3])`,
          expectedOutput: "bb\nodd centre 1: b\neven centre 1-2: bb",
        },
      ],
    },
  ],
  challenge: {
    title: "Longest palindromic substring",
    prompt: `Implement \`longest_palindrome(s)\`. Return the longest palindromic substring of \`s\`. If several have the same maximum length, any one is accepted. An empty string returns "".`,
    starter: String.raw`def longest_palindrome(s):
    """Return the longest palindromic substring of s."""
    raise NotImplementedError("longest_palindrome is not implemented yet")
`,
    solution: String.raw`def longest_palindrome(s):
    """Return the longest palindromic substring of s."""
    best = ""
    for centre in range(len(s)):
        for left, right in ((centre, centre), (centre, centre + 1)):
            l, r = left, right
            while l >= 0 and r < len(s) and s[l] == s[r]:
                l -= 1
                r += 1
            if r - l - 1 > len(best):
                best = s[l + 1:r]
    return best
`,
    tests: String.raw`def test_babad():
    assert longest_palindrome("babad") in ("bab", "aba")


def test_cbbd():
    assert longest_palindrome("cbbd") == "bb"


def test_single():
    assert longest_palindrome("a") == "a"


def test_two_different():
    assert longest_palindrome("ac") == "a"


def test_racecar():
    assert longest_palindrome("racecar") == "racecar"


def test_empty():
    assert longest_palindrome("") == ""


def _run_tests():
    tests = [
        ("babad", test_babad),
        ("cbbd", test_cbbd),
        ("single character", test_single),
        ("two different", test_two_different),
        ("racecar", test_racecar),
        ("empty string", test_empty),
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
      "Every palindrome has a centre. Try each one and expand while both sides match.",
      "There are two centre types: a single character (odd length) and the gap between two characters (even length).",
      "Minimal fix: for each centre, expand (centre, centre) and (centre, centre + 1); after the loop the palindrome is s[l + 1:r]; keep the longest.",
    ],
  },
  bugHunt: {
    title: "The palindrome that drops its last character",
    prompt: `This expand-around-centre returns the wrong slice after expanding, so every palindrome it finds is one character short. The tests below pin down the behaviour. Find the bug and fix it — the slice bounds are off by one.`,
    starter: String.raw`def longest_palindrome(s):
    best = ""
    for centre in range(len(s)):
        for left, right in ((centre, centre), (centre, centre + 1)):
            l, r = left, right
            while l >= 0 and r < len(s) and s[l] == s[r]:
                l -= 1
                r += 1
            if r - l - 1 > len(best):
                best = s[l:r]
    return best
`,
    solution: String.raw`def longest_palindrome(s):
    best = ""
    for centre in range(len(s)):
        for left, right in ((centre, centre), (centre, centre + 1)):
            l, r = left, right
            while l >= 0 and r < len(s) and s[l] == s[r]:
                l -= 1
                r += 1
            if r - l - 1 > len(best):
                best = s[l + 1:r]
    return best
`,
    tests: String.raw`def test_babad():
    assert longest_palindrome("babad") in ("bab", "aba")


def test_cbbd():
    assert longest_palindrome("cbbd") == "bb"


def test_single():
    assert longest_palindrome("a") == "a"


def test_racecar():
    assert longest_palindrome("racecar") == "racecar"


def _run_tests():
    tests = [
        ("babad", test_babad),
        ("cbbd", test_cbbd),
        ("single character", test_single),
        ("racecar", test_racecar),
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
      "Trace it on 'a': after the expansion loop, what are l and r, and what does s[l:r] give?",
      "The loop stops only after l and r have moved one step past the palindrome on both sides.",
      "Minimal fix: return the slice s[l + 1:r] instead of s[l:r].",
    ],
  },
  quiz: [
    {
      question: "How many centres does expand-around-centre try for a string of length n?",
      options: ["n", "n + 1", "2n - 1", "n²"],
      answer: 2,
      explain: "n single-character centres (odd length) plus n - 1 gaps between characters (even length) = 2n - 1 centres.",
    },
    {
      question: "Why is the palindrome after expansion s[l + 1:r] and not s[l:r]?",
      options: [
        "Python slices are 1-based",
        "The loop overshoots by one on both sides before the mismatch stops it",
        "The centre is counted twice",
        "l and r are swapped",
      ],
      answer: 1,
      explain: "The while loop decrements l and increments r one extra time — past the matching pair — before the condition fails, so both bounds must be pulled back by one.",
    },
    {
      question: "What happens if you only expand around single-character centres?",
      options: [
        "Nothing — all palindromes have a single centre",
        "You miss every even-length palindrome, like 'bb' in 'cbbd'",
        "The algorithm becomes O(n)",
        "You find longer palindromes instead",
      ],
      answer: 1,
      explain: "Even-length palindromes are centred on the gap between two characters; single-character centres can never produce them.",
    },
    {
      question: "In the DP table version, in what order must substrings be filled?",
      options: [
        "By increasing length, so dp[i + 1][j - 1] is ready",
        "By decreasing length",
        "Row by row, any order",
        "Column by column",
      ],
      answer: 0,
      explain: "dp[i][j] depends on the strictly shorter inside substring dp[i+1][j-1], so shorter lengths must be computed first.",
    },
    {
      question: "What is the time and space of expand-around-centre?",
      options: ["O(n) time, O(1) space", "O(n²) time, O(1) space", "O(n²) time, O(n²) space", "O(n log n) time, O(n) space"],
      answer: 1,
      explain: "2n - 1 centres, each expanding up to O(n) steps: O(n²) time, and only a few variables besides the answer: O(1) space.",
    },
  ],
};
