import type { DayContent } from "../types";

/**
 * Interview Day 67 — Monotonic stack, part 2: rectangles and rain.
 * Verified: the reference solution passes all tests, the buggy version
 * fails the water-total tests (see scripts/verify-content.mjs).
 */
export const iday67: DayContent = {
  day: 67,
  phase: 4,
  kind: "content",
  title: "Monotonic stack, part 2: rectangles and rain",
  concept: "Trapping rain water",
  minutes: 80,
  sections: [
    {
      heading: "Water sits where two walls hold it",
      text: `Given bars of different heights, how much rain water is trapped between them? Water at position \`i\` is held by the tallest bar to its left and the tallest bar to its right. It can only rise as high as the shorter of those two walls, so the water at \`i\` is \`min(left_max[i], right_max[i]) - height[i]\`, or zero when that is negative.

That one line is the whole problem. The work is computing the two maxima efficiently. The straightforward version precomputes a left-max array and a right-max array in two passes, then sums the difference in a third. It is O(n) time and O(n) space, and it is the version to write first because the logic is transparent.

The same monotonic-stack thinking from Day 7 appears here too: the largest rectangle in a histogram is the sibling problem — for each bar, how far can it extend left and right before a shorter bar stops it? Both problems are about what the neighbours allow, and both are solved by scanning with a stack that keeps heights in increasing order.`,
      examples: [
        {
          title: "Left max, right max, and the water between them",
          code: String.raw`def trap_precompute(height):
    n = len(height)
    if n == 0:
        return 0
    left_max = [0] * n
    right_max = [0] * n
    left_max[0] = height[0]
    for i in range(1, n):
        left_max[i] = max(left_max[i - 1], height[i])
    right_max[n - 1] = height[n - 1]
    for i in range(n - 2, -1, -1):
        right_max[i] = max(right_max[i + 1], height[i])
    water = 0
    for i in range(n):
        water += max(0, min(left_max[i], right_max[i]) - height[i])
    return water

print(trap_precompute([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]))  # 6
print(trap_precompute([4, 2, 0, 3, 2, 5]))  # 9`,
          expectedOutput: "6\n9",
        },
      ],
    },
    {
      heading: "Two pointers: the same answer in O(1) space",
      text: `The two-pointer version drops the arrays. Keep a pointer at each end and the maximum seen so far from each side. At each step, move the pointer on the side with the smaller height: if the left height is smaller than the right height, the water at the left pointer is bounded by the left maximum — because the right side is guaranteed to have a wall at least as tall as the right height, which is taller than the left height. So add \`left_max - height[left]\` when it is positive, then advance. Mirror the logic on the right side.

The invariant is the key sentence: process the side with the smaller current height, because the other side already guarantees a wall at least that tall. The moment you can say that sentence, the code writes itself.

> Why it matters in an interview: trapping rain water is the monotonic-stack day's signature problem. Interviewers accept the precompute version, then ask for the two-pointer version — state the invariant first, then write the loop.`,
      examples: [
        {
          title: "Two pointers, O(1) extra space",
          code: String.raw`def trap(height):
    left, right = 0, len(height) - 1
    left_max = right_max = 0
    water = 0
    while left < right:
        if height[left] < height[right]:
            if height[left] >= left_max:
                left_max = height[left]
            else:
                water += left_max - height[left]
            left += 1
        else:
            if height[right] >= right_max:
                right_max = height[right]
            else:
                water += right_max - height[right]
            right -= 1
    return water

print(trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]))  # 6
print(trap([4, 2, 0, 3, 2, 5]))  # 9
print(trap([3, 0, 3]))  # 3
print(trap([1, 2, 3]))  # 0 — no valley, no water`,
          expectedOutput: "6\n9\n3\n0",
        },
        {
          title: "Watch the pointers move",
          code: String.raw`def trap_trace(height):
    left, right = 0, len(height) - 1
    left_max = right_max = 0
    water = 0
    while left < right:
        if height[left] < height[right]:
            if height[left] >= left_max:
                left_max = height[left]
            else:
                water += left_max - height[left]
            left += 1
        else:
            if height[right] >= right_max:
                right_max = height[right]
            else:
                water += right_max - height[right]
            right -= 1
        print(f"left={left} right={right} water={water}")
    return water

print("total:", trap_trace([4, 2, 0, 3, 2, 5]))`,
          expectedOutput: "left=1 right=5 water=0\nleft=2 right=5 water=2\nleft=3 right=5 water=6\nleft=4 right=5 water=7\nleft=5 right=5 water=9\ntotal: 9",
        },
      ],
    },
    {
      heading: "The sibling: largest rectangle in a histogram",
      text: `The largest rectangle asks for the biggest rectangle that fits under the bars. For each bar, the rectangle's height is the bar's own height, and its width is how far it can stretch left and right before hitting a shorter bar. A monotonic increasing stack finds those boundaries in one pass: when a new bar is shorter than the stack top, the top bar's right boundary is here, and its left boundary is the new stack top after popping.

Both problems share the same instinct: a bar's fate is decided by its neighbours, and a stack that keeps heights in order finds the neighbour that matters in O(n). If you can solve rain water, the rectangle is one stack away — same scan, different bookkeeping.`,
      examples: [
        {
          title: "Largest rectangle, same stack instinct",
          code: String.raw`def largest_rectangle(heights):
    stack = []  # indices of increasing heights
    best = 0
    for i, h in enumerate(heights + [0]):
        while stack and heights[stack[-1]] > h:
            height = heights[stack.pop()]
            left = stack[-1] if stack else -1
            best = max(best, height * (i - left - 1))
        stack.append(i)
    return best

print(largest_rectangle([2, 1, 5, 6, 2, 3]))  # 10
print(largest_rectangle([2, 4]))  # 4`,
          expectedOutput: "10\n4",
        },
      ],
    },
  ],
  challenge: {
    title: "Trapping rain water",
    prompt: `Implement \`trap(height)\`. Given a list of non-negative bar heights, return how much rain water is trapped after raining. Water at position \`i\` is \`min(tallest bar to the left, tallest bar to the right) - height[i]\`, floored at 0. Aim for the two-pointer version in O(n) time and O(1) space.`,
    starter: String.raw`def trap(height):
    """Return the units of rain water trapped by the bars in height."""
    raise NotImplementedError("trap is not implemented yet")
`,
    solution: String.raw`def trap(height):
    """Return the units of rain water trapped by the bars in height."""
    left, right = 0, len(height) - 1
    left_max = right_max = 0
    water = 0
    while left < right:
        if height[left] < height[right]:
            if height[left] >= left_max:
                left_max = height[left]
            else:
                water += left_max - height[left]
            left += 1
        else:
            if height[right] >= right_max:
                right_max = height[right]
            else:
                water += right_max - height[right]
            right -= 1
    return water
`,
    tests: String.raw`def test_classic():
    assert trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]) == 6


def test_valley():
    assert trap([4, 2, 0, 3, 2, 5]) == 9


def test_simple_bowl():
    assert trap([3, 0, 3]) == 3


def test_no_water():
    assert trap([1, 2, 3]) == 0
    assert trap([3, 2, 1]) == 0
    assert trap([5]) == 0
    assert trap([]) == 0


def test_flat():
    assert trap([2, 2, 2, 2]) == 0


def test_two_pools():
    assert trap([5, 1, 5, 1, 5]) == 8


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("valley", test_valley),
        ("simple bowl", test_simple_bowl),
        ("no water", test_no_water),
        ("flat bars", test_flat),
        ("two pools", test_two_pools),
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
      "Water at i is min(tallest bar left, tallest bar right) - height[i], floored at 0.",
      "Two pointers: always move the side with the smaller height, because the other side already guarantees a wall at least that tall.",
      "Minimal fix: if height[left] < height[right], add left_max - height[left] when height[left] is below left_max, else raise left_max; mirror it on the right.",
    ],
  },
  bugHunt: {
    title: "The rain water counted against the wrong wall",
    prompt: `This trapping-rain-water uses the taller of the two walls instead of the shorter one, so it overcounts wherever the walls are uneven. The tests below pin down the behaviour. Find the bug and fix it — one function call is wrong.`,
    starter: String.raw`def trap(height):
    n = len(height)
    if n == 0:
        return 0
    left_max = [0] * n
    right_max = [0] * n
    left_max[0] = height[0]
    for i in range(1, n):
        left_max[i] = max(left_max[i - 1], height[i])
    right_max[n - 1] = height[n - 1]
    for i in range(n - 2, -1, -1):
        right_max[i] = max(right_max[i + 1], height[i])
    water = 0
    for i in range(n):
        water += max(0, max(left_max[i], right_max[i]) - height[i])
    return water
`,
    solution: String.raw`def trap(height):
    n = len(height)
    if n == 0:
        return 0
    left_max = [0] * n
    right_max = [0] * n
    left_max[0] = height[0]
    for i in range(1, n):
        left_max[i] = max(left_max[i - 1], height[i])
    right_max[n - 1] = height[n - 1]
    for i in range(n - 2, -1, -1):
        right_max[i] = max(right_max[i + 1], height[i])
    water = 0
    for i in range(n):
        water += max(0, min(left_max[i], right_max[i]) - height[i])
    return water
`,
    tests: String.raw`def test_classic():
    assert trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]) == 6


