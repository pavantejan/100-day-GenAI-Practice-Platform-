import type { DayContent } from "../types";

/**
 * System Design Day 96 — The 7-day pre-interview plan.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday96: DayContent = {
  day: 96,
  phase: 5,
  kind: "content",
  title: "The 7-day pre-interview plan",
  concept: "Numbers cheat sheet and final drills",
  minutes: 80,
  sections: [
    {
      heading: "The plan: one week, day by day",
      text: `Seven days, one job each, no new material. Day 1: the numbers cheat sheet — latency numbers, storage math, and the back-of-envelope table, from memory, until you can write them in five minutes. Day 2: the design method — requirements, API, data, scale, trade-offs — rehearsed out loud on a case you have already done. Day 3: the GenAI cases — RAG, agent platform, gateway — one deep dive each, naming the eval and the guardrail. Day 4: the classic cases — Uber, chat, video — one each, with the bottleneck named in one sentence. Day 5: a full mock round, timed, graded with the day 94 rubric. Day 6: a second mock, the GenAI case, graded with the day 95 rubric, then the debrief comparing both. Day 7: rest and review — the cheat sheet once more, the two debriefs, and nothing new. New material on day 7 is how you walk in tired.

The rule for the week is that every day ends with something written down: the cheat sheet, the one-sentence bottleneck, the rubric score, the one fix. A plan you cannot check off is a wish.`,
      examples: [
        {
          title: "The week at a glance",
          code: String.raw`plan = ["numbers", "method", "genai cases", "classic cases", "mock 1", "mock 2", "rest and review"]
for i, topic in enumerate(plan, start=1):
    print("day", i, "-", topic)`,
          expectedOutput: "day 1 - numbers\nday 2 - method\nday 3 - genai cases\nday 4 - classic cases\nday 5 - mock 1\nday 6 - mock 2\nday 7 - rest and review",
        },
      ],
    },
    {
      heading: "The numbers cheat sheet",
      text: `These are the numbers to have on the tip of your tongue, because the interviewer will ask for one of them and the answer is a number, not a paragraph. Memory reference: 100 nanoseconds. L1 cache: 1 nanosecond, L2: 4, main memory: 100. SSD read: 100 microseconds. Network round trip in a datacentre: 500 microseconds. Disk seek: 10 milliseconds. One million requests a day is about 12 a second; a billion a day is about 12,000 a second.

Storage math: a million small records is a few hundred megabytes; a billion is a few hundred gigabytes; a petabyte is a thousand terabytes. Back-of-envelope: round aggressively, show the arithmetic, and say when the rounding would change the answer. The interviewer grades the method, not the third decimal.`,
      examples: [
        {
          title: "Requests per second, from memory",
          code: String.raw`for per_day in [1_000_000, 100_000_000, 1_000_000_000]:
    print(per_day, "per day ->", round(per_day / 86400), "per second")`,
          expectedOutput: "1000000 per day -> 12 per second\n100000000 per day -> 1157 per second\n1000000000 per day -> 11574 per second",
        },
        {
          title: "Latency ladder",
          code: String.raw`latency = [("L1 cache", "1 ns"), ("main memory", "100 ns"), ("SSD read", "100 us"), ("network round trip", "500 us"), ("disk seek", "10 ms")]
for name, value in latency:
    print(name + ":", value)`,
          expectedOutput: "L1 cache: 1 ns\nmain memory: 100 ns\nSSD read: 100 us\nnetwork round trip: 500 us\ndisk seek: 10 ms",
        },
      ],
    },
    {
      heading: "Final drills and the night before",
      text: `The last drills are the ones that pay: re-do the bug hunts from the phase — the matcher tie, the transform equality, the TTL boundary, the RRF rank, the router's first match, the cache dot product, the dedup key, the sort key, the ladder comparison, the idempotency check, the tenant filter, the case-sensitive prefix. Each one is a one-line fix, and each one is the kind of detail an interviewer asks about when they want to know whether you have actually built anything.

The night before: no new material, no late mock, no cramming. Cheat sheet once, debriefs once, sleep. The morning of: the method, the numbers, and the two sentences you will open with — the scale, and the hardest part. Everything else is in the plan, and the plan is done.

> Why it matters in production: the plan is the last week of a hundred days. It does not teach anything new — it makes sure the hundred days are still there when you need them.`,
      examples: [
        {
          title: "The bug-hunt dozen",
          code: String.raw`fixes = ["tie-break", "transform <=", "TTL >=", "RRF rank 1", "router best", "cosine not dot", "dedup key", "sort by seq", "ladder <=", "idempotency first", "tenant filter", "case-insensitive"]
print("fixes to recall:", len(fixes))
print("first three:", fixes[:3])`,
          expectedOutput: "fixes to recall: 12\nfirst three: ['tie-break', 'transform <=', 'TTL >=']",
        },
      ],
    },
  ],
  challenge: {
    title: "What is next in the 7-day plan",
    prompt: `Implement \`next_drill(completed)\`: the 7-day plan topics are ["numbers", "method", "genai cases", "classic cases", "mock 1", "mock 2", "rest and review"]. \`completed\` is a list of day numbers (1-7) already done. Return a tuple (day_number, topic) for the first day not completed, or \`None\` when all seven are done.`,
    starter: String.raw`PLAN = ["numbers", "method", "genai cases", "classic cases", "mock 1", "mock 2", "rest and review"]


def next_drill(completed):
    """Return (day_number, topic) for the first incomplete
    day of the 7-day plan, or None when all are done."""
    raise NotImplementedError("next_drill is not implemented yet")
`,
    solution: String.raw`PLAN = ["numbers", "method", "genai cases", "classic cases", "mock 1", "mock 2", "rest and review"]


def next_drill(completed):
    """Return (day_number, topic) for the first incomplete
    day of the 7-day plan, or None when all are done."""
    done = set(completed)
    for i, topic in enumerate(PLAN, start=1):
        if i not in done:
            return (i, topic)
    return None
`,
    tests: String.raw`def test_first_day():
    assert next_drill([]) == (1, "numbers")


def test_after_two_days():
    assert next_drill([1, 2]) == (3, "genai cases")


def test_out_of_order_completed():
    assert next_drill([2, 1, 4]) == (3, "genai cases")


def test_last_day():
    assert next_drill([1, 2, 3, 4, 5, 6]) == (7, "rest and review")


def test_all_done():
    assert next_drill([1, 2, 3, 4, 5, 6, 7]) is None


def _run_tests():
    tests = [
        ("first day", test_first_day),
        ("after two days", test_after_two_days),
        ("out of order completed", test_out_of_order_completed),
        ("last day", test_last_day),
        ("all done", test_all_done)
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
      "Walk the plan in order and return the first day that is not in the completed list.",
      "Day numbers are 1-based, so enumerate the plan starting at 1; a set makes the membership check cheap.",
      "Minimal fix: done = set(completed); for i, topic in enumerate(PLAN, start=1): if i not in done: return (i, topic); return None.",
    ],
  },
  bugHunt: {
    title: "The plan that repeats day one",
    prompt: `A user who finished day 1 is told to do day 1 again, and the plan never advances. The function below is the suspect — only the day numbering is wrong. Find the bug and fix it.`,
    starter: String.raw`PLAN = ["numbers", "method", "genai cases", "classic cases", "mock 1", "mock 2", "rest and review"]


def next_drill(completed):
    done = set(completed)
    for i, topic in enumerate(PLAN):
        if i not in done:
            return (i, topic)
    return None
`,
    solution: String.raw`PLAN = ["numbers", "method", "genai cases", "classic cases", "mock 1", "mock 2", "rest and review"]


def next_drill(completed):
    done = set(completed)
    for i, topic in enumerate(PLAN, start=1):
        if i not in done:
            return (i, topic)
    return None
`,
    tests: String.raw`def test_first_day_is_one():
    assert next_drill([]) == (1, "numbers")


def test_after_day_one():
    assert next_drill([1]) == (2, "method")


def test_all_done():
    assert next_drill([1, 2, 3, 4, 5, 6, 7]) is None


def _run_tests():
    tests = [
        ("first day is one", test_first_day_is_one),
        ("after day one", test_after_day_one),
        ("all done", test_all_done)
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
      "The plan repeats day 1 forever. What day number does the loop produce for the first topic?",
      "enumerate starts at 0 by default, so the first topic is day 0 — which is never in the completed list, so it is returned forever.",
      "Minimal fix: enumerate(PLAN, start=1).",
    ],
  },
  quiz: [
    {
      question: "What is day 7 of the plan for?",
      options: [
        "New material",
        "Rest and review — the cheat sheet once more, the two debriefs, and nothing new",
        "A third mock",
        "Cramming",
      ],
      answer: 1,
      explain: "New material on day 7 is how you walk in tired. Day 7 protects the hundred days, it does not add to them.",
    },
    {
      question: "One million requests a day is about how many a second?",
      options: [
        "1,000",
        "12",
        "100",
        "1",
      ],
      answer: 1,
      explain: "A million divided by 86,400 seconds is about 12. A billion a day is about 12,000 a second.",
    },
    {
      question: "Why does every day of the plan end with something written down?",
      options: [
        "For the record",
        "A plan you cannot check off is a wish — the written record is what makes the day done",
        "Interviewers ask for it",
        "It takes longer",
      ],
      answer: 1,
      explain: "The cheat sheet, the one-sentence bottleneck, the rubric score, the one fix: written down, the day is done.",
    },
    {
      question: "Which drill pays most in the last days?",
      options: [
        "New topics",
        "Re-doing the phase's bug hunts — each is a one-line fix, and the kind of detail an interviewer probes",
        "Reading the HLD repo",
        "Watching videos",
      ],
      answer: 1,
      explain: "The bug hunts are the details that prove you have built things. Each is one line, and each is askable.",
    },
    {
      question: "What are the two sentences to open the interview with?",
      options: [
        "Your name and your degree",
        "The scale, and the hardest part of the design",
        "The tech stack and the database",
        "A joke and a greeting",
      ],
      answer: 1,
      explain: "Scale first, hardest part second. Everything else follows from those two sentences.",
    },
  ],
};
