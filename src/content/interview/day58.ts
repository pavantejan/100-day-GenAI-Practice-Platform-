import type { DayContent } from "../types";

/**
 * Interview Day 58 — Capstone 3, part 1: the DP problem bank.
 * Build a bank of 10 DP problems with a one-line state + recurrence
 * for each, and set up the timed mock (see scripts/verify-content.mjs).
 */
export const iday58: DayContent = {
  day: 58,
  phase: 3,
  kind: "capstone",
  title: "Capstone 3 — DP problem bank + timed mock",
  concept: "10-problem bank with state and recurrence each",
  minutes: 80,
  brief: `Capstone 3 — DP problem bank + timed mock. Build a bank of 10 DP problems, each with a one-line state and a one-line recurrence, covering the phase: climbing stairs, coin change, LIS, unique paths, edit distance, partition, longest palindromic substring, burst balloons, stocks with cooldown, and minimum work assignment. Then sit the timed 45-minute mock (Day 59): one DP problem and one backtracking problem, think aloud, no hints, followed by a written self-review. Portfolio artifact #3 is the bank plus the mock write-up.`,
  sections: [
    {
      heading: "Capstone 3 — DP problem bank + timed mock",
      text: `Capstone 3 — DP problem bank + timed mock. Build a bank of 10 DP problems, each with a one-line state and a one-line recurrence, covering the phase: climbing stairs, coin change, LIS, unique paths, edit distance, partition, longest palindromic substring, burst balloons, stocks with cooldown, and minimum work assignment. Then sit the timed 45-minute mock (Day 59): one DP problem and one backtracking problem, think aloud, no hints, followed by a written self-review. Portfolio artifact #3 is the bank plus the mock write-up.

Today you build the bank. Tomorrow you sit the mock and write it up. The bank is the revision tool and the mock is the test — the two days together are the phase gate, alongside the Day 57 exam at 80% or better.`,
      examples: [
        {
          title: "The bank, as a checklist",
          code: String.raw`BANK = [
    "climbing stairs",
    "coin change",
    "longest increasing subsequence",
    "unique paths with obstacles",
    "edit distance",
    "partition equal subset sum",
    "longest palindromic substring",
    "burst balloons",
    "stocks with cooldown",
    "minimum work assignment",
]
print("problems in the bank:", len(BANK))
for i, name in enumerate(BANK, 1):
    print(f"{i}. {name}")`,
          expectedOutput: "problems in the bank: 10\n1. climbing stairs\n2. coin change\n3. longest increasing subsequence\n4. unique paths with obstacles\n5. edit distance\n6. partition equal subset sum\n7. longest palindromic substring\n8. burst balloons\n9. stocks with cooldown\n10. minimum work assignment",
        },
      ],
    },
    {
      heading: "What to build: one entry per problem",
      text: `Each bank entry has exactly three lines: the problem name, the state (one sentence — what a table entry means), and the recurrence (one line — how it is computed from smaller entries). Write them from memory first, then check them against the day files and fix what is wrong. An entry you had to look up is an entry to drill again.

The ten problems and their states:

1. **Climbing stairs** — state: \`dp[i]\` is the ways to reach step \`i\`. Recurrence: \`dp[i] = dp[i-1] + dp[i-2]\`.
2. **Coin change** — state: \`dp[a]\` is the fewest coins for amount \`a\`. Recurrence: \`dp[a] = 1 + min(dp[a-c])\`.
3. **Longest increasing subsequence** — state: \`dp[i]\` is the LIS ending exactly at \`nums[i]\`. Recurrence: best earlier \`j\` with a smaller value, plus 1.
4. **Unique paths with obstacles** — state: \`dp[i][j]\` is the paths to cell \`(i, j)\`. Recurrence: above plus left, 0 on obstacles, edges stop at the first obstacle.
5. **Edit distance** — state: \`dp[i][j]\` is the distance between the two prefixes. Recurrence: match costs nothing, else 1 plus the cheapest of delete, insert, replace.
6. **Partition equal subset sum** — state: \`dp[w]\` is whether sum \`w\` is reachable. Recurrence: update backwards so each number is used once.
7. **Longest palindromic substring** — state: whether \`s[i:j+1]\` is a palindrome, or the centre being expanded. Recurrence: outer characters match and the inside is a palindrome.
8. **Burst balloons** — state: \`dp[l][r]\` is the best coins from interval \`[l, r]\`. Recurrence: try every balloon as the last one, neighbours are the interval boundaries.
9. **Stocks with cooldown** — state: hold vs cash. Recurrence: buy from the cash of two days ago, sell from yesterday's hold.
10. **Minimum work assignment** — state: the bitmask of jobs taken. Recurrence: give the next worker (popcount of the mask) each free job.

Milestone for today: all ten entries written, each checked against the day files, and every wrong entry corrected and re-written from memory once more. If an entry's state does not determine its recurrence, strengthen the state — that is the Day 56 lesson, applied.`,
      examples: [],
    },
    {
      heading: "How to use the bank, and what tomorrow looks like",
      text: `Use the bank as a diagnostic, not a document. Cover the recurrence column and try to reproduce it from the state alone. The entries you reproduce cleanly are understood; the ones you cannot are the ones to drill — re-do that day's challenge from scratch, without looking, before the mock.

Tomorrow (Day 59) is the timed mock: 45 minutes, one DP problem and one backtracking problem, think aloud, no hints. Pick the mock problems from the bank's neighbourhood but not from the bank itself — a fresh DP problem you have not already solved (house robber II, or word break) and a fresh backtracking problem (permutations II, or combination sum). Set a timer, talk through the state and recurrence out loud before coding, and write the self-review immediately afterwards while the decisions are still fresh: what you recognised, where you hesitated, what you would do differently.

Deliverable for the pair: the 10-entry bank and the mock write-up, kept together as portfolio artifact #3.`,
      examples: [],
    },
  ],
};
