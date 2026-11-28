import type { DayContent } from "../types";

export const iday93: DayContent = {
  day: 93,
  phase: 5,
  kind: "content",
  title: "Mock interview 4: FAANG-style loop",
  concept: "Two problems + one design question",
  minutes: 80,
  sections: [
    {
      heading: "Second loop, harder pair, same discipline",
      text: `Yesterday was the first full loop. Today you run it again with a harder coding pair and a different design question — trapping rain water, longest palindromic substring, and designing a rate limiter. The point of a second loop is not new problems. It is proving that the first loop was not luck: same clock, same reset, same standard.

The trap in a second loop is overconfidence. Candidates who did well yesterday start coding before clarifying, skip the small example, and miss the edge case that was free yesterday. Run the same opening script every round, even when the problem looks familiar — especially when it looks familiar.

Same shape: 20 minutes per coding problem, 20 for the design, 5 minutes to reset between rounds. Write down where the time went after each round, and compare it with yesterday's log.`,
      examples: [
        {
          title: "Today's loop",
          code: String.raw`print("Round 1: trapping rain water      — 20 min coding")
print("Reset: 5 min")
print("Round 2: longest palindromic substring — 20 min coding")
print("Reset: 5 min")
print("Round 3: design a rate limiter — 20 min design")`,
          expectedOutput: "Round 1: trapping rain water      \u2014 20 min coding\nReset: 5 min\nRound 2: longest palindromic substring \u2014 20 min coding\nReset: 5 min\nRound 3: design a rate limiter \u2014 20 min design",
        },
      ],
    },
    {
      heading: "Round 1 and 2: rain water and palindromes",
      text: `Trapping rain water is a two-pointer problem once you see it: water above a bar is limited by the shorter of the tallest bars on its left and right. Walk from both ends, track the max wall seen from each side, and always advance the side with the shorter wall — that side's water level is already decided.

Longest palindromic substring is expand-around-centre, from Day 88. Every palindrome has a centre; expand from each one and keep the longest. It is the same problem as the drill, and that is the point — in a loop, familiar problems must be automatic, not re-derived.

If either problem feels slow today, that is the signal: the drill did not stick, and it goes back on the weak-topic list for tomorrow. Loops do not just test you — they tell you what to drill next.`,
      examples: [
        {
          title: "Trapping rain water",
          code: String.raw`def trap(height):
    lo, hi = 0, len(height) - 1
    left_max, right_max = 0, 0
    water = 0
    while lo < hi:
        if height[lo] < height[hi]:
            if height[lo] >= left_max:
                left_max = height[lo]
            else:
                water += left_max - height[lo]
            lo += 1
        else:
            if height[hi] >= right_max:
                right_max = height[hi]
            else:
                water += right_max - height[hi]
            hi -= 1
    return water

print(trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]))
print(trap([4, 2, 0, 3, 2, 5]))`,
          expectedOutput: "6\n9",
        },
        {
          title: "Longest palindrome, again",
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
      heading: "Round 3: design a rate limiter",
      text: `Design a rate limiter in twenty minutes. Requirements first: limit each user to N requests per time window, reject the rest with a clear error, and do it fairly across many servers. The API is one check — allow(user) returns True or False — called before every request is served.

The core choice is the algorithm: a fixed window counter is simple but lets a burst through at the boundary; a sliding window log is exact but stores every request; a token bucket is the usual answer, refilling tokens at a steady rate and spending one per request. Pick the token bucket, say why, and say what the fixed window gets wrong.

Storage is a small record per user: tokens left and the last refill time. Scale is the hard part to say briefly: the record must live in shared storage, not in one server's memory, or a user can dodge the limit by hitting a different server. A shared cache with atomic updates is the one-line answer. That sentence is what the round is grading.`,
      examples: [
        {
          title: "Rate limiter, the five-minute version",
          code: String.raw`print("API: allow(user) -> True or False, checked per request")
print("Algorithm: token bucket — refill steadily, spend one per request")
print("Fixed window is simpler but leaks a burst at the boundary")
print("Store: tokens left + last refill time, per user")
print("Scale: shared storage with atomic updates, not per-server memory")`,
          expectedOutput: "API: allow(user) -> True or False, checked per request\nAlgorithm: token bucket \u2014 refill steadily, spend one per request\nFixed window is simpler but leaks a burst at the boundary\nStore: tokens left + last refill time, per user\nScale: shared storage with atomic updates, not per-server memory",
        },
      ],
    },
  ],
  challenge: {
    title: "Mock 4: rain water, palindrome, and a design round",
    prompt: `Two coding problems plus one design question, 20 minutes each with a 5-minute reset between rounds. Implement trap(height) (units of trapped rain water) and longest_palindrome(s) (any longest palindromic substring). For the design round, write down the rate limiter design: requirements, API, algorithm choice with its trade-off, storage, and scale.`,
    starter: String.raw`def trap(height):
    """Units of rain water trapped by the bars in height."""
    raise NotImplementedError("trap is not implemented yet")


def longest_palindrome(s):
    """Any longest palindromic substring of s."""
    raise NotImplementedError("longest_palindrome is not implemented yet")
`,
    solution: String.raw`def trap(height):
    """Units of rain water trapped by the bars in height."""
    lo, hi = 0, len(height) - 1
    left_max, right_max = 0, 0
    water = 0
    while lo < hi:
        if height[lo] < height[hi]:
            if height[lo] >= left_max:
                left_max = height[lo]
            else:
                water += left_max - height[lo]
            lo += 1
        else:
            if height[hi] >= right_max:
                right_max = height[hi]
            else:
                water += right_max - height[hi]
            hi -= 1
    return water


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
`,
    tests: String.raw`def test_trap_classic():
    assert trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]) == 6

def test_trap_valley():
    assert trap([4, 2, 0, 3, 2, 5]) == 9

def test_trap_flat():
    assert trap([3, 3, 3]) == 0

def test_palindrome_odd():
    assert longest_palindrome("babad") in ("bab", "aba")

def test_palindrome_even():
    assert longest_palindrome("cbbd") == "bb"

def test_palindrome_single():
    assert longest_palindrome("a") == "a"


def _run_tests():
    tests = [
        ("trap classic", test_trap_classic),
        ("trap valley", test_trap_valley),
        ("trap flat", test_trap_flat),
        ("palindrome odd", test_palindrome_odd),
        ("palindrome even", test_palindrome_even),
        ("palindrome single", test_palindrome_single),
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
      "Rain water: advance the side with the shorter wall — its water level is decided.",
      "Water above a bar is the shorter wall minus the bar height, when positive.",
      "Palindrome: expand from every centre, odd and even, and keep the longest.",
    ],
  },
  bugHunt: {
    title: "The rain water that only sees one wall",
    prompt: `This trap counts water against the left wall only, so it overcounts whenever the right wall is the shorter one. The tests below pin down the behaviour. Find the bug and fix it — the water level needs both walls.`,
    starter: String.raw`def trap(height):
    left_max = 0
    water = 0
    for h in height:
        if h >= left_max:
            left_max = h
        else:
            water += left_max - h
    return water
`,
    solution: String.raw`def trap(height):
    lo, hi = 0, len(height) - 1
    left_max, right_max = 0, 0
    water = 0
    while lo < hi:
        if height[lo] < height[hi]:
            if height[lo] >= left_max:
                left_max = height[lo]
            else:
                water += left_max - height[lo]
            lo += 1
        else:
            if height[hi] >= right_max:
                right_max = height[hi]
            else:
                water += right_max - height[hi]
            hi -= 1
    return water
`,
    tests: String.raw`def test_trap_classic():
    assert trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]) == 6

def test_trap_valley():
    assert trap([4, 2, 0, 3, 2, 5]) == 9

def test_trap_simple():
    assert trap([3, 0, 3]) == 3


def _run_tests():
    tests = [
        ("trap classic", test_trap_classic),
        ("trap valley", test_trap_valley),
        ("trap simple", test_trap_simple),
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
      "Trace it on [3, 0, 3] and on [4, 2, 0, 3, 2, 5]: where does it agree, and where not?",
      "Water is limited by the shorter wall. One wall alone can only overcount.",
      "Minimal fix: two pointers from both ends, advancing the side with the shorter wall.",
    ],
  },
  quiz: [
    {
      question: "What is the trap in a second mock loop?",
      options: [
        "Harder problems",
        "Overconfidence — skipping the opening script on a familiar problem",
        "Less time",
        "No design round",
      ],
      answer: 1,
      explain: "Familiar problems must be automatic; coding before clarifying is how second loops are lost.",
    },
    {
      question: "Trapping rain water above a bar is limited by what?",
      options: [
        "The taller wall",
        "The shorter of the tallest walls on its left and right",
        "The bar itself",
        "The total width",
      ],
      answer: 1,
      explain: "Water rises to the shorter wall; above that it spills out.",
    },
    {
      question: "Why advance the side with the shorter wall in the two-pointer trap?",
      options: [
        "It is faster",
        "That side's water level is already decided by its own max",
        "The other side is taller",
        "The pointers must meet",
      ],
      answer: 1,
      explain: "The shorter side is the limiting wall, so its trapped water can be counted now.",
    },
    {
      question: "A token bucket rate limiter does what?",
      options: [
        "Counts requests in fixed windows",
        "Refills tokens at a steady rate and spends one per request",
        "Blocks all requests after N",
        "Stores every request forever",
      ],
      answer: 1,
      explain: "Steady refill plus one token per request smooths bursts, unlike a fixed window.",
    },
    {
      question: "Why must rate-limit state live in shared storage?",
      options: [
        "It is faster",
        "Per-server memory lets a user dodge the limit by hitting another server",
        "Shared storage is cheaper",
        "Servers have no memory",
      ],
      answer: 1,
      explain: "A limit enforced in one server's memory is not a limit at all when many servers serve traffic.",
    },
  ],
};
