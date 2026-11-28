import type { DayContent } from "../types";

export const iday95: DayContent = {
  day: 95,
  phase: 5,
  kind: "content",
  title: "Review: complexity cheat sheet and edge cases",
  concept: "Edge-case checklist for every pattern",
  minutes: 80,
  sections: [
    {
      heading: "Complexity is a sentence, not a number",
      text: `Saying O(n log n) is not the answer. The answer is the sentence that explains it: 'each element is pushed and popped once, so O(n)' or 'binary search halves the range, so O(log n)'. Interviewers grade the sentence, because a number without a reason could be memorised, and a reason cannot.

Today you build the cheat sheet from memory: every pattern, its time, its space, and the one sentence that justifies both. Then you build the edge-case checklist for every pattern — the inputs that break a correct-looking solution. The two lists together are the last line of defence in a real round: the complexity sentence proves you understand the solution, and the edge cases prove you tested it.

Write both lists on one page. If a pattern's complexity sentence takes more than two lines, you do not understand it yet — go back to the day that taught it and re-derive it from the code.`,
      examples: [
        {
          title: "Complexity, as sentences",
          code: String.raw`print("two sum, hash map:   O(n) time, O(n) space — one pass, one lookup each")
print("two pointers:        O(n) time, O(1) space — each pointer moves once")
print("sliding window max:  O(n) time, O(k) space — each index enters and leaves once")
print("binary search:       O(log n) time, O(1) space — the range halves each step")
print("merge sort:          O(n log n) time, O(n) space — log levels, n work each")
print("DP, 1D table:        O(n) time, O(n) space — one cell per state")`,
          expectedOutput: "two sum, hash map:   O(n) time, O(n) space \u2014 one pass, one lookup each\ntwo pointers:        O(n) time, O(1) space \u2014 each pointer moves once\nsliding window max:  O(n) time, O(k) space \u2014 each index enters and leaves once\nbinary search:       O(log n) time, O(1) space \u2014 the range halves each step\nmerge sort:          O(n log n) time, O(n) space \u2014 log levels, n work each\nDP, 1D table:        O(n) time, O(n) space \u2014 one cell per state",
        },
      ],
    },
    {
      heading: "The edge-case checklist, pattern by pattern",
      text: `Every pattern has the same five edge cases, plus one of its own. The shared five: empty input, single element, all elements the same, the answer at the very start or end, and the largest input you can imagine. If your solution has not been run against those five, it has not been tested.

The pattern-specific ones are where rounds are lost. Two pointers: the pair at the ends. Binary search: the target at the first or last index, and duplicates. Sliding window: window size one, and window size equal to the list. DP: n is zero and n is one. Trees: a skewed tree, left and right. Graphs: a disconnected graph, and a self loop.

The habit to build: before you say 'done', run the checklist out loud. 'Empty, single, all same, ends, duplicates.' Five words, ten seconds, and it catches the bugs that cost rounds.`,
      examples: [
        {
          title: "The shared five, plus one",
          code: String.raw`print("Shared: empty, single, all same, answer at an end, largest input")
print("Two pointers: pair at the ends")
print("Binary search: target at first or last index, duplicates")
print("Sliding window: k is 1, k equals the list")
print("DP: n is 0, n is 1")
print("Trees: skewed left, skewed right")
print("Graphs: disconnected, self loop")`,
          expectedOutput: "Shared: empty, single, all same, answer at an end, largest input\nTwo pointers: pair at the ends\nBinary search: target at first or last index, duplicates\nSliding window: k is 1, k equals the list\nDP: n is 0, n is 1\nTrees: skewed left, skewed right\nGraphs: disconnected, self loop",
        },
      ],
    },
    {
      heading: "The checker: encode the checklist",
      text: `The challenge today encodes the checklist as a function: edge_cases_for(pattern) returns the edge cases for a pattern, and the tests check that the empty case is always there and that each pattern's own cases are present. It is a small function, but writing it forces you to decide, per pattern, what actually breaks.

The bug hunt is the classic checklist failure: a version that lists the clever cases but forgets the empty input. Every pattern's list in that version is missing 'empty' — and the tests catch it, because the empty case is the first test for every pattern. That is the lesson in code form: the boring case is the one that breaks you.`,
      examples: [
        {
          title: "The empty case is never optional",
          code: String.raw`print("edge_cases_for('two pointers') must include 'empty list'")
print("edge_cases_for('binary search') must include 'empty list'")
print("edge_cases_for('tree') must include 'empty tree'")
print("A checklist without the empty case is not a checklist.")`,
          expectedOutput: "edge_cases_for('two pointers') must include 'empty list'\nedge_cases_for('binary search') must include 'empty list'\nedge_cases_for('tree') must include 'empty tree'\nA checklist without the empty case is not a checklist.",
        },
      ],
    },
  ],
  challenge: {
    title: "Edge-case checker: list the cases for a pattern",
    prompt: `Implement edge_cases_for(pattern) returning a list of edge-case descriptions for that pattern. Supported patterns: two pointers, binary search, sliding window, dp, tree, graph. Every list must include the empty-input case, and each pattern's list must include its own specific cases. Unknown patterns return a default list with empty input, single element, and largest input.`,
    starter: String.raw`def edge_cases_for(pattern):
    """Edge-case descriptions for a pattern, as a list of strings."""
    raise NotImplementedError("edge_cases_for is not implemented yet")
`,
    solution: String.raw`def edge_cases_for(pattern):
    """Edge-case descriptions for a pattern, as a list of strings."""
    cases = {
        "two pointers": ["empty list", "single element", "all duplicates",
                         "pair at the ends", "no pair exists"],
        "binary search": ["empty list", "single element", "target at first index",
                          "target at last index", "target missing", "duplicates"],
        "sliding window": ["empty list", "window size 1",
                           "window size equals list", "all negative",
                           "k larger than list"],
        "dp": ["n is 0", "n is 1", "smallest non-trivial input",
               "large input for overflow check", "empty input"],
        "tree": ["empty tree", "single node", "skewed left",
                 "skewed right", "duplicate values"],
        "graph": ["empty graph", "single node", "disconnected components",
                  "self loop", "cycle"],
    }
    if pattern in cases:
        return cases[pattern]
    return ["empty input", "single element", "largest input"]
`,
    tests: String.raw`def test_two_pointers_exact():
    assert edge_cases_for("two pointers") == ["empty list", "single element", "all duplicates", "pair at the ends", "no pair exists"]

def test_binary_search_exact():
    assert edge_cases_for("binary search") == ["empty list", "single element", "target at first index", "target at last index", "target missing", "duplicates"]

def test_tree_has_empty():
    assert "empty tree" in edge_cases_for("tree")

def test_graph_enough_cases():
    assert len(edge_cases_for("graph")) >= 4

def test_unknown_default():
    assert edge_cases_for("sorting") == ["empty input", "single element", "largest input"]

def test_dp_has_zero_and_one():
    assert "n is 0" in edge_cases_for("dp")
    assert "n is 1" in edge_cases_for("dp")


def _run_tests():
    tests = [
        ("two pointers exact", test_two_pointers_exact),
        ("binary search exact", test_binary_search_exact),
        ("tree has empty", test_tree_has_empty),
        ("graph enough cases", test_graph_enough_cases),
        ("unknown default", test_unknown_default),
        ("dp has zero and one", test_dp_has_zero_and_one),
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
      "Every list must include the empty case — it is the first test for every pattern.",
      "Add each pattern's own breaking case: ends for two pointers, first and last index for binary search.",
      "Unknown patterns get the default list: empty input, single element, largest input.",
    ],
  },
  bugHunt: {
    title: "The checklist that forgets the empty case",
    prompt: `This edge_cases_for lists the clever cases for each pattern but forgets the empty input everywhere. The tests below pin down the behaviour. Find the bug and fix it — the boring case is missing from every list.`,
    starter: String.raw`def edge_cases_for(pattern):
    cases = {
        "two pointers": ["single element", "all duplicates",
                         "pair at the ends", "no pair exists"],
        "binary search": ["single element", "target at first index",
                          "target at last index", "target missing", "duplicates"],
        "tree": ["single node", "skewed left",
                 "skewed right", "duplicate values"],
        "graph": ["single node", "disconnected components",
                  "self loop", "cycle"],
    }
    if pattern in cases:
        return cases[pattern]
    return ["empty input", "single element", "largest input"]
`,
    solution: String.raw`def edge_cases_for(pattern):
    cases = {
        "two pointers": ["empty list", "single element", "all duplicates",
                         "pair at the ends", "no pair exists"],
        "binary search": ["empty list", "single element", "target at first index",
                          "target at last index", "target missing", "duplicates"],
        "tree": ["empty tree", "single node", "skewed left",
                 "skewed right", "duplicate values"],
        "graph": ["empty graph", "single node", "disconnected components",
                  "self loop", "cycle"],
    }
    if pattern in cases:
        return cases[pattern]
    return ["empty input", "single element", "largest input"]
`,
    tests: String.raw`def test_two_pointers_exact():
    assert edge_cases_for("two pointers") == ["empty list", "single element", "all duplicates", "pair at the ends", "no pair exists"]

def test_binary_search_exact():
    assert edge_cases_for("binary search") == ["empty list", "single element", "target at first index", "target at last index", "target missing", "duplicates"]

def test_tree_has_empty():
    assert "empty tree" in edge_cases_for("tree")


def _run_tests():
    tests = [
        ("two pointers exact", test_two_pointers_exact),
        ("binary search exact", test_binary_search_exact),
        ("tree has empty", test_tree_has_empty),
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
      "Which case is missing from every list — and which test catches it first?",
      "The clever cases are all there. The boring one is not, and the boring one is the most common failure.",
      "Minimal fix: add the empty case to the start of every pattern's list.",
    ],
  },
  quiz: [
    {
      question: "Why is a complexity number without a reason not enough?",
      options: [
        "Numbers are hard to remember",
        "A number could be memorised; a reason proves understanding",
        "Interviewers dislike numbers",
        "Reasons are shorter",
      ],
      answer: 1,
      explain: "The sentence — 'the range halves each step' — is what the interviewer grades.",
    },
    {
      question: "What are the shared five edge cases for every pattern?",
      options: [
        "Empty, single, all same, answer at an end, largest input",
        "Small, medium, large, huge, enormous",
        "Zero, one, two, three, four",
        "Best, worst, average, empty, full",
      ],
      answer: 0,
      explain: "Empty input, single element, all the same, answer at an end, largest input — run them all.",
    },
    {
      question: "Binary search breaks most often on which inputs?",
      options: [
        "Large arrays",
        "Target at the first or last index, and duplicates",
        "Sorted arrays",
        "Empty arrays only",
      ],
      answer: 1,
      explain: "Bounds errors show up at the ends of the range; duplicates break the 'found it' check.",
    },
    {
      question: "Sliding window edge cases include what?",
      options: [
        "k is 1 and k equals the list",
        "Only large windows",
        "Only small windows",
        "No edges at all",
      ],
      answer: 0,
      explain: "Window size one and window size equal to the whole list are the two boundary sizes.",
    },
    {
      question: "What should you do before saying done in a round?",
      options: [
        "Nothing",
        "Run the checklist out loud: empty, single, all same, ends, duplicates",
        "Ask for more time",
        "Rewrite the solution",
      ],
      answer: 1,
      explain: "Five words, ten seconds — the checklist catches the bugs that cost rounds.",
    },
  ],
};
