import type { DayContent } from "../types";

/**
 * GenAI Interview Day 56 — The 7-day pre-interview plan.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday56: DayContent = {
  day: 56,
  phase: 3,
  kind: "content",
  title: "The 7-day pre-interview plan",
  concept: "One week, day by day",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the week",
      text: `The interview is in seven days. The plan is one week, day by day, and it is written down before the week starts.

Day 1: the weak-topic list. Re-measure every topic below 70 with a fresh question, and rewrite the list. Day 2: the STAR bank. Tell all six stories out loud, timed, and fix the two weakest. Day 3: the introduction. Time the two-minute version until it runs without notes. Day 4: the full mock. Ninety minutes, on camera, graded the same day. Day 5: review the recording, rewrite the three weakest answers, re-record them. Day 6: logistics and the checklist — link, camera, microphone, room, materials — plus one light concept mock. Day 7: rest. One short rehearsal in the morning, then no new material. Sleep early.

The shape is deliberate: hard work early, taper late. The last day is not a study day. A candidate who studies hard on day 7 arrives tired; a candidate who rests arrives sharp.`,
      examples: [
        {
          title: "Seven days, seven jobs",
          code: String.raw`days = ["weak topics", "STAR", "intro", "full mock", "review", "logistics", "rest"]
print(len(days), "days")`,
          expectedOutput: "7 days",
        },
        {
          title: "Day 4 is the centre",
          code: String.raw`print("mock on day 4, review on day 5")`,
          expectedOutput: "mock on day 4, review on day 5",
        },
      ],
    },
    {
      heading: "What each day is for",
      text: `Day 4 — the full mock — is the centre of the week, and everything before it prepares for it, everything after it fixes it. The weak-topic pass on day 1 means the mock tests the fixed topics, not the old weaknesses. The STAR and introduction days mean the mock's soft rounds are rehearsed. The review on day 5 means the mock's weak answers get fixed while they are fresh.

Day 6 is logistics because logistics fail when they are left to the morning of the call. Test the link, the camera, the microphone and the room on day 6, when there is a day to fix them. Day 7 is rest because the interview is a performance, and performances need recovery.

If the week slips — a day is lost to work or life — cut day 6's light mock, never day 4's full mock and never day 5's review. The mock and the review are the week; the rest is support.`,
      examples: [
        {
          title: "Day 7 is rest",
          code: String.raw`print("one short rehearsal, then no new material")`,
          expectedOutput: "one short rehearsal, then no new material",
        },
      ],
    },
    {
      heading: "The wrong ways to plan the week",
      text: `The common wrong answers are about the taper. "I will study hardest on day 7" — the last day is for rest, and hard study the day before arrives as fatigue, not knowledge. "I will do the full mock on day 7" — a mock the day before leaves no time to fix what it finds, and the weak answers go into the real call unfixed. "I will skip the rest day; rest is wasted time" — rest is the preparation that makes the other six days work.

Another trap: the plan that is not written down. A week planned in your head is a week that slips silently — day 2 becomes day 4, the mock moves, the review never happens. Write the seven days down, tick each one as it happens, and if a day slips, rewrite the plan the same evening.

> Why it matters in production: this is a release plan. Hard work early, a full rehearsal in the middle, fixes after it, logistics before the end, and a freeze before launch. The same shape ships software and passes interviews.`,
      examples: [
        {
          title: "If a day slips, cut the light mock",
          code: String.raw`print("never cut the full mock or the review")`,
          expectedOutput: "never cut the full mock or the review",
        },
      ],
    },
  ],
  challenge: {
    title: "What is the focus of each plan day?",
    prompt: `Implement \`plan_focus(day)\`. Days 1 to 7 map to: 1 "weak topics", 2 "STAR bank", 3 "introduction", 4 "full mock", 5 "review recording", 6 "logistics", 7 "rest". Any other day number returns "no plan — rest and review".

TIMEBOX: 10 minutes. Self-grade: day 4 must be "full mock" and day 7 must be "rest" — the centre and the taper are the whole plan.`,
    starter: String.raw`def plan_focus(day):
    """Return the focus for plan day 1-7, or a default for
    any other day number."""
    raise NotImplementedError("plan_focus is not implemented yet")
`,
    solution: String.raw`def plan_focus(day):
    """Return the focus for plan day 1-7, or a default for
    any other day number."""
    plan = {
        1: "weak topics",
        2: "STAR bank",
        3: "introduction",
        4: "full mock",
        5: "review recording",
        6: "logistics",
        7: "rest",
    }
    return plan.get(day, "no plan — rest and review")
`,
    tests: String.raw`def test_day_4_is_full_mock():
    assert plan_focus(4) == "full mock"


def test_day_7_is_rest():
    assert plan_focus(7) == "rest"


def test_day_1_is_weak_topics():
    assert plan_focus(1) == "weak topics"


def test_day_6_is_logistics():
    assert plan_focus(6) == "logistics"


def test_out_of_range():
    assert plan_focus(0) == "no plan — rest and review"
    assert plan_focus(8) == "no plan — rest and review"


def _run_tests():
    tests = [
        ("day 4 is full mock", test_day_4_is_full_mock),
        ("day 7 is rest", test_day_7_is_rest),
        ("day 1 is weak topics", test_day_1_is_weak_topics),
        ("day 6 is logistics", test_day_6_is_logistics),
        ("out of range", test_out_of_range)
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
      "A dictionary from day number to focus does this in one lookup.",
      "Use .get with a default, so day 0 and day 8 return the rest-and-review message.",
      "Minimal fix: plan = {1: 'weak topics', 2: 'STAR bank', 3: 'introduction', 4: 'full mock', 5: 'review recording', 6: 'logistics', 7: 'rest'}; return plan.get(day, 'no plan — rest and review').",
    ],
  },
  bugHunt: {
    title: "The plan that puts the mock on the wrong day",
    prompt: `This plan lookup is used for the pre-interview week, but the full mock keeps landing on the rest day. The tests below pin down the behaviour. Find the bug and fix it — the days are shifted by one.`,
    starter: String.raw`def plan_focus(day):
    plan = ["weak topics", "STAR bank", "introduction", "full mock",
            "review recording", "logistics", "rest"]
    if 1 <= day <= 7:
        return plan[day]
    return "no plan — rest and review"
`,
    solution: String.raw`def plan_focus(day):
    plan = ["weak topics", "STAR bank", "introduction", "full mock",
            "review recording", "logistics", "rest"]
    if 1 <= day <= 7:
        return plan[day - 1]
    return "no plan — rest and review"
`,
    tests: String.raw`def test_day_4_is_full_mock():
    assert plan_focus(4) == "full mock"


def test_day_1_is_weak_topics():
    assert plan_focus(1) == "weak topics"


def test_day_7_is_rest():
    assert plan_focus(7) == "rest"


def _run_tests():
    tests = [
        ("day 4 is full mock", test_day_4_is_full_mock),
        ("day 1 is weak topics", test_day_1_is_weak_topics),
        ("day 7 is rest", test_day_7_is_rest)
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
      "Day 1 should be 'weak topics'. What does plan[1] return?",
      "The list is zero-based and the days are one-based. One of them needs adjusting.",
      "Minimal fix: index with day - 1, not day.",
    ],
  },
  quiz: [
    {
      question: "What happens on day 4 of the pre-interview week?",
      options: [
        "Rest",
        "The full 90-minute mock, on camera, graded the same day",
        "Logistics",
        "The introduction rehearsal",
      ],
      answer: 1,
      explain: "Day 4 is the centre: the full mock, on camera, graded the same day. Everything before it prepares for it; day 5 fixes it.",
    },
    {
      question: "What is day 7 for?",
      options: [
        "Hard study",
        "Rest — one short rehearsal in the morning, then no new material, sleep early",
        "The full mock",
        "A new topic",
      ],
      answer: 1,
      explain: "Day 7 is rest. A candidate who studies hard on day 7 arrives tired; a candidate who rests arrives sharp.",
    },
    {
      question: "If a day slips, what do you cut?",
      options: [
        "The full mock on day 4",
        "The review on day 5",
        "Day 6's light mock — never the full mock or the review",
        "The rest day",
      ],
      answer: 2,
      explain: "Cut the light mock. The full mock and the review are the week; the rest is support.",
    },
    {
      question: "Why is day 6 logistics, not the morning of the call?",
      options: [
        "Logistics are unimportant",
        "Testing the link, camera and room on day 6 leaves a day to fix them",
        "Day 6 is free",
        "Interviewers prefer it",
      ],
      answer: 1,
      explain: "Logistics fail when left to the morning of the call. Day 6 leaves time to fix what the test finds.",
    },
    {
      question: "What is the shape of the whole week?",
      options: [
        "Even study every day",
        "Hard work early, taper late: full mock in the middle, fixes after it, rest at the end",
        "Rest early, hard work late",
        "Mocks every day",
      ],
      answer: 1,
      explain: "Hard early, taper late — the same shape as a release plan: rehearsal in the middle, fixes after it, freeze before launch.",
    },
  ],
};
