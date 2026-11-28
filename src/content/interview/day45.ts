import type { DayContent } from "../types";

/**
 * Interview Day 45 — 2D DP, part 2: LCS and edit distance.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of four bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday45: DayContent = {
  day: 45,
  phase: 3,
  kind: "content",
  title: "2D DP, part 2: LCS and edit distance",
  concept: "Edit distance",
  minutes: 80,
  sections: [
    {
      heading: "Two strings, one table",
      text: `Edit distance asks for the fewest single-character edits — insert, delete, or replace — that turn \`word1\` into \`word2\`. "horse" becomes "ros" in 3 edits: replace h with r, delete r, delete e. The state is a pair of prefixes: \`dp[i][j]\` is the edit distance between the first \`i\` characters of \`word1\` and the first \`j\` characters of \`word2\`.

The base cases are the edges. Turning a prefix of length \`i\` into an empty string takes \`i\` deletions, so \`dp[i][0] = i\`; building a prefix of length \`j\` from nothing takes \`j\` insertions, so \`dp[0][j] = j\`. The answer is \`dp[m][n]\`, the bottom-right corner.

Longest common subsequence (LCS) is the same table with a different recurrence — same shape, same fill order, different combine step. Learn one, you have both.`,
      examples: [
        {
          title: "The table for 'ab' to 'ba'",
          code: String.raw`def edit_table(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp

for row in edit_table("ab", "ba"):
    print(row)`,
          expectedOutput: "[0, 1, 2]\n[1, 1, 1]\n[2, 1, 2]",
        },
      ],
    },
    {
      heading: "The three moves, and when matching is free",
      text: `At cell \`dp[i][j]\` you compare the last characters, \`word1[i - 1]\` and \`word2[j - 1]\`. If they are equal, the edit distance does not change: \`dp[i][j] = dp[i - 1][j - 1]\` — the matching characters cost nothing, and the problem shrinks to the two shorter prefixes.

If they differ, you pay 1 and take the cheapest of the three moves: delete from \`word1\` (\`dp[i - 1][j]\`), insert into \`word1\` (\`dp[i][j - 1]\`), or replace (\`dp[i - 1][j - 1]\`). The three predecessors are the diagonal, the cell above, and the cell to the left — and because the table is filled top to bottom, left to right, all three are final when you need them.

> Why it matters in an interview: this is the canonical 2D DP. Interviewers ask it to check whether you can hold a two-index state and a three-way recurrence in your head at once. Say the state first, then the three moves, then the equal-characters shortcut.`,
      examples: [
        {
          title: "Edit distance, end to end",
          code: String.raw`def min_distance(word1, word2):
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]

print(min_distance("horse", "ros"))
print(min_distance("intention", "execution"))
print(min_distance("", "abc"))`,
          expectedOutput: "3\n5\n3",
        },
      ],
    },
    {
      heading: "LCS is the same table, and the indices are the trap",
      text: `LCS keeps the same \`dp[i][j]\` over prefixes, but the recurrence is: if the last characters match, \`dp[i][j] = dp[i - 1][j - 1] + 1\`; otherwise \`dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])\`. The table for "abcde" and "ace" ends at 3. Same fill order, same base cases of 0 along the edges, different combine.

The trap in both problems is the indices. \`dp\` has \`m + 1\` rows and \`n + 1\` columns because it includes the empty prefix, but the strings are indexed from 0 — so the character for row \`i\` is \`word1[i - 1]\`, not \`word1[i]\`. Mixing those up is the classic off-by-one, and swapping the two strings' indices is the classic wrong answer: the table is not symmetric in the code even though the distance is symmetric in maths.

Space: each row depends only on the previous row, so two rows are enough — O(n) space. The full table is worth keeping when you need to reconstruct the actual edits, which is a common follow-up: walk back from \`dp[m][n]\` following the cheapest predecessor.`,
      examples: [
        {
          title: "LCS on the same skeleton",
          code: String.raw`def lcs(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]

print(lcs("abcde", "ace"))
print(lcs("abc", "abc"))
print(lcs("abc", "def"))`,
          expectedOutput: "3\n3\n0",
        },
      ],
    },
  ],
  challenge: {
    title: "Edit distance",
    prompt: `Implement \`min_distance(word1, word2)\`. Return the minimum number of single-character insertions, deletions, or replacements needed to turn \`word1\` into \`word2\`.`,
    starter: String.raw`def min_distance(word1, word2):
    """Return the edit distance between word1 and word2."""
    raise NotImplementedError("min_distance is not implemented yet")
`,
    solution: String.raw`def min_distance(word1, word2):
    """Return the edit distance between word1 and word2."""
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]
`,
    tests: String.raw`def test_horse():
    assert min_distance("horse", "ros") == 3


def test_intention():
    assert min_distance("intention", "execution") == 5


def test_empty_to_word():
    assert min_distance("", "abc") == 3


def test_identical():
    assert min_distance("abc", "abc") == 0


def test_swap():
    assert min_distance("ab", "ba") == 2


def test_delete_one():
    assert min_distance("a", "") == 1


def _run_tests():
    tests = [
        ("horse to ros", test_horse),
        ("intention to execution", test_intention),
        ("empty to word", test_empty_to_word),
        ("identical words", test_identical),
        ("swap two letters", test_swap),
        ("delete one", test_delete_one),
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
      "dp[i][j] is the distance between the first i chars of word1 and the first j chars of word2. What are dp[i][0] and dp[0][j]?",
      "Equal last characters cost nothing: dp[i][j] = dp[i - 1][j - 1]. Otherwise pay 1 plus the cheapest of delete, insert, replace.",
      "Minimal fix: fill the edges with i and j; for each cell, if word1[i - 1] == word2[j - 1] take dp[i - 1][j - 1], else 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]). Return dp[m][n].",
    ],
  },
  bugHunt: {
    title: "The edit distance that charges for a match",
    prompt: `This edit distance treats matching characters as if they needed a replacement, so identical words come out with a distance greater than 0. The tests below pin down the behaviour. Find the bug and fix it — the equal-characters case is wrong.`,
    starter: String.raw`def min_distance(word1, word2):
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]
`,
    solution: String.raw`def min_distance(word1, word2):
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]
`,
    tests: String.raw`def test_identical():
    assert min_distance("abc", "abc") == 0


def test_horse():
    assert min_distance("horse", "ros") == 3


def test_empty_to_word():
    assert min_distance("", "abc") == 3


def test_swap():
    assert min_distance("ab", "ba") == 2


def _run_tests():
    tests = [
        ("identical words", test_identical),
        ("horse to ros", test_horse),
        ("empty to word", test_empty_to_word),
        ("swap two letters", test_swap),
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
      "What should the distance be between two identical words? What does this version return for 'abc' and 'abc'?",
      "A matching pair of characters is progress, not an edit — it should cost nothing.",
      "Minimal fix: in the equal-characters branch, drop the + 1 so dp[i][j] = dp[i - 1][j - 1].",
    ],
  },
  quiz: [
    {
      question: "In edit distance, what does dp[i][j] mean?",
      options: [
        "The distance between the full words",
        "The edit distance between the first i chars of word1 and the first j chars of word2",
        "The number of matching characters so far",
        "The length of the longest common subsequence",
      ],
      answer: 1,
      explain: "dp is over prefixes: dp[i][j] is the distance between word1[:i] and word2[:j]; the answer is dp[m][n].",
    },
    {
      question: "Why is dp[i][0] = i?",
      options: [
        "It is a placeholder value",
        "Turning a prefix of length i into an empty string takes i deletions",
        "The first column is never used",
        "It counts insertions instead",
      ],
      answer: 1,
      explain: "With nothing to match against, every character must be deleted — i deletions for a prefix of length i.",
    },
    {
      question: "When the last characters match, what is dp[i][j]?",
      options: [
        "dp[i - 1][j - 1] + 1",
        "dp[i - 1][j - 1]",
        "1 + min of the three neighbours",
        "0",
      ],
      answer: 1,
      explain: "A match costs nothing: the distance is the distance between the two shorter prefixes.",
    },
    {
      question: "What is the edit distance between 'horse' and 'ros'?",
      options: ["2", "3", "4", "5"],
      answer: 1,
      explain: "Replace h with r, delete r, delete e — 3 edits.",
    },
    {
      question: "What is the most common index mistake in 2D string DP?",
      options: [
        "Using word1[i] instead of word1[i - 1], forgetting the empty-prefix row",
        "Filling the table right to left",
        "Using a list instead of a tuple",
        "Starting the loops at 0 instead of 1",
      ],
      answer: 0,
      explain: "The table has m + 1 rows for the empty prefix, so row i corresponds to character word1[i - 1]. Using word1[i] reads the wrong character.",
    },
  ],
};
