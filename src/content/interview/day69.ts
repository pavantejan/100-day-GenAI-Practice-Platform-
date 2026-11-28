import type { DayContent } from "../types";

/**
 * Interview Day 69 — Greedy + heaps: meeting rooms III.
 * Verified: the reference solution passes all tests, the buggy version
 * fails the exact-position tests (see scripts/verify-content.mjs).
 */
export const iday69: DayContent = {
  day: 69,
  phase: 4,
  kind: "content",
  title: "Greedy + heaps: meeting rooms III",
  concept: "Minimum refuelling stops",
  minutes: 80,
  sections: [
    {
      heading: "Drive as far as you can, then refuel where it helps most",
      text: `You start with some fuel and must reach a target. Gas stations sit at known positions, each with a known amount of fuel. What is the minimum number of refuelling stops?

The greedy answer is: drive until you cannot go further, and whenever you are stuck, refuel at the station you have already passed that offered the most fuel. "Already passed" is the key — you never go back for a station you skipped, you just remember it. A max-heap holds the fuel amounts of every station you have passed. Each time you need fuel, pop the largest, add it to your tank, and count one stop.

Why is that optimal? Every stop you make is at a station you passed, and taking the largest available fuel first means you reach the next decision point with the most fuel possible — any other choice leaves you with less fuel for the same number of stops, so it cannot beat the greedy choice. The algorithm is O(n log n): each station enters the heap once and leaves at most once.`,
      examples: [
        {
          title: "The max-heap remembers every station you passed",
          code: String.raw`import heapq

def min_refuel_stops(target, start_fuel, stations):
    stations = sorted(stations)
    heap = []  # max-heap of fuel at stations already passed (negatives)
    fuel = start_fuel
    i = 0
    stops = 0
    while fuel < target:
        while i < len(stations) and stations[i][0] <= fuel:
            heapq.heappush(heap, -stations[i][1])
            i += 1
        if not heap:
            return -1  # no passed station can help: unreachable
        fuel += -heapq.heappop(heap)
        stops += 1
    return stops

print(min_refuel_stops(100, 10, [[10, 60], [20, 30], [30, 30], [60, 40]]))  # 2
print(min_refuel_stops(100, 1, [[10, 100]]))  # -1
print(min_refuel_stops(1, 1, []))  # 0`,
          expectedOutput: "2\n-1\n0",
        },
      ],
    },
    {
      heading: "The boundary condition: a station exactly at your fuel limit",
      text: `The inner loop pushes every station whose position is less than or equal to the current fuel. The \`<= \` matters: a station exactly at the edge of your range is reachable — you arrive with an empty tank and refuel there. Using a strict \`< \` instead would skip it, and the algorithm would wrongly report the target unreachable.

This is the same boundary habit as binary search and the sliding window: reachable means "position <= fuel", not "position < fuel". In the example above, the first station sits at position 10 with exactly 10 units of starting fuel. With \`<= \` the trip takes 2 stops; with \`<\` it reports -1.

> Why it matters in an interview: the refuelling problem is the greedy-plus-heap question. Interviewers want the max-heap of passed stations, the "refuel only when stuck" loop, and the <= boundary stated before you write it.`,
      examples: [
        {
          title: "A station at exactly the fuel limit is reachable",
          code: String.raw`import heapq

def min_refuel_stops(target, start_fuel, stations):
    stations = sorted(stations)
    heap = []
    fuel = start_fuel
    i = 0
    stops = 0
    while fuel < target:
        while i < len(stations) and stations[i][0] <= fuel:
            heapq.heappush(heap, -stations[i][1])
            i += 1
        if not heap:
            return -1
        fuel += -heapq.heappop(heap)
        stops += 1
    return stops

# First station at 10, starting fuel exactly 10: reachable.
print(min_refuel_stops(100, 10, [[10, 60], [20, 30], [30, 30], [60, 40]]))
# Same trip, but the first station moved 1 unit further: unreachable.
print(min_refuel_stops(100, 10, [[11, 60], [20, 30], [30, 30], [60, 40]]))`,
          expectedOutput: "2\n-1",
        },
        {
          title: "Trace: which station gets used, and when",
          code: String.raw`import heapq

def trace(target, start_fuel, stations):
    stations = sorted(stations)
    heap = []
    fuel = start_fuel
    i = 0
    while fuel < target:
        while i < len(stations) and stations[i][0] <= fuel:
            heapq.heappush(heap, -stations[i][1])
            i += 1
        if not heap:
            print("stuck at fuel", fuel)
            return
        gained = -heapq.heappop(heap)
        fuel += gained
        print(f"refuel +{gained} -> fuel {fuel}")
    print("reached target", target)

trace(100, 50, [[25, 25], [50, 25]])`,
          expectedOutput: "refuel +25 -> fuel 75\nrefuel +25 -> fuel 100\nreached target 100",
        },
      ],
    },
    {
      heading: "Meeting rooms III: the same heap, a different question",
      text: `The day's title names meeting rooms III, the scheduling cousin of this greedy. Meetings arrive with start and end times and must be assigned to rooms; when every room is busy, a meeting waits for the earliest-free room. Two heaps run it: one of free rooms, one of busy rooms keyed by when they free up, and the meeting that waited longest takes the room that frees first. The most-used room is the answer.

Both problems share the shape: a heap of candidates, a greedy choice at each step, and a counter that only grows when the greedy choice is forced. Refuelling picks the largest passed station; meeting rooms pick the earliest-free room. Learn the shape once and both questions answer themselves.`,
      examples: [
        {
          title: "The greedy shape, in one sentence each",
          code: String.raw`print("refuelling:  heap of passed stations, pop the largest when stuck")
print("meeting rooms: heap of busy rooms, take the one that frees first")
print("both: the heap holds the options already available; the greedy pick is forced")`,
          expectedOutput: "refuelling:  heap of passed stations, pop the largest when stuck\nmeeting rooms: heap of busy rooms, take the one that frees first\nboth: the heap holds the options already available; the greedy pick is forced",
        },
      ],
    },
  ],
  challenge: {
    title: "Minimum refuelling stops",
    prompt: `Implement \`min_refuel_stops(target, start_fuel, stations)\`. \`stations\` is a list of \`[position, fuel]\` pairs. You start with \`start_fuel\` units and each unit of fuel moves you one unit of distance. Return the minimum number of refuelling stops needed to reach \`target\`, or -1 when it is impossible. Drive as far as you can; when stuck, refuel at the passed station with the most fuel (use a max-heap). A station at a position equal to your current fuel is reachable.`,
    starter: String.raw`import heapq


def min_refuel_stops(target, start_fuel, stations):
    """Minimum refuelling stops to reach target, or -1 if impossible."""
    raise NotImplementedError("min_refuel_stops is not implemented yet")
`,
    solution: String.raw`import heapq


def min_refuel_stops(target, start_fuel, stations):
    """Minimum refuelling stops to reach target, or -1 if impossible."""
    stations = sorted(stations)
    heap = []
    fuel = start_fuel
    i = 0
    stops = 0
    while fuel < target:
        while i < len(stations) and stations[i][0] <= fuel:
            heapq.heappush(heap, -stations[i][1])
            i += 1
        if not heap:
            return -1
        fuel += -heapq.heappop(heap)
        stops += 1
    return stops
`,
    tests: String.raw`def test_classic():
    assert min_refuel_stops(100, 10, [[10, 60], [20, 30], [30, 30], [60, 40]]) == 2


def test_unreachable():
    assert min_refuel_stops(100, 1, [[10, 100]]) == -1


def test_already_there():
    assert min_refuel_stops(1, 1, []) == 0
    assert min_refuel_stops(10, 50, []) == 0


def test_exact_reach():
    assert min_refuel_stops(100, 50, [[25, 25], [50, 25]]) == 2


def test_one_stop():
    assert min_refuel_stops(100, 50, [[50, 60]]) == 1


def test_greedy_picks_largest():
    # Passing a small station then a big one: the big one is used first.
    assert min_refuel_stops(100, 10, [[10, 10], [10, 60], [70, 40]]) == 2


def _run_tests():
    tests = [
        ("classic", test_classic),
        ("unreachable", test_unreachable),
        ("already there", test_already_there),
        ("exact reach", test_exact_reach),
        ("one stop", test_one_stop),
        ("greedy picks largest", test_greedy_picks_largest),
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
      "Keep a max-heap of the fuel amounts of every station you have already passed — in Python, a min-heap of negative amounts.",
      "Loop while fuel < target: push every station at position <= fuel, then pop the largest fuel and count one stop. Empty heap means unreachable.",
      "Minimal fix: sort the stations first, and use stations[i][0] <= fuel (not <) so a station exactly at your range counts as passed.",
    ],
  },
  bugHunt: {
    title: "The trip that misses the station at the edge",
    prompt: `This refuelling solver uses a strict less-than when collecting passed stations, so a station exactly at the limit of the current fuel is skipped and reachable trips report -1. The tests below pin down the behaviour. Find the bug and fix it — one comparison is wrong.`,
    starter: String.raw`import heapq


def min_refuel_stops(target, start_fuel, stations):
    stations = sorted(stations)
    heap = []
    fuel = start_fuel
    i = 0
    stops = 0
    while fuel < target:
        while i < len(stations) and stations[i][0] < fuel:
            heapq.heappush(heap, -stations[i][1])
            i += 1
        if not heap:
            return -1
        fuel += -heapq.heappop(heap)
        stops += 1
    return stops
`,
    solution: String.raw`import heapq


def min_refuel_stops(target, start_fuel, stations):
    stations = sorted(stations)
    heap = []
    fuel = start_fuel
    i = 0
    stops = 0
    while fuel < target:
        while i < len(stations) and stations[i][0] <= fuel:
            heapq.heappush(heap, -stations[i][1])
            i += 1
        if not heap:
            return -1
        fuel += -heapq.heappop(heap)
        stops += 1
    return stops
`,
    tests: String.raw`def test_station_at_exact_limit():
    assert min_refuel_stops(100, 10, [[10, 60], [20, 30], [30, 30], [60, 40]]) == 2


def test_station_one_past_limit():
    assert min_refuel_stops(100, 10, [[11, 60], [20, 30], [30, 30], [60, 40]]) == -1


def test_station_at_fifty():
    assert min_refuel_stops(100, 50, [[50, 60]]) == 1


def _run_tests():
    tests = [
        ("station at exact limit", test_station_at_exact_limit),
        ("station one past limit", test_station_one_past_limit),
        ("station at fifty", test_station_at_fifty),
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
      "Trace the classic trip: starting fuel 10, first station at position 10. Does the inner loop collect it?",
      "Arriving with an empty tank still counts as arriving — a station at exactly your fuel limit is reachable.",
      "Minimal fix: change stations[i][0] < fuel to stations[i][0] <= fuel.",
    ],
  },
  quiz: [
    {
      question: "When the car is stuck, which passed station should it refuel at?",
      options: [
        "The nearest one",
        "The one with the most fuel",
        "The one with the least fuel",
        "The first one it passed",
      ],
      answer: 1,
      explain: "Taking the largest available fuel leaves you with the most fuel for the same number of stops, so no other choice can beat it — that is why the greedy is optimal.",
    },
    {
      question: "Why is a station at position exactly equal to the current fuel reachable?",
      options: [
        "Because fuel is rounded up",
        "Because you arrive with an empty tank, which still counts as arriving",
        "Because stations beyond the limit are ignored",
        "Because the target is always further",
      ],
      answer: 1,
      explain: "Fuel 10 reaches position 10 exactly — the tank hits zero as you arrive, and you refuel there. The boundary is <=, not <.",
    },
    {
      question: "What does an empty heap mean inside the main loop?",
      options: [
        "The target is reached",
        "No passed station can help, so the target is unreachable",
        "All stations have been used",
        "The car has full fuel",
      ],
      answer: 1,
      explain: "The heap holds fuel from stations already passed. If it is empty while fuel is still below the target, there is nowhere to refuel — return -1.",
    },
    {
      question: "What is the time complexity of the refuelling algorithm?",
      options: ["O(n)", "O(n log n)", "O(n²)", "O(target)"],
      answer: 1,
      explain: "Each station is pushed once and popped at most once, and each heap operation is O(log n) — O(n log n) overall.",
    },
    {
      question: "Meeting rooms III uses the same greedy-plus-heap shape. What does its heap hold?",
      options: [
        "The meetings, sorted by length",
        "The busy rooms, keyed by when they free up, so the waiting meeting takes the earliest-free room",
        "The free rooms, sorted by size",
        "The meetings that were cancelled",
      ],
      answer: 1,
      explain: "A min-heap of busy rooms by free time lets the next meeting take the room that frees first — the same 'pick the best available option' greedy as refuelling.",
    },
  ],
};
