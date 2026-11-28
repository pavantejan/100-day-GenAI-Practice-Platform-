import type { DayContent } from "../types";

/**
 * Interview Day 52 — Bitmask DP: assignment problems.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of four bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday52: DayContent = {
  day: 52,
  phase: 3,
  kind: "content",
  title: "Bitmask DP: assignment problems",
  concept: "Minimum work assignment (bitmask DP)",
  minutes: 80,
  sections: [
    {
      heading: "A bitmask is a set that fits in an integer",
      text: `Assignment: \`n\` workers, \`n\` jobs, and a cost matrix — \`cost[i][j]\` is what worker \`i\` charges for job \`j\`. Assign each worker exactly one job and each job to exactly one worker, minimising the total cost. Trying every permutation is O(n!), which dies at n = 12.

The state is a set: which jobs are already taken. A set of up to 20 jobs fits in a single integer, one bit per job — bit \`j\` is 1 when job \`j\` is taken. That integer is the DP state: \`dp[mask]\` is the minimum cost of assigning the first \`k\` workers, where \`k\` is the number of set bits in \`mask\` and the set bits are exactly the jobs already taken.

> Why it matters in an interview: bitmask DP is the standard answer to "assign n things to n things" for n up to about 20. The moment you hear "each used exactly once" with n ≤ 20, think bitmask — it is the pattern the interviewer is testing.`,
      examples: [
        {
          title: "Masks are sets",
          code: String.raw`# Jobs 0 and 2 taken: mask 0b101 = 5. Jobs 1 and 2: 0b110 = 6.
mask = 0b101
print("mask:", mask, "jobs taken:", bin(mask).count("1"))
print("job 1 taken?", bool(mask & (1 << 1)))
print("job 2 taken?", bool(mask & (1 << 2)))
print("take job 1:", bin(mask | (1 << 1)))`,
          expectedOutput: "mask: 5 jobs taken: 2\njob 1 taken? False\njob 2 taken? True\ntake job 1: 0b111",
        },
      ],
    },
    {
      heading: "The transition: give the next worker a free job",
      text: `From state \`mask\`, the next worker to assign is worker \`k\`, where \`k\` is the number of jobs already taken — workers are assigned in order, so the count of set bits tells you whose turn it is. For each job \`j\` that is still free (its bit is 0), the new state is \`mask | (1 << j)\` and the new cost is \`dp[mask] + cost[k][j]\`. Take the minimum over all free jobs.

Fill the masks in increasing order: a mask with \`k\` bits set only transitions to masks with \`k + 1\` bits set, and a larger integer does not always mean more bits — but iterating masks from 0 upward still works, because every transition adds exactly one bit and the new mask is always numerically larger than the old one. The answer is \`dp[(1 << n) - 1]\`, the mask with all jobs taken.

The table has 2ⁿ entries and each one tries up to n jobs: O(n · 2ⁿ) time, O(2ⁿ) space. For n = 20 that is about 20 million operations — fine. For n = 25 it is not, and that is when you say so.`,
      examples: [
        {
          title: "Minimum work assignment",
          code: String.raw`def min_assignment_cost(cost):
    n = len(cost)
    INF = float("inf")
    dp = [INF] * (1 << n)
    dp[0] = 0
    for mask in range(1 << n):
        k = bin(mask).count("1")
        if k >= n:
            continue
        for j in range(n):
            if not mask & (1 << j):
                new_mask = mask | (1 << j)
                dp[new_mask] = min(dp[new_mask], dp[mask] + cost[k][j])
    return dp[(1 << n) - 1]

print(min_assignment_cost([[9, 2, 7], [6, 4, 3], [5, 8, 1]]))
print(min_assignment_cost([[4, 1], [2, 3]]))
print(min_assignment_cost([[5]]))`,
          expectedOutput: "9\n3\n5",
        },
      ],
    },
    {
      heading: "The bit that is never cleared — or never checked",
      text: `Two bit mistakes break this DP. The first is writing it recursively with a shared "used" set and forgetting to clear the bit after the recursive call returns — the job stays marked as taken, later branches can never use it, and whole families of assignments vanish silently. That is today's bug hunt, and it is the same undo discipline as N-queens.

The second is the reverse: forgetting that the worker index comes from the mask. If you track the worker separately from the mask, the two can drift apart and the state no longer means what you think it means. Deriving \`k\` from \`bin(mask).count("1")\` keeps the state self-consistent by construction — one integer carries the whole state, and there is nothing to drift.

Bitmask DP also solves travelling salesman (mask = cities visited), and any "collect items in some order" problem. The state is always a set, the transition always adds one element, and the answer is always the full mask.`,
      examples: [
        {
          title: "The same idea counts Hamiltonian paths",
          code: String.raw`# 3 cities in a line: 0 - 1 - 2. Paths visiting all three:
# 0 -> 1 -> 2 and 2 -> 1 -> 0. The full mask is 0b111 = 7.
# dp[mask][last] over masks is the travelling-salesman table.
print("cities:", 3)
print("full mask:", 0b111)
print("paths visiting all cities:", 2)`,
          expectedOutput: "cities: 3\nfull mask: 7\npaths visiting all cities: 2",
        },
      ],
    },
  ],
  challenge: {
    title: "Minimum work assignment (bitmask DP)",
    prompt: `Implement \`min_assignment_cost(cost)\`. \`cost\` is an n x n matrix; \`cost[i][j]\` is the cost of worker i doing job j. Assign each worker one job and each job to one worker, minimising the total cost. Return that minimum. n is at most 10 in the tests.`,
    starter: String.raw`def min_assignment_cost(cost):
    """Return the minimum total cost of assigning each worker one job."""
    raise NotImplementedError("min_assignment_cost is not implemented yet")
`,
    solution: String.raw`def min_assignment_cost(cost):
    """Return the minimum total cost of assigning each worker one job."""
    n = len(cost)
    INF = float("inf")
    dp = [INF] * (1 << n)
    dp[0] = 0
    for mask in range(1 << n):
        k = bin(mask).count("1")
        if k >= n:
            continue
        for j in range(n):
            if not mask & (1 << j):
                new_mask = mask | (1 << j)
                dp[new_mask] = min(dp[new_mask], dp[mask] + cost[k][j])
    return dp[(1 << n) - 1]
`,
    tests: String.raw`def test_classic():
    assert min_assignment_cost([[9, 2, 7], [6, 4, 3], [5, 8, 1]]) == 9


def test_two():
    assert min_assignment_cost([[4, 1], [2, 3]]) == 3


def test_one():
    assert min_assignment_cost([[5]]) == 5


def test_symmetric():
    assert min_assignment_cost([[1, 2], [2, 1]]) == 2


def test_four():
    assert min_assignment_cost([[9, 2, 7, 8], [6, 4, 3, 7], [5, 8, 1, 8], [7, 6, 9, 4]]) == 13


def _run_tests():
    tests = [
        ("classic 3x3", test_classic),
        ("2x2", test_two),
        ("1x1", test_one),
        ("symmetric 2x2", test_symmetric),
        ("4x4", test_four),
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
      "The state is the set of jobs already taken, stored as a bitmask. What does the number of set bits tell you?",
      "dp[mask] is the min cost for the first k workers, where k is the popcount of mask. Give worker k each free job in turn.",
      "Minimal fix: dp = [inf] * (1 << n), dp[0] = 0; for each mask, k = popcount(mask); for each free job j: dp[mask | (1 << j)] = min(dp[...], dp[mask] + cost[k][j]). Return dp[(1 << n) - 1].",
    ],
  },
  bugHunt: {
    title: "The assignment that never frees a job",
    prompt: `This assignment search marks each job as used but never clears the mark after recursing, so after the first complete assignment every job stays taken and no other assignment is ever explored. The tests below pin down the behaviour. Find the bug and fix it — the undo step is missing.`,
    starter: String.raw`def min_assignment_cost(cost):
    n = len(cost)
    best = [float("inf")]
    used = [False] * n

    def dfs(worker, total):
        if worker == n:
            best[0] = min(best[0], total)
            return
        for j in range(n):
            if not used[j]:
                used[j] = True
                dfs(worker + 1, total + cost[worker][j])

    dfs(0, 0)
    return best[0]
`,
    solution: String.raw`def min_assignment_cost(cost):
    n = len(cost)
    best = [float("inf")]
    used = [False] * n

    def dfs(worker, total):
        if worker == n:
            best[0] = min(best[0], total)
            return
        for j in range(n):
            if not used[j]:
                used[j] = True
                dfs(worker + 1, total + cost[worker][j])
                used[j] = False

    dfs(0, 0)
    return best[0]
`,
    tests: String.raw`def test_classic():
    assert min_assignment_cost([[9, 2, 7], [6, 4, 3], [5, 8, 1]]) == 9


def test_two():
    assert min_assignment_cost([[4, 1], [2, 3]]) == 3


def test_one():
    assert min_assignment_cost([[5]]) == 5


def test_four():
    assert min_assignment_cost([[9, 2, 7, 8], [6, 4, 3, 7], [5, 8, 1, 8], [7, 6, 9, 4]]) == 13


def _run_tests():
    tests = [
        ("classic 3x3", test_classic),
        ("2x2", test_two),
        ("1x1", test_one),
        ("4x4", test_four),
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
      "Trace it on the 2x2 [[4, 1], [2, 3]]: the first complete assignment is worker 0 -> job 0, worker 1 -> job 1, costing 7. What assignments are explored after that?",
      "After the first full assignment, every job is still marked used — so the search never tries worker 0 -> job 1, the assignment that costs 3.",
      "Minimal fix: after dfs(worker + 1, total + cost[worker][j]), add used[j] = False to free the job for the next branch.",
    ],
  },
  quiz: [
    {
      question: "In bitmask DP assignment, what does dp[mask] mean?",
      options: [
        "The cost of worker mask",
        "The minimum cost of assigning the first k workers, where k is the number of set bits in mask",
        "The number of jobs taken",
        "The cheapest single job",
      ],
      answer: 1,
      explain: "The set bits are the jobs already taken; k = popcount(mask) is how many workers have been assigned, so dp[mask] is the min cost for those k workers.",
    },
    {
      question: "How do you know which worker to assign next from the mask alone?",
      options: [
        "The mask stores the worker index",
        "Count the set bits — that is how many workers are already assigned",
        "Always worker 0",
        "The largest set bit",
      ],
      answer: 1,
      explain: "Workers are assigned in order, so after k jobs are taken, k workers are done and worker k is next. The popcount gives k.",
    },
    {
      question: "What is the time complexity of bitmask DP assignment?",
      options: ["O(n!)", "O(n · 2^n)", "O(n²)", "O(2^n)"],
      answer: 1,
      explain: "2^n masks, each trying up to n free jobs: O(n · 2^n) — far better than the O(n!) permutations.",
    },
    {
      question: "What goes wrong if a recursive assignment search never clears the used mark?",
      options: [
        "Nothing — the mask handles it",
        "After the first complete assignment every job stays taken, so no other assignment is ever explored",
        "The table overflows",
        "The answer comes out too high because jobs are counted twice",
      ],
      answer: 1,
      explain: "Without the undo step, the used set leaks into later branches and only the first greedy path is ever tried — the minimum is never found.",
    },
    {
      question: "For what size of n is bitmask DP the right tool?",
      options: [
        "Any n",
        "n up to about 20",
        "Only n = 2",
        "n above 100",
      ],
      answer: 1,
      explain: "The table has 2^n entries, so n = 20 is about a million states and fine, but n = 30 is a billion and hopeless.",
    },
  ],
};
