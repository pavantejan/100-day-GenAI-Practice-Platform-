import type { DayContent } from "../types";

export const iday94: DayContent = {
  day: 94,
  phase: 5,
  kind: "content",
  title: "Review: the 20 patterns, one page each",
  concept: "Write the pattern map from memory",
  minutes: 80,
  sections: [
    {
      heading: "Twenty patterns, one page each, from memory",
      text: `The whole program is about twenty patterns. Today you write them down from memory — one page each, in your own words: the signal that says 'use this pattern', the core move, the complexity, and one problem it solves. No notes, no outline, no peeking. What you cannot write from memory is what you do not know yet, and that list is the revision plan for the last week.

The map below is the target, not the starting point. Read it once, close it, and write your own version. Then compare: which patterns did you miss, which did you describe wrong, and which did you describe in vague words instead of the actual move? Vague is the tell — 'use a hash map' is not a pattern, 'look up the complement in one pass' is.

Do this on paper if you can. Writing by hand slows you down enough to notice what you are skipping, and the finished map is the single most useful page you will take into the final week.`,
      examples: [
        {
          title: "The twenty patterns, at a glance",
          code: String.raw`patterns = [
    "hash-map complement", "two pointers", "sliding window",
    "monotonic deque", "stack", "binary search",
    "binary search on the answer", "backtracking", "BFS",
    "DFS", "topological sort", "union-find",
    "dijkstra", "trie", "DP 1D", "DP 2D strings",
    "knapsack", "two heaps", "monotonic stack", "LRU design",
]
print(len(patterns), "patterns")
print(patterns[0], "-> two sum")
print(patterns[2], "-> longest substring without repeats")
print(patterns[19], "-> LRU cache")`,
          expectedOutput: "20 patterns\nhash-map complement -> two sum\nsliding window -> longest substring without repeats\nLRU design -> LRU cache",
        },
      ],
    },
    {
      heading: "How to write one page per pattern",
      text: `Each page has the same four lines. Signal: the words in the question that point at this pattern — 'sorted' for two pointers, 'shortest path' for BFS, 'fewest coins' for DP. Move: the one operation that does the work — complement lookup, pointer walk, window slide, bound-passing recursion. Cost: time and space, in one line. Example: one problem, with its input and output.

If a page takes more than four lines, you are writing a tutorial, not a map. The map is for recognition under time pressure: you read a new question, match its signal to a page, and start coding the move. Recognition is the skill — the code follows from the move.

The hardest pages are the ones whose signals overlap. BFS and Dijkstra both answer shortest path — the difference is weighted versus unweighted. Sliding window and two pointers both walk an array — the difference is a window that grows and shrinks versus two ends walking inward. Write the difference on the page, in one line.`,
      examples: [
        {
          title: "One page, four lines",
          code: String.raw`print("Signal: the words in the question that point here")
print("Move:   the one operation that does the work")
print("Cost:   time and space, in one line")
print("Example: one problem, input and output")`,
          expectedOutput: "Signal: the words in the question that point here\nMove:   the one operation that does the work\nCost:   time and space, in one line\nExample: one problem, input and output",
        },
      ],
    },
    {
      heading: "The classifier: prove you can recognise them",
      text: `The challenge today is a pattern classifier: given a problem description, return the pattern it needs. It is a small program, but it is really a test of your map — if you cannot say which pattern a description needs, the map has a hole, and the classifier will show you exactly where.

The classifier works by keywords, in a careful order: specific signals first, general ones last. 'Maximum of every window' must be checked before 'window', or every sliding-window-maximum question gets classified as plain sliding window. 'Shortest path, weighted' must be checked before 'shortest path'. Order is the whole design.

Build your map first, then write the classifier from it. If a description in the tests surprises you, that is the map talking — fix the map, then fix the code.`,
      examples: [
        {
          title: "Specific signals before general ones",
          code: String.raw`print("maximum of every window -> monotonic deque (before window)")
print("shortest path, weighted -> dijkstra (before BFS)")
print("two numbers add to target -> hash-map complement")
print("pair in a sorted list  -> two pointers")`,
          expectedOutput: "maximum of every window -> monotonic deque (before window)\nshortest path, weighted -> dijkstra (before BFS)\ntwo numbers add to target -> hash-map complement\npair in a sorted list  -> two pointers",
        },
      ],
    },
  ],
  challenge: {
    title: "Pattern classifier: name the pattern from the description",
    prompt: `Implement classify_problem(description) returning the pattern name for a problem description. Use keyword signals in a careful order: specific signals (sliding window maximum, weighted shortest path) before general ones (window, shortest path). Valid pattern names: hash-map complement, two pointers, sliding window, monotonic deque, stack, BFS, dijkstra, topological sort, union-find, DP 1D, DP 2D strings, knapsack, LRU design, two heaps, monotonic stack, trie, backtracking, BST, heap, rate limiter, DP strings. Return unknown for anything else.`,
    starter: String.raw`def classify_problem(description):
    """Return the pattern name for a problem description, or unknown."""
    raise NotImplementedError("classify_problem is not implemented yet")
`,
    solution: String.raw`def classify_problem(description):
    """Return the pattern name for a problem description, or unknown."""
    d = description.lower()
    if "maximum of every window" in d or "sliding window maximum" in d:
        return "monotonic deque"
    if "shortest path" in d and "unweighted" in d:
        return "BFS"
    if "shortest path" in d and ("weighted" in d or "delay" in d):
        return "dijkstra"
    if "shortest path" in d:
        return "BFS"
    if "two numbers" in d and "add" in d:
        return "hash-map complement"
    if "pair" in d and "sorted" in d:
        return "two pointers"
    if "window" in d:
        return "sliding window"
    if "parenthes" in d:
        return "stack"
    if "cache" in d:
        return "LRU design"
    if "fewest coins" in d or "coin change" in d:
        return "DP 1D"
    if "edit distance" in d:
        return "DP 2D strings"
    if "subset sum" in d or "knapsack" in d:
        return "knapsack"
    if "courses" in d or "prerequisite" in d:
        return "topological sort"
    if "provinces" in d or "connected components" in d:
        return "union-find"
    if "rain" in d:
        return "monotonic stack"
    if "prefix" in d:
        return "trie"
    if "permutation" in d:
        return "backtracking"
    if "kth smallest" in d:
        return "BST"
    if "merge k" in d:
        return "heap"
    if "rate limit" in d:
        return "rate limiter"
    if "regular expression" in d or "regex" in d:
        return "DP strings"
    if "median" in d and "stream" in d:
        return "two heaps"
    return "unknown"
`,
    tests: String.raw`def test_two_sum():
    assert classify_problem("Find two numbers that add to a target") == "hash-map complement"

def test_window_maximum():
    assert classify_problem("Maximum of every window of size k") == "monotonic deque"

def test_plain_window():
    assert classify_problem("Longest window without repeating characters") == "sliding window"

def test_weighted_path():
    assert classify_problem("Shortest path in a weighted graph with delay") == "dijkstra"

def test_plain_path():
    assert classify_problem("Shortest path in an unweighted graph") == "BFS"

def test_unknown():
    assert classify_problem("Sort the list of names") == "unknown"


def _run_tests():
    tests = [
        ("two sum", test_two_sum),
        ("window maximum", test_window_maximum),
        ("plain window", test_plain_window),
        ("weighted path", test_weighted_path),
        ("plain path", test_plain_path),
        ("unknown", test_unknown),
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
      "Check specific signals before general ones — window maximum before window.",
      "Weighted shortest path must be checked before plain shortest path.",
      "Lower-case the description first, then match keywords in priority order.",
    ],
  },
  bugHunt: {
    title: "The classifier that checks general signals first",
    prompt: `This classifier returns the right pattern for plain descriptions but misclassifies the specific ones — sliding window maximum and weighted shortest path both come back wrong. The tests below pin down the behaviour. Find the bug and fix it — the checks are in the wrong order.`,
    starter: String.raw`def classify_problem(description):
    d = description.lower()
    if "window" in d:
        return "sliding window"
    if "shortest path" in d:
        return "BFS"
    if "maximum of every window" in d or "sliding window maximum" in d:
        return "monotonic deque"
    if "shortest path" in d and "unweighted" in d:
        return "BFS"
    if "shortest path" in d and ("weighted" in d or "delay" in d):
        return "dijkstra"
    return "unknown"
`,
    solution: String.raw`def classify_problem(description):
    d = description.lower()
    if "maximum of every window" in d or "sliding window maximum" in d:
        return "monotonic deque"
    if "shortest path" in d and "unweighted" in d:
        return "BFS"
    if "shortest path" in d and ("weighted" in d or "delay" in d):
        return "dijkstra"
    if "shortest path" in d:
        return "BFS"
    if "window" in d:
        return "sliding window"
    return "unknown"
`,
    tests: String.raw`def test_window_maximum():
    assert classify_problem("Maximum of every window of size k") == "monotonic deque"

def test_weighted_path():
    assert classify_problem("Shortest path in a weighted graph with delay") == "dijkstra"

def test_plain_window():
    assert classify_problem("Longest window without repeating characters") == "sliding window"


def _run_tests():
    tests = [
        ("window maximum", test_window_maximum),
        ("weighted path", test_weighted_path),
        ("plain window", test_plain_window),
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
      "Which descriptions fail, and what do they have in common?",
      "A general keyword matches before the specific one is ever reached.",
      "Minimal fix: move the specific checks — window maximum and weighted path — above the general ones.",
    ],
  },
  quiz: [
    {
      question: "What four lines belong on each pattern page?",
      options: [
        "Title, author, date, page number",
        "Signal, move, cost, example",
        "Problem, solution, tests, quiz",
        "Input, output, code, time",
      ],
      answer: 1,
      explain: "Signal, move, cost, example — a map for recognition, not a tutorial.",
    },
    {
      question: "BFS and Dijkstra both answer shortest path. What separates them?",
      options: [
        "Nothing",
        "Weighted versus unweighted edges",
        "BFS is faster",
        "Dijkstra uses a stack",
      ],
      answer: 1,
      explain: "Unweighted shortest path is BFS; weighted shortest path is Dijkstra.",
    },
    {
      question: "In the classifier, why must window maximum be checked before window?",
      options: [
        "It is longer",
        "The general keyword would match first and misclassify it",
        "Alphabetical order",
        "It is faster",
      ],
      answer: 1,
      explain: "Specific signals first, general ones last — otherwise the general match shadows the specific one.",
    },
    {
      question: "What does a vague pattern description tell you?",
      options: [
        "The pattern is easy",
        "You do not know the pattern yet — the move is missing",
        "The pattern is unimportant",
        "You should skip it",
      ],
      answer: 1,
      explain: "'Use a hash map' is not a pattern; 'look up the complement in one pass' is.",
    },
    {
      question: "What is the pattern map for?",
      options: [
        "Memorising solutions",
        "Recognition under time pressure: match a new question to a known move",
        "Showing the interviewer",
        "Replacing practice",
      ],
      answer: 1,
      explain: "You read a new question, match its signal to a page, and start coding the move.",
    },
  ],
};
