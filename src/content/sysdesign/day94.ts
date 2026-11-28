import type { DayContent } from "../types";

/**
 * System Design Day 94 — Mock design round 1.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday94: DayContent = {
  day: 94,
  phase: 5,
  kind: "content",
  title: "Mock design round 1",
  concept: "Timed, rubric, any classic case",
  minutes: 80,
  sections: [
    {
      heading: "How this mock works",
      text: `Today is a real interview round, not a lesson. Forty-five minutes, one classic case, no AI help, no notes beyond the numbers cheat sheet. Pick your case before the timer starts — design a chat system, design Uber, or design a URL shortener — and say it out loud, the way you would to an interviewer.

The timer is the point. In a real round you have about five minutes for requirements, five for the API and data model, fifteen for the deep dive, ten for scale and trade-offs, and ten for questions. If you spend twenty minutes on the diagram, you have no time left for the part that actually gets you hired: the trade-offs.

Set the timer, close the AI tools, and run the round. The rubric below is how you grade yourself afterwards — honestly, because a generous grade is the only way to stay unready.`,
      examples: [
        {
          title: "The 45 minutes, split",
          code: String.raw`parts = [("requirements", 5), ("api and data", 5), ("deep dive", 15), ("scale and trade-offs", 10), ("questions", 10)]
print("total minutes:", sum(m for _, m in parts))
for name, m in parts:
    print(name + ":", m, "min")`,
          expectedOutput: "total minutes: 45\nrequirements: 5 min\napi and data: 5 min\ndeep dive: 15 min\nscale and trade-offs: 10 min\nquestions: 10 min",
        },
      ],
    },
    {
      heading: "The rubric: five criteria, ten points",
      text: `Grade yourself on five criteria, 0 to 2 each. Requirements: did you state the scale and the functional and non-functional requirements before drawing anything. API and data: did the endpoints and the data model match the requirements, with the hard parts named. Scale: did you name the bottleneck and the number that proves it. Trade-offs: did you say what you gave up and why. Communication: did you talk while you drew, and did you check in with the interviewer instead of lecturing.

A pass is 7 out of 10 with no zero. A zero anywhere is a fail even at 8, because a zero means a whole part of the design never happened — a round with no trade-offs is a diagram, not a design.

Write your score down with one line per criterion: what you did well, and the one sentence you would say differently next time. The debrief is the learning; the score is just the record.`,
      examples: [
        {
          title: "Score the round",
          code: String.raw`scores = {"requirements": 2, "api_data": 1, "scale": 2, "tradeoffs": 1, "communication": 2}
total = sum(scores.values())
print("total:", total, "/ 10")
print("passed:", total >= 7 and min(scores.values()) >= 1)`,
          expectedOutput: "total: 8 / 10\npassed: True",
        },
      ],
    },
    {
      heading: "Debrief: what to fix before round 2",
      text: `Most first mocks fail the same two ways: the requirements take too long, or the deep dive never gets deep. If your requirements ran past ten minutes, you were designing in the requirements section — write the numbers, state the scope, move on. If your deep dive stayed at boxes and arrows, pick the hardest component next time and stay there: the matching algorithm, the ordering rule, the ledger invariant.

The other common failure is silence. An interviewer cannot grade thinking they cannot hear, so narrate the decision, not the drawing: say the options, say the pick, say the cost. A wrong answer explained well beats a right answer delivered in silence.

> Why it matters in production: a mock is the only place a design failure is free. Spend the failure here, fix the one thing the rubric names, and round 2 is a different round.`,
      examples: [
        {
          title: "One fix for round 2",
          code: String.raw`weakest = "trade-offs"
print("weakest criterion:", weakest)
print("fix for round 2: name one trade-off per component")`,
          expectedOutput: "weakest criterion: trade-offs\nfix for round 2: name one trade-off per component",
        },
      ],
    },
  ],
  challenge: {
    title: "Grade your mock round",
    prompt: `Implement \`grade_mock(scores)\`: \`scores\` maps the five criteria — requirements, api_data, scale, tradeoffs, communication — to 0, 1 or 2. Return a tuple (total, passed, weakest): total is the sum (out of 10); passed is True when total >= 7 AND no criterion is 0; weakest is the list of criteria with the lowest score, in the order requirements, api_data, scale, tradeoffs, communication. Timebox: run the mock in 45 minutes, then grade it with this function.`,
    starter: String.raw`CRITERIA = ["requirements", "api_data", "scale", "tradeoffs", "communication"]


def grade_mock(scores):
    """Grade a 45-minute mock round.
    Returns (total, passed, weakest): total out of 10,
    passed when total >= 7 and no criterion is 0, weakest
    is the list of lowest-scoring criteria in order."""
    raise NotImplementedError("grade_mock is not implemented yet")
`,
    solution: String.raw`CRITERIA = ["requirements", "api_data", "scale", "tradeoffs", "communication"]


def grade_mock(scores):
    """Grade a 45-minute mock round.
    Returns (total, passed, weakest): total out of 10,
    passed when total >= 7 and no criterion is 0, weakest
    is the list of lowest-scoring criteria in order."""
    total = sum(scores[c] for c in CRITERIA)
    lowest = min(scores[c] for c in CRITERIA)
    weakest = [c for c in CRITERIA if scores[c] == lowest]
    passed = total >= 7 and lowest >= 1
    return (total, passed, weakest)
`,
    tests: String.raw`def test_pass():
    scores = {"requirements": 2, "api_data": 1, "scale": 2, "tradeoffs": 1, "communication": 2}
    assert grade_mock(scores) == (8, True, ["api_data", "tradeoffs"])


def test_exactly_seven_passes():
    scores = {"requirements": 2, "api_data": 1, "scale": 1, "tradeoffs": 1, "communication": 2}
    assert grade_mock(scores) == (7, True, ["api_data", "scale", "tradeoffs"])


def test_zero_fails_despite_total():
    scores = {"requirements": 2, "api_data": 2, "scale": 2, "tradeoffs": 0, "communication": 2}
    total, passed, weakest = grade_mock(scores)
    assert total == 8
    assert passed is False
    assert weakest == ["tradeoffs"]


def test_low_total_fails():
    scores = {"requirements": 1, "api_data": 1, "scale": 1, "tradeoffs": 1, "communication": 1}
    assert grade_mock(scores) == (5, False, ["requirements", "api_data", "scale", "tradeoffs", "communication"])


def test_perfect():
    scores = {c: 2 for c in ["requirements", "api_data", "scale", "tradeoffs", "communication"]}
    assert grade_mock(scores) == (10, True, ["requirements", "api_data", "scale", "tradeoffs", "communication"])


def _run_tests():
    tests = [
        ("pass", test_pass),
        ("exactly seven passes", test_exactly_seven_passes),
        ("zero fails despite total", test_zero_fails_despite_total),
        ("low total fails", test_low_total_fails),
        ("perfect", test_perfect)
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
      "Total is the sum; weakest is every criterion at the minimum score, in the fixed criteria order.",
      "Passed needs both conditions: total >= 7 and the lowest score >= 1.",
      "Minimal fix: total = sum in CRITERIA order; lowest = min; passed = total >= 7 and lowest >= 1.",
    ],
  },
  bugHunt: {
    title: "The rubric that passes a failing round",
    prompt: `A round with a total of exactly 7 was marked as a fail, and the candidate was told to redo a round they had actually passed. The grader below is the suspect — only the pass rule is wrong. Find the bug and fix it.`,
    starter: String.raw`CRITERIA = ["requirements", "api_data", "scale", "tradeoffs", "communication"]


def grade_mock(scores):
    total = sum(scores[c] for c in CRITERIA)
    lowest = min(scores[c] for c in CRITERIA)
    weakest = [c for c in CRITERIA if scores[c] == lowest]
    passed = total > 7 and lowest >= 1
    return (total, passed, weakest)
`,
    solution: String.raw`CRITERIA = ["requirements", "api_data", "scale", "tradeoffs", "communication"]


def grade_mock(scores):
    total = sum(scores[c] for c in CRITERIA)
    lowest = min(scores[c] for c in CRITERIA)
    weakest = [c for c in CRITERIA if scores[c] == lowest]
    passed = total >= 7 and lowest >= 1
    return (total, passed, weakest)
`,
    tests: String.raw`def test_exactly_seven_passes():
    scores = {"requirements": 2, "api_data": 1, "scale": 1, "tradeoffs": 1, "communication": 2}
    assert grade_mock(scores) == (7, True, ["api_data", "scale", "tradeoffs"])


def test_six_still_fails():
    scores = {"requirements": 2, "api_data": 1, "scale": 1, "tradeoffs": 1, "communication": 1}
    total, passed, _ = grade_mock(scores)
    assert total == 6
    assert passed is False


def _run_tests():
    tests = [
        ("exactly seven passes", test_exactly_seven_passes),
        ("six still fails", test_six_still_fails)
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
      "The bug shows at exactly 7 — one above passes, one below fails. What does the comparison do with equality?",
      "A strict greater-than makes 7 a fail, but the rubric says 7 passes.",
      "Minimal fix: passed needs total >= 7, not total > 7.",
    ],
  },
  quiz: [
    {
      question: "How should the 45 minutes be split?",
      options: [
        "Evenly across everything",
        "About 5 requirements, 5 API and data, 15 deep dive, 10 scale and trade-offs, 10 questions",
        "30 minutes on the diagram",
        "All of it on the deep dive",
      ],
      answer: 1,
      explain: "The split protects the trade-offs. A round that spends twenty minutes on the diagram has no time for the part that gets you hired.",
    },
    {
      question: "A round scores 8 out of 10 but has a zero on trade-offs. Pass or fail?",
      options: [
        "Pass — 8 is above 7",
        "Fail — a zero means a whole part of the design never happened",
        "Pass with a warning",
        "It depends on the interviewer",
      ],
      answer: 1,
      explain: "The rubric needs both: total >= 7 and no zero. A round with no trade-offs is a diagram, not a design.",
    },
    {
      question: "What is the most common first-mock failure?",
      options: [
        "Bad handwriting",
        "Requirements running long, or a deep dive that never gets deep — boxes and arrows instead of the hardest component",
        "Choosing the wrong case",
        "Running out of paper",
      ],
      answer: 1,
      explain: "Write the numbers, state the scope, move on — then stay on the hardest component until it is actually designed.",
    },
    {
      question: "Why must you narrate decisions out loud during the round?",
      options: [
        "It fills the silence",
        "An interviewer cannot grade thinking they cannot hear — a wrong answer explained well beats a right answer in silence",
        "It impresses them",
        "It saves time",
      ],
      answer: 1,
      explain: "Say the options, say the pick, say the cost. The reasoning is the answer; the diagram is the record.",
    },
    {
      question: "What is the debrief for?",
      options: [
        "To feel better",
        "To name the one thing the rubric says to fix, so round 2 is a different round",
        "To celebrate the score",
        "To pick a new case",
      ],
      answer: 1,
      explain: "The score is a record; the debrief is the learning. Fix the weakest criterion, not everything at once.",
    },
  ],
};
