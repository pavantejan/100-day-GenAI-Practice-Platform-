import type { DayContent } from "../types";

export const iday89: DayContent = {
  day: 89,
  phase: 5,
  kind: "content",
  title: "Speed drills: 5 easy problems, 30 minutes",
  concept: "Speed and accuracy",
  minutes: 80,
  sections: [
    {
      heading: "Speed is a skill, not a personality trait",
      text: `Speed drills are not about rushing. They are about removing the dead time between reading a problem and writing the first correct line. The dead time comes from three places: not recognising the pattern, not trusting the pattern, and re-checking code you already know is right.

Today you get five easy problems and 30 minutes — six minutes each. Easy means the pattern is obvious the moment you read the question. If you spend two minutes wondering which pattern applies to 'reverse a string', that is the drill: recognition speed is what is being trained.

Score yourself on two numbers: how many you finished, and how many passed first time. A fast wrong answer is worse than a slow right one — accuracy first, then speed. The goal over the week is to move both numbers together.`,
      examples: [
        {
          title: "Five problems, six minutes each",
          code: String.raw`print("1. reverse a string      — 6 min")
print("2. palindrome check      — 6 min")
print("3. contains duplicate    — 6 min")
print("4. fizz buzz             — 6 min")
print("5. two sum, small        — 6 min")
print("Total: 30 minutes.")`,
          expectedOutput: "1. reverse a string      \u2014 6 min\n2. palindrome check      \u2014 6 min\n3. contains duplicate    \u2014 6 min\n4. fizz buzz             \u2014 6 min\n5. two sum, small        \u2014 6 min\nTotal: 30 minutes.",
        },
      ],
    },
    {
      heading: "Problems 1 to 3: the ones you should not think about",
      text: `Reverse a string: slicing does it in one line, and saying so is fine. A palindrome check: clean the string to letters and digits in lower case, then compare it with its reverse. Contains duplicate: a set — if you have seen it before, return True.

These three should be muscle memory by Day 89. If any of them takes more than three minutes of thinking, that is useful information: the pattern is not yet automatic, and automatic is the standard for easy problems in a real loop. Drill it again tomorrow morning for five minutes, cold, before anything else.

The discipline is in the edges: empty string, single character, a palindrome with punctuation. Easy problems in interviews are failed on edges, not on the main idea.`,
      examples: [
        {
          title: "Reverse, palindrome, duplicate",
          code: String.raw`def reverse_string(s):
    return s[::-1]

def is_palindrome(s):
    clean = "".join(ch.lower() for ch in s if ch.isalnum())
    return clean == clean[::-1]

def contains_duplicate(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False

print(reverse_string("hello"))
print(is_palindrome("A man, a plan, a canal: Panama"))
print(contains_duplicate([1, 2, 3, 1]))`,
          expectedOutput: "olleh\nTrue\nTrue",
        },
      ],
    },
    {
      heading: "Problems 4 and 5: fizz buzz and two sum",
      text: `Fizz buzz is the classic warm-up: for each number from 1 to n, print FizzBuzz when divisible by both 3 and 5, Fizz for 3, Buzz for 5, otherwise the number. The only trap is order — check the both case first, or it never triggers.

Two sum closes the set because it is the first pattern you learned, and speed on it is the baseline for the whole program. If two sum still takes you ten minutes, nothing else in the loop is safe yet. Six minutes, one pass, hash map, done.

When the timer rings, stop and count: finished, first-time passes, and where the time went. Then do the single slowest problem again tomorrow, cold.`,
      examples: [
        {
          title: "Fizz buzz and two sum",
          code: String.raw`def fizzbuzz_value(n):
    if n % 15 == 0:
        return "FizzBuzz"
    if n % 3 == 0:
        return "Fizz"
    if n % 5 == 0:
        return "Buzz"
    return str(n)

def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []

print([fizzbuzz_value(n) for n in range(1, 16)])
print(two_sum([2, 7, 11, 15], 9))`,
          expectedOutput: "['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz']\n[0, 1]",
        },
      ],
    },
  ],
  challenge: {
    title: "Speed drills: five easy problems",
    prompt: `Five functions, 30 minutes total, six minutes each. Implement reverse_string(s), is_palindrome(s) (ignore case and non-alphanumeric characters), contains_duplicate(nums), fizzbuzz_value(n) (FizzBuzz, Fizz, Buzz, or the number as a string), and two_sum(nums, target). Accuracy first, then speed.`,
    starter: String.raw`def reverse_string(s):
    """Return s reversed."""
    raise NotImplementedError("reverse_string is not implemented yet")


def is_palindrome(s):
    """True when s reads the same forwards and backwards, ignoring case and punctuation."""
    raise NotImplementedError("is_palindrome is not implemented yet")


def contains_duplicate(nums):
    """True when any value appears more than once."""
    raise NotImplementedError("contains_duplicate is not implemented yet")


def fizzbuzz_value(n):
    """FizzBuzz, Fizz, Buzz, or str(n)."""
    raise NotImplementedError("fizzbuzz_value is not implemented yet")


def two_sum(nums, target):
    """Indices [i, j] with nums[i] + nums[j] == target, or []."""
    raise NotImplementedError("two_sum is not implemented yet")
`,
    solution: String.raw`def reverse_string(s):
    """Return s reversed."""
    return s[::-1]


def is_palindrome(s):
    """True when s reads the same forwards and backwards, ignoring case and punctuation."""
    clean = "".join(ch.lower() for ch in s if ch.isalnum())
    return clean == clean[::-1]


def contains_duplicate(nums):
    """True when any value appears more than once."""
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False


def fizzbuzz_value(n):
    """FizzBuzz, Fizz, Buzz, or str(n)."""
    if n % 15 == 0:
        return "FizzBuzz"
    if n % 3 == 0:
        return "Fizz"
    if n % 5 == 0:
        return "Buzz"
    return str(n)


def two_sum(nums, target):
    """Indices [i, j] with nums[i] + nums[j] == target, or []."""
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []
`,
    tests: String.raw`def test_reverse():
    assert reverse_string("hello") == "olleh"

def test_reverse_empty():
    assert reverse_string("") == ""

def test_palindrome_classic():
    assert is_palindrome("A man, a plan, a canal: Panama") is True

def test_palindrome_false():
    assert is_palindrome("race a car") is False

def test_duplicate_yes():
    assert contains_duplicate([1, 2, 3, 1]) is True

def test_duplicate_no():
    assert contains_duplicate([1, 2, 3, 4]) is False

def test_fizzbuzz_15():
    assert fizzbuzz_value(15) == "FizzBuzz"

def test_fizzbuzz_3_and_5():
    assert fizzbuzz_value(3) == "Fizz"
    assert fizzbuzz_value(5) == "Buzz"
    assert fizzbuzz_value(7) == "7"

def test_two_sum():
    assert two_sum([2, 7, 11, 15], 9) == [0, 1]


def _run_tests():
    tests = [
        ("reverse", test_reverse),
        ("reverse empty", test_reverse_empty),
        ("palindrome classic", test_palindrome_classic),
        ("palindrome false", test_palindrome_false),
        ("duplicate yes", test_duplicate_yes),
        ("duplicate no", test_duplicate_no),
        ("fizzbuzz 15", test_fizzbuzz_15),
        ("fizzbuzz 3 and 5", test_fizzbuzz_3_and_5),
        ("two sum", test_two_sum),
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
      "Reverse is slicing: s[::-1]. Palindrome: clean first, then compare with the reverse.",
      "Duplicate: a set — seen it before means True.",
      "FizzBuzz: check divisibility by 15 first, or the both-case never triggers.",
    ],
  },
  bugHunt: {
    title: "The palindrome that only checks half the story",
    prompt: `This is_palindrome passes even-length palindromes but fails on odd-length ones like racecar. The tests below pin down the behaviour. Find the bug and fix it — the comparison slices the string wrong.`,
    starter: String.raw`def is_palindrome(s):
    clean = "".join(ch.lower() for ch in s if ch.isalnum())
    half = len(clean) // 2
    return clean[:half] == clean[half:]
`,
    solution: String.raw`def is_palindrome(s):
    clean = "".join(ch.lower() for ch in s if ch.isalnum())
    return clean == clean[::-1]
`,
    tests: String.raw`def test_odd_palindrome():
    assert is_palindrome("racecar") is True

def test_even_palindrome():
    assert is_palindrome("abba") is True

def test_not_palindrome():
    assert is_palindrome("hello") is False


def _run_tests():
    tests = [
        ("odd palindrome", test_odd_palindrome),
        ("even palindrome", test_even_palindrome),
        ("not palindrome", test_not_palindrome),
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
      "Trace it on racecar: what are the two halves being compared?",
      "For an odd-length string the middle character belongs to neither half — this version puts it in the second half.",
      "Minimal fix: compare the cleaned string with its reverse instead of slicing halves.",
    ],
  },
  quiz: [
    {
      question: "What two numbers should you score yourself on in a speed drill?",
      options: [
        "Lines written and hints used",
        "How many finished, and how many passed first time",
        "Time spent and lines deleted",
        "Problems attempted and problems skipped",
      ],
      answer: 1,
      explain: "Finished count and first-time pass count — a fast wrong answer is worse than a slow right one.",
    },
    {
      question: "Why check divisibility by 15 before 3 or 5 in fizz buzz?",
      options: [
        "15 is the biggest number",
        "The both-case would never trigger otherwise",
        "It is faster",
        "The tests require it",
      ],
      answer: 1,
      explain: "A number divisible by 15 is also divisible by 3, so checking 3 first would return Fizz and never reach FizzBuzz.",
    },
    {
      question: "Contains duplicate with a set costs what?",
      options: [
        "O(n squared)",
        "O(n) time, O(n) space",
        "O(1)",
        "O(n log n)",
      ],
      answer: 1,
      explain: "One pass, one set lookup per element — O(n) time and O(n) space.",
    },
    {
      question: "A palindrome check should clean the string first because of what?",
      options: [
        "Spaces and punctuation are not letters",
        "Case and punctuation must be ignored, or real palindromes fail",
        "It is faster",
        "The reverse needs it",
      ],
      answer: 1,
      explain: "A man, a plan, a canal: Panama is a palindrome only after lower-casing and dropping non-alphanumerics.",
    },
    {
      question: "If two sum still takes ten minutes on Day 89, what does that mean?",
      options: [
        "Nothing — it is a hard problem",
        "The baseline pattern is not automatic yet, and nothing else in the loop is safe",
        "You should skip it",
        "You need a faster computer",
      ],
      answer: 1,
      explain: "Two sum is the first pattern of the program; slow on it means the foundations need another cold drill.",
    },
  ],
};
