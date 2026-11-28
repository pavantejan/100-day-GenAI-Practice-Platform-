import type { DayContent } from "../types";

/**
 * Interview Day 57 — Review and phase exam.
 * Phase 3 exam: timed, no AI help. Five questions sampling the phase's
 * main themes (see scripts/verify-content.mjs).
 */
export const iday57: DayContent = {
  day: 57,
  phase: 3,
  kind: "exam",
  title: "Review and phase exam",
  concept: "Timed, no AI help",
  minutes: 80,
  sections: [
    {
      heading: "Phase 3 recap: the ideas that matter most",
      text: `Four ideas carry the whole phase. First, **state and recurrence**: every DP problem is two sentences — what a table entry means, and how it is computed from smaller entries. If you can write those two sentences, the code is a loop. Climbing stairs, coin change, LIS, edit distance, burst balloons — all of them are the same two sentences with different details.

Second, **memoisation vs tabulation**: the same recurrence, written top-down with a cache or bottom-up with a table. Memoisation follows the recurrence directly; tabulation controls the order and the space. The cache key is the state, and keying it wrong is the classic memoisation bug.

Third, **the loop direction decides the problem**: in knapsack, a backwards inner loop uses each item once (0/1), a forwards loop reuses it (unbounded). In interval DP, fill by increasing length or the subproblems are not ready. In 2D string DP, the table has an extra row and column for the empty prefix, and the character for row \`i\` is \`word[i - 1]\`.

Fourth, **the state is the pattern**: one index for 1D DP, two for grids and strings, an interval for burst balloons, hold vs cash for state machines, a bitmask for assignment, three attack sets for N-queens, a window plus a formed count for minimum window. Recognising the state is recognising the problem.`,
      examples: [],
    },
    {
      heading: "How the exam works",
      text: `This exam is timed and closed-book: no AI help, no notes, no peeking at the day files. Work through the five questions below in order, and score yourself honestly — the phase gate is 80%, which means at least 4 out of 5.

The questions sample the phase's themes rather than its days: memoisation vs tabulation, the 1D state, the knapsack loop direction, the 2D string table, and the bitmask state. If you miss one, the fix is specific — go back to that day, re-read the two sentences for its problem, and re-do its challenge from scratch before the capstone mock.

After the exam, Days 58–59 are the capstone: a bank of 10 DP problems with state and recurrence each, plus a timed 45-minute mock — one DP problem, one backtracking problem, think aloud, no hints. The bank is built from the state map you rehearsed on Day 56.`,
      examples: [],
    },
  ],
  quiz: [
    {
      question: "What is the key difference between memoisation and tabulation?",
      options: [
        "Memoisation is top-down recursion with a cache; tabulation is bottom-up table filling",
        "Memoisation is always faster",
        "Tabulation cannot handle base cases",
        "Memoisation uses no extra memory",
      ],
      answer: 0,
      explain: "Memoisation starts from the answer and recurses down, caching results; tabulation starts from the base cases and fills a table in order. Same recurrence, different direction.",
    },
    {
      question: "In the LIS table, what does dp[i] mean, and why does that wording matter?",
      options: [
        "The LIS in the first i elements — the answer is dp[-1]",
        "The LIS ending exactly at nums[i] — only 'ending here' tells you whether nums[i] can extend it",
        "The number of increasing pairs up to i",
        "The LIS starting at nums[i]",
      ],
      answer: 1,
      explain: "\"Ending exactly at i\" pins the last value, which is what makes the recurrence possible. A vaguer state cannot determine the recurrence.",
    },
    {
      question: "In the 1D knapsack table, what does a forwards inner loop do?",
      options: [
        "Nothing different — direction does not matter",
        "It turns 0/1 knapsack into unbounded knapsack, because dp[w - x] may already include x",
        "It makes the algorithm faster",
        "It fixes the off-by-one error",
      ],
      answer: 1,
      explain: "Forwards, dp[w - x] has already been updated by this item, so the item is used more than once. Backwards keeps each item to a single use.",
    },
    {
      question: "In edit distance, when the last characters match, what is dp[i][j]?",
      options: [
        "dp[i - 1][j - 1] + 1",
        "dp[i - 1][j - 1]",
        "1 + min of the three neighbours",
        "0",
      ],
      answer: 1,
      explain: "A match costs nothing: the distance is the distance between the two shorter prefixes. Charging for a match is the classic bug.",
    },
    {
      question: "In bitmask DP assignment, how do you know which worker to assign next?",
      options: [
        "The mask stores the worker index",
        "Count the set bits — that is how many workers are already assigned",
        "Always worker 0",
        "The largest set bit",
      ],
      answer: 1,
      explain: "Workers are assigned in order, so the popcount of the mask is the number of workers done and the index of the next one.",
    },
  ],
};
