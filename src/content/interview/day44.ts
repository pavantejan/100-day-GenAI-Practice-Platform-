import type { DayContent } from "../types";

/**
 * Interview Day 44 — 2D DP: grids and unique paths.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of four bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday44: DayContent = {
  day: 44,
  phase: 3,
  kind: "content",
  title: "2D DP: grids and unique paths",
  concept: "Unique paths with obstacles",
  minutes: 80,
  sections: [
    {
      heading: "Two indices, one recurrence",
      text: `Unique paths asks: on an \`m × n\` grid, how many ways are there to go from the top-left corner to the bottom-right, moving only right or down? You arrive at a cell from above or from the left, so \`dp[i][j] = dp[i - 1][j] + dp[i][j - 1]\`. The state now has two parts — row and column — and the table is two-dimensional.

The base cases are the first row and the first column. A cell in the first row can only be reached from the left, so there is exactly 1 way; a cell in the first column can only be reached from above, so 1 way. Fill the table row by row, top to bottom, left to right, and when you compute a cell both of its predecessors are already final.

> Why it matters in an interview: 2D DP is the step up from 1D. The skill is the same — state the state, write the recurrence, fill in dependency order — but now the state is a pair and the fill order is two nested loops.`,
      examples: [
        {
          title: "The 3x3 table, no obstacles",
          code: String.raw`def unique_paths(m, n):
    dp = [[1] * n for _ in range(m)]
    for i in range(1, m):
        for j in range(1, n):
            dp[i][j] = dp[i - 1][j] + dp[i][j - 1]
    return dp

for row in unique_paths(3, 3):
    print(row)`,
          expectedOutput: "[1, 1, 1]\n[1, 2, 3]\n[1, 3, 6]",
        },
      ],
    },
    {
      heading: "Obstacles zero out cells — and everything past them",
      text: `An obstacle cell has 0 ways to reach it: no path goes through it. That part is easy. The subtle part is the first row and first column. In a clean grid the first row is all 1s, but if an obstacle sits in the first row, every cell after it in that row is also 0 — the only way into the first row is from the left, and the obstacle blocks the corridor. Same for the first column, top to bottom.

The general recurrence does not change: \`dp[i][j] = 0\` on an obstacle, otherwise \`dp[i - 1][j] + dp[i][j - 1]\` with missing neighbours treated as 0. But the first row and column need the obstacle check, not a blind fill of 1s — that blind fill is today's bug hunt.

Edge cases to name in the interview: the start cell itself is an obstacle (answer 0, no paths at all), the destination is an obstacle (answer 0), and a 1×1 grid with no obstacle (answer 1 — you are already there).`,
      examples: [
        {
          title: "Obstacle in the middle",
          code: String.raw`def unique_paths_with_obstacles(grid):
    m, n = len(grid), len(grid[0])
    dp = [[0] * n for _ in range(m)]
    for i in range(m):
        for j in range(n):
            if grid[i][j] == 1:
                dp[i][j] = 0
            elif i == 0 and j == 0:
                dp[i][j] = 1
            elif i == 0:
                dp[i][j] = dp[i][j - 1]
            elif j == 0:
                dp[i][j] = dp[i - 1][j]
            else:
                dp[i][j] = dp[i - 1][j] + dp[i][j - 1]
    return dp

for row in unique_paths_with_obstacles([[0, 0, 0], [0, 1, 0], [0, 0, 0]]):
    print(row)`,
          expectedOutput: "[1, 1, 1]\n[1, 0, 1]\n[1, 1, 2]",
        },
      ],
    },
    {
      heading: "Space optimisation and the same grid, new questions",
      text: `Each row only depends on the row above it, so you can keep one row instead of the whole table: \`dp[j] = dp[j] + dp[j - 1]\` in place, left to right. That is O(n) space, and it is the standard follow-up. The in-place update works because \`dp[j]\` still holds the previous row's value when you read it, and \`dp[j - 1]\` already holds the current row's value — the same two predecessors, reused.

The grid DP skeleton reappears constantly: minimum path sum (same table, take min instead of sum), cherry pickup, dungeon game. The only things that change are the cell cost and the combine step. Learn the skeleton once — fill order, obstacle handling, first row and column — and the rest of the grid family is variations on it.`,
      examples: [
        {
          title: "One row is enough",
          code: String.raw`def unique_paths_1d(m, n):
    dp = [1] * n
    for _ in range(1, m):
        for j in range(1, n):
            dp[j] += dp[j - 1]
    return dp[-1]

print(unique_paths_1d(3, 7))
print(unique_paths_1d(1, 5))`,
          expectedOutput: "28\n1",
        },
      ],
    },
  ],
  challenge: {
    title: "Unique paths with obstacles",
    prompt: `Implement \`unique_paths_with_obstacles(grid)\`. \`grid\` is an m x n list of lists with 0 for free cells and 1 for obstacles. Return the number of paths from the top-left to the bottom-right moving only right or down, or 0 if no path exists.`,
    starter: String.raw`def unique_paths_with_obstacles(grid):
    """Return the number of right/down paths avoiding obstacles."""
    raise NotImplementedError("unique_paths_with_obstacles is not implemented yet")
`,
    solution: String.raw`def unique_paths_with_obstacles(grid):
    """Return the number of right/down paths avoiding obstacles."""
    m, n = len(grid), len(grid[0])
    dp = [[0] * n for _ in range(m)]
    for i in range(m):
        for j in range(n):
            if grid[i][j] == 1:
                dp[i][j] = 0
            elif i == 0 and j == 0:
                dp[i][j] = 1
            elif i == 0:
                dp[i][j] = dp[i][j - 1]
            elif j == 0:
                dp[i][j] = dp[i - 1][j]
            else:
                dp[i][j] = dp[i - 1][j] + dp[i][j - 1]
    return dp[m - 1][n - 1]
`,
    tests: String.raw`def test_no_obstacles():
    assert unique_paths_with_obstacles([[0, 0, 0], [0, 0, 0], [0, 0, 0]]) == 6


def test_middle_obstacle():
    assert unique_paths_with_obstacles([[0, 0, 0], [0, 1, 0], [0, 0, 0]]) == 2


def test_blocked_start():
    assert unique_paths_with_obstacles([[1, 0], [0, 0]]) == 0


def test_blocked_destination():
    assert unique_paths_with_obstacles([[0, 0], [0, 1]]) == 0


def test_single_cell():
    assert unique_paths_with_obstacles([[0]]) == 1


def test_single_blocked_cell():
    assert unique_paths_with_obstacles([[1]]) == 0


def _run_tests():
    tests = [
        ("no obstacles", test_no_obstacles),
        ("middle obstacle", test_middle_obstacle),
        ("blocked start", test_blocked_start),
        ("blocked destination", test_blocked_destination),
        ("single free cell", test_single_cell),
        ("single blocked cell", test_single_blocked_cell),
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
      "dp[i][j] is the number of paths to cell (i, j). Where can you arrive from?",
      "An obstacle cell is 0, and the first row/column must stop at the first obstacle instead of staying 1.",
      "Minimal fix: dp[i][j] = 0 on an obstacle; 1 at (0, 0); dp[i][j - 1] on the first row; dp[i - 1][j] on the first column; dp[i - 1][j] + dp[i][j - 1] elsewhere.",
    ],
  },
  bugHunt: {
    title: "The first row that ignores obstacles",
    prompt: `This unique-paths fills the first row and first column with 1s without checking for obstacles, so paths leak through blocked cells on the edges. The tests below pin down the behaviour. Find the bug and fix it — the edge fill must stop at an obstacle.`,
    starter: String.raw`def unique_paths_with_obstacles(grid):
    m, n = len(grid), len(grid[0])
    dp = [[0] * n for _ in range(m)]
    for j in range(n):
        dp[0][j] = 0 if grid[0][j] == 1 else 1
    for i in range(m):
        dp[i][0] = 0 if grid[i][0] == 1 else 1
    for i in range(1, m):
        for j in range(1, n):
            if grid[i][j] == 1:
                dp[i][j] = 0
            else:
                dp[i][j] = dp[i - 1][j] + dp[i][j - 1]
    if grid[0][0] == 1:
        return 0
    return dp[m - 1][n - 1]
`,
    solution: String.raw`def unique_paths_with_obstacles(grid):
    m, n = len(grid), len(grid[0])
    dp = [[0] * n for _ in range(m)]
    for i in range(m):
        for j in range(n):
            if grid[i][j] == 1:
                dp[i][j] = 0
            elif i == 0 and j == 0:
                dp[i][j] = 1
            elif i == 0:
                dp[i][j] = dp[i][j - 1]
            elif j == 0:
                dp[i][j] = dp[i - 1][j]
            else:
                dp[i][j] = dp[i - 1][j] + dp[i][j - 1]
    return dp[m - 1][n - 1]
`,
    tests: String.raw`def test_middle_obstacle():
    assert unique_paths_with_obstacles([[0, 0, 0], [0, 1, 0], [0, 0, 0]]) == 2


def test_no_obstacles():
    assert unique_paths_with_obstacles([[0, 0, 0], [0, 0, 0], [0, 0, 0]]) == 6


def test_obstacle_first_row():
    assert unique_paths_with_obstacles([[0, 1, 0], [0, 0, 0]]) == 1


def test_obstacle_first_column():
    assert unique_paths_with_obstacles([[0, 0], [1, 0], [0, 0]]) == 1


def _run_tests():
    tests = [
        ("middle obstacle", test_middle_obstacle),
        ("no obstacles", test_no_obstacles),
        ("obstacle in first row", test_obstacle_first_row),
        ("obstacle in first column", test_obstacle_first_column),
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
      "Trace the first row of [[0, 1, 0], [0, 0, 0]]: what does the buggy fill put in cell (0, 2)?",
      "A cell in the first row is reachable only from the left — so one obstacle blocks everything after it in that row.",
      "Minimal fix: fill the first row as dp[0][j] = dp[0][j - 1] on free cells (and 0 on obstacles), and the first column the same way downward.",
    ],
  },
  quiz: [
    {
      question: "In unique paths, what is dp[i][j]?",
      options: [
        "The shortest path to (i, j)",
        "The number of right/down paths from (0, 0) to (i, j)",
        "The number of obstacles seen so far",
        "The distance from (i, j) to the destination",
      ],
      answer: 1,
      explain: "dp[i][j] counts paths to that cell: dp[i-1][j] + dp[i][j-1], since you arrive from above or from the left.",
    },
    {
      question: "Why must the first-row fill stop at an obstacle?",
      options: [
        "Obstacles are only in the first row",
        "First-row cells are reachable only from the left, so an obstacle blocks the rest of the row",
        "The table is filled bottom-up",
        "The destination is in the first row",
      ],
      answer: 1,
      explain: "With only right moves available in the first row, there is no way around an obstacle — every cell after it is unreachable.",
    },
    {
      question: "How many unique paths are there on a 3x7 grid with no obstacles?",
      options: ["21", "28", "35", "42"],
      answer: 1,
      explain: "Choose 2 down-moves out of 8 total moves: C(8, 2) = 28.",
    },
    {
      question: "What is the space complexity of the one-row optimisation?",
      options: ["O(m × n)", "O(m + n)", "O(n)", "O(1)"],
      answer: 2,
      explain: "Each row depends only on the row above it, so one row of n values is enough: O(n) space.",
    },
    {
      question: "Unique paths with the start cell blocked returns what?",
      options: ["1", "0", "-1", "The number of free cells"],
      answer: 1,
      explain: "If the start is an obstacle there is no path at all — the answer is 0.",
    },
  ],
};
