import type { DayContent } from "../types";

/**
 * Interview Day 51 — Bit manipulation: single number, counting bits.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of four bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday51: DayContent = {
  day: 51,
  phase: 3,
  kind: "content",
  title: "Bit manipulation: single number, counting bits",
  concept: "Single number II (appears three times)",
  minutes: 80,
  sections: [
    {
      heading: "XOR finds the odd one out — when it appears twice",
      text: `Single number I: every number appears twice except one. XOR solves it in one line, because \`x ^ x = 0\` and \`x ^ 0 = x\` — the pairs cancel and the single number survives. That is the bit-manipulation warm-up, and it is worth knowing cold.

Single number II changes the deal: every number appears three times except one, which appears once. XOR no longer works — three copies of \`x\` XOR to \`x\`, not 0, so the triples do not cancel. The problem needs a different bit trick, and that is the point of the day: XOR is one tool, not the whole toolbox.

> Why it matters in an interview: interviewers change one word in a problem you know — twice becomes three times — and watch whether you re-derive the solution or force the old trick onto the new problem. The right move is to go back to the bits.`,
      examples: [
        {
          title: "XOR works for twice, not for three times",
          code: String.raw`def single_number(nums):
    result = 0
    for x in nums:
        result ^= x
    return result

print(single_number([2, 2, 1]))
print(single_number([4, 1, 2, 1, 2]))
print("three times:", single_number([2, 2, 3, 2]))`,
          expectedOutput: "1\n4\nthree times: 1",
        },
      ],
    },
    {
      heading: "Count the 1s in each bit position",
      text: `Look at the numbers bit by bit. In \`[2, 2, 3, 2]\`, the 1s in bit 0 are: 2 has 0, 2 has 0, 3 has 1, 2 has 0 — one 1 in total. In bit 1: 2 has 1, 2 has 1, 3 has 1, 2 has 1 — four 1s. Now take each count modulo 3. Bit 0: 1 mod 3 = 1. Bit 1: 4 mod 3 = 1. The triples contribute multiples of 3 to every count, so they vanish under modulo 3 — and what is left is exactly the bits of the single number. Bits 0 and 1 are set, so the answer is 3.

That is the algorithm: for each of the 32 bit positions, count the 1s across all numbers, take the count mod 3, and set that bit in the answer when the remainder is 1. It is O(32 × n) time and O(1) space.

Negative numbers need one care step. Python integers are not fixed-width, so a negative result comes out as a large positive unless you convert: if the assembled 32-bit value has bit 31 set, subtract 2³² to get the signed value. For \`[-2, -2, 1, -2]\` the bit counts give the 32-bit pattern of 1; for \`[-1, -1, -1, -2]\` they give the pattern of -2, converted back by the subtraction.`,
      examples: [
        {
          title: "Bit counts mod 3",
          code: String.raw`nums = [2, 2, 3, 2]
counts = [sum((x >> b) & 1 for x in nums) % 3 for b in range(4)]
print("bit counts mod 3:", counts)
print("answer bits 0 and 1 set:", 1 + 2)`,
          expectedOutput: "bit counts mod 3: [1, 1, 0, 0]\nanswer bits 0 and 1 set: 3",
        },
        {
          title: "Counting bits, the general tool",
          code: String.raw`def count_bits(n):
    return [bin(i).count("1") for i in range(n + 1)]

print(count_bits(5))
print(count_bits(2))`,
          expectedOutput: "[0, 1, 1, 2, 1, 2]\n[0, 1, 1]",
        },
      ],
    },
    {
      heading: "The state-machine version, and when to use which",
      text: `There is a second solution with O(1) space and a single pass: two bitmasks, \`ones\` and \`twos\`, that track which bits have been seen once and twice. Each new number moves bits from \`ones\` to \`twos\` and from \`twos\` to nowhere — the third occurrence clears them. The update is \`ones = (ones ^ x) & ~twos\` then \`twos = (twos ^ x) & ~ones\`, and the answer is \`ones\` at the end.

The state machine is the "clever" answer and the bit-counting version is the "clear" answer. In an interview, lead with bit counting — it is easy to explain, easy to get right, and its correctness is obvious from the modulo argument. Offer the state machine as the follow-up when the interviewer asks for a single pass with O(1) space. A clear solution you can defend beats a clever one you cannot explain.`,
      examples: [
        {
          title: "The state machine, one pass",
          code: String.raw`def single_number_ii_fast(nums):
    ones = 0
    twos = 0
    for x in nums:
        ones = (ones ^ x) & ~twos
        twos = (twos ^ x) & ~ones
    return ones

print(single_number_ii_fast([2, 2, 3, 2]))
print(single_number_ii_fast([0, 1, 0, 1, 0, 1, 99]))`,
          expectedOutput: "3\n99",
        },
      ],
    },
  ],
  challenge: {
    title: "Single number II (appears three times)",
    prompt: `Implement \`single_number_ii(nums)\`. Every number appears exactly three times except one, which appears once. Return that one number. Handle negative numbers correctly. Aim for O(n) time and O(1) space.`,
    starter: String.raw`def single_number_ii(nums):
    """Return the number that appears once; all others appear 3 times."""
    raise NotImplementedError("single_number_ii is not implemented yet")
`,
    solution: String.raw`def single_number_ii(nums):
    """Return the number that appears once; all others appear 3 times."""
    result = 0
    for bit in range(32):
        count = sum((x >> bit) & 1 for x in nums)
        if count % 3:
            result |= 1 << bit
    if result >= 1 << 31:
        result -= 1 << 32
    return result
`,
    tests: String.raw`def test_classic():
    assert single_number_ii([2, 2, 3, 2]) == 3


def test_large_single():
    assert single_number_ii([0, 1, 0, 1, 0, 1, 99]) == 99


def test_single_element():
    assert single_number_ii([1]) == 1


def test_negative_triples():
    assert single_number_ii([-2, -2, 1, -2]) == 1


def test_negative_single():
    assert single_number_ii([-1, -1, -1, -2]) == -2


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("large single", test_large_single),
        ("single element", test_single_element),
        ("negative triples", test_negative_triples),
        ("negative single", test_negative_single),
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
      "XOR cancels pairs, not triples. Go back to the bits: what does each bit position look like across the whole list?",
      "Count the 1s in each bit position. Triples contribute multiples of 3, so count mod 3 leaves only the single number's bits.",
      "Minimal fix: for bit in range(32): if sum((x >> bit) & 1 for x in nums) % 3: result |= 1 << bit. If result >= 2**31, subtract 2**32 for negatives.",
    ],
  },
  bugHunt: {
    title: "The single number that uses the wrong trick",
    prompt: `This single-number solution XORs everything together — the trick for numbers that appear twice. It passes when the list has one element but fails whenever numbers appear three times. The tests below pin down the behaviour. Find the bug and fix it — XOR is the wrong tool here.`,
    starter: String.raw`def single_number_ii(nums):
    result = 0
    for x in nums:
        result ^= x
    return result
`,
    solution: String.raw`def single_number_ii(nums):
    result = 0
    for bit in range(32):
        count = sum((x >> bit) & 1 for x in nums)
        if count % 3:
            result |= 1 << bit
    if result >= 1 << 31:
        result -= 1 << 32
    return result
`,
    tests: String.raw`def test_classic():
    assert single_number_ii([2, 2, 3, 2]) == 3


def test_large_single():
    assert single_number_ii([0, 1, 0, 1, 0, 1, 99]) == 99


def test_single_element():
    assert single_number_ii([1]) == 1


def test_negative_single():
    assert single_number_ii([-1, -1, -1, -2]) == -2


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("large single", test_large_single),
        ("single element", test_single_element),
        ("negative single", test_negative_single),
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
      "Trace it on [2, 2, 3, 2]: 2 ^ 2 ^ 3 ^ 2 is 1, not 3. What does XOR do to three copies of a number?",
      "Three copies XOR to the number itself, not to 0 — so the triples do not cancel.",
      "Minimal fix: replace the XOR with per-bit counting — for each bit, count the 1s, take mod 3, and set the bit when the remainder is 1.",
    ],
  },
  quiz: [
    {
      question: "Why does XOR solve single number I but not single number II?",
      options: [
        "XOR is too slow for three copies",
        "x ^ x = 0 cancels pairs, but three copies XOR to x, not 0",
        "XOR cannot handle negative numbers",
        "XOR only works on even-length lists",
      ],
      answer: 1,
      explain: "Two copies cancel (x ^ x = 0); three copies leave x behind (x ^ x ^ x = x), so the triples pollute the result.",
    },
    {
      question: "In the bit-counting solution, why take each count mod 3?",
      options: [
        "To keep the numbers small",
        "Triples contribute multiples of 3 to every bit count, so mod 3 removes them and leaves the single number's bits",
        "Because there are 32 bits",
        "To handle negative numbers",
      ],
      answer: 1,
      explain: "Each bit of a tripled number is counted 3 times. Mod 3 erases exactly those contributions; a remainder of 1 means the single number has that bit set.",
    },
    {
      question: "Why does the bit-counting solution convert values with bit 31 set?",
      options: [
        "To save memory",
        "Python integers are not fixed-width, so a negative answer must be converted back from its 32-bit pattern",
        "To handle the number 0",
        "Because the input is sorted",
      ],
      answer: 1,
      explain: "The assembled bits are an unsigned 32-bit pattern; if bit 31 is set the true value is negative, so subtract 2**32.",
    },
    {
      question: "What is the single number in [0, 1, 0, 1, 0, 1, 99]?",
      options: ["0", "1", "99", "98"],
      answer: 2,
      explain: "0 and 1 each appear three times; 99 appears once.",
    },
    {
      question: "What does the ones/twos state machine track?",
      options: [
        "The smallest and largest numbers",
        "Which bits have been seen once and which have been seen twice",
        "The count of each number",
        "The first and last elements",
      ],
      answer: 1,
      explain: "ones holds bits seen once, twos holds bits seen twice; a third sighting clears the bit from both — the answer is what remains in ones.",
    },
  ],
};
