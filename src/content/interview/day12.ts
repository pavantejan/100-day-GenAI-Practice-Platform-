import type { DayContent } from "../types";

/**
 * Interview Day 12 — Sorting: merge sort, quicksort, comparators.
 * Verified: see scripts/verify-content.mjs.
 */
export const iday12: DayContent = {
  day: 12,
  phase: 1,
  kind: "content",
  title: "Sorting: merge sort, quicksort, comparators",
  concept: "Merge sort, then sort by a key",
  minutes: 80,
  sections: [
    {
      heading: "Divide and conquer: merge sort",
      text: `Merge sort is the cleanest divide-and-conquer algorithm to write in an interview. Split the list in half, sort each half, then merge the two sorted halves. A list of one element is already sorted, so the recursion bottoms out immediately — that is the base case, and it is the whole reason the algorithm terminates.

The cost is O(n log n) time in every case: the list is halved log n times, and each level does O(n) work merging. The price is O(n) extra space for the merged output. Quicksort is the alternative: pick a pivot, partition everything smaller to the left and larger to the right, and recurse. Quicksort is O(n log n) on average and sorts in place, but O(n²) when the pivot is bad — a sorted list with the first element as pivot is the classic disaster, which is why real implementations pick a random or median pivot.

In interviews, merge sort is the safe choice when you need a guaranteed O(n log n) and a stable sort. Write it, and know quicksort's trade-offs well enough to discuss them.`,
      examples: [
        {
          title: "Merge sort, full run",
          code: String.raw`def merge(left, right):
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    out.extend(left[i:])
    out.extend(right[j:])
    return out

def merge_sort(nums):
    if len(nums) <= 1:
        return nums[:]
    mid = len(nums) // 2
    return merge(merge_sort(nums[:mid]), merge_sort(nums[mid:]))

print(merge_sort([5, 2, 9, 1, 7, 3]))
print(merge_sort([]))
print(merge_sort([3, 3, 1]))`,
          expectedOutput: "[1, 2, 3, 5, 7, 9]\n[]\n[1, 3, 3]",
        },
      ],
    },
    {
      heading: "The merge step is where the bugs live",
      text: `The recursion is easy; the merge is where merge sort breaks. Two sorted lists, two fingers, one output: compare the heads, take the smaller, advance that finger. The bug is always the same — the loop ends when one list runs out, and the remaining elements of the other list never get appended. The fix is two lines: after the loop, extend the output with whatever is left in each list.

The second detail is using \`<=\` instead of \`<\` in the comparison. With \`left[i] <= right[j]\`, equal elements from the left half come first, which makes the sort stable: equal elements keep their original relative order. Stability matters when you sort by one key and then another — sort by name, then by score, and the name order survives inside equal scores.

> Why it matters in an interview: interviewers ask you to trace merge sort on a small list. The trace is the recursion tree plus the merge at each level — and the question they ask after the trace is almost always "what happens to the leftovers in merge?"`,
      examples: [
        {
          title: "Merge two sorted lists",
          code: String.raw`def merge(left, right):
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    out.extend(left[i:])
    out.extend(right[j:])
    return out

print(merge([1, 4, 7], [2, 3, 9]))
print(merge([5], [1, 2, 3]))`,
          expectedOutput: "[1, 2, 3, 4, 7, 9]\n[1, 2, 3, 5]",
        },
      ],
    },
    {
      heading: "Comparators: sort by a key, not by the value",
      text: `Real sorting is rarely "sort these numbers". It is "sort these students by score, highest first, and break ties by name". Python's \`sorted\` takes a \`key\` function: it computes the key once per element and sorts by it. For a descending score with an ascending name tiebreak, the key is \`(-score, name)\` — negate the number to flip its order, and let the string sort normally.

A comparator function — "is a before b?" — is the older style, and some languages still require it. Python's \`functools.cmp_to_key\` converts one, but the key function is almost always shorter and faster. The rule for choosing: if the order can be expressed as a tuple of values, use a key; if the order needs a genuine pairwise decision, use a comparator.

The challenge below implements merge sort from scratch and then sorts records by a key with it — the same two skills, composed.`,
      examples: [
        {
          title: "Sort by score, then by name",
          code: String.raw`students = [
    {"name": "Asha", "score": 88},
    {"name": "Ben", "score": 95},
    {"name": "Cid", "score": 88},
]
print(sorted(students, key=lambda s: (-s["score"], s["name"])))`,
          expectedOutput: "[{'name': 'Ben', 'score': 95}, {'name': 'Asha', 'score': 88}, {'name': 'Cid', 'score': 88}]",
        },
      ],
    },
  ],
  challenge: {
    title: "Merge sort, then sort by a key",
    prompt: `Implement \`merge_sort(nums)\`, which returns a new sorted list (ascending), and \`sort_by_key(records, key)\`, which returns the records (dicts) sorted ascending by the given field name, using your merge sort. Both must be stable: equal elements keep their original relative order. Do not use the built-in sorted() or list.sort() in your implementations.`,
    starter: String.raw`def merge_sort(nums):
    """Return a new list with the numbers sorted ascending.
    Stable, O(n log n). Do not use sorted() or list.sort()."""
    raise NotImplementedError("merge_sort is not implemented yet")


def sort_by_key(records, key):
    """Return the records sorted ascending by records[i][key].
    Stable. Use merge sort, not sorted() or list.sort()."""
    raise NotImplementedError("sort_by_key is not implemented yet")
`,
    solution: String.raw`def _merge(left, right, key_fn):
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        if key_fn(left[i]) <= key_fn(right[j]):
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    out.extend(left[i:])
    out.extend(right[j:])
    return out


def _merge_sort_by(items, key_fn):
    if len(items) <= 1:
        return items[:]
    mid = len(items) // 2
    left = _merge_sort_by(items[:mid], key_fn)
    right = _merge_sort_by(items[mid:], key_fn)
    return _merge(left, right, key_fn)


def merge_sort(nums):
    """Return a new list with the numbers sorted ascending.
    Stable, O(n log n). Do not use sorted() or list.sort()."""
    return _merge_sort_by(nums, lambda x: x)


def sort_by_key(records, key):
    """Return the records sorted ascending by records[i][key].
    Stable. Use merge sort, not sorted() or list.sort()."""
    return _merge_sort_by(records, lambda r: r[key])
`,
    tests: String.raw`def test_merge_sort_basic():
    assert merge_sort([5, 2, 9, 1, 7, 3]) == [1, 2, 3, 5, 7, 9]


def test_merge_sort_edges():
    assert merge_sort([]) == []
    assert merge_sort([1]) == [1]
    assert merge_sort([3, 3, 1, 2, 2]) == [1, 2, 2, 3, 3]
    assert merge_sort([-5, 0, -1, 3]) == [-5, -1, 0, 3]
    assert merge_sort([1, 2, 3, 4]) == [1, 2, 3, 4]


def test_merge_sort_does_not_mutate():
    nums = [5, 2, 9]
    assert merge_sort(nums) == [2, 5, 9]
    assert nums == [5, 2, 9]


def test_sort_by_key():
    records = [
        {"name": "Asha", "score": 88},
        {"name": "Ben", "score": 95},
        {"name": "Cid", "score": 70},
    ]
    by_score = sort_by_key(records, "score")
    assert [r["name"] for r in by_score] == ["Cid", "Asha", "Ben"]
    by_name = sort_by_key(records, "name")
    assert [r["name"] for r in by_name] == ["Asha", "Ben", "Cid"]


def test_sort_by_key_stable():
    records = [
        {"name": "Asha", "score": 88},
        {"name": "Ben", "score": 88},
        {"name": "Cid", "score": 88},
    ]
    result = sort_by_key(records, "score")
    assert [r["name"] for r in result] == ["Asha", "Ben", "Cid"]


def _run_tests():
    tests = [
        ("merge sort basic", test_merge_sort_basic),
        ("merge sort edges", test_merge_sort_edges),
        ("merge sort does not mutate", test_merge_sort_does_not_mutate),
        ("sort by key", test_sort_by_key),
        ("sort by key is stable", test_sort_by_key_stable),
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
      "Split the list in half, sort each half recursively, then merge: two fingers, take the smaller head each time.",
      "The base case is a list of length 0 or 1 — return a copy of it. The merge must append whatever is left in either half after the loop.",
      "Minimal fix: one generic merge sort that takes a key function; merge_sort uses the identity key and sort_by_key uses the record's field.",
    ],
  },
  bugHunt: {
    title: "The merge sort that lost elements",
    prompt: `This merge sort passes tiny tests but returns lists that are too short — elements vanish. The tests below pin down the behaviour. Find the bug and fix it — only \`merge\` is wrong.`,
    starter: String.raw`def merge(left, right):
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    return out


def merge_sort(nums):
    if len(nums) <= 1:
        return nums[:]
    mid = len(nums) // 2
    return merge(merge_sort(nums[:mid]), merge_sort(nums[mid:]))
`,
    solution: String.raw`def merge(left, right):
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    out.extend(left[i:])
    out.extend(right[j:])
    return out


def merge_sort(nums):
    if len(nums) <= 1:
        return nums[:]
    mid = len(nums) // 2
    return merge(merge_sort(nums[:mid]), merge_sort(nums[mid:]))
`,
    tests: String.raw`def test_merge_keeps_leftovers():
    assert merge_sort([3, 1, 2]) == [1, 2, 3]


def test_merge_sort_longer():
    assert merge_sort([5, 2, 9, 1, 7, 3]) == [1, 2, 3, 5, 7, 9]


def test_single_element():
    assert merge_sort([1]) == [1]


def _run_tests():
    tests = [
        ("merge keeps the leftovers", test_merge_keeps_leftovers),
        ("longer list sorts fully", test_merge_sort_longer),
        ("single element", test_single_element),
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
      "Trace merge on [3] and [1, 2]: the loop stops when one side runs out. Which elements never reach the output?",
      "The loop ends as soon as either list is exhausted — the remaining elements of the other list still need to be appended.",
      "Minimal fix: after the loop, extend the output with left[i:] and right[j:].",
    ],
  },
  quiz: [
    {
      question: "What is merge sort's time complexity in every case?",
      options: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"],
      answer: 1,
      explain: "The list is halved log n times and each level does O(n) merging work, so merge sort is O(n log n) in the best, average and worst cases.",
    },
    {
      question: "What is the classic worst case for quicksort?",
      options: [
        "A list of all equal elements",
        "An already sorted list with the first element as pivot — each partition is empty on one side",
        "A list of random numbers",
        "A list of two elements",
      ],
      answer: 1,
      explain: "With the first element as pivot on a sorted list, every partition puts everything on one side, so the recursion depth is n and the time is O(n²).",
    },
    {
      question: "Why does merge use <= instead of < when comparing heads?",
      options: [
        "It runs faster",
        "It makes the sort stable — equal elements from the left half come first, keeping their original order",
        "It avoids an infinite loop",
        "It uses less memory",
      ],
      answer: 1,
      explain: "Taking the left element on a tie preserves the original relative order of equal elements, which is the definition of a stable sort.",
    },
    {
      question: "What is the most common merge bug?",
      options: [
        "Forgetting the base case",
        "Forgetting to append the leftover elements of one half after the loop ends",
        "Splitting at the wrong index",
        "Using the wrong comparison operator",
      ],
      answer: 1,
      explain: "The loop stops when either half runs out. Whatever remains in the other half must be appended, or elements vanish from the result.",
    },
    {
      question: "How do you sort students by score descending, breaking ties by name ascending, with a key function?",
      options: [
        "key=lambda s: (s['score'], s['name'])",
        "key=lambda s: (-s['score'], s['name'])",
        "key=lambda s: (s['name'], -s['score'])",
        "key=lambda s: s['score']",
      ],
      answer: 1,
      explain: "Negating the score flips its order to descending while the name still sorts ascending as the tiebreak.",
    },
  ],
};
