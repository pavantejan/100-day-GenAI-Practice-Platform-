import type { DayContent } from "../types";

/**
 * Interview Day 71 — Advanced graphs, part 2: word ladder.
 * Verified: the reference solution passes all tests, the buggy version
 * fails the length tests (see scripts/verify-content.mjs).
 */
export const iday71: DayContent = {
  day: 71,
  phase: 4,
  kind: "content",
  title: "Advanced graphs, part 2: word ladder",
  concept: "Word ladder (shortest transformation)",
  minutes: 80,
  sections: [
    {
      heading: "Words as a graph, one letter apart",
      text: `Word ladder asks for the shortest chain from a begin word to an end word, changing one letter at a time, where every intermediate word must be in the dictionary. \`hit\` → \`hot\` → \`dot\` → \`dog\` → \`cog\` is a chain of length 5.

The graph is implicit: two words are neighbours when they differ in exactly one position. Building every pair of neighbours is O(W² · L) for W words of length L — too slow. The standard trick is generic patterns: for each word, generate L patterns by replacing one position with a wildcard — \`hot\` gives \`_ot\`, \`h_t\`, \`ho_\`. Words sharing a pattern are neighbours. Building the pattern map is O(W · L), and each word's neighbours are found by looking up its L patterns.

Then it is plain BFS. BFS explores level by level, so the first time the end word is reached, the path is the shortest. The level number is the answer: begin word is level 1, each step adds one.`,
      examples: [
        {
          title: "Generic patterns find neighbours without comparing every pair",
          code: String.raw`from collections import defaultdict

words = ["hot", "dot", "dog", "lot", "log", "cog"]
patterns = defaultdict(list)
for w in words:
    for i in range(len(w)):
        patterns[w[:i] + "_" + w[i + 1:]].append(w)

print(sorted(patterns["_ot"]))  # hot, dot, lot share "_ot"
print(sorted(patterns["do_"]))  # dog, dot share "do_"`,
          expectedOutput: "['dot', 'hot', 'lot']\n['dog', 'dot']",
        },
      ],
    },
    {
      heading: "BFS by levels, and the visited set",
      text: `BFS needs a queue and a visited set. Mark a word visited when it is enqueued, not when it is dequeued — otherwise the same word can be enqueued many times from different parents, and the queue grows without bound. The level count starts at 1 for the begin word; each level of the queue adds one.

Two early exits: if the end word is not in the dictionary, the answer is 0 — no chain can exist. And when a neighbour is the end word, return the current level plus one immediately, without enqueuing it.

> Why it matters in an interview: word ladder is the BFS-on-an-implicit-graph question. Interviewers want the pattern map (not the O(W²) comparison), the visited-on-enqueue rule, and the level counting that starts at 1.`,
      examples: [
        {
          title: "BFS over the pattern graph",
          code: String.raw`from collections import defaultdict, deque

def ladder_length(begin, end, word_list):
    words = set(word_list)
    if end not in words:
        return 0
    patterns = defaultdict(list)
    for w in words:
        for i in range(len(w)):
            patterns[w[:i] + "_" + w[i + 1:]].append(w)
    queue = deque([(begin, 1)])
    seen = {begin}
    while queue:
        word, level = queue.popleft()
        for i in range(len(word)):
            for nxt in patterns[word[:i] + "_" + word[i + 1:]]:
                if nxt == end:
                    return level + 1
                if nxt not in seen:
                    seen.add(nxt)
                    queue.append((nxt, level + 1))
    return 0

print(ladder_length("hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]))  # 5
print(ladder_length("hit", "cog", ["hot", "dot", "dog", "lot", "log"]))  # 0`,
          expectedOutput: "5\n0",
        },
      ],
    },
    {
      heading: "Bidirectional BFS: search from both ends",
      text: `The follow-up interviewers ask for is bidirectional BFS: grow a frontier from the begin word and another from the end word, always expanding the smaller one, and stop when the frontiers meet. On a graph where each word has b neighbours and the shortest path has d steps, plain BFS explores about b^d nodes; bidirectional explores about b^(d/2) from each side. For long ladders that is the difference between instant and too slow.

The bookkeeping is the same pattern map and the same visited sets — one per side. The meeting check is "is this neighbour in the other side's visited set", and the length is the sum of the two levels minus one (the meeting word is counted twice). Mention it, sketch the loop, and note the trade-off: more code, much less work on deep searches.`,
      examples: [
        {
          title: "Short chains are where plain BFS wins on clarity",
          code: String.raw`from collections import defaultdict, deque

def ladder_length(begin, end, word_list):
    words = set(word_list)
    if end not in words:
        return 0
    if begin == end:
        return 1
    patterns = defaultdict(list)
    for w in words:
        for i in range(len(w)):
            patterns[w[:i] + "_" + w[i + 1:]].append(w)
    queue = deque([(begin, 1)])
    seen = {begin}
    while queue:
        word, level = queue.popleft()
        for i in range(len(word)):
            for nxt in patterns[word[:i] + "_" + word[i + 1:]]:
                if nxt == end:
                    return level + 1
                if nxt not in seen:
                    seen.add(nxt)
                    queue.append((nxt, level + 1))
    return 0

print(ladder_length("a", "c", ["a", "b", "c"]))  # 2: a -> c directly
print(ladder_length("hit", "hit", ["hit"]))  # 1: already there`,
          expectedOutput: "2\n1",
        },
      ],
    },
  ],
  challenge: {
    title: "Word ladder",
    prompt: `Implement \`ladder_length(begin_word, end_word, word_list)\`. Return the length of the shortest transformation sequence from \`begin_word\` to \`end_word\` — the number of words in the chain, begin word included — changing one letter at a time, with every intermediate word in \`word_list\`. Return 0 when no such sequence exists. Use BFS over a generic-pattern map (replace one position with "_" to find neighbours).`,
    starter: String.raw`from collections import defaultdict, deque


def ladder_length(begin_word, end_word, word_list):
    """Shortest word-ladder length, or 0 when no chain exists."""
    raise NotImplementedError("ladder_length is not implemented yet")
`,
    solution: String.raw`from collections import defaultdict, deque


def ladder_length(begin_word, end_word, word_list):
    """Shortest word-ladder length, or 0 when no chain exists."""
    words = set(word_list)
    if end_word not in words:
        return 0
    if begin_word == end_word:
        return 1
    patterns = defaultdict(list)
    for w in words:
        for i in range(len(w)):
            patterns[w[:i] + "_" + w[i + 1:]].append(w)
    queue = deque([(begin_word, 1)])
    seen = {begin_word}
    while queue:
        word, level = queue.popleft()
        for i in range(len(word)):
            for nxt in patterns[word[:i] + "_" + word[i + 1:]]:
                if nxt == end_word:
                    return level + 1
                if nxt not in seen:
                    seen.add(nxt)
                    queue.append((nxt, level + 1))
    return 0
`,
    tests: String.raw`def test_classic():
    words = ["hot", "dot", "dog", "lot", "log", "cog"]
    assert ladder_length("hit", "cog", words) == 5


def test_end_not_in_list():
    words = ["hot", "dot", "dog", "lot", "log"]
    assert ladder_length("hit", "cog", words) == 0


def test_direct_step():
    assert ladder_length("a", "c", ["a", "b", "c"]) == 2


def test_begin_is_end():
    assert ladder_length("hit", "hit", ["hit"]) == 1


def test_no_chain():
    words = ["hot", "dot", "dog"]
    assert ladder_length("hit", "cog", words) == 0


def test_shorter_path_exists():
    # hot -> hog -> cog is shorter than going through dot/dog.
    words = ["hot", "dot", "dog", "lot", "log", "cog", "hog"]
    assert ladder_length("hit", "cog", words) == 4


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("end not in list", test_end_not_in_list),
        ("direct step", test_direct_step),
        ("begin is end", test_begin_is_end),
        ("no chain", test_no_chain),
        ("shorter path exists", test_shorter_path_exists),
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
      "Build a pattern map: for each word, for each position, key w[:i] + \"_\" + w[i+1:] maps to the words sharing that pattern.",
      "BFS from begin_word at level 1; mark words visited when enqueued, and return level + 1 the moment a neighbour is the end word.",
      "Minimal fix: if end_word is not in the word set, return 0 immediately — no chain can exist.",
    ],
  },
  bugHunt: {
    title: "The ladder that counts one step short",
    prompt: `This word ladder returns the current level instead of the next one when it reaches the end word, so every answer is one too small. The tests below pin down the behaviour. Find the bug and fix it — one return value is wrong.`,
    starter: String.raw`from collections import defaultdict, deque


def ladder_length(begin_word, end_word, word_list):
    words = set(word_list)
    if end_word not in words:
        return 0
    if begin_word == end_word:
        return 1
    patterns = defaultdict(list)
    for w in words:
        for i in range(len(w)):
            patterns[w[:i] + "_" + w[i + 1:]].append(w)
    queue = deque([(begin_word, 1)])
    seen = {begin_word}
    while queue:
        word, level = queue.popleft()
        for i in range(len(word)):
            for nxt in patterns[word[:i] + "_" + word[i + 1:]]:
                if nxt == end_word:
                    return level
                if nxt not in seen:
                    seen.add(nxt)
                    queue.append((nxt, level + 1))
    return 0
`,
    solution: String.raw`from collections import defaultdict, deque


def ladder_length(begin_word, end_word, word_list):
    words = set(word_list)
    if end_word not in words:
        return 0
    if begin_word == end_word:
        return 1
    patterns = defaultdict(list)
    for w in words:
        for i in range(len(w)):
            patterns[w[:i] + "_" + w[i + 1:]].append(w)
    queue = deque([(begin_word, 1)])
    seen = {begin_word}
    while queue:
        word, level = queue.popleft()
        for i in range(len(word)):
            for nxt in patterns[word[:i] + "_" + word[i + 1:]]:
                if nxt == end_word:
                    return level + 1
                if nxt not in seen:
                    seen.add(nxt)
                    queue.append((nxt, level + 1))
    return 0
`,
    tests: String.raw`def test_classic():
    words = ["hot", "dot", "dog", "lot", "log", "cog"]
    assert ladder_length("hit", "cog", words) == 5


def test_direct_step():
    assert ladder_length("a", "c", ["a", "b", "c"]) == 2


def test_shorter_path():
    words = ["hot", "dot", "dog", "lot", "log", "cog", "hog"]
    assert ladder_length("hit", "cog", words) == 4


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("direct step", test_direct_step),
        ("shorter path", test_shorter_path),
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
      "Count the classic chain by hand: hit(1) -> hot(2) -> dot(3) -> dog(4) -> cog(5). When the search is standing on dog, what level is it at?",
      "The end word is a neighbour of the current word, so it sits one level deeper than the word being expanded.",
      "Minimal fix: return level + 1 when a neighbour is the end word, not level.",
    ],
  },
  quiz: [
    {
      question: "What does the generic-pattern map buy you over comparing every pair of words?",
      options: [
        "It finds longer chains",
        "Neighbours are found by pattern lookup in O(W · L) instead of O(W² · L) pairwise comparison",
        "It removes the need for BFS",
        "It sorts the dictionary",
      ],
      answer: 1,
      explain: "Each word generates L patterns, and words sharing a pattern are neighbours. Building the map is O(W · L); comparing all pairs is O(W² · L).",
    },
    {
      question: "Why mark a word visited when it is enqueued, not when it is dequeued?",
      options: [
        "To save memory",
        "So the same word cannot be enqueued many times from different parents",
        "To keep the queue sorted",
        "To count levels correctly",
      ],
      answer: 1,
      explain: "A word reachable from several parents would be enqueued once per parent if visited were only marked on dequeue, blowing up the queue. Marking on enqueue keeps each word in the queue once.",
    },
    {
      question: "The begin word is level 1. When a neighbour is the end word, what do you return?",
      options: ["level", "level + 1", "level - 1", "0"],
      answer: 1,
      explain: "The end word is one step beyond the word being expanded, so the chain length through it is level + 1. Returning level undercounts by one.",
    },
    {
      question: "What is the first check in the function, and why?",
      options: [
        "Whether begin equals end, to return 1",
        "Whether end is in the word list — if not, no chain can exist and the answer is 0",
        "Whether the list is sorted",
        "Whether all words have the same length",
      ],
      answer: 1,
      explain: "Every chain must end at a word in the list. If the end word is absent, no chain exists, so return 0 without searching.",
    },
    {
      question: "Why does bidirectional BFS beat plain BFS on long ladders?",
      options: [
        "It uses less memory per node",
        "It explores about b^(d/2) nodes from each side instead of b^d from one side",
        "It skips the pattern map",
        "It finds a different, shorter path",
      ],
      answer: 1,
      explain: "Growing frontiers from both ends and meeting in the middle turns an exponential search of depth d into two searches of depth d/2.",
    },
  ],
};
