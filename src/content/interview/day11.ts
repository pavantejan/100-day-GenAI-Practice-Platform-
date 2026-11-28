import type { DayContent } from "../types";

/**
 * Interview Day 11 — Binary search on the answer (Koko eating bananas).
 * Verified: see scripts/verify-content.mjs.
 */
export const iday11: DayContent = {
  day: 11,
  phase: 1,
  kind: "content",
  title: "Binary search on the answer",
  concept: "Koko eating bananas (minimum speed)",
  minutes: 80,
  sections: [
    {
      heading: "Search the answer, not the array",
      text: `Koko has piles of bananas and \`h\` hours before the guards return. Each hour she picks one pile and eats up to \`k\` bananas from it. What is the smallest \`k\` that lets her finish in time?

There is no array to search. The answer is a number — a speed — and the trick is to binary-search the *answer space*. Speeds run from 1 to the largest pile: at speed \`max(piles)\` she finishes every pile in one hour, so any feasible speed is in that range, and the smallest feasible speed is the answer.

The pattern shows up everywhere in interviews: minimum speed, minimum capacity, minimum days, smallest divisor. Whenever the question asks for the smallest (or largest) value that satisfies a condition, and the condition is monotonic — if a speed works, every faster speed works too — binary search on the answer is the move.`,
      examples: [
        {
          title: "Hours needed at a given speed",
          code: String.raw`def hours_needed(piles, speed):
    total = 0
    for p in piles:
        total += (p + speed - 1) // speed
    return total

print(hours_needed([3, 6, 7, 11], 4))
print(hours_needed([3, 6, 7, 11], 3))`,
          expectedOutput: "8\n10",
        },
        {
          title: "Feasibility is monotonic",
          code: String.raw`def hours_needed(piles, speed):
    total = 0
    for p in piles:
        total += (p + speed - 1) // speed
    return total

for speed in range(1, 6):
    print(speed, hours_needed([3, 6, 7, 11], speed))`,
          expectedOutput: "1 27\n2 15\n3 10\n4 8\n5 8",
        },
      ],
    },
    {
      heading: "The feasibility test decides everything",
      text: `The whole problem reduces to one yes-or-no question: can Koko finish at speed \`k\` in \`h\` hours? A pile of \`p\` bananas at speed \`k\` takes \`ceil(p / k)\` hours, and the total is the sum over the piles. Integer arithmetic does the ceiling without floats: \`(p + k - 1) // k\`.

Two details matter. First, the ceiling: a pile of 7 at speed 4 takes 2 hours, not 1 — floor division would say 1 and the answer would come out too small. Second, the sum can exceed \`h\` early, but adding it up fully is fine here; the piles list is short and the check is O(n).

Once the test exists, the binary search is mechanical. The invariant: \`lo\` is the smallest speed not yet ruled out, \`hi\` is a speed known to work. Each step tests the middle; if it works, the answer is at or below it, so \`hi = mid\`; if not, the answer is above it, so \`lo = mid + 1\`. When they meet, that speed is the minimum that works.

> Why it matters in an interview: say the pattern out loud before coding — "the answer is monotonic, so I binary-search the answer space, and the feasibility test is the ceiling sum." Interviewers hire the reasoning, not just the code.`,
      examples: [
        {
          title: "Watch the search narrow",
          code: String.raw`def hours_needed(piles, speed):
    total = 0
    for p in piles:
        total += (p + speed - 1) // speed
    return total

piles = [3, 6, 7, 11]
h = 8
lo, hi = 1, max(piles)
while lo < hi:
    mid = (lo + hi) // 2
    print("try speed", mid, "->", hours_needed(piles, mid), "hours")
    if hours_needed(piles, mid) <= h:
        hi = mid
    else:
        lo = mid + 1
print("minimum speed:", lo)`,
          expectedOutput: "try speed 6 -> 6 hours\ntry speed 3 -> 10 hours\ntry speed 5 -> 8 hours\ntry speed 4 -> 8 hours\nminimum speed: 4",
        },
      ],
    },
    {
      heading: "The template, and where it breaks",
      text: `The template for binary search on the answer:

- \`lo\` = the smallest value that could possibly work (here 1), \`hi\` = a value that definitely works (here \`max(piles)\`).
- Loop while \`lo < hi\`. Compute \`mid\`. If the feasibility test passes at \`mid\`, set \`hi = mid\`; otherwise set \`lo = mid + 1\`.
- Return \`lo\`.

The classic mistakes: using \`hi = mid - 1\` on success, which can skip the answer itself; using \`lo = mid\` on failure, which loops forever when \`lo + 1 == hi\`; and computing the ceiling with float division, which breaks on large numbers. The bug hunt below is the ceiling mistake — the most common one in this problem, and the hardest to spot in a code review because floor division looks almost right.`,
      examples: [],
    },
  ],
  challenge: {
    title: "Koko eating bananas",
    prompt: `Implement \`min_eating_speed(piles, h)\`: the smallest integer speed k such that Koko can eat all piles within h hours. A pile of p bananas takes ceil(p / k) hours. Assume h is at least the number of piles, so an answer always exists. Aim for O(n log max(piles)) time.`,
    starter: String.raw`def min_eating_speed(piles, h):
    """Return the smallest speed k so Koko finishes all piles
    within h hours. A pile of p bananas takes ceil(p / k) hours."""
    raise NotImplementedError("min_eating_speed is not implemented yet")
`,
    solution: String.raw`def min_eating_speed(piles, h):
    """Return the smallest speed k so Koko finishes all piles
    within h hours. A pile of p bananas takes ceil(p / k) hours."""

    def hours_needed(speed):
        total = 0
        for p in piles:
            total += (p + speed - 1) // speed
        return total

    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if hours_needed(mid) <= h:
            hi = mid
        else:
            lo = mid + 1
    return lo
`,
    tests: String.raw`def test_classic():
    assert min_eating_speed([3, 6, 7, 11], 8) == 4


def test_tight_deadline():
    assert min_eating_speed([30, 11, 23, 4, 20], 5) == 30


def test_loose_deadline():
    assert min_eating_speed([30, 11, 23, 4, 20], 6) == 23


def test_single_pile():
    assert min_eating_speed([100], 1) == 100
    assert min_eating_speed([100], 100) == 1


def test_exact_fit():
    assert min_eating_speed([2, 2, 2], 3) == 2


def test_large_piles():
    assert min_eating_speed([1000000000], 2) == 500000000


def _run_tests():
    tests = [
        ("classic case", test_classic),
        ("tight deadline needs max speed", test_tight_deadline),
        ("loose deadline", test_loose_deadline),
        ("single pile", test_single_pile),
        ("exact fit", test_exact_fit),
        ("large piles, no float errors", test_large_piles),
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
      "First write the feasibility test: hours_needed(speed) sums ceil(p / speed) over the piles — use (p + speed - 1) // speed for the ceiling.",
      "Then binary-search the speed: lo starts at 1, hi at max(piles), and the answer is the smallest speed whose hours fit in h.",
      "Minimal fix: while lo < hi, test mid; if hours_needed(mid) <= h set hi = mid, else lo = mid + 1; return lo.",
    ],
  },
  bugHunt: {
    title: "The Koko that ate too slowly",
    prompt: `This solution passes some tests but returns a speed that is too slow — Koko would not finish in time. The tests below pin down the behaviour. Find the bug and fix it — only the hours calculation is wrong.`,
    starter: String.raw`def min_eating_speed(piles, h):
    def hours_needed(speed):
        total = 0
        for p in piles:
            total += p // speed
        return total

    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if hours_needed(mid) <= h:
            hi = mid
        else:
            lo = mid + 1
    return lo
`,
    solution: String.raw`def min_eating_speed(piles, h):
    def hours_needed(speed):
        total = 0
        for p in piles:
            total += (p + speed - 1) // speed
        return total

    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if hours_needed(mid) <= h:
            hi = mid
        else:
            lo = mid + 1
    return lo
`,
    tests: String.raw`def test_classic():
    assert min_eating_speed([3, 6, 7, 11], 8) == 4


def test_loose_deadline():
    assert min_eating_speed([30, 11, 23, 4, 20], 6) == 23


def test_single_pile():
    assert min_eating_speed([100], 1) == 100


def _run_tests():
    tests = [
        ("classic case", test_classic),
        ("loose deadline", test_loose_deadline),
        ("single pile", test_single_pile),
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
      "Check the hours for one pile by hand: a pile of 7 bananas at speed 4 takes how many hours, and what does p // speed say?",
      "Floor division rounds down, so a pile that needs a partial hour is counted as needing less time than it does — the speed comes out too slow.",
      "Minimal fix: use the ceiling (p + speed - 1) // speed instead of p // speed.",
    ],
  },
  quiz: [
    {
      question: "In Koko eating bananas, what are you binary-searching over?",
      options: [
        "The piles array, to find the largest pile",
        "The answer space — the speed, from 1 to max(piles)",
        "The hours, from 1 to h",
        "The piles sorted by size",
      ],
      answer: 1,
      explain: "There is no array to search. The speed is the answer, and it lives in the range 1..max(piles), so binary search runs over that range.",
    },
    {
      question: "Why does binary search on the answer work here?",
      options: [
        "Because the piles are sorted",
        "Because feasibility is monotonic: if a speed works, every faster speed works too",
        "Because h is always small",
        "Because the piles are all the same size",
      ],
      answer: 1,
      explain: "Monotonicity is the whole requirement. A faster speed can only take fewer hours, so the feasible speeds form a clean split point the binary search can find.",
    },
    {
      question: "How many hours does a pile of 7 bananas take at speed 4?",
      options: ["1", "2", "3", "4"],
      answer: 1,
      explain: "ceil(7 / 4) = 2. The partial hour counts — Koko spends a whole hour on the last 3 bananas.",
    },
    {
      question: "In the template, why is the success branch hi = mid and not hi = mid - 1?",
      options: [
        "It runs faster",
        "mid itself might be the answer, so it must stay in range",
        "It avoids integer overflow",
        "It makes the loop run once more",
      ],
      answer: 1,
      explain: "When mid works, the minimum feasible speed could be mid itself. hi = mid - 1 would discard the answer.",
    },
    {
      question: "Which of these is also a binary-search-on-the-answer problem?",
      options: [
        "Two sum",
        "Finding the minimum ship capacity to deliver all packages in D days",
        "Reversing a linked list",
        "Checking whether a string is a palindrome",
      ],
      answer: 1,
      explain: "Minimum capacity is the same shape: a value to minimise, and a monotonic feasibility test — if a capacity works, any larger capacity works too.",
    },
  ],
};
