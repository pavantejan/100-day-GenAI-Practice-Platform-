import type { DayContent } from "../types";

/**
 * Interview Day 66 — Advanced heaps: task scheduler and IPO.
 * Verified: the reference solution passes all tests, the buggy version
 * fails the max-frequency tests (see scripts/verify-content.mjs).
 */
export const iday66: DayContent = {
  day: 66,
  phase: 4,
  kind: "content",
  title: "Advanced heaps: task scheduler and IPO",
  concept: "Task scheduler with cooldown",
  minutes: 80,
  sections: [
    {
      heading: "Same task, forced idle time",
      text: `You have tasks labelled A, B, C, … and a cooldown \`n\`: after running task A, you must wait \`n\` time units before running A again. Other tasks — or idle time — fill the gap. The question is the minimum total time to run every task.

The constraint is set by the most frequent task. If A appears 3 times and the cooldown is 2, the three A's need at least two gaps of 2 between them: \`A _ _ A _ _ A\`. That skeleton is 7 slots. Fill the gaps with other tasks; any task that does not fit means idle time; any tasks left over after the gaps are filled extend the schedule past the skeleton.

The formula falls out of the skeleton. Let \`max_freq\` be the highest count of any task, and \`count_max\` be how many tasks reach that count. The skeleton has \`max_freq - 1\` gaps of size \`n + 1\`, plus \`count_max\` slots for the final row: \`(max_freq - 1) * (n + 1) + count_max\`. The answer is the larger of that and the total number of tasks — when there are enough other tasks to fill every gap, no idle time is needed at all.`,
      examples: [
        {
          title: "The skeleton is set by the most frequent task",
          code: String.raw`from collections import Counter

tasks = ["A", "A", "A", "B", "B", "B"]
n = 2
counts = Counter(tasks)
max_freq = max(counts.values())
count_max = sum(1 for v in counts.values() if v == max_freq)
skeleton = (max_freq - 1) * (n + 1) + count_max
print("counts:", dict(counts))
print("skeleton length:", skeleton)   # A _ _ A _ _ A B -> 8
print("answer:", max(len(tasks), skeleton))`,
          expectedOutput: "counts: {'A': 3, 'B': 3}\nskeleton length: 8\nanswer: 8",
        },
      ],
    },
    {
      heading: "Greedy with a max-heap: always run the most frequent ready task",
      text: `The formula is the fast answer, but the greedy simulation is what interviewers ask you to walk through. Keep a max-heap of remaining counts. In each cycle of \`n + 1\` slots, pop the most frequent tasks, run each once, decrement their counts, and push back any that still have runs left. A task that was just run goes on cooldown and cannot be picked again in the same cycle.

The heap is a max-heap by count — in Python, a min-heap of negative counts. Each cycle processes up to \`n + 1\` tasks; if the heap empties mid-cycle and tasks remain, the rest of the cycle is idle. The simulation is O(T log k) for T tasks and k distinct labels, and it produces an actual schedule, not just its length.

The same greedy shape solves IPO: with capital as the constraint instead of time, a min-heap holds unaffordable projects and a max-heap holds affordable profits, and each round picks the most profitable affordable project. The pattern is "two heaps, one constraint, pick greedily".

> Why it matters in an interview: the task scheduler is the cooldown problem. Interviewers want the skeleton argument — the most frequent task sets the length — and the count of max-frequency tasks, which is the part everyone forgets.`,
      examples: [
        {
          title: "Simulating the schedule with a max-heap",
          code: String.raw`import heapq
from collections import Counter

def schedule(tasks, n):
    counts = [-c for c in Counter(tasks).values()]
    heapq.heapify(counts)
    time = 0
    while counts:
        cycle = []
        for _ in range(n + 1):
            if counts:
                c = heapq.heappop(counts) + 1  # run once
                if c < 0:
                    cycle.append(c)
                time += 1
            elif cycle:
                time += 1  # idle: tasks remain but all are cooling
        for c in cycle:
            heapq.heappush(counts, c)
    return time

print(schedule(["A", "A", "A", "B", "B", "B"], 2))  # 8
print(schedule(["A", "A", "A", "B", "B", "B"], 0))  # 6
print(schedule(["A", "A", "A", "A", "A", "A", "B", "C", "D", "E", "F", "G"], 2))  # 16`,
          expectedOutput: "8\n6\n16",
        },
        {
          title: "The formula version",
          code: String.raw`from collections import Counter

def least_interval(tasks, n):
    counts = Counter(tasks)
    max_freq = max(counts.values())
    count_max = sum(1 for v in counts.values() if v == max_freq)
    skeleton = (max_freq - 1) * (n + 1) + count_max
    return max(len(tasks), skeleton)

print(least_interval(["A", "A", "A", "B", "B", "B"], 2))  # 8
print(least_interval(["A", "A", "A", "B", "B", "B"], 0))  # 6
print(least_interval(["A"], 5))  # 1`,
          expectedOutput: "8\n6\n1",
        },
      ],
    },
    {
      heading: "The edge cases: no cooldown, one task, idle time",
      text: `When \`n\` is 0 there is no cooldown, so the answer is just the number of tasks — the skeleton formula gives \`(max_freq - 1) * 1 + count_max\`, which is at most the total, and the \`max\` picks the total. When there is one task, the answer is 1 regardless of cooldown: a single run needs no gap after it.

Idle time only appears when the skeleton is longer than the task count. With \`["A", "A", "A", "B", "B", "B"]\` and \`n = 2\`, the skeleton is 8 and there are 6 tasks, so 2 idle slots are unavoidable. Add a seventh distinct task and the idle slots shrink; add enough tasks and they vanish entirely. That is the intuition to state before writing the formula: the answer is whichever is bigger, the skeleton or the task count.`,
      examples: [
        {
          title: "Idle time shrinks as filler tasks arrive",
          code: String.raw`from collections import Counter

def least_interval(tasks, n):
    counts = Counter(tasks)
    max_freq = max(counts.values())
    count_max = sum(1 for v in counts.values() if v == max_freq)
    return max(len(tasks), (max_freq - 1) * (n + 1) + count_max)

print(least_interval(["A", "A", "A", "B", "B", "B"], 2))       # 8: 2 idle
print(least_interval(["A", "A", "A", "B", "B", "B", "C"], 2))  # 8: 1 idle
print(least_interval(["A", "A", "A", "B", "B", "B", "C", "D"], 2))  # 8: 0 idle`,
          expectedOutput: "8\n8\n8",
        },
      ],
    },
  ],
  challenge: {
    title: "Task scheduler with cooldown",
    prompt: `Implement \`least_interval(tasks, n)\`. \`tasks\` is a list of single-letter labels and \`n\` is the cooldown: the same label must wait \`n\` units between runs. Return the minimum total time (including idle time) to run every task. Use the skeleton formula — the most frequent task sets the length — or the max-heap simulation.`,
    starter: String.raw`from collections import Counter


def least_interval(tasks, n):
    """Minimum time to run all tasks with cooldown n between same labels."""
    raise NotImplementedError("least_interval is not implemented yet")
`,
    solution: String.raw`from collections import Counter


def least_interval(tasks, n):
    """Minimum time to run all tasks with cooldown n between same labels."""
    counts = Counter(tasks)
    max_freq = max(counts.values())
    count_max = sum(1 for v in counts.values() if v == max_freq)
    skeleton = (max_freq - 1) * (n + 1) + count_max
    return max(len(tasks), skeleton)
`,
    tests: String.raw`def test_classic():
    assert least_interval(["A", "A", "A", "B", "B", "B"], 2) == 8


def test_no_cooldown():
    assert least_interval(["A", "A", "A", "B", "B", "B"], 0) == 6


def test_many_distinct_tasks():
    assert least_interval(["A", "A", "A", "A", "A", "A", "B", "C", "D", "E", "F", "G"], 2) == 16


def test_single_task():
    assert least_interval(["A"], 5) == 1


def test_no_idle_needed():
    assert least_interval(["A", "A", "A", "B", "B", "B", "C", "D"], 2) == 8


def test_one_idle_slot():
    assert least_interval(["A", "A", "A", "B", "B", "B", "C"], 2) == 8


def test_all_same_task():
    assert least_interval(["A", "A", "A"], 2) == 7


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("no cooldown", test_no_cooldown),
        ("many distinct tasks", test_many_distinct_tasks),
        ("single task", test_single_task),
        ("no idle needed", test_no_idle_needed),
        ("one idle slot", test_one_idle_slot),
        ("all same task", test_all_same_task),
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
      "The most frequent task sets the skeleton: its runs need (max_freq - 1) gaps of n slots between them.",
      "Count how many tasks reach max_freq — they all occupy the final row of the skeleton, not just one.",
      "Minimal fix: return max(len(tasks), (max_freq - 1) * (n + 1) + count_max).",
    ],
  },
  bugHunt: {
    title: "The scheduler that forgets the final row",
    prompt: `This task scheduler computes the skeleton with only one slot in the final row, so it undercounts whenever two or more tasks share the maximum frequency. The tests below pin down the behaviour. Find the bug and fix it — one term is wrong.`,
    starter: String.raw`from collections import Counter


def least_interval(tasks, n):
    counts = Counter(tasks)
    max_freq = max(counts.values())
    skeleton = (max_freq - 1) * (n + 1) + 1
    return max(len(tasks), skeleton)
`,
    solution: String.raw`from collections import Counter


def least_interval(tasks, n):
    counts = Counter(tasks)
    max_freq = max(counts.values())
    count_max = sum(1 for v in counts.values() if v == max_freq)
    skeleton = (max_freq - 1) * (n + 1) + count_max
    return max(len(tasks), skeleton)
`,
    tests: String.raw`def test_two_max_tasks():
    assert least_interval(["A", "A", "A", "B", "B", "B"], 2) == 8


def test_three_max_tasks():
    assert least_interval(["A", "A", "A", "B", "B", "B", "C", "C", "C"], 3) == 11


def test_single_max_task():
    assert least_interval(["A", "A", "A", "B", "B"], 2) == 7


def _run_tests():
    tests = [
        ("two max tasks", test_two_max_tasks),
        ("three max tasks", test_three_max_tasks),
        ("single max task", test_single_max_task),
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
      "Trace [\"A\",\"A\",\"A\",\"B\",\"B\",\"B\"] with n=2: the skeleton is A _ _ A _ _ A B — how many slots are in the last row?",
      "The buggy formula adds 1 for the final row. Every task with the maximum frequency occupies one slot there, not just the first.",
      "Minimal fix: count how many tasks have frequency max_freq and add that count instead of 1.",
    ],
  },
  quiz: [
    {
      question: "With tasks [A,A,A,B,B,B] and cooldown 2, why is the answer 8 and not 6?",
      options: [
        "Because there are 6 tasks and 2 idle slots are forced by the A's",
        "Because B needs a cooldown too",
        "Because the heap simulation is slower",
        "Because A and B alternate",
      ],
      answer: 0,
      explain: "The three A's need two gaps of 2 between them (A _ _ A _ _ A), a 7-slot skeleton, and B fills only one gap slot per row — the last row holds both A and B, giving 8.",
    },
    {
      question: "In the skeleton formula (max_freq - 1) * (n + 1) + count_max, what is count_max?",
      options: [
        "The total number of tasks",
        "How many distinct tasks reach the maximum frequency",
        "The cooldown value",
        "The number of idle slots",
      ],
      answer: 1,
      explain: "count_max is the number of tasks tied at the maximum frequency — each one occupies a slot in the final row of the skeleton.",
    },
    {
      question: "Why take max(len(tasks), skeleton) instead of just returning the skeleton?",
      options: [
        "To handle the n = 0 case",
        "When there are enough filler tasks, no idle time is needed and the total task count is the real length",
        "To avoid negative numbers",
        "To count the idle slots twice",
      ],
      answer: 1,
      explain: "The skeleton is a lower bound from the most frequent task. If the other tasks fill every gap, the schedule is just the task count, which is longer.",
    },
    {
      question: "In the heap simulation, why is each cycle n + 1 slots long?",
      options: [
        "Because there are n + 1 distinct tasks",
        "A task plus its n cooldown slots form one full cycle before it can run again",
        "Because the heap has n + 1 elements",
        "To leave room for idle time",
      ],
      answer: 1,
      explain: "After running a task, n slots must pass before it can run again, so a cycle of n + 1 slots lets every task run at most once per cycle.",
    },
    {
      question: "What changes in the IPO variant of this greedy pattern?",
      options: [
        "The cooldown becomes a profit target",
        "Capital replaces time as the constraint, and each round picks the most profitable affordable project",
        "The heap becomes a stack",
        "Idle time is counted as profit",
      ],
      answer: 1,
      explain: "IPO uses the same two-heap greedy shape: a min-heap of unaffordable projects and a max-heap of affordable profits, picking the best affordable project each round until k projects are done.",
    },
  ],
};
