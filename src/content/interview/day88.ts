import type { DayContent } from "../types";

export const iday88: DayContent = {
  day: 88,
  phase: 5,
  kind: "content",
  title: "Weak-topic drills: resurface topics under 70",
  concept: "Targeted set from your own weak spots",
  minutes: 80,
  sections: [
    {
      heading: "Your weak topics are the syllabus now",
      text: `Mastery below 70 means a topic resurfaces — that is the rule from the outline, and today it runs. Look at your own scores from the last eighty days: which topics cost you the most time, the most hints, or the most failed first attempts? Those are today's drills. If you do not have scores handy, the usual suspects are binary search bounds, DP state definitions, and graph traversal order.

This day is personal by design. The three problems below are the most common weak spots across the program — rotated search, palindromes, and islands — but the real work is yours: after each problem, write one line about what slowed you down, and one line about what you will do differently next time.

Drills work only if they are honest. A problem you solve in eight minutes is not a weak topic. A problem you solve in twenty-five minutes with two hints is. Drill the second kind.`,
      examples: [
        {
          title: "Find your own weak spots",
          code: String.raw`print("Slowest first attempt  -> drill it")
print("Most hints used       -> drill it")
print("Bug hunt failed twice -> drill it")
print("Solved in under 10 min -> it is not weak, move on")`,
          expectedOutput: "Slowest first attempt  -> drill it\nMost hints used       -> drill it\nBug hunt failed twice -> drill it\nSolved in under 10 min -> it is not weak, move on",
        },
      ],
    },
    {
      heading: "Drill 1 and 2: rotated search and palindromes",
      text: `Search in a rotated sorted array is binary search with one extra question: which half is sorted? Compare the middle element with the left end. If the left half is sorted, check whether the target sits inside it; if it does, search left, otherwise search right. If the right half is sorted, do the mirror image. The bug that costs everyone a drill is moving lo to mid instead of mid plus one — and looping forever.

Longest palindromic substring is expand-around-centre. Every palindrome has a centre — either one character, or the gap between two. Expand from each centre while the characters match, and keep the longest. It is O(n squared) time and O(1) space, and it is the version interviewers expect before any fancier algorithm.`,
      examples: [
        {
          title: "Rotated search",
          code: String.raw`def search_rotated(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1

print(search_rotated([4, 5, 6, 7, 0, 1, 2], 0))
print(search_rotated([4, 5, 6, 7, 0, 1, 2], 3))`,
          expectedOutput: "4\n-1",
        },
        {
          title: "Longest palindrome by expanding",
          code: String.raw`def longest_palindrome(s):
    best = ""
    for centre in range(len(s)):
        for left, right in [(centre, centre), (centre, centre + 1)]:
            while left >= 0 and right < len(s) and s[left] == s[right]:
                if right - left + 1 > len(best):
                    best = s[left:right + 1]
                left -= 1
                right += 1
    return best

print(longest_palindrome("babad"))
print(longest_palindrome("cbbd"))`,
          expectedOutput: "bab\nbb",
        },
      ],
    },
    {
      heading: "Drill 3: islands, and the visited set",
      text: `Number of islands is a flood fill: scan the grid, and every time you find unvisited land, flood-fill the whole island and count one. The flood fill is BFS or DFS — either works — and the visited marking is the whole problem. Mark a cell visited when you enqueue it, not when you pop it, or the same cell gets enqueued many times.

The weak-topic version of this problem is the boundary check: every neighbour access needs a row check and a column check, and forgetting one of them is an index error in front of an interviewer. Write the four directions as a list and loop over them — it is shorter and harder to get wrong than four separate ifs.`,
      examples: [
        {
          title: "Number of islands",
          code: String.raw`from collections import deque

def num_islands(grid):
    if not grid:
        return 0
    rows, cols = len(grid), len(grid[0])
    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                count += 1
                queue = deque([(r, c)])
                grid[r][c] = "0"
                while queue:
                    x, y = queue.popleft()
                    for dx, dy in [(1, 0), (-1, 0), (0, 1), (0, -1)]:
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < rows and 0 <= ny < cols and grid[nx][ny] == "1":
                            grid[nx][ny] = "0"
                            queue.append((nx, ny))
    return count

print(num_islands([["1", "1", "0"], ["1", "0", "0"], ["0", "0", "1"]]))`,
          expectedOutput: "2",
        },
      ],
    },
  ],
  challenge: {
    title: "Weak-topic drills: rotated search, palindrome, islands",
    prompt: `Three functions, targeted at the most common weak spots. Implement search_rotated(nums, target) (index of target in a rotated sorted array, or -1), longest_palindrome(s) (any longest palindromic substring), and num_islands(grid) (count islands of 1s; the grid may be modified). After each one, note what slowed you down.`,
    starter: String.raw`def search_rotated(nums, target):
    """Index of target in a rotated sorted array, or -1."""
    raise NotImplementedError("search_rotated is not implemented yet")


def longest_palindrome(s):
    """Any longest palindromic substring of s."""
    raise NotImplementedError("longest_palindrome is not implemented yet")


def num_islands(grid):
    """Count islands of 1s in the grid."""
    raise NotImplementedError("num_islands is not implemented yet")
`,
    solution: String.raw`from collections import deque


def search_rotated(nums, target):
    """Index of target in a rotated sorted array, or -1."""
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1


def longest_palindrome(s):
    """Any longest palindromic substring of s."""
    best = ""
    for centre in range(len(s)):
        for left, right in [(centre, centre), (centre, centre + 1)]:
            while left >= 0 and right < len(s) and s[left] == s[right]:
                if right - left + 1 > len(best):
                    best = s[left:right + 1]
                left -= 1
                right += 1
    return best


def num_islands(grid):
    """Count islands of 1s in the grid."""
    if not grid:
        return 0
    rows, cols = len(grid), len(grid[0])
    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                count += 1
                queue = deque([(r, c)])
                grid[r][c] = "0"
                while queue:
                    x, y = queue.popleft()
                    for dx, dy in [(1, 0), (-1, 0), (0, 1), (0, -1)]:
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < rows and 0 <= ny < cols and grid[nx][ny] == "1":
                            grid[nx][ny] = "0"
                            queue.append((nx, ny))
    return count
`,
    tests: String.raw`def test_rotated_found():
    assert search_rotated([4, 5, 6, 7, 0, 1, 2], 0) == 4

def test_rotated_missing():
    assert search_rotated([4, 5, 6, 7, 0, 1, 2], 3) == -1

def test_palindrome_odd():
    assert longest_palindrome("babad") in ("bab", "aba")

def test_palindrome_even():
    assert longest_palindrome("cbbd") == "bb"

def test_islands_three():
    assert num_islands([["1", "1", "0"], ["1", "0", "0"], ["0", "0", "1"]]) == 2

def test_islands_none():
    assert num_islands([["0", "0"], ["0", "0"]]) == 0


def _run_tests():
    tests = [
        ("rotated found", test_rotated_found),
        ("rotated missing", test_rotated_missing),
        ("palindrome odd", test_palindrome_odd),
        ("palindrome even", test_palindrome_even),
        ("islands three", test_islands_three),
        ("islands none", test_islands_none),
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
      "Rotated search: first ask which half is sorted, then ask if the target is inside it.",
      "Palindrome: expand from every centre, both odd and even.",
      "Islands: mark a cell visited when you enqueue it, and check all four neighbours in bounds.",
    ],
  },
  bugHunt: {
    title: "The binary search that misses the last element",
    prompt: `This binary search passes most tests but fails when the target is the last element, or the only element. The tests below pin down the behaviour. Find the bug and fix it — the loop condition is wrong.`,
    starter: String.raw`def binary_search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
`,
    solution: String.raw`def binary_search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
`,
    tests: String.raw`def test_target_last():
    assert binary_search([1, 2, 3, 4, 5], 5) == 4

def test_single_element():
    assert binary_search([7], 7) == 0

def test_target_middle():
    assert binary_search([1, 2, 3, 4, 5], 3) == 2


def _run_tests():
    tests = [
        ("target last", test_target_last),
        ("single element", test_single_element),
        ("target middle", test_target_middle),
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
      "Trace it on [7] with target 7: does the loop body ever run?",
      "When lo equals hi, there is still one element left to check.",
      "Minimal fix: while lo <= hi — the loop must run while the range is non-empty.",
    ],
  },
  quiz: [
    {
      question: "A topic with mastery below 70 should do what?",
      options: [
        "Be skipped",
        "Resurface as drills and bug hunts",
        "Be re-read once",
        "Be dropped from the program",
      ],
      answer: 1,
      explain: "Weak topics resurface as targeted drills — spaced repetition, not re-reading.",
    },
    {
      question: "In rotated search, what is the first question to ask at each step?",
      options: [
        "Is the target at the middle?",
        "Which half is sorted?",
        "How big is the array?",
        "Is the array rotated at all?",
      ],
      answer: 1,
      explain: "One half is always sorted; find it, then check whether the target lies inside it.",
    },
    {
      question: "Longest palindromic substring by expanding from centres costs what?",
      options: [
        "O(n)",
        "O(n squared) time, O(1) space",
        "O(n log n)",
        "O(2 to the n)",
      ],
      answer: 1,
      explain: "n centres, each expanding up to O(n) — O(n squared) time and no extra table.",
    },
    {
      question: "In flood fill, when should a cell be marked visited?",
      options: [
        "When it is popped from the queue",
        "When it is enqueued",
        "At the end",
        "Never — the queue handles it",
      ],
      answer: 1,
      explain: "Mark on enqueue, or the same cell gets enqueued again from every neighbour.",
    },
    {
      question: "What makes a drill honest?",
      options: [
        "Solving it fast",
        "Solving it slowly with hints means it is a real weak spot worth drilling",
        "Skipping the hard ones",
        "Doing it from memory",
      ],
      answer: 1,
      explain: "A problem solved in 25 minutes with hints is the weak topic; a problem solved in 8 minutes is not.",
    },
  ],
};
