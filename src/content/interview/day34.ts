import type { DayContent } from "../types";

/**
 * Interview Day 34 — Greedy: intervals and scheduling.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of five bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday34: DayContent = {
  day: 34,
  phase: 2,
  kind: "content",
  title: "Greedy: intervals and scheduling",
  concept: "Meeting rooms II (minimum rooms)",
  minutes: 80,
  sections: [
    {
      heading: "Intervals are sorted by start time",
      text: `An interval is a pair \`[start, end)\` — a meeting that occupies a room from start until end. Two meetings overlap if one starts before the other ends. The classic greedy move for interval problems is to sort by start time first: once sorted, the meetings arrive in the order they begin, and every decision can be made with only the information seen so far.

Meeting rooms II asks for the minimum number of rooms so that no two overlapping meetings share a room. The greedy answer uses a min-heap of end times. Walk the sorted meetings one by one: if the earliest-ending meeting in the heap finishes at or before the new meeting starts, that room is free — pop it and reuse the room. Otherwise the new meeting needs a fresh room. Push the new meeting's end time either way. The size of the heap at the end is the number of rooms used.

The key comparison is \`heap[0] <= start\`: a room whose meeting ends exactly when the next begins is free. Using a strict \`< \` instead overcounts back-to-back meetings — that is the bug hunt for this day.`,
      examples: [
        {
          title: "Minimum rooms with a heap of end times",
          code: String.raw`import heapq

def min_meeting_rooms(intervals):
    if not intervals:
        return 0
    intervals = sorted(intervals)
    heap = []  # end times of meetings currently using a room
    for start, end in intervals:
        if heap and heap[0] <= start:
            heapq.heappop(heap)  # a room frees up: reuse it
        heapq.heappush(heap, end)
    return len(heap)

print(min_meeting_rooms([[0, 30], [5, 10], [15, 20]]))
print(min_meeting_rooms([[7, 10], [2, 4]]))
print(min_meeting_rooms([[1, 2], [2, 3], [3, 4]]))`,
          expectedOutput: "2\n1\n1",
        },
      ],
    },
    {
      heading: "The sweep-line view: count overlaps",
      text: `The same answer comes from a sweep line. Mark every start as +1 (a room is taken) and every end as -1 (a room is freed), sort all the events by time, and walk them keeping a running count. The maximum count reached is the number of rooms needed — the deepest overlap.

The subtlety is the tie-break: when a meeting ends at exactly the time another starts, the end event must be processed first, or the count briefly shows both meetings in rooms at once. Sorting events as \`(time, kind)\` with ends before starts at the same time handles it — or equivalently, the heap version's \`<= \` comparison.

Sweep line is the more general tool: it also answers "maximum number of overlapping intervals", "how many people are in the building at 3pm", and the skyline problem. The heap version is shorter for rooms specifically, but know both and say which you are using.`,
      examples: [
        {
          title: "Sweep line: deepest overlap wins",
          code: String.raw`def max_overlap(intervals):
    events = []
    for start, end in intervals:
        events.append((start, 1))   # a meeting starts: +1 room
        events.append((end, -1))    # a meeting ends: -1 room
    # Ends (-1) sort before starts (+1) at the same time.
    events.sort(key=lambda e: (e[0], e[1]))
    current = best = 0
    for _, delta in events:
        current += delta
        best = max(best, current)
    return best

print(max_overlap([[0, 30], [5, 10], [15, 20]]))
print(max_overlap([[1, 2], [2, 3], [3, 4]]))`,
          expectedOutput: "2\n1",
        },
      ],
    },
    {
      heading: "Greedy works when the local choice is safe",
      text: `Greedy algorithms make the best-looking choice at each step and never look back. They are correct only when the local choice cannot hurt the future — here, reusing the room that frees earliest is always safe, because any room that is free works, and the earliest-ending room is free whenever any room is free.

That is the pattern to name in an interview: state the greedy choice, then argue why it is safe. For meeting rooms the argument is one sentence. For activity selection ("maximum number of non-overlapping meetings") the greedy choice is the meeting that ends earliest — same argument, same shape.

> Why it matters in production: scheduling is everywhere — room booking, cron jobs, CI runners, delivery slots. The heap-of-end-times is the standard way to size a pool: the peak heap size is the number of workers you need, and the same code sizes thread pools and connection pools.`,
      examples: [
        {
          title: "Activity selection: most meetings in one room",
          code: String.raw`def max_meetings(intervals):
    # Sort by end time; take a meeting whenever it starts after the
    # last one taken ends. Earliest finish leaves the most room.
    intervals = sorted(intervals, key=lambda iv: iv[1])
    count = 0
    last_end = float("-inf")
    for start, end in intervals:
        if start >= last_end:
            count += 1
            last_end = end
    return count

print(max_meetings([[1, 2], [3, 4], [0, 6], [5, 7], [8, 9], [5, 9]]))
print(max_meetings([[1, 4], [2, 3], [3, 5]]))`,
          expectedOutput: "4\n2",
        },
      ],
    },
  ],
  challenge: {
    title: "Meeting rooms II (minimum rooms)",
    prompt: `Implement \`min_meeting_rooms(intervals)\`. Each interval is \`[start, end]\` — a meeting occupying a room from \`start\` until \`end\`. Return the minimum number of rooms needed so no two overlapping meetings share a room. A meeting that ends at time \`t\` frees its room for a meeting starting at \`t\` (back-to-back meetings need only one room). An empty list needs 0 rooms.`,
    starter: String.raw`import heapq


def min_meeting_rooms(intervals):
    """Return the minimum number of rooms needed for the meetings.
    intervals are [start, end] pairs."""
    raise NotImplementedError("min_meeting_rooms is not implemented yet")
`,
    solution: String.raw`import heapq


def min_meeting_rooms(intervals):
    """Return the minimum number of rooms needed for the meetings.
    intervals are [start, end] pairs."""
    if not intervals:
        return 0
    intervals = sorted(intervals)
    heap = []
    for start, end in intervals:
        if heap and heap[0] <= start:
            heapq.heappop(heap)
        heapq.heappush(heap, end)
    return len(heap)
`,
    tests: String.raw`def test_classic():
    assert min_meeting_rooms([[0, 30], [5, 10], [15, 20]]) == 2


def test_no_overlap():
    assert min_meeting_rooms([[7, 10], [2, 4]]) == 1


def test_back_to_back():
    # Each meeting ends exactly when the next starts: one room.
    assert min_meeting_rooms([[1, 2], [2, 3], [3, 4]]) == 1


def test_empty():
    assert min_meeting_rooms([]) == 0


def test_single():
    assert min_meeting_rooms([[5, 9]]) == 1


def test_all_overlap():
    assert min_meeting_rooms([[1, 5], [2, 6], [3, 7], [4, 8]]) == 4


def test_unsorted_input():
    assert min_meeting_rooms([[15, 20], [0, 30], [5, 10]]) == 2


def test_three_rooms():
    assert min_meeting_rooms([[1, 4], [2, 5], [3, 6], [6, 8]]) == 3


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("no overlap", test_no_overlap),
        ("back-to-back meetings", test_back_to_back),
        ("empty list", test_empty),
        ("single meeting", test_single),
        ("all overlap", test_all_overlap),
        ("unsorted input", test_unsorted_input),
        ("three rooms", test_three_rooms),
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
      "Sort the meetings by start time, then walk them with a min-heap of end times.",
      "Before pushing a meeting's end time, check whether the earliest-ending room is free.",
      "Minimal fix: if heap and heap[0] <= start: pop the heap (reuse that room); always push the new end time; the answer is len(heap).",
    ],
  },
  bugHunt: {
    title: "The rooms that never free up on time",
    prompt: `This room counter works — except it charges a second room for back-to-back meetings. Its reuse check is off by one comparison, so a room freed at exactly the right moment is treated as still busy. The tests below pin down the behaviour. Find the bug and fix it.`,
    starter: String.raw`import heapq


def min_meeting_rooms(intervals):
    if not intervals:
        return 0
    intervals = sorted(intervals)
    heap = []
    for start, end in intervals:
        if heap and heap[0] < start:
            heapq.heappop(heap)
        heapq.heappush(heap, end)
    return len(heap)
`,
    solution: String.raw`import heapq


def min_meeting_rooms(intervals):
    if not intervals:
        return 0
    intervals = sorted(intervals)
    heap = []
    for start, end in intervals:
        if heap and heap[0] <= start:
            heapq.heappop(heap)
        heapq.heappush(heap, end)
    return len(heap)
`,
    tests: String.raw`def test_classic():
    assert min_meeting_rooms([[0, 30], [5, 10], [15, 20]]) == 2


def test_back_to_back():
    assert min_meeting_rooms([[1, 2], [2, 3], [3, 4]]) == 1


def test_no_overlap():
    assert min_meeting_rooms([[7, 10], [2, 4]]) == 1


def test_all_overlap():
    assert min_meeting_rooms([[1, 5], [2, 6], [3, 7], [4, 8]]) == 4


def test_empty():
    assert min_meeting_rooms([]) == 0


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("back-to-back meetings", test_back_to_back),
        ("no overlap", test_no_overlap),
        ("all overlap", test_all_overlap),
        ("empty list", test_empty),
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
      "Trace the back-to-back test: the first meeting ends at 2 and the next starts at 2 — is the room free?",
      "A meeting ending at t frees its room for a meeting starting at t. The reuse check must allow equality.",
      "Minimal fix: change heap[0] < start to heap[0] <= start.",
    ],
  },
  quiz: [
    {
      question: "Why sort intervals by start time before the heap pass?",
      options: [
        "To make the heap smaller",
        "So meetings are processed in the order they begin, and each reuse decision needs only past meetings",
        "To find the longest meeting first",
        "Sorting is not needed; the heap handles it",
      ],
      answer: 1,
      explain: "Processing in start order means that when a meeting arrives, every meeting that could free a room for it has already been seen.",
    },
    {
      question: "What does the heap hold in the meeting-rooms solution?",
      options: [
        "The start times of all meetings",
        "The end times of meetings currently occupying a room",
        "The lengths of the meetings",
        "The room numbers",
      ],
      answer: 1,
      explain: "The heap's minimum is the earliest end time among meetings in progress. If that end is at or before the new start, the room is free.",
    },
    {
      question: "Why must the reuse check be heap[0] <= start and not heap[0] < start?",
      options: [
        "It makes the code faster",
        "A meeting ending at t frees its room for a meeting starting at t",
        "It handles empty input",
        "Strict < is correct too; the difference is cosmetic",
      ],
      answer: 1,
      explain: "Intervals are half-open [start, end): ending at t means the room is free from t onward, so a meeting starting at t can reuse it.",
    },
    {
      question: "In the sweep-line version, why are end events processed before start events at the same time?",
      options: [
        "To keep the events sorted",
        "So a room freed at time t counts as free before a meeting starting at t takes one",
        "To make the count smaller",
        "Ends always come first in the input",
      ],
      answer: 1,
      explain: "Processing the end first drops the running count before the start raises it, so back-to-back meetings never inflate the peak.",
    },
    {
      question: "What makes the greedy room-reuse choice safe?",
      options: [
        "Any free room works, and the earliest-ending room is free whenever any room is free",
        "The earliest-ending meeting is always the shortest",
        "Greedy is always safe on intervals",
        "The heap guarantees it",
      ],
      answer: 0,
      explain: "Reusing the earliest-ending room can never hurt: if any room is free at this start time, the earliest-ending one is free too.",
    },
  ],
};
