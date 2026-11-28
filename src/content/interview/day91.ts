import type { DayContent } from "../types";

export const iday91: DayContent = {
  day: 91,
  phase: 5,
  kind: "content",
  title: "Hard problems, part 2: regex matching",
  concept: "Regular expression matching (DP)",
  minutes: 80,
  sections: [
    {
      heading: "Regex matching is DP on two strings",
      text: `Regular expression matching asks whether a string matches a pattern where dot matches any single character and star means zero or more of the preceding element. It is a hard problem because star has two meanings at once: use the preceding element again, or skip it entirely.

The DP table makes that manageable. dp[i][j] means: does the first i characters of the string match the first j characters of the pattern? The table is filled row by row, and each cell only reads cells above it or to its left — the two directions that correspond to the two meanings of star.

This is the second hard problem of the phase for a reason. It tests whether you can hold a two-dimensional state in your head and fill it in the right order. The recurrence is three lines; the understanding is the whole day.`,
      examples: [
        {
          title: "The DP state, in one sentence",
          code: String.raw`print("dp[i][j]: first i chars of s match first j chars of p")
print("dot:  matches any one character")
print("star: zero of the previous element, or one more of it")`,
          expectedOutput: "dp[i][j]: first i chars of s match first j chars of p\ndot:  matches any one character\nstar: zero of the previous element, or one more of it",
        },
      ],
    },
    {
      heading: "The recurrence: dot, star, and plain characters",
      text: `For a plain character or a dot, the match is simple: dp[i][j] is True when the current characters match and dp[i-1][j-1] is True. The dot matches anything, so it only needs the previous cell.

For a star at pattern position j, there are two ways to match. Zero occurrences: ignore the star and its preceding element, so dp[i][j] takes dp[i][j-2]. One or more occurrences: the current string character must match the element before the star, and dp[i][j] takes dp[i-1][j] — the same pattern, one fewer string character.

The base cases matter as much as the recurrence. The empty string matches the empty pattern. A pattern like a star, b star can match the empty string, so the first row is filled by checking whether each star pair can be skipped. Get the first row wrong and the whole table is wrong.`,
      examples: [
        {
          title: "Regex matching with DP",
          code: String.raw`def is_match(s, p):
    m, n = len(s), len(p)
    dp = [[False] * (n + 1) for _ in range(m + 1)]
    dp[0][0] = True
    for j in range(2, n + 1):
        if p[j - 1] == "*":
            dp[0][j] = dp[0][j - 2]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if p[j - 1] == "*":
                dp[i][j] = dp[i][j - 2]
                if p[j - 2] == "." or p[j - 2] == s[i - 1]:
                    dp[i][j] = dp[i][j] or dp[i - 1][j]
            elif p[j - 1] == "." or p[j - 1] == s[i - 1]:
                dp[i][j] = dp[i - 1][j - 1]
    return dp[m][n]

print(is_match("aa", "a*"))
print(is_match("ab", ".*"))
print(is_match("aab", "c*a*b"))
print(is_match("mississippi", "mis*is*p*."))`,
          expectedOutput: "True\nTrue\nTrue\nFalse",
        },
      ],
    },
    {
      heading: "Trace the table, do not memorise it",
      text: `The way to own this problem is to trace a small table by hand: s is aab, p is c star a star b. Fill the first row (empty string against the pattern), then the first few rows, and watch how the star cells pull from the left and from above.

The two pulls are the two meanings of star. Pulling from two columns left is skipping the element. Pulling from the row above is using the element one more time. When you can point at a cell and say which pull it used and why, you understand the problem — and you can re-derive it in an interview even if you forget the code.

Common failure: treating star as matching the character after it, or forgetting the zero-occurrence case. Both show up immediately on the tests: a star b must match aab, which needs the c star to match zero characters.`,
      examples: [
        {
          title: "Watch the two pulls of star",
          code: String.raw`print("c*a*b against aab:")
print("c* matches zero c's -> pull from two columns left")
print("a* matches aa       -> pull from the row above, twice")
print("b matches b         -> pull diagonally")
print("Result: True")`,
          expectedOutput: "c*a*b against aab:\nc* matches zero c's -> pull from two columns left\na* matches aa       -> pull from the row above, twice\nb matches b         -> pull diagonally\nResult: True",
        },
      ],
    },
  ],
  challenge: {
    title: "Regular expression matching",
    prompt: `Implement is_match(s, p) returning True when the string s matches the pattern p. Dot matches any single character; star means zero or more of the preceding element. Use a DP table: dp[i][j] is whether the first i characters of s match the first j characters of p.`,
    starter: String.raw`def is_match(s, p):
    """True when s matches pattern p (. and * supported)."""
    raise NotImplementedError("is_match is not implemented yet")
`,
    solution: String.raw`def is_match(s, p):
    """True when s matches pattern p (. and * supported)."""
    m, n = len(s), len(p)
    dp = [[False] * (n + 1) for _ in range(m + 1)]
    dp[0][0] = True
    for j in range(2, n + 1):
        if p[j - 1] == "*":
            dp[0][j] = dp[0][j - 2]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if p[j - 1] == "*":
                dp[i][j] = dp[i][j - 2]
                if p[j - 2] == "." or p[j - 2] == s[i - 1]:
                    dp[i][j] = dp[i][j] or dp[i - 1][j]
            elif p[j - 1] == "." or p[j - 1] == s[i - 1]:
                dp[i][j] = dp[i - 1][j - 1]
    return dp[m][n]
`,
    tests: String.raw`def test_star_zero_or_more():
    assert is_match("aa", "a*") is True

def test_dot_star():
    assert is_match("ab", ".*") is True

def test_zero_occurrence():
    assert is_match("aab", "c*a*b") is True

def test_classic_false():
    assert is_match("mississippi", "mis*is*p*.") is False

def test_empty_vs_star():
    assert is_match("", "a*") is True

def test_plain_mismatch():
    assert is_match("aa", "a") is False


def _run_tests():
    tests = [
        ("star zero or more", test_star_zero_or_more),
        ("dot star", test_dot_star),
        ("zero occurrence", test_zero_occurrence),
        ("classic false", test_classic_false),
        ("empty vs star", test_empty_vs_star),
        ("plain mismatch", test_plain_mismatch),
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
      "State: dp[i][j] is whether the first i chars of s match the first j chars of p.",
      "Star has two moves: skip it (dp[i][j-2]) or use it again (dp[i-1][j]).",
      "Fill the first row first: patterns like a* can match the empty string.",
    ],
  },
  bugHunt: {
    title: "The regex matcher that cannot skip a star",
    prompt: `This is_match handles star as one-or-more but never as zero occurrences, so patterns that need to skip an element fail. The tests below pin down the behaviour. Find the bug and fix it — the zero case is missing.`,
    starter: String.raw`def is_match(s, p):
    m, n = len(s), len(p)
    dp = [[False] * (n + 1) for _ in range(m + 1)]
    dp[0][0] = True
    for j in range(2, n + 1):
        if p[j - 1] == "*":
            dp[0][j] = dp[0][j - 2]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if p[j - 1] == "*":
                dp[i][j] = False
                if p[j - 2] == "." or p[j - 2] == s[i - 1]:
                    dp[i][j] = dp[i - 1][j]
            elif p[j - 1] == "." or p[j - 1] == s[i - 1]:
                dp[i][j] = dp[i - 1][j - 1]
    return dp[m][n]
`,
    solution: String.raw`def is_match(s, p):
    m, n = len(s), len(p)
    dp = [[False] * (n + 1) for _ in range(m + 1)]
    dp[0][0] = True
    for j in range(2, n + 1):
        if p[j - 1] == "*":
            dp[0][j] = dp[0][j - 2]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if p[j - 1] == "*":
                dp[i][j] = dp[i][j - 2]
                if p[j - 2] == "." or p[j - 2] == s[i - 1]:
                    dp[i][j] = dp[i][j] or dp[i - 1][j]
            elif p[j - 1] == "." or p[j - 1] == s[i - 1]:
                dp[i][j] = dp[i - 1][j - 1]
    return dp[m][n]
`,
    tests: String.raw`def test_zero_occurrence_mid_string():
    assert is_match("ab", "a*c*b") is True

def test_star_repeats():
    assert is_match("aa", "a*") is True

def test_plain_mismatch():
    assert is_match("aa", "a") is False


def _run_tests():
    tests = [
        ("zero occurrence mid-string", test_zero_occurrence_mid_string),
        ("star repeats", test_star_repeats),
        ("plain mismatch", test_plain_mismatch),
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
      "Which test needs a star to match zero characters — and what does this version do there?",
      "Star means zero or more. This version only implements the or-more half.",
      "Minimal fix: start the star case with dp[i][j] = dp[i][j - 2], then OR in the one-more case.",
    ],
  },
  quiz: [
    {
      question: "What does dp[i][j] mean in regex matching?",
      options: [
        "The first i chars of s match the first j chars of p",
        "The i-th char equals the j-th char",
        "The pattern has i stars",
        "The string is i long",
      ],
      answer: 0,
      explain: "The state is the whole prefix match, and every cell reads earlier cells only.",
    },
    {
      question: "Star at pattern position j can match in how many ways?",
      options: [
        "One: repeat the previous element",
        "Two: skip it, or use it one more time",
        "Three: skip, use once, use twice",
        "It matches anything",
      ],
      answer: 1,
      explain: "Zero occurrences (dp[i][j-2]) or one more occurrence (dp[i-1][j]) — the two pulls in the table.",
    },
    {
      question: "Why must the first row of the table be filled specially?",
      options: [
        "It is the answer",
        "Patterns like a* can match the empty string",
        "The first row is always True",
        "It saves time",
      ],
      answer: 1,
      explain: "The empty string matches a star pair by skipping it, so dp[0][j] can be True for star patterns.",
    },
    {
      question: "is_match aab against c*a*b is True because of what?",
      options: [
        "c* matches the a",
        "c* matches zero c's, a* matches aa, b matches b",
        "The dot matches everything",
        "The pattern is longer than the string",
      ],
      answer: 1,
      explain: "The zero-occurrence case is doing the work: c star contributes nothing, a star takes both a's.",
    },
    {
      question: "What is the most reliable way to own this problem?",
      options: [
        "Memorise the code",
        "Trace a small table by hand and name which pull each star cell used",
        "Skip the base cases",
        "Use recursion only",
      ],
      answer: 1,
      explain: "Tracing the table shows the two star pulls in action — that understanding survives forgetting the code.",
    },
  ],
};
