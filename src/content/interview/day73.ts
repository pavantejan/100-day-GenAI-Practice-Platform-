import type { DayContent } from "../types";

/**
 * Interview Day 73 — Maths and number theory: primes, GCD, modulo.
 * Verified: the reference solution passes all tests, the buggy version
 * fails the square-number tests (see scripts/verify-content.mjs).
 */
export const iday73: DayContent = {
  day: 73,
  phase: 4,
  kind: "content",
  title: "Maths and number theory: primes, GCD, modulo",
  concept: "Count primes (sieve of Eratosthenes)",
  minutes: 80,
  sections: [
    {
      heading: "Counting primes by crossing out multiples",
      text: `Count the primes below \`n\`. Testing each number for primality by trial division is O(n√n) — too slow once \`n\` grows. The sieve of Eratosthenes turns the problem around: instead of asking "is this number prime?", it crosses out the multiples of every prime it finds, and whatever is never crossed out is prime.

Start with a boolean array, all True. For each \`i\` from 2 up to √n: if \`i\` is still marked prime, cross out its multiples starting from \`i * i\` — smaller multiples were already crossed out by smaller primes. When the loop ends, count the True entries.

The two bounds are the whole algorithm. The outer loop stops at √n because any composite below \`n\` has a factor at most √n — if it had only factors above √n, their product would exceed \`n\`. And the inner loop starts at \`i * i\` because \`2i, 3i, …, (i-1)i\` were already crossed out when 2, 3, …, i-1 were processed.`,
      examples: [
        {
          title: "The sieve, step by step",
          code: String.raw`def count_primes(n):
    if n <= 2:
        return 0
    is_prime = [True] * n
    is_prime[0] = is_prime[1] = False
    i = 2
    while i * i < n:
        if is_prime[i]:
            for j in range(i * i, n, i):
                is_prime[j] = False
        i += 1
    return sum(is_prime)

print(count_primes(10))   # 2, 3, 5, 7 -> 4
print(count_primes(100))  # 25
print(count_primes(2))    # 0 — nothing below 2 is prime
print(count_primes(3))    # 1 — just 2`,
          expectedOutput: "4\n25\n0\n1",
        },
        {
          title: "Watch the sieve cross out multiples",
          code: String.raw`n = 20
is_prime = [True] * n
is_prime[0] = is_prime[1] = False
for i in [2, 3]:
    for j in range(i * i, n, i):
        is_prime[j] = False
    print(f"after crossing out multiples of {i}:",
          [x for x in range(n) if is_prime[x]])`,
          expectedOutput: "after crossing out multiples of 2: [2, 3, 5, 7, 9, 11, 13, 15, 17, 19]\nafter crossing out multiples of 3: [2, 3, 5, 7, 11, 13, 17, 19]",
        },
      ],
    },
    {
      heading: "GCD, modulo, and fast power",
      text: `Three more tools belong in the same day. The greatest common divisor comes from Euclid's algorithm: \`gcd(a, b) = gcd(b, a % b)\`, repeating until the remainder is 0. It is O(log min(a, b)) and it is the engine behind fraction reduction, the extended algorithm, and modular inverses.

Modulo arithmetic is what keeps numbers small: \` (a * b) % m = ((a % m) * (b % m)) % m\`. That identity is what makes fast modular exponentiation work — square the base, halve the exponent, multiply the result when the exponent is odd — computing \`a^b % m\` in O(log b) without ever building the astronomically large \`a^b\`.

> Why it matters in an interview: number theory shows up in hashing, cryptography-flavoured questions and counting problems. Interviewers want the sieve's two bounds (√n outer, i² inner) and Euclid's one-line recurrence, stated before the code.`,
      examples: [
        {
          title: "Euclid's GCD and fast modular power",
          code: String.raw`def gcd(a, b):
    while b:
        a, b = b, a % b
    return a

def mod_pow(base, exp, mod):
    result = 1
    base %= mod
    while exp > 0:
        if exp % 2 == 1:
            result = result * base % mod
        base = base * base % mod
        exp //= 2
    return result

print(gcd(48, 36))          # 12
print(gcd(17, 5))           # 1 — coprime
print(mod_pow(2, 10, 1000)) # 24
print(pow(2, 10, 1000))     # 24 — Python's built-in does the same`,
          expectedOutput: "12\n1\n24\n24",
        },
      ],
    },
    {
      heading: "The edge cases: 0, 1, and the square root boundary",
      text: `Zero and one are not prime, so the sieve marks them False before the loop starts — and \`count_primes(2)\` is 0 because there is nothing below 2 to count. The classic off-by-one is the outer loop bound: \`i\` must run while \`i * i < n\`, covering \`i = √n\` when \`n\` is a perfect square. Stopping one step early — \`range(2, int(n ** 0.5))\` without the +1 — leaves the square of that prime uncrossed: for \`n = 10\`, 9 survives as a false prime; for \`n = 49\`, 49 does.

In production, sieves size caches, generate the primes for hash-table sizing, and test the building blocks of RSA key generation. The interview version is twenty lines — but the boundary is where the marks are won or lost.`,
      examples: [
        {
          title: "The square boundary decides 9 and 49",
          code: String.raw`def count_primes(n):
    if n <= 2:
        return 0
    is_prime = [True] * n
    is_prime[0] = is_prime[1] = False
    i = 2
    while i * i < n:
        if is_prime[i]:
            for j in range(i * i, n, i):
                is_prime[j] = False
        i += 1
    return sum(is_prime)

print(count_primes(10))  # 4 — 9 is crossed out by 3
print(count_primes(49))  # 15 — 49 is crossed out by 7
print(count_primes(50))  # 15`,
          expectedOutput: "4\n15\n15",
        },
      ],
    },
  ],
  challenge: {
    title: "Count primes",
    prompt: `Implement \`count_primes(n)\` using the sieve of Eratosthenes. Return how many prime numbers are strictly less than \`n\`. The outer loop runs while \`i * i < n\`, and each prime's multiples are crossed out starting from \`i * i\`. 0 and 1 are not prime.`,
    starter: String.raw`def count_primes(n):
    """Return the number of primes strictly less than n (sieve)."""
    raise NotImplementedError("count_primes is not implemented yet")
`,
    solution: String.raw`def count_primes(n):
    """Return the number of primes strictly less than n (sieve)."""
    if n <= 2:
        return 0
    is_prime = [True] * n
    is_prime[0] = is_prime[1] = False
    i = 2
    while i * i < n:
        if is_prime[i]:
            for j in range(i * i, n, i):
                is_prime[j] = False
        i += 1
    return sum(is_prime)
`,
    tests: String.raw`def test_small():
    assert count_primes(10) == 4
    assert count_primes(3) == 1
    assert count_primes(2) == 0


def test_zero_and_one():
    assert count_primes(0) == 0
    assert count_primes(1) == 0


def test_hundred():
    assert count_primes(100) == 25


def test_squares():
    # 9 must be crossed out by 3; 49 must be crossed out by 7.
    assert count_primes(10) == 4
    assert count_primes(49) == 15
    assert count_primes(50) == 15


def test_thousand():
    assert count_primes(1000) == 168


def _run_tests():
    tests = [
        ("small values", test_small),
        ("zero and one", test_zero_and_one),
        ("one hundred", test_hundred),
        ("squares", test_squares),
        ("one thousand", test_thousand),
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
      "Start with a boolean list of length n, all True, then mark 0 and 1 False — neither is prime.",
      "Any composite below n has a factor at most the square root of n, so the outer loop only needs i while i * i < n.",
      "Minimal fix: for each surviving prime i, cross out range(i * i, n, i) — smaller multiples were already crossed out by smaller primes.",
    ],
  },
  bugHunt: {
    title: "The sieve that stops one prime too early",
    prompt: `This sieve's outer loop stops before the square root, so the square of the largest prime below the root is never crossed out and gets counted as prime. The tests below pin down the behaviour. Find the bug and fix it — one loop bound is wrong.`,
    starter: String.raw`def count_primes(n):
    if n <= 2:
        return 0
    is_prime = [True] * n
    is_prime[0] = is_prime[1] = False
    for i in range(2, int(n ** 0.5)):
        if is_prime[i]:
            for j in range(i * i, n, i):
                is_prime[j] = False
    return sum(is_prime)
`,
    solution: String.raw`def count_primes(n):
    if n <= 2:
        return 0
    is_prime = [True] * n
    is_prime[0] = is_prime[1] = False
    for i in range(2, int(n ** 0.5) + 1):
        if is_prime[i]:
            for j in range(i * i, n, i):
                is_prime[j] = False
    return sum(is_prime)
`,
    tests: String.raw`def test_ten():
    # 9 = 3 * 3 must be crossed out; the buggy loop never processes i=3.
    assert count_primes(10) == 4


def test_forty_nine():
    # 49 = 7 * 7 must be crossed out; the buggy loop never processes i=7.
    assert count_primes(49) == 15


def test_hundred():
    assert count_primes(100) == 25


def _run_tests():
    tests = [
        ("ten", test_ten),
        ("forty-nine", test_forty_nine),
        ("one hundred", test_hundred),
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
      "Trace n=10: int(10 ** 0.5) is 3, so the loop runs range(2, 3) — which values of i does that cover, and which prime is missing?",
      "A composite's smallest factor is at most the square root of n, so the sieve must process i up to and including the square root itself.",
      "Minimal fix: change range(2, int(n ** 0.5)) to range(2, int(n ** 0.5) + 1).",
    ],
  },
  quiz: [
    {
      question: "Why does the sieve's outer loop stop at the square root of n?",
      options: [
        "Because primes above the square root do not exist",
        "Every composite below n has a factor at most √n, so larger primes have nothing left to cross out",
        "To save memory",
        "Because the array is only √n long",
      ],
      answer: 1,
      explain: "If a composite had only factors above √n, their product would exceed n. So once i passes √n, every composite has already been crossed out.",
    },
    {
      question: "Why do the inner crossings start at i * i instead of 2 * i?",
      options: [
        "Because 2i is prime",
        "Smaller multiples of i were already crossed out by smaller primes",
        "Because i * i is always prime",
        "To make the loop faster by one step",
      ],
      answer: 1,
      explain: "2i was crossed out when processing 2, 3i when processing 3, and so on — every multiple below i² has a smaller prime factor that already handled it.",
    },
    {
      question: "count_primes(10) with the buggy bound range(2, int(n ** 0.5)) returns what, and why?",
      options: [
        "4, the correct answer",
        "5, because 9 is never crossed out",
        "3, because 7 is crossed out",
        "0, because the loop never runs",
      ],
      answer: 1,
      explain: "int(10 ** 0.5) is 3, so the loop only processes i = 2. The multiples of 3 are never crossed out, so 9 survives as a false prime and the count is 5.",
    },
    {
      question: "What does Euclid's algorithm compute gcd(48, 36) as, and how?",
      options: [
        "6, by repeated subtraction",
        "12, by gcd(a, b) = gcd(b, a % b) until the remainder is 0",
        "36, the smaller number",
        "48, the larger number",
      ],
      answer: 1,
      explain: "gcd(48, 36) = gcd(36, 12) = gcd(12, 0) = 12. Each step replaces the pair with (b, a % b).",
    },
    {
      question: "Why is fast modular exponentiation O(log b) instead of O(b)?",
      options: [
        "It multiplies by the base only b times",
        "It squares the base and halves the exponent each step, using (a*b) % m = ((a % m) * (b % m)) % m",
        "It uses Python's built-in pow only",
        "It skips even exponents",
      ],
      answer: 1,
      explain: "Halving the exponent each step gives O(log b) multiplications, and reducing mod m at each step keeps the numbers small.",
    },
  ],
};
