import type { DayContent } from "../types";

export const iday92: DayContent = {
  day: 92,
  phase: 5,
  kind: "content",
  title: "Mock interview 3: FAANG-style loop",
  concept: "Two problems + one design question",
  minutes: 80,
  sections: [
    {
      heading: "A FAANG loop is three rounds in one",
      text: `A FAANG-style loop is not one long coding round. It is three different rounds back to back: two coding problems and one design question, each with its own clock and its own grading. Today you run all three in one sitting, the way a real loop runs them.

The coding problems are three sum and word break. The design question is: design a URL shortener. Twenty minutes per coding problem, twenty minutes for the design, and five minutes between rounds to reset — get water, close the previous problem in your head, and start the next one cold.

The skill a loop tests is switching. Candidates who carry the frustration of round one into round two fail round two on a problem they could have solved. Practise the reset today: when a round ends, it is over. The next round starts at zero.`,
      examples: [
        {
          title: "The loop, hour by hour",
          code: String.raw`print("Round 1: three sum        — 20 min coding")
print("Reset: 5 min, water, close the problem")
print("Round 2: word break       — 20 min coding")
print("Reset: 5 min")
print("Round 3: design a URL shortener — 20 min design")`,
          expectedOutput: "Round 1: three sum        \u2014 20 min coding\nReset: 5 min, water, close the problem\nRound 2: word break       \u2014 20 min coding\nReset: 5 min\nRound 3: design a URL shortener \u2014 20 min design",
        },
      ],
    },
    {
      heading: "Round 1 and 2: three sum and word break",
      text: `Three sum is two sum with one more layer: sort the array, fix the first element, then run two pointers on the rest to find pairs that complete the target. The trap is duplicates — skip equal values for the fixed element and for both pointers, or the answer comes back with repeated triplets.

Word break is DP on a string: dp[i] is True when the first i characters can be segmented into dictionary words. For each end position i, check every split j: if dp[j] is True and s[j:i] is a dictionary word, dp[i] is True. The state is the prefix, and the recurrence is a split.

Both problems reward the same opening: sort first for three sum, define the state first for word break. Say it, then code it.`,
      examples: [
        {
          title: "Three sum",
          code: String.raw`def three_sum(nums):
    nums = sorted(nums)
    out = []
    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        lo, hi = i + 1, len(nums) - 1
        while lo < hi:
            total = nums[i] + nums[lo] + nums[hi]
            if total == 0:
                out.append([nums[i], nums[lo], nums[hi]])
                lo += 1
                hi -= 1
                while lo < hi and nums[lo] == nums[lo - 1]:
                    lo += 1
                while lo < hi and nums[hi] == nums[hi + 1]:
                    hi -= 1
            elif total < 0:
                lo += 1
            else:
                hi -= 1
    return out

print(three_sum([-1, 0, 1, 2, -1, -4]))`,
          expectedOutput: "[[-1, -1, 2], [-1, 0, 1]]",
        },
        {
          title: "Word break",
          code: String.raw`def word_break(s, words):
    word_set = set(words)
    dp = [False] * (len(s) + 1)
    dp[0] = True
    for i in range(1, len(s) + 1):
        for j in range(i):
            if dp[j] and s[j:i] in word_set:
                dp[i] = True
                break
    return dp[len(s)]

print(word_break("leetcode", ["leet", "code"]))
print(word_break("catsandog", ["cats", "dog", "sand", "and", "cat"]))`,
          expectedOutput: "True\nFalse",
        },
      ],
    },
    {
      heading: "Round 3: design a URL shortener",
      text: `Design a URL shortener in twenty minutes: requirements, API, storage, and scale. Requirements first — a short link redirects to a long URL, links should be short and hard to guess, and the service should handle millions of links. The API is two calls: shorten a URL and redirect a short code.

The core decision is how the short code is made: a counter encoded in base 62 (digits, lower and upper case) gives short, unique, sequential codes; a hash gives random codes but needs collision handling. Say the trade-off out loud — sequential codes are guessable, hashes need a uniqueness check — and pick one with a reason.

Storage is a key-value store: short code to long URL, plus a counter for the next code. Scale comes last and briefly: a cache in front of the store for hot links, and multiple servers behind a load balancer. Twenty minutes is enough for that shape, and the interviewer grades the order — requirements before storage, storage before scale.`,
      examples: [
        {
          title: "URL shortener, the five-minute version",
          code: String.raw`print("API: shorten(long_url) -> code; redirect(code) -> long_url")
print("Code: counter in base 62, or a hash with collision checks")
print("Store: key-value, code -> long URL")
print("Scale: cache hot links, many servers, one counter service")
print("Trade-off: sequential codes are guessable; hashes need dedup")`,
          expectedOutput: "API: shorten(long_url) -> code; redirect(code) -> long_url\nCode: counter in base 62, or a hash with collision checks\nStore: key-value, code -> long URL\nScale: cache hot links, many servers, one counter service\nTrade-off: sequential codes are guessable; hashes need dedup",
        },
      ],
    },
  ],
  challenge: {
    title: "Mock 3: three sum, word break, and a design round",
    prompt: `Two coding problems plus one design question, 20 minutes each with a 5-minute reset between rounds. Implement three_sum(nums) (all unique triplets summing to zero) and word_break(s, words) (True when s segments into dictionary words). For the design round, write down the URL shortener design: requirements, API, code generation, storage, and scale.`,
    starter: String.raw`def three_sum(nums):
    """All unique triplets [a, b, c] with a + b + c == 0."""
    raise NotImplementedError("three_sum is not implemented yet")


def word_break(s, words):
    """True when s can be segmented into words from the dictionary."""
    raise NotImplementedError("word_break is not implemented yet")
`,
    solution: String.raw`def three_sum(nums):
    """All unique triplets [a, b, c] with a + b + c == 0."""
    nums = sorted(nums)
    out = []
    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        lo, hi = i + 1, len(nums) - 1
        while lo < hi:
            total = nums[i] + nums[lo] + nums[hi]
            if total == 0:
                out.append([nums[i], nums[lo], nums[hi]])
                lo += 1
                hi -= 1
                while lo < hi and nums[lo] == nums[lo - 1]:
                    lo += 1
                while lo < hi and nums[hi] == nums[hi + 1]:
                    hi -= 1
            elif total < 0:
                lo += 1
            else:
                hi -= 1
    return out


def word_break(s, words):
    """True when s can be segmented into words from the dictionary."""
    word_set = set(words)
    dp = [False] * (len(s) + 1)
    dp[0] = True
    for i in range(1, len(s) + 1):
        for j in range(i):
            if dp[j] and s[j:i] in word_set:
                dp[i] = True
                break
    return dp[len(s)]
`,
    tests: String.raw`def test_three_sum_classic():
    assert three_sum([-1, 0, 1, 2, -1, -4]) == [[-1, -1, 2], [-1, 0, 1]]

def test_three_sum_none():
    assert three_sum([1, 2, 3]) == []

def test_three_sum_zeros():
    assert three_sum([0, 0, 0]) == [[0, 0, 0]]

def test_word_break_yes():
    assert word_break("leetcode", ["leet", "code"]) is True

def test_word_break_no():
    assert word_break("catsandog", ["cats", "dog", "sand", "and", "cat"]) is False

def test_word_break_repeat():
    assert word_break("aaaaaaa", ["aaaa", "aaa"]) is True


def _run_tests():
    tests = [
        ("three sum classic", test_three_sum_classic),
        ("three sum none", test_three_sum_none),
        ("three sum zeros", test_three_sum_zeros),
        ("word break yes", test_word_break_yes),
        ("word break no", test_word_break_no),
        ("word break repeat", test_word_break_repeat),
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
      "Three sum: sort, fix the first element, two pointers on the rest.",
      "Skip duplicate values for the fixed element and for both pointers.",
      "Word break: dp[i] is True when the first i characters segment into words.",
    ],
  },
  bugHunt: {
    title: "The three sum that repeats itself",
    prompt: `This three_sum finds the right triplets but returns duplicates. The tests below pin down the behaviour. Find the bug and fix it — duplicate values are never skipped.`,
    starter: String.raw`def three_sum(nums):
    nums = sorted(nums)
    out = []
    for i in range(len(nums) - 2):
        lo, hi = i + 1, len(nums) - 1
        while lo < hi:
            total = nums[i] + nums[lo] + nums[hi]
            if total == 0:
                out.append([nums[i], nums[lo], nums[hi]])
                lo += 1
                hi -= 1
            elif total < 0:
                lo += 1
            else:
                hi -= 1
    return out
`,
    solution: String.raw`def three_sum(nums):
    nums = sorted(nums)
    out = []
    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        lo, hi = i + 1, len(nums) - 1
        while lo < hi:
            total = nums[i] + nums[lo] + nums[hi]
            if total == 0:
                out.append([nums[i], nums[lo], nums[hi]])
                lo += 1
                hi -= 1
                while lo < hi and nums[lo] == nums[lo - 1]:
                    lo += 1
                while lo < hi and nums[hi] == nums[hi + 1]:
                    hi -= 1
            elif total < 0:
                lo += 1
            else:
                hi -= 1
    return out
`,
    tests: String.raw`def test_three_sum_classic():
    assert three_sum([-1, 0, 1, 2, -1, -4]) == [[-1, -1, 2], [-1, 0, 1]]

def test_three_sum_zeros():
    assert three_sum([0, 0, 0, 0]) == [[0, 0, 0]]

def test_three_sum_none():
    assert three_sum([1, 2, 3]) == []


def _run_tests():
    tests = [
        ("three sum classic", test_three_sum_classic),
        ("three sum zeros", test_three_sum_zeros),
        ("three sum none", test_three_sum_none),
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
      "Which input produces a repeated triplet — and where does the repeat come from?",
      "The same value can be chosen as the fixed element twice, and the same pair twice.",
      "Minimal fix: skip equal values for i, and skip equal values for lo and hi after a match.",
    ],
  },
  quiz: [
    {
      question: "What skill does a multi-round loop test that a single round does not?",
      options: [
        "Typing speed",
        "Switching — starting the next round cold after the last one ends",
        "Memory",
        "Luck",
      ],
      answer: 1,
      explain: "Each round starts at zero. Carrying frustration from round one into round two fails round two.",
    },
    {
      question: "Three sum on [-1, 0, 1, 2, -1, -4] returns how many unique triplets?",
      options: [
        "1",
        "2",
        "3",
        "4",
      ],
      answer: 1,
      explain: "[-1, -1, 2] and [-1, 0, 1] — every other combination repeats one of those.",
    },
    {
      question: "In word break, what does dp[i] mean?",
      options: [
        "The first i characters can be segmented into dictionary words",
        "There are i words",
        "The i-th character is a word",
        "The string is i long",
      ],
      answer: 0,
      explain: "Prefix state: dp[i] is True when s[:i] segments cleanly, and the recurrence splits at j.",
    },
    {
      question: "For a URL shortener, what is the core code-generation trade-off?",
      options: [
        "Base 62 counters are sequential and guessable; hashes are random but need collision handling",
        "Hashes are always better",
        "Counters are always better",
        "There is no trade-off",
      ],
      answer: 0,
      explain: "Sequential codes are short and unique but predictable; hashes need a uniqueness check on insert.",
    },
    {
      question: "What order should a design answer follow?",
      options: [
        "Scale, storage, requirements",
        "Requirements, API, storage, then scale",
        "Code first, design later",
        "Storage, requirements, API",
      ],
      answer: 1,
      explain: "Requirements before storage, storage before scale — the interviewer grades the order.",
    },
  ],
};