def test_valley():
    assert trap([4, 2, 0, 3, 2, 5]) == 9


def test_bowl_with_equal_walls():
    # Equal walls hide the bug: min and max agree here.
    assert trap([3, 0, 3]) == 3


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("valley", test_valley),
        ("bowl with equal walls", test_bowl_with_equal_walls),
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
      "Trace position 2 of [0, 1, 0, 2, ...]: the left wall is 1, the right wall is 3. How high can the water actually rise there?",
      "Water is held by the shorter wall — the taller wall cannot hold water above the shorter one's top.",
      "Minimal fix: change max(left_max[i], right_max[i]) to min(left_max[i], right_max[i]).",
    ],
  },
  quiz: [
    {
      question: "How much water sits at position i?",
      options: [
        "max(left wall, right wall) - height[i]",
        "min(left wall, right wall) - height[i], floored at 0",
        "left wall + right wall - height[i]",
        "height[i] - min(left wall, right wall)",
      ],
      answer: 1,
      explain: "Water rises only as high as the shorter of the two walls holding it. The taller wall cannot hold water above the shorter one's top.",
    },
    {
      question: "In the two-pointer version, why move the pointer on the side with the smaller height?",
      options: [
        "To keep the pointers symmetric",
        "The other side already guarantees a wall at least that tall, so the smaller side's maximum decides the water",
        "To skip the tallest bars",
        "Because the smaller side always holds more water",
      ],
      answer: 1,
      explain: "If height[left] < height[right], some wall on the right is at least height[right] tall, so the water at left is bounded by left_max alone. That is the invariant that makes O(1) space possible.",
    },
    {
      question: "What is the time and space complexity of the two-pointer version?",
      options: ["O(n) time, O(n) space", "O(n) time, O(1) space", "O(n²) time, O(1) space", "O(n log n) time, O(n) space"],
      answer: 1,
      explain: "Each pointer moves across the list once, and the only state is two maxima and two pointers — O(n) time, O(1) space.",
    },
    {
      question: "trap([3, 0, 3]) returns 3. Why does the max-instead-of-min bug not change this case?",
      options: [
        "Because the list is too short",
        "Because both walls are equal, so min and max agree",
        "Because the middle bar is 0",
        "Because the bug only affects the first element",
      ],
      answer: 1,
      explain: "With equal walls, min(left, right) == max(left, right) == 3. The bug only shows when the two walls differ.",
    },
    {
      question: "In the largest-rectangle sibling problem, what does the monotonic stack find for each bar?",
      options: [
        "The tallest bar in the whole histogram",
        "How far the bar can extend left and right before a shorter bar stops it",
        "The amount of water above the bar",
        "The bar's rank by height",
      ],
      answer: 1,
      explain: "The stack keeps heights increasing, so when a shorter bar arrives, every popped bar's boundaries are known: the new bar on the right, the new stack top on the left.",
    },
  ],
};
