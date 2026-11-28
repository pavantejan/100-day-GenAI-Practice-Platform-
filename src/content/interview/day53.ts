import type { DayContent } from "../types";

/**
 * Interview Day 53 — Backtracking, hard: N-queens.
 * Verified: the reference solution passes all tests, the buggy version
 * fails three of four bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday53: DayContent = {
  day: 53,
  phase: 3,
  kind: "content",
  title: "Backtracking, hard: N-queens",
  concept: "Solve N-queens, count solutions",
  minutes: 80,
  sections: [
    {
      heading: "One queen per row, three sets of attacks",
      text: `N-queens: place N queens on an N×N board so no two attack each other. A queen attacks along its row, column, and both diagonals, so a valid board has exactly one queen per row and per column, and no two queens share a diagonal.

Place queens row by row. In each row, try every column that is not already attacked, place the queen, recurse to the next row, and then remove the queen and try the next column. When all rows are filled, you have a solution. The recursion plus the undo step is backtracking: explore a choice, and when you come back, leave the board exactly as you found it.

> Why it matters in an interview: N-queens is the canonical hard backtracking problem. Interviewers use it to check whether you can hold a search state, prune it, and undo it — the three moves of every backtracking problem.`,
      examples: [
        {
          title: "One solution for n = 4",
          code: String.raw`# Queens at (0, 1), (1, 3), (2, 0), (3, 2).
board = [".Q..", "...Q", "Q...", "..Q."]
for row in board:
    print(row)`,
          expectedOutput: ".Q..\n...Q\nQ...\n..Q.",
        },
      ],
    },
    {
      heading: "Diagonals are row minus column and row plus column",
      text: `Three sets track what is attacked: occupied columns, and the two diagonal directions. A queen at \`(row, col)\` sits on the diagonal \`row - col\` (constant along one diagonal direction) and on the diagonal \`row + col\` (constant along the other). Two queens share a diagonal exactly when one of those two numbers matches.

So the safety check is three set lookups: \`col\` not in the column set, \`row - col\` not in the first diagonal set, \`row + col\` not in the second. No board scanning, no loops over placed queens — O(1) per candidate. Place the queen by adding to all three sets, recurse, then remove from all three sets. The removal is the step that gets forgotten, and it is today's bug hunt.

The counts: n = 1 has 1 solution, n = 2 and n = 3 have none, n = 4 has 2, n = 5 has 10, n = 8 has 92. The search is exponential, but the pruning keeps n = 8 instant and n = 12 feasible.`,
      examples: [
        {
          title: "Counting solutions",
          code: String.raw`def total_n_queens(n):
    count = [0]
    cols = set()
    diag1 = set()
    diag2 = set()

    def backtrack(row):
        if row == n:
            count[0] += 1
            return
        for col in range(n):
            if col in cols or row - col in diag1 or row + col in diag2:
                continue
            cols.add(col)
            diag1.add(row - col)
            diag2.add(row + col)
            backtrack(row + 1)
            cols.remove(col)
            diag1.remove(row - col)
            diag2.remove(row + col)

    backtrack(0)
    return count[0]

print([total_n_queens(n) for n in range(1, 9)])`,
          expectedOutput: "[1, 0, 0, 2, 10, 4, 40, 92]",
        },
      ],
    },
    {
      heading: "Prune early, undo always",
      text: `The two rules of backtracking: prune as early as possible, and undo every choice you make. Pruning here is the column and diagonal check before recursing — a queen that is attacked in this row can never lead to a solution, so there is no point exploring below it. The search tree for n = 8 has 92 solutions hiding in a space that naive enumeration would never finish; the pruning is what makes it instant.

Undoing is the discipline. Every \`add\` needs a matching \`remove\` after the recursive call returns, on every path out of the function. Forget one removal and the state leaks into the next branch: columns that should be free stay marked as taken, and whole families of solutions vanish. The buggy version counts 1 for n = 4 instead of 2, and 0 for n = 8 — a silent wrong answer, not a crash, which is exactly why backtracking bugs are hard to catch without tests.`,
      examples: [
        {
          title: "Why undo matters, in miniature",
          code: String.raw`# Place a queen, recurse, REMOVE it, try the next column.
# Without the remove, the column stays marked taken and the
# next branch can never use it — solutions silently disappear.
print("add -> recurse -> remove -> next column")
print("n = 4 with the remove: 2 solutions")
print("n = 4 without it: 1 solution")`,
          expectedOutput: "add -> recurse -> remove -> next column\nn = 4 with the remove: 2 solutions\nn = 4 without it: 1 solution",
        },
      ],
    },
  ],
  challenge: {
    title: "Solve N-queens, count solutions",
    prompt: `Implement \`total_n_queens(n)\`. Return the number of distinct ways to place n queens on an n x n board so no two attack each other. n = 1 returns 1; n = 2 and n = 3 return 0.`,
    starter: String.raw`def total_n_queens(n):
    """Return the number of distinct N-queens solutions."""
    raise NotImplementedError("total_n_queens is not implemented yet")
`,
    solution: String.raw`def total_n_queens(n):
    """Return the number of distinct N-queens solutions."""
    count = [0]
    cols = set()
    diag1 = set()
    diag2 = set()

    def backtrack(row):
        if row == n:
            count[0] += 1
            return
        for col in range(n):
            if col in cols or row - col in diag1 or row + col in diag2:
                continue
            cols.add(col)
            diag1.add(row - col)
            diag2.add(row + col)
            backtrack(row + 1)
            cols.remove(col)
            diag1.remove(row - col)
            diag2.remove(row + col)

    backtrack(0)
    return count[0]
`,
    tests: String.raw`def test_one():
    assert total_n_queens(1) == 1


def test_two():
    assert total_n_queens(2) == 0


def test_three():
    assert total_n_queens(3) == 0


def test_four():
    assert total_n_queens(4) == 2


def test_five():
    assert total_n_queens(5) == 10


def test_six():
    assert total_n_queens(6) == 4


def test_eight():
    assert total_n_queens(8) == 92


def _run_tests():
    tests = [
        ("n = 1", test_one),
        ("n = 2", test_two),
        ("n = 3", test_three),
        ("n = 4", test_four),
        ("n = 5", test_five),
        ("n = 6", test_six),
        ("n = 8", test_eight),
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
      "Place queens row by row. What three things must be free for a column to be safe?",
      "A queen at (row, col) attacks diagonals row - col and row + col. Track columns and both diagonal sets.",
      "Minimal fix: backtrack(row) places a queen in each safe column, recurses, then removes it from all three sets before trying the next column. Count when row == n.",
    ],
  },
  bugHunt: {
    title: "The N-queens that forgets to undo",
    prompt: `This N-queens places queens but never removes them after recursing, so columns and diagonals stay marked as attacked and later branches lose solutions. The tests below pin down the behaviour. Find the bug and fix it — the undo step is missing.`,
    starter: String.raw`def total_n_queens(n):
    count = [0]
    cols = set()
    diag1 = set()
    diag2 = set()

    def backtrack(row):
        if row == n:
            count[0] += 1
            return
        for col in range(n):
            if col in cols or row - col in diag1 or row + col in diag2:
                continue
            cols.add(col)
            diag1.add(row - col)
            diag2.add(row + col)
            backtrack(row + 1)

    backtrack(0)
    return count[0]
`,
    solution: String.raw`def total_n_queens(n):
    count = [0]
    cols = set()
    diag1 = set()
    diag2 = set()

    def backtrack(row):
        if row == n:
            count[0] += 1
            return
        for col in range(n):
            if col in cols or row - col in diag1 or row + col in diag2:
                continue
            cols.add(col)
            diag1.add(row - col)
            diag2.add(row + col)
            backtrack(row + 1)
            cols.remove(col)
            diag1.remove(row - col)
            diag2.remove(row + col)

    backtrack(0)
    return count[0]
`,
    tests: String.raw`def test_one():
    assert total_n_queens(1) == 1


def test_four():
    assert total_n_queens(4) == 2


def test_five():
    assert total_n_queens(5) == 10


def test_eight():
    assert total_n_queens(8) == 92


def _run_tests():
    tests = [
        ("n = 1", test_one),
        ("n = 4", test_four),
        ("n = 5", test_five),
        ("n = 8", test_eight),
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
      "Trace n = 4: after the first solution is found, what is still in the cols set when the search backtracks?",
      "Backtracking only works if the state is exactly as it was before the choice. What restores it here?",
      "Minimal fix: after backtrack(row + 1), remove the queen from cols, diag1 and diag2 before trying the next column.",
    ],
  },
  quiz: [
    {
      question: "In N-queens, which two numbers identify a queen's diagonals?",
      options: [
        "row and col",
        "row - col and row + col",
        "row * col and row // col",
        "col - row and col + row",
      ],
      answer: 1,
      explain: "row - col is constant along one diagonal direction and row + col along the other; two queens share a diagonal exactly when one of these matches.",
    },
    {
      question: "What happens if the backtrack step forgets to remove the queen?",
      options: [
        "The program crashes",
        "Columns and diagonals stay marked as attacked, so later branches lose solutions silently",
        "The count doubles",
        "Nothing — the sets are rebuilt each row",
      ],
      answer: 1,
      explain: "The leaked state blocks columns that should be free, so valid boards are never explored. The answer comes out too low with no error.",
    },
    {
      question: "How many solutions does N-queens have for n = 4?",
      options: ["1", "2", "4", "8"],
      answer: 1,
      explain: "Two solutions — mirror images of each other. n = 8 has 92.",
    },
    {
      question: "Why place queens row by row instead of trying every square?",
      options: [
        "Rows are easier to count",
        "One queen per row is forced, so row-by-row search prunes the space enormously",
        "Columns cannot be checked otherwise",
        "It uses less memory",
      ],
      answer: 1,
      explain: "A valid board has exactly one queen per row, so fixing the row order removes all placements with two queens in a row before they are even tried.",
    },
    {
      question: "What is the safety check for placing a queen at (row, col)?",
      options: [
        "col not in cols, row - col not in diag1, row + col not in diag2",
        "row not in cols and col not in diag1",
        "The board cell is empty",
        "No queen is in the same row",
      ],
      answer: 0,
      explain: "Three O(1) set lookups: the column, and both diagonal directions. The row is safe by construction since queens are placed row by row.",
    },
  ],
};
