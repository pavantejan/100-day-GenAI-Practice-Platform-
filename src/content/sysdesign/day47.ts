import type { DayContent } from "../types";

/**
 * Day 47 — Distributed computing.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday47: DayContent = {
  day: 47,
  phase: 3,
  kind: "content",
  title: "Distributed computing",
  concept: "MapReduce, shuffle, stragglers",
  minutes: 80,
  sections: [
    {
      heading: "Split the work, then combine it",
      text: `MapReduce is the pattern behind most batch processing: map turns each input record into key-value pairs, the shuffle groups pairs by key, and reduce combines each group into one result. Word count is the classic: map emits (word, 1) for every word, the shuffle gathers all the 1s for "the" together, and reduce sums them.

The power is that map and reduce run on many machines at once, and the shuffle is the only part that moves data between them. Get the shuffle right and the rest is embarrassingly parallel.`,
      examples: [
        {
          title: "Map, shuffle, reduce: word count",
          code: String.raw`docs = ["the cat sat", "the dog sat"]
mapped = []
for doc in docs:
    for word in doc.split():
        mapped.append((word, 1))
print("mapped:", mapped)
groups = {}
for word, n in mapped:
    groups.setdefault(word, []).append(n)
print("shuffled:", groups)
print("reduced:", {w: sum(v) for w, v in sorted(groups.items())})`,
          expectedOutput: "mapped: [('the', 1), ('cat', 1), ('sat', 1), ('the', 1), ('dog', 1), ('sat', 1)]\nshuffled: {'the': [1, 1], 'cat': [1], 'sat': [1, 1], 'dog': [1]}\nreduced: {'cat': 1, 'dog': 1, 'sat': 2, 'the': 2}",
        },
      ],
    },
    {
      heading: "The shuffle is where the cost lives",
      text: `The shuffle moves every intermediate pair across the network to the machine that owns its key. Skew kills it: if one key holds half the data — a word like "the" in a text corpus, or a celebrity user id — one reducer gets half the work and the job waits for it. The fixes are a combiner (partial reduce on the mapper, so fewer pairs cross the network) and key salting (splitting a hot key into sub-keys, then combining the sub-results).`,
      examples: [
        {
          title: "A combiner shrinks the shuffle",
          code: String.raw`# Without a combiner: 1,000,000 (word, 1) pairs cross the network.
# With a combiner: each mapper sends one (word, count) per word it saw.
pairs_without = 1000000
pairs_with = 5000  # distinct words per mapper
print("pairs without combiner:", pairs_without)
print("pairs with combiner:", pairs_with)`,
          expectedOutput: "pairs without combiner: 1000000\npairs with combiner: 5000",
        },
      ],
    },
    {
      heading: "Stragglers: the slowest task sets the time",
      text: `A job finishes when its slowest task finishes. One machine with a failing disk, one task with a skewed key, one noisy neighbour — and the whole job waits. The standard fix is speculative execution: when most tasks are done, restart the stragglers elsewhere and take whichever finishes first. The duplicate work is cheap; the wait is not.

> Why it matters in production: batch jobs fail on skew and stragglers, not on averages. When a job is slow, look at the slowest task's key distribution before you look at the cluster size.`,
      examples: [
        {
          title: "One straggler sets the job time",
          code: String.raw`durations = [12, 11, 13, 12, 240]  # seconds per task
print("job time:", max(durations), "seconds")
print("median task:", sorted(durations)[len(durations) // 2], "seconds")
print("straggler is", max(durations) // sorted(durations)[len(durations) // 2], "x the median")`,
          expectedOutput: "job time: 240 seconds\nmedian task: 12 seconds\nstraggler is 20 x the median",
        },
      ],
    },
  ],
  challenge: {
    title: "MapReduce simulator with shuffle",
    prompt: `Implement \`map_reduce(map_fn, reduce_fn, docs)\`: \`map_fn(doc)\` returns a list of \`(key, value)\` pairs; the shuffle groups values by key (keys sorted in the result); \`reduce_fn(key, values)\` returns the reduced value for that key. Return a dict of key -> reduced value. Also implement \`find_stragglers(durations, threshold=2.0)\`: return the sorted list of task indexes whose duration exceeds \`threshold\` times the median duration.`,
    starter: String.raw`def map_reduce(map_fn, reduce_fn, docs):
    """Map, shuffle (group by key), reduce. Return dict key -> value."""
    raise NotImplementedError("map_reduce is not implemented yet")


def find_stragglers(durations, threshold=2.0):
    """Indexes of tasks slower than threshold * the median duration."""
    raise NotImplementedError("find_stragglers is not implemented yet")
`,
    solution: String.raw`def map_reduce(map_fn, reduce_fn, docs):
    """Map, shuffle (group by key), reduce. Return dict key -> value."""
    groups = {}
    for doc in docs:
        for key, value in map_fn(doc):
            groups.setdefault(key, []).append(value)
    return {key: reduce_fn(key, groups[key]) for key in sorted(groups)}


def find_stragglers(durations, threshold=2.0):
    """Indexes of tasks slower than threshold * the median duration."""
    if not durations:
        return []
    ordered = sorted(durations)
    n = len(ordered)
    median = ordered[n // 2] if n % 2 == 1 else (ordered[n // 2 - 1] + ordered[n // 2]) / 2
    return sorted(i for i, d in enumerate(durations) if d > threshold * median)
`,
    tests: String.raw`def test_word_count():
    def mapper(doc):
        return [(w, 1) for w in doc.split()]

    result = map_reduce(mapper, lambda k, vs: sum(vs), ["the cat sat", "the dog sat"])
    assert result == {"cat": 1, "dog": 1, "sat": 2, "the": 2}


def test_empty_input():
    assert map_reduce(lambda d: [(d, 1)], lambda k, vs: sum(vs), []) == {}


def test_reduce_receives_grouped_values():
    seen = {}

    def reducer(key, values):
        seen[key] = values
        return sum(values)

    map_reduce(lambda d: [(d, 1), (d, 2)], reducer, ["a"])
    assert seen == {"a": [1, 2]}


def test_stragglers():
    assert find_stragglers([12, 11, 13, 12, 240]) == [4]
    assert find_stragglers([10, 10, 10]) == []
    assert find_stragglers([]) == []


def test_straggler_threshold():
    assert find_stragglers([10, 10, 25], threshold=2.0) == [2]
    assert find_stragglers([10, 10, 25], threshold=3.0) == []


def _run_tests():
    tests = [
        ("word count", test_word_count),
        ("empty input", test_empty_input),
        ("reduce receives grouped values", test_reduce_receives_grouped_values),
        ("stragglers found", test_stragglers),
        ("threshold respected", test_straggler_threshold),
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
      "The shuffle is a dict from key to a list of values \u2014 every mapped pair appends to its key's list.",
      "The median of an even-length list is the average of the two middle values.",
      "Minimal fix: group mapped pairs by key, then return {key: reduce_fn(key, values) for key in sorted(groups)}; for stragglers, compute the median and keep indexes with duration > threshold * median.",
    ],
  },
  bugHunt: {
    title: "The shuffle that grouped by the wrong field",
    prompt: `Word count came out wrong: every word's count was 1, and the keys were numbers. The \`map_reduce\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def map_reduce(map_fn, reduce_fn, docs):
    groups = {}
    for doc in docs:
        for key, value in map_fn(doc):
            groups.setdefault(value, []).append(key)
    return {key: reduce_fn(key, groups[key]) for key in sorted(groups)}
`,
    solution: String.raw`def map_reduce(map_fn, reduce_fn, docs):
    groups = {}
    for doc in docs:
        for key, value in map_fn(doc):
            groups.setdefault(key, []).append(value)
    return {key: reduce_fn(key, groups[key]) for key in sorted(groups)}
`,
    tests: String.raw`def test_word_count():
    result = map_reduce(
        lambda d: [(w, 1) for w in d.split()],
        lambda k, vs: sum(vs),
        ["the cat sat", "the dog sat"],
    )
    assert result == {"cat": 1, "dog": 1, "sat": 2, "the": 2}


def test_keys_are_words():
    result = map_reduce(lambda d: [(d, 5)], lambda k, vs: sum(vs), ["x"])
    assert result == {"x": 5}


def _run_tests():
    tests = [
        ("word count", test_word_count),
        ("keys are words, not values", test_keys_are_words),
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
      "The result's keys are numbers and every count is 1. Which field is being used as the group key?",
      "The shuffle groups by value instead of by key \u2014 so all the 1s land in one group and the words become values.",
      "Minimal fix: groups.setdefault(key, []).append(value), not the other way round.",
    ],
  },
  quiz: [
    {
      question: "In MapReduce, what does the shuffle do?",
      options: [
        "It randomly reorders the input",
        "It groups all values by key so each reducer gets one key's values together",
        "It sorts the final output",
        "It splits the input into files",
      ],
      answer: 1,
      explain: "The shuffle moves intermediate pairs across the network and gathers every value for a key onto the reducer that owns that key.",
    },
    {
      question: "A word-count job has one reducer doing half the work because of the word 'the'. What is this called, and what helps?",
      options: [
        "A straggler; speculative execution only",
        "Key skew; a combiner or key salting",
        "A hot partition; add more mappers",
        "A shuffle failure; restart the job",
      ],
      answer: 1,
      explain: "One hot key means one reducer gets half the data. A combiner shrinks the pairs before the shuffle, and salting splits the hot key into sub-keys.",
    },
    {
      question: "Why does a job finish when its slowest task finishes?",
      options: [
        "Tasks run one after another",
        "The reduce phase waits for all map output, so the slowest task sets the job time",
        "The scheduler is slow",
        "The network is the bottleneck",
      ],
      answer: 1,
      explain: "MapReduce is a barrier: the next phase starts when the slowest task of the current phase finishes. One straggler delays everything downstream.",
    },
    {
      question: "What is speculative execution?",
      options: [
        "Guessing the result before running",
        "Restarting a straggler task elsewhere and taking whichever copy finishes first",
        "Running the job twice for safety",
        "Skipping slow tasks",
      ],
      answer: 1,
      explain: "When most tasks are done, the slow ones are re-run on other machines. The duplicate work is cheap; waiting for a dying disk is not.",
    },
    {
      question: "What does a combiner do?",
      options: [
        "It merges two jobs into one",
        "It partially reduces on the mapper, so fewer pairs cross the network in the shuffle",
        "It combines the final outputs",
        "It balances the reducers",
      ],
      answer: 1,
      explain: "A combiner is a mini-reduce that runs where the data already is. For word count it turns a million (word, 1) pairs into one (word, count) per word per mapper.",
    },
  ],
};
