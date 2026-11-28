import type { DayContent } from "../types";

/**
 * Interview Day 74 — Randomised algorithms: reservoir sampling.
 * Verified: the reference solution passes all tests, the buggy version
 * fails the distribution tests (see scripts/verify-content.mjs).
 */
export const iday74: DayContent = {
  day: 74,
  phase: 4,
  kind: "content",
  title: "Randomised algorithms: reservoir sampling",
  concept: "Random pick with weight",
  minutes: 80,
  sections: [
    {
      heading: "Picking with weights, not uniformly",
      text: `You have items with weights — say, servers with capacities 1, 3 and 2 — and each pick must land on an item with probability proportional to its weight. Picking uniformly would overload the small server and starve the big one.

The standard construction is prefix sums plus binary search. Build the running totals: [1, 4, 6]. Pick a uniform random number in [0, total), here [0, 6), and binary-search for the first prefix sum greater than it. A number in [0, 1) picks item 0, [1, 4) picks item 1, [4, 6) picks item 2 — intervals whose lengths are exactly the weights. Each pick is O(log n) after an O(n) build.

Two details matter. First, use \`bisect_right\` on the prefix sums with the random value: the first prefix strictly greater than the value is the item whose interval contains it. Second, seed the random generator in tests and examples — randomness without a seed is untestable, and the verifier needs deterministic output.`,
      examples: [
        {
          title: "Prefix sums turn weights into intervals",
          code: String.raw`import bisect
import random

class WeightedPicker:
    def __init__(self, weights):
        self.prefix = []
        total = 0
        for w in weights:
            total += w
            self.prefix.append(total)
        self.total = total

    def pick_index(self):
        x = random.random() * self.total
        return bisect.bisect_right(self.prefix, x)

random.seed(42)
picker = WeightedPicker([1, 3])
print([picker.pick_index() for _ in range(10)])`,
          expectedOutput: "[1, 0, 1, 0, 1, 1, 1, 0, 1, 0]",
        },
        {
          title: "The intervals are the weights",
          code: String.raw`# weights [1, 3, 2] -> prefix sums [1, 4, 6]
# random value in [0, 6): [0,1) -> 0, [1,4) -> 1, [4,6) -> 2
print("item 0 owns [0, 1): length 1")
print("item 1 owns [1, 4): length 3")
print("item 2 owns [4, 6): length 2")
print("probabilities: 1/6, 3/6, 2/6")`,
          expectedOutput: "item 0 owns [0, 1): length 1\nitem 1 owns [1, 4): length 3\nitem 2 owns [4, 6): length 2\nprobabilities: 1/6, 3/6, 2/6",
        },
      ],
    },
    {
      heading: "Reservoir sampling: random from a stream you cannot store",
      text: `The sibling problem is reservoir sampling: pick k random items from a stream of unknown length, keeping only k items in memory. The algorithm is one line per item: keep the first k, then for the i-th item (1-based), replace a random reservoir slot with probability k/i.

Why does that work? The i-th item enters with probability k/i. An item already in the reservoir survives the i-th step with probability 1 - (k/i)(1/k) = (i-1)/i. Multiply the survival probabilities from its entry to the end, and every item ends with probability exactly k/n — uniform, without ever knowing n in advance.

For k = 1 it is even simpler: keep the first item, then replace the kept item with the i-th item with probability 1/i. That is the version to write in an interview, and it is how you sample a random line from a file too large to load.

> Why it matters in an interview: randomised algorithms are the "prove it is uniform" questions. Interviewers want the prefix-sum construction for weighted picks and the k/i replacement rule for reservoirs, plus the probability argument that every item ends up equally likely.`,
      examples: [
        {
          title: "Reservoir sampling with k = 1",
          code: String.raw`import random

def reservoir_one(stream):
    random.seed(7)
    chosen = None
    for i, item in enumerate(stream, start=1):
        # Keep item i with probability 1/i.
        if random.randrange(i) == 0:
            chosen = item
    return chosen

print(reservoir_one(["a", "b", "c", "d", "e"]))
print(reservoir_one(range(100)))`,
          expectedOutput: "e\n11",
        },
      ],
    },
    {
      heading: "Determinism in tests, randomness in production",
      text: `Randomised code is tested by fixing the seed. \`random.seed(42)\` makes the sequence reproducible, so a test can assert the exact picks — and so a TryIt example can show an exact expected output. In production the seed comes from the operating system, and the test then asserts distributions instead of exact values: run 10,000 picks and check each item's share is close to its weight.

The same discipline applies to shuffling (Fisher-Yates: for i from the end, swap with a random earlier index) and to randomised quicksort's pivot choice. Randomness is a tool with a proof attached — the proof is the test, and the seed is what makes the test repeatable.`,
      examples: [
        {
          title: "Seeded picks are reproducible; unseeded picks are not",
          code: String.raw`import bisect
import random

class WeightedPicker:
    def __init__(self, weights):
        self.prefix = []
        total = 0
        for w in weights:
            total += w
            self.prefix.append(total)
        self.total = total

    def pick_index(self):
        x = random.random() * self.total
        return bisect.bisect_right(self.prefix, x)

random.seed(123)
p = WeightedPicker([2, 5, 3])
print([p.pick_index() for _ in range(8)])
random.seed(123)
p = WeightedPicker([2, 5, 3])
print([p.pick_index() for _ in range(8)])  # identical: same seed`,
          expectedOutput: "[0, 0, 1, 0, 2, 0, 1, 1]\n[0, 0, 1, 0, 2, 0, 1, 1]",
        },
      ],
    },
  ],
  challenge: {
    title: "Random pick with weight",
    prompt: `Implement \`WeightedPicker\` with \`__init__(weights)\` and \`pick_index()\`. Each call returns an index with probability proportional to its weight: build prefix sums once, then pick a uniform random value in [0, total) and binary-search the first prefix sum greater than it. Use \`random.random()\` and \`bisect\`. Callers seed \`random\` for reproducible tests.`,
    starter: String.raw`import bisect
import random


class WeightedPicker:
    """Pick an index with probability proportional to its weight."""

    def __init__(self, weights):
        raise NotImplementedError("WeightedPicker is not implemented yet")

    def pick_index(self):
        raise NotImplementedError("WeightedPicker is not implemented yet")
`,
    solution: String.raw`import bisect
import random


class WeightedPicker:
    """Pick an index with probability proportional to its weight."""

    def __init__(self, weights):
        self.prefix = []
        total = 0
        for w in weights:
            total += w
            self.prefix.append(total)
        self.total = total

    def pick_index(self):
        x = random.random() * self.total
        return bisect.bisect_right(self.prefix, x)
`,
    tests: String.raw`def test_seeded_sequence():
    random.seed(42)
    p = WeightedPicker([1, 3])
    assert [p.pick_index() for _ in range(10)] == [1, 0, 1, 0, 1, 1, 1, 0, 1, 0]


def test_zero_weight_never_picked():
    random.seed(1)
    p = WeightedPicker([1, 0])
    assert [p.pick_index() for _ in range(10)] == [0] * 10
    q = WeightedPicker([0, 1])
    assert [q.pick_index() for _ in range(10)] == [1] * 10


def test_single_weight():
    random.seed(9)
    p = WeightedPicker([5])
    assert [p.pick_index() for _ in range(5)] == [0] * 5


def test_distribution_matches_weights():
    random.seed(7)
    p = WeightedPicker([3, 1])
    picks = [p.pick_index() for _ in range(100)]
    assert 60 <= picks.count(0) <= 90
    assert picks.count(0) + picks.count(1) == 100


def test_three_weights_seeded():
    random.seed(123)
    p = WeightedPicker([2, 5, 3])
    assert [p.pick_index() for _ in range(8)] == [0, 0, 1, 0, 2, 0, 1, 1]


def _run_tests():
    tests = [
        ("seeded sequence", test_seeded_sequence),
        ("zero weight never picked", test_zero_weight_never_picked),
        ("single weight", test_single_weight),
        ("distribution matches weights", test_distribution_matches_weights),
        ("three weights seeded", test_three_weights_seeded),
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
      "Build prefix sums in __init__: prefix[i] is the sum of weights[0..i]. The total is the last prefix sum.",
      "Each pick draws x = random.random() * total and returns the first index whose prefix sum is greater than x — bisect_right(prefix, x).",
      "Minimal fix: bisect_right, not bisect_left — the interval for item i is [prefix[i-1], prefix[i]), and x landing exactly on a boundary belongs to the next item.",
    ],
  },
  bugHunt: {
    title: "The picker that favours the first item",
    prompt: `This weighted picker uses bisect_left instead of bisect_right, so a random value landing exactly on a prefix boundary is assigned to the item before the boundary instead of the item after it — skewing the distribution toward earlier items. The tests below pin down the behaviour. Find the bug and fix it — one bisect call is wrong.`,
    starter: String.raw`import bisect
import random


class WeightedPicker:
    def __init__(self, weights):
        self.prefix = []
        total = 0
        for w in weights:
            total += w
            self.prefix.append(total)
        self.total = total

    def pick_index(self):
        x = random.random() * self.total
        return bisect.bisect_left(self.prefix, x)
`,
    solution: String.raw`import bisect
import random


class WeightedPicker:
    def __init__(self, weights):
        self.prefix = []
        total = 0
        for w in weights:
            total += w
            self.prefix.append(total)
        self.total = total

    def pick_index(self):
        x = random.random() * self.total
        return bisect.bisect_right(self.prefix, x)
`,
    tests: String.raw`def test_boundary_values():
    # Force exact boundary values: x = 1.0 must pick item 1, not item 0.
    p = WeightedPicker([1, 3])
    saved = random.random
    try:
        random.random = lambda: 0.25  # x = 1.0, exactly the first boundary
        assert p.pick_index() == 1
        random.random = lambda: 0.0   # x = 0.0 -> item 0
        assert p.pick_index() == 0
        random.random = lambda: 0.999  # x = 3.996 -> item 1
        assert p.pick_index() == 1
    finally:
        random.random = saved


def test_seeded_sequence():
    random.seed(42)
    p = WeightedPicker([1, 3])
    assert [p.pick_index() for _ in range(10)] == [1, 0, 1, 0, 1, 1, 1, 0, 1, 0]


def test_zero_weight_boundary():
    # Weights [1, 0, 1]: x = 1.0 must skip the zero-weight item 1.
    p = WeightedPicker([1, 0, 1])
    saved = random.random
    try:
        random.random = lambda: 0.5  # x = 1.0, on the boundary
        assert p.pick_index() == 2
    finally:
        random.random = saved


def _run_tests():
    tests = [
        ("boundary values", test_boundary_values),
        ("seeded sequence", test_seeded_sequence),
        ("zero weight boundary", test_zero_weight_boundary),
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
      "The prefix sums for weights [1, 3] are [1, 4]. A random value of exactly 1.0 sits on the boundary — which item's interval starts there?",
      "bisect_left returns the first index whose prefix is >= x; bisect_right returns the first whose prefix is > x. The interval [prefix[i-1], prefix[i]) belongs to item i.",
      "Minimal fix: change bisect_left to bisect_right in pick_index.",
    ],
  },
  quiz: [
    {
      question: "Weights [1, 3, 2] give prefix sums [1, 4, 6]. Which interval of random values picks item 1?",
      options: ["[0, 1)", "[1, 4)", "[4, 6)", "[0, 4)"],
      answer: 1,
      explain: "Item 1 owns the values from the previous prefix (1) up to its own prefix (4) — an interval of length 3, exactly its weight.",
    },
    {
      question: "Why bisect_right and not bisect_left on the prefix sums?",
      options: [
        "bisect_left is slower",
        "A value landing exactly on a boundary belongs to the next item's interval, and bisect_right returns the first prefix strictly greater than x",
        "bisect_left cannot handle floats",
        "bisect_right returns the last matching index",
      ],
      answer: 1,
      explain: "Item i owns [prefix[i-1], prefix[i]). A value exactly equal to prefix[i-1] belongs to item i, so the search needs the first prefix strictly greater than x — bisect_right.",
    },
    {
      question: "In reservoir sampling with k = 1, with what probability is the i-th stream item kept?",
      options: ["1/n", "1/i", "k/i where k is the stream length", "1/2"],
      answer: 1,
      explain: "The i-th item replaces the kept item with probability 1/i. Combined with the survival probabilities, every item ends up kept with probability exactly 1/n.",
    },
    {
      question: "Why seed the random generator in tests of randomised code?",
      options: [
        "To make the code run faster",
        "To make the random sequence reproducible, so exact outputs can be asserted",
        "To avoid using the operating system's entropy",
        "To make the distribution uniform",
      ],
      answer: 1,
      explain: "A fixed seed replays the same sequence every run, so tests can assert exact picks. Without it, the same test would pass or fail by chance.",
    },
    {
      question: "What is the cost of one weighted pick after the O(n) prefix-sum build?",
      options: ["O(n)", "O(log n)", "O(1)", "O(n log n)"],
      answer: 1,
      explain: "One random draw plus one binary search over the prefix sums — O(log n) per pick, with the build done once.",
    },
  ],
};
