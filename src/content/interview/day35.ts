import type { DayContent } from "../types";

/**
 * Interview Day 35 — Greedy, part 2: jump game and gas station.
 * Verified: the reference solution passes all tests, the buggy version
 * fails three of five bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday35: DayContent = {
  day: 35,
  phase: 2,
  kind: "content",
  title: "Greedy, part 2: jump game and gas station",
  concept: "Can you reach the last index?",
  minutes: 80,
  sections: [
    {
      heading: "Jump game: track how far you can reach",
      text: `You are given an array where \`nums[i]\` is the maximum jump length from index i. Starting at index 0, can you reach the last index? The greedy answer tracks one number: the furthest index reachable so far.

Walk the array from left to right. At each index i, first check whether i is beyond the furthest reach — if it is, this index is unreachable and the answer is False. Otherwise, update the reach: \`reach = max(reach, i + nums[i])\`. If the reach ever covers the last index, return True early.

Why is this correct? The reach is the union of everything reachable from everything visited so far. Any index inside the reach can be stood on, and from there you can jump to \`i + nums[i]\`. There is no decision to make and nothing to backtrack over — the greedy state is the whole truth about what is reachable. That is the same "one number summarises the past" shape as the meeting-rooms heap.`,
      examples: [
        {
          title: "Can you reach the last index?",
          code: String.raw`def can_jump(nums):
    reach = 0
    for i, jump in enumerate(nums):
        if i > reach:
            return False
        reach = max(reach, i + jump)
        if reach >= len(nums) - 1:
            return True
    return True

print(can_jump([2, 3, 1, 1, 4]))
print(can_jump([3, 2, 1, 0, 4]))
print(can_jump([0]))
print(can_jump([0, 1]))`,
          expectedOutput: "True\nFalse\nTrue\nFalse",
        },
        {
          title: "Watch the reach grow",
          code: String.raw`def can_jump_trace(nums):
    reach = 0
    for i, jump in enumerate(nums):
        if i > reach:
            print(f"index {i} is beyond reach {reach}: stuck")
            return False
        reach = max(reach, i + jump)
        print(f"index {i}: jump {jump}, reach now {reach}")
    return True

print(can_jump_trace([2, 3, 1, 1, 4]))`,
          expectedOutput: "index 0: jump 2, reach now 2\nindex 1: jump 3, reach now 4\nindex 2: jump 1, reach now 4\nindex 3: jump 1, reach now 4\nindex 4: jump 4, reach now 8\nTrue",
        },
      ],
    },
    {
      heading: "Jump game II: count the jumps, not just the reach",
      text: `The follow-up asks for the minimum number of jumps to reach the end. The greedy version works in layers: the current jump can reach any index up to \`reach\`; the next jump extends that to the furthest any of those indices can jump. Count one jump per layer, and stop when a layer reaches the last index.

Concretely, keep \`end\` (the furthest the current jump can reach) and \`far\` (the furthest the next jump can reach). Walk the array; at each index update \`far = max(far, i + nums[i])\`. When i hits \`end\`, you must jump again: increment the count and set \`end = far\`. The answer is the number of jumps when the walk reaches the end — O(n) time, O(1) space, no BFS needed.

This is BFS by another name: each layer is one jump, and the layers are exactly the BFS levels from Day 24. Greedy and BFS meet here because every jump costs the same.`,
      examples: [
        {
          title: "Minimum jumps, layer by layer",
          code: String.raw`def min_jumps(nums):
    if len(nums) <= 1:
        return 0
    jumps = 0
    end = 0   # furthest the current jump reaches
    far = 0   # furthest the next jump could reach
    for i in range(len(nums) - 1):
        far = max(far, i + nums[i])
        if i == end:
            jumps += 1
            end = far
    return jumps

print(min_jumps([2, 3, 1, 1, 4]))
print(min_jumps([2, 3, 0, 1, 4]))
print(min_jumps([1, 1, 1, 1]))`,
          expectedOutput: "2\n2\n3",
        },
      ],
    },
    {
      heading: "Gas station: one pass, one running total",
      text: `Gas station is the same greedy family on a circle. There are n stations; \`gas[i]\` is the fuel you gain at station i and \`cost[i]\` is the fuel to reach station i + 1. Starting with an empty tank at some station, can you complete the circuit, and from where?

Two totals decide it. The overall total, \`sum(gas) - sum(cost)\`, must be non-negative — otherwise no start works, because the whole circuit burns more than it provides. If it is non-negative, a start exists, and the greedy finds it: walk the stations keeping a running tank; whenever the tank goes negative, the start cannot be anywhere at or before the current station (every one of those starts would have run out by here too), so restart the tank at the next station. The last restart point is the answer.

> Why it matters in production: greedy with a running total is the shape of capacity planning — can this schedule work, where is the earliest feasible start, what is the minimum resource. The argument is always the same: the running total is the whole state, and a failure at some point rules out a whole range of starts.`,
      examples: [
        {
          title: "Gas station: find the start",
          code: String.raw`def can_complete_circuit(gas, cost):
    if sum(gas) - sum(cost) < 0:
        return -1
    start = 0
    tank = 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:
            start = i + 1
            tank = 0
    return start

print(can_complete_circuit([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]))
print(can_complete_circuit([2, 3, 4], [3, 4, 3]))
print(can_complete_circuit([5], [4]))`,
          expectedOutput: "3\n-1\n0",
        },
      ],
    },
  ],
  challenge: {
    title: "Can you reach the last index?",
    prompt: `Implement \`can_jump(nums)\`. \`nums[i]\` is the maximum jump length from index \`i\`. Starting at index 0, return \`True\` if you can reach the last index, else \`False\`. A single-element list is trivially reachable. Use the greedy furthest-reach scan — O(n) time, O(1) space.`,
    starter: String.raw`def can_jump(nums):
    """Return True if the last index is reachable from index 0.
    nums[i] is the maximum jump length from index i."""
    raise NotImplementedError("can_jump is not implemented yet")
`,
    solution: String.raw`def can_jump(nums):
    """Return True if the last index is reachable from index 0.
    nums[i] is the maximum jump length from index i."""
    reach = 0
    for i, jump in enumerate(nums):
        if i > reach:
            return False
        reach = max(reach, i + jump)
        if reach >= len(nums) - 1:
            return True
    return True
`,
    tests: String.raw`def test_classic_true():
    assert can_jump([2, 3, 1, 1, 4]) is True


def test_classic_false():
    assert can_jump([3, 2, 1, 0, 4]) is False


def test_single():
    assert can_jump([0]) is True


def test_stuck_at_start():
    assert can_jump([0, 1]) is False


def test_step_by_step():
    assert can_jump([1, 1, 1, 1]) is True


def test_zero_in_middle():
    # A 0 is fine as long as an earlier jump clears it.
    assert can_jump([2, 0, 2, 0, 1]) is True


def test_zero_blocks():
    assert can_jump([1, 0, 2]) is False


def test_big_first_jump():
    assert can_jump([10, 0, 0, 0, 0]) is True


def _run_tests():
    tests = [
        ("classic reachable", test_classic_true),
        ("classic unreachable", test_classic_false),
        ("single element", test_single),
        ("stuck at the start", test_stuck_at_start),
        ("step by step", test_step_by_step),
        ("zero in the middle", test_zero_in_middle),
        ("zero blocks the way", test_zero_blocks),
        ("big first jump", test_big_first_jump),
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
      "Keep one number: the furthest index reachable so far.",
      "At each index, if i is beyond the reach, the answer is False; otherwise extend the reach with i + nums[i].",
      "Minimal fix: return True as soon as reach >= len(nums) - 1, False if any index lies beyond the reach.",
    ],
  },
  bugHunt: {
    title: "The jump that forgets where it starts from",
    prompt: `This jump check tracks a "reach" — but it updates it with the jump length alone, forgetting to add the current index. A jump of 3 from index 5 reaches index 8, not index 3, and this version gets that wrong. The tests below pin down the behaviour. Find the bug and fix it.`,
    starter: String.raw`def can_jump(nums):
    reach = 0
    for i, jump in enumerate(nums):
        if i > reach:
            return False
        reach = max(reach, jump)
        if reach >= len(nums) - 1:
            return True
    return True
`,
    solution: String.raw`def can_jump(nums):
    reach = 0
    for i, jump in enumerate(nums):
        if i > reach:
            return False
        reach = max(reach, i + jump)
        if reach >= len(nums) - 1:
            return True
    return True
`,
    tests: String.raw`def test_classic_true():
    assert can_jump([2, 3, 1, 1, 4]) is True


def test_classic_false():
    assert can_jump([3, 2, 1, 0, 4]) is False


def test_step_by_step():
    assert can_jump([1, 1, 1, 1]) is True


def test_big_first_jump():
    assert can_jump([10, 0, 0, 0, 0]) is True


def test_single():
    assert can_jump([0]) is True


def _run_tests():
    tests = [
        ("classic reachable", test_classic_true),
        ("classic unreachable", test_classic_false),
        ("step by step", test_step_by_step),
        ("big first jump", test_big_first_jump),
        ("single element", test_single),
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
      "Trace [2, 3, 1, 1, 4]: after index 1 the reach should be 4 (index 1 + jump 3). What does the buggy version compute?",
      "A jump length is relative — the landing index is the current index plus the jump length.",
      "Minimal fix: change max(reach, jump) to max(reach, i + jump).",
    ],
  },
  quiz: [
    {
      question: "In jump game, what does the 'reach' variable represent?",
      options: [
        "The number of jumps taken so far",
        "The furthest index reachable from any index visited so far",
        "The length of the longest jump seen",
        "The index of the last zero",
      ],
      answer: 1,
      explain: "Reach is the union of everything reachable from everything visited. Any index at or before it can be stood on.",
    },
    {
      question: "When does the greedy scan return False?",
      options: [
        "When it meets a zero",
        "When the current index i is beyond the furthest reach",
        "When the reach stops growing",
        "When the last index has a zero",
      ],
      answer: 1,
      explain: "If i > reach, index i cannot be reached by any jump from any earlier index, so the last index is unreachable too.",
    },
    {
      question: "Why is a zero in the middle of the array not always fatal?",
      options: [
        "Zeros are ignored by the algorithm",
        "An earlier jump can clear over it — what matters is the reach, not the zero itself",
        "The scan restarts after a zero",
        "Zeros only matter at the start",
      ],
      answer: 1,
      explain: "A zero at index i only blocks progress if i is at the edge of the reach. If an earlier jump already extends past i, the zero is stepped over.",
    },
    {
      question: "In jump game II, what does one 'layer' of the greedy correspond to?",
      options: [
        "One index of the array",
        "One jump — all indices reachable with the current number of jumps",
        "One zero in the array",
        "One pass over the whole array",
      ],
      answer: 1,
      explain: "Each layer is the set of indices reachable with one more jump. Counting layers counts jumps — the same levels BFS would produce.",
    },
    {
      question: "In gas station, why does a negative tank rule out every start up to the current station?",
      options: [
        "Because the tank starts empty",
        "Because any earlier start would have arrived here with even less fuel and also run out",
        "Because the total gas is negative",
        "Because the circuit is a circle",
      ],
      answer: 1,
      explain: "Starting earlier only spends more fuel before this point, so if the tank went negative starting here, it would go negative starting anywhere before here too. The next start must be after this station.",
    },
  ],
};
