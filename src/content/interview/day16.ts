import type { DayContent } from "../types";

/**
 * Interview Day 16 — Capstone prep (pattern map: which pattern for which problem).
 * Verified: see scripts/verify-content.mjs.
 */
export const iday16: DayContent = {
  day: 16,
  phase: 1,
  kind: "content",
  title: "Capstone prep",
  concept: "Pattern map: which pattern for which problem",
  minutes: 80,
  sections: [
    {
      heading: "Patterns, not problems",
      text: `There are infinite interview questions and about twenty patterns. A new question is almost never new — it is a known pattern wearing different numbers. The skill that decides whether you solve it in 20 minutes or stare at it for 45 is recognition: reading the problem and naming the pattern before you write a line of code.

The pattern map is the whole of Phase 1 on one page. Hash map complement for pair-with-target. Two pointers for sorted arrays. Sliding window for substrings and subarrays. Stacks for parentheses and monotonic structure. Deques for sliding window maximum. Linked-list pointers for reversal and cycles. Binary search for sorted and rotated arrays — and binary search on the answer for "minimum X that works". Heaps for top-k. Backtracking for subsets and permutations.

Today's job is to build that map and to practise using it: given a problem statement, name the pattern in 30 seconds. The challenge below makes the map executable — a classifier that reads a problem description and returns the pattern. If you can write the classifier, you have the map in your head.`,
      examples: [
        {
          title: "The Phase 1 pattern map",
          code: String.raw`patterns = {
    "hash map": "pair with a target",
    "two pointers": "pair in a sorted array",
    "sliding window": "substring or subarray",
    "stack": "parentheses, monotonic",
    "heap": "top-k frequent",
    "binary search": "sorted or rotated array",
    "backtracking": "subsets, permutations",
    "linked list": "reverse, cycle, merge",
}
for name, signal in patterns.items():
    print(name, "->", signal)`,
          expectedOutput: "hash map -> pair with a target\ntwo pointers -> pair in a sorted array\nsliding window -> substring or subarray\nstack -> parentheses, monotonic\nheap -> top-k frequent\nbinary search -> sorted or rotated array\nbacktracking -> subsets, permutations\nlinked list -> reverse, cycle, merge",
        },
      ],
    },
    {
      heading: "Signal words: recognise a pattern in 30 seconds",
      text: `Every pattern has signal words — phrases in the problem statement that give it away:

- "Two numbers that add up to a target" — hash map complement. The partner is computable from the current value.
- "Sorted array" plus "pair" — two pointers. The sort is the hint: pointers can move inward because order means something.
- "Longest substring" or "subarray" — sliding window. A contiguous block with a condition on it.
- "Valid parentheses" — stack. Nesting and matching is what stacks are for.
- "Top k frequent" — heap. The phrase "top-k" is the trigger, and a min-heap of size k is the answer.
- "Rotated sorted array" — binary search. The array is sorted in two pieces, and the pivot is findable.
- "All subsets" or "all permutations" — backtracking. "All" means enumerate, and enumeration means a decision tree.

The order you check the signals matters. "Find a pair in a sorted array that sums to a target" contains both "sorted" and "target" — it is two pointers, not hash map, because the sorted array is the stronger signal. A classifier that checks "target" first gets it wrong, and the bug hunt below is exactly that mistake.

> Why it matters in an interview: interviewers watch the first minute. A candidate who says "this is a sliding window problem because it asks for the longest substring" has already shown the skill the interview is testing. The code after that is execution.`,
      examples: [
        {
          title: "Classify three problems",
          code: String.raw`def classify_problem(text):
    t = text.lower()
    if "parentheses" in t or "bracket" in t:
        return "stack"
    if "top" in t and "frequent" in t:
        return "heap"
    if "subset" in t or "permutation" in t:
        return "backtracking"
    if "linked list" in t:
        return "linked list"
    if "substring" in t or "subarray" in t:
        return "sliding window"
    if "rotated" in t or "binary search" in t:
        return "binary search"
    if "sorted" in t and "pair" in t:
        return "two pointers"
    if "target" in t:
        return "hash map"
    return "unknown"

print(classify_problem("Longest substring without repeating characters"))
print(classify_problem("Find two numbers that add up to a target"))
print(classify_problem("In a sorted array, find a pair that sums to a target"))`,
          expectedOutput: "sliding window\nhash map\ntwo pointers",
        },
      ],
    },
    {
      heading: "What 'done' means for the capstone",
      text: `Days 18–19 are the capstone: a small tested library of the phase's patterns — two-sum, sliding window, stack, linked-list helpers — plus one timed 45-minute mock with two medium problems, think aloud, no hints. Today you prepare for both.

The library is not new code. It is the challenge solutions from Days 1–15, collected, tested, and organised by pattern — one module per pattern, one test file, every function with the tests that prove it. If a function from an earlier day still has a bug, the library is where it gets found.

The mock is the real test of the pattern map. Two medium problems in 45 minutes means about 20 minutes per problem, and 20 minutes only works if the first minute names the pattern. Practise that minute today: take each Day 1–15 challenge, cover the solution, read only the problem statement, and name the pattern out loud before you start coding.`,
      examples: [],
    },
  ],
  challenge: {
    title: "The pattern classifier",
    prompt: `Implement \`classify_problem(text)\`: read a problem description and return the pattern name — one of "hash map", "two pointers", "sliding window", "stack", "heap", "binary search", "backtracking", "linked list", or "unknown" when nothing matches. Match on lowercased signal words. Order matters: check "sorted" + "pair" (two pointers) before "target" (hash map), because a sorted-array pair problem is two pointers even though it mentions a target.`,
    starter: String.raw`def classify_problem(text):
    """Return the pattern for a problem description.
    One of: hash map, two pointers, sliding window, stack, heap,
    binary search, backtracking, linked list, unknown."""
    raise NotImplementedError("classify_problem is not implemented yet")
`,
    solution: String.raw`def classify_problem(text):
    """Return the pattern for a problem description.
    One of: hash map, two pointers, sliding window, stack, heap,
    binary search, backtracking, linked list, unknown."""
    t = text.lower()
    if "parentheses" in t or "bracket" in t:
        return "stack"
    if "top" in t and "frequent" in t:
        return "heap"
    if "subset" in t or "permutation" in t:
        return "backtracking"
    if "linked list" in t:
        return "linked list"
    if "substring" in t or "subarray" in t:
        return "sliding window"
    if "rotated" in t or "binary search" in t:
        return "binary search"
    if "sorted" in t and "pair" in t:
        return "two pointers"
    if "target" in t:
        return "hash map"
    return "unknown"
`,
    tests: String.raw`def test_hash_map():
    assert classify_problem("Find two numbers that add up to a target") == "hash map"


def test_two_pointers():
    assert classify_problem("In a sorted array, find a pair that sums to a target") == "two pointers"


def test_sliding_window():
    assert classify_problem("Longest substring without repeating characters") == "sliding window"
    assert classify_problem("Maximum sum of a subarray of size k") == "sliding window"


def test_stack():
    assert classify_problem("Check whether the parentheses are valid") == "stack"


def test_heap():
    assert classify_problem("Find the top k frequent elements") == "heap"


def test_binary_search():
    assert classify_problem("Search in a rotated sorted array") == "binary search"


def test_backtracking():
    assert classify_problem("Return all subsets of a set") == "backtracking"
    assert classify_problem("Return all permutations of distinct numbers") == "backtracking"


def test_linked_list():
    assert classify_problem("Reverse a linked list") == "linked list"


def test_unknown():
    assert classify_problem("Count the vowels in a string") == "unknown"


def _run_tests():
    tests = [
        ("hash map", test_hash_map),
        ("two pointers beats target", test_two_pointers),
        ("sliding window", test_sliding_window),
        ("stack", test_stack),
        ("heap", test_heap),
        ("binary search", test_binary_search),
        ("backtracking", test_backtracking),
        ("linked list", test_linked_list),
        ("unknown fallback", test_unknown),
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
      "Lowercase the description first, then check signal words in order — the order is the whole exercise.",
      "Parentheses means stack, top + frequent means heap, subset or permutation means backtracking, linked list means linked list, substring or subarray means sliding window.",
      "Minimal fix: check 'sorted' and 'pair' (two pointers) before 'target' (hash map), and return 'unknown' when nothing matches.",
    ],
  },
  bugHunt: {
    title: "The classifier that called everything a hash map",
    prompt: `This classifier passes most tests but calls every pair problem a hash-map problem — even the sorted-array ones that are two pointers. The tests below pin down the behaviour. Find the bug and fix it — only the order of two checks is wrong.`,
    starter: String.raw`def classify_problem(text):
    t = text.lower()
    if "parentheses" in t or "bracket" in t:
        return "stack"
    if "top" in t and "frequent" in t:
        return "heap"
    if "subset" in t or "permutation" in t:
        return "backtracking"
    if "linked list" in t:
        return "linked list"
    if "substring" in t or "subarray" in t:
        return "sliding window"
    if "rotated" in t or "binary search" in t:
        return "binary search"
    if "target" in t:
        return "hash map"
    if "sorted" in t and "pair" in t:
        return "two pointers"
    return "unknown"
`,
    solution: String.raw`def classify_problem(text):
    t = text.lower()
    if "parentheses" in t or "bracket" in t:
        return "stack"
    if "top" in t and "frequent" in t:
        return "heap"
    if "subset" in t or "permutation" in t:
        return "backtracking"
    if "linked list" in t:
        return "linked list"
    if "substring" in t or "subarray" in t:
        return "sliding window"
    if "rotated" in t or "binary search" in t:
        return "binary search"
    if "sorted" in t and "pair" in t:
        return "two pointers"
    if "target" in t:
        return "hash map"
    return "unknown"
`,
    tests: String.raw`def test_two_pointers():
    assert classify_problem("In a sorted array, find a pair that sums to a target") == "two pointers"


def test_hash_map_still_works():
    assert classify_problem("Find two numbers that add up to a target") == "hash map"


def test_sliding_window():
    assert classify_problem("Longest substring without repeating characters") == "sliding window"


def _run_tests():
    tests = [
        ("sorted-array pair is two pointers", test_two_pointers),
        ("plain target is still hash map", test_hash_map_still_works),
        ("sliding window still works", test_sliding_window),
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
      "The description 'sorted array, find a pair that sums to a target' matches two rules. Which one fires first?",
      "The 'target' check comes before the 'sorted + pair' check, so it wins — and the stronger signal never gets a chance.",
      "Minimal fix: move the sorted-and-pair check above the target check.",
    ],
  },
  quiz: [
    {
      question: "A problem asks for the longest substring without repeating characters. Which pattern?",
      options: ["Hash map", "Two pointers", "Sliding window", "Binary search"],
      answer: 2,
      explain: "'Longest substring' is the sliding-window signal: a contiguous block with a condition on it, expanded and shrunk with two pointers.",
    },
    {
      question: "A problem asks for a pair in a sorted array that sums to a target. Which pattern, and why not hash map?",
      options: [
        "Hash map — the target is the signal",
        "Two pointers — the sorted array is the stronger signal, and pointers can move inward because order means something",
        "Binary search — the array is sorted",
        "Heap — pairs are top-k",
      ],
      answer: 1,
      explain: "Both signals are present, but the sorted array is stronger: two pointers exploit the order, while a hash map would ignore it.",
    },
    {
      question: "The phrase 'top k frequent' is the trigger for which pattern?",
      options: ["Stack", "Heap of size k", "Backtracking", "Sliding window"],
      answer: 1,
      explain: "'Top-k' means keep the k best and evict the weakest — a min-heap of size k, with the weakest on top.",
    },
    {
      question: "Why does the order of checks matter in the pattern classifier?",
      options: [
        "It makes the code run faster",
        "Some descriptions match two patterns, and the stronger signal must win — a sorted-array pair is two pointers, not hash map",
        "Python requires checks in alphabetical order",
        "It does not matter — the first match is always right",
      ],
      answer: 1,
      explain: "Descriptions overlap: a sorted-array pair problem mentions a target too. The check order decides which pattern wins, so the stronger signal goes first.",
    },
    {
      question: "What should you do in the first minute of a new interview problem?",
      options: [
        "Start coding immediately",
        "Name the pattern out loud from the signal words, before writing code",
        "Ask for the optimal solution",
        "Write the tests first",
      ],
      answer: 1,
      explain: "Recognition is the skill being tested. Naming the pattern first frames the whole solution — the code after that is execution.",
    },
  ],
};
