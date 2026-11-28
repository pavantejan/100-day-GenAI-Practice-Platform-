import type { DayContent } from "../types";

/**
 * GenAI Interview Day 45 — Timed mock 5: full loop.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday45: DayContent = {
  day: 45,
  phase: 3,
  kind: "content",
  title: "Timed mock 5: full loop",
  concept: "90 minutes, rubric",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the whole loop",
      text: `The interviewer runs the full loop: introduction, concepts, system design, a coding drill, an incident, and your questions — 90 minutes, no breaks, no second takes. That is mock 5, and it is the closest thing to the real interview in this track.

The 90 minutes split six ways: introduction 2, concepts 20, design 25, coding 25, incident 15, questions for the interviewer 3. The rubric is the four mock rubrics combined, weighted the same way: concepts 25 percent, design 25, coding 25, incident 15, introduction and questions 10. A candidate who aces the coding and collapses on the incident still fails, because the loop tests range, not one strength.

Energy management is part of the drill. Ninety minutes of thinking aloud is tiring, and the incident round comes last, when you are most tired — exactly when a real interview puts it. Practise the full loop at full length at least twice before the real call. Short mocks build skills; only the full loop builds stamina.`,
      examples: [
        {
          title: "The 90 minutes, split",
          code: String.raw`parts = {"intro": 2, "concepts": 20, "design": 25, "coding": 25, "incident": 15, "questions": 3}
print(sum(parts.values()), "minutes")`,
          expectedOutput: "90 minutes",
        },
        {
          title: "Four rounds, equal weight",
          code: String.raw`print(25 + 25 + 25 + 15, "percent for the four main rounds")`,
          expectedOutput: "90 percent for the four main rounds",
        },
      ],
    },
    {
      heading: "The follow-ups across the loop",
      text: `The loop's follow-ups test whether your rounds connect. The design round asks about the system you described in the introduction — "you built a RAG concierge; design its retrieval layer at 10x scale" — so the introduction is not a formality, it is the source of the hardest questions. If you mention a system in the intro, be ready to design it.

The incident round often reuses the design: "your design from twenty minutes ago is now hallucinating — what do you do?" Candidates who treated each round as separate freeze here. The loop rewards one coherent story: the same system, introduced, designed, coded, and then rescued when it breaks.

Between rounds, reset in ten seconds: breathe, sit up, and answer the new question fresh. Carrying a bad coding round into the incident round is how a 70 becomes a 50. The interviewer grades each round on its own; so should you.`,
      examples: [
        {
          title: "Two full loops before the real call",
          code: String.raw`print(2 * 90, "minutes of full-loop practice")`,
          expectedOutput: "180 minutes of full-loop practice",
        },
      ],
    },
    {
      heading: "The wrong ways to run the full loop",
      text: `The common wrong answers are about stamina and connection. "I will practise each round separately and assemble them on the day" — the assembly is the hard part, and it only exists in the full loop. "I will spend extra time on my strongest round" — the rubric weights all four, and stealing time from the incident to polish the design loses more than it gains. "I will skip the questions for the interviewer to save energy" — those three minutes are 10 percent of the rubric and the last impression the interviewer takes away.

Another trap: treating the introduction as small talk. Two minutes, no notes, real resume, two systems, direction — it sets every question that follows. A vague introduction produces vague follow-ups, and vague follow-ups are harder to answer well than specific ones.

> Why it matters in production: the full loop is the job. An engineer who can explain, design, code and rescue the same system is the engineer a team wants on call with it.`,
      examples: [
        {
          title: "Reset between rounds",
          code: String.raw`print("breathe, sit up, fresh answer")`,
          expectedOutput: "breathe, sit up, fresh answer",
        },
      ],
    },
  ],
  challenge: {
    title: "Weighted score for the full loop",
    prompt: `Implement \`loop_score(scores, weights)\`. \`scores\` maps round names to 0-100 scores and \`weights\` maps the same names to rubric weights. Return the weighted average, rounded to one decimal. Missing rounds score 0 — a skipped round is not a free round.

TIMEBOX: 90 minutes for the whole mock; this drill is 10 minutes of it. Self-grade: the weighted average with a skipped round counted as 0 is a pass; an unweighted average is a fail.`,
    starter: String.raw`def loop_score(scores, weights):
    """Return the weighted average of scores, rounded to 1 decimal.
    Rounds missing from scores count as 0."""
    raise NotImplementedError("loop_score is not implemented yet")
`,
    solution: String.raw`def loop_score(scores, weights):
    """Return the weighted average of scores, rounded to 1 decimal.
    Rounds missing from scores count as 0."""
    total_weight = sum(weights.values())
    if total_weight == 0:
        return 0.0
    total = sum(scores.get(name, 0) * w for name, w in weights.items())
    return round(total / total_weight, 1)
`,
    tests: String.raw`def test_equal_weights():
    assert loop_score({"a": 80, "b": 60}, {"a": 1, "b": 1}) == 70.0


def test_weighted():
    assert loop_score({"concepts": 80, "design": 60}, {"concepts": 3, "design": 1}) == 75.0


def test_missing_round_scores_zero():
    assert loop_score({"concepts": 80}, {"concepts": 1, "design": 1}) == 40.0


def test_all_perfect():
    assert loop_score({"a": 100, "b": 100}, {"a": 2, "b": 3}) == 100.0


def test_rounding():
    assert loop_score({"a": 80, "b": 81}, {"a": 1, "b": 2}) == 80.7


def _run_tests():
    tests = [
        ("equal weights", test_equal_weights),
        ("weighted", test_weighted),
        ("missing round scores zero", test_missing_round_scores_zero),
        ("all perfect", test_all_perfect),
        ("rounding to one decimal", test_rounding)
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
      "Multiply each score by its weight, add them up, and divide by the total weight.",
      "A round missing from scores still has a weight — use scores.get(name, 0).",
      "Minimal fix: total = sum(scores.get(name, 0) * w for name, w in weights.items()); return round(total / sum(weights.values()), 1), guarding a zero total weight.",
    ],
  },
  bugHunt: {
    title: "The loop score that ignores the weights",
    prompt: `This loop scorer is used to grade mock 5, but a candidate who aces the small rounds and fails the big one still passes. The tests below pin down the behaviour. Find the bug and fix it — the average is wrong.`,
    starter: String.raw`def loop_score(scores, weights):
    if not scores:
        return 0.0
    return round(sum(scores.values()) / len(scores), 1)
`,
    solution: String.raw`def loop_score(scores, weights):
    total_weight = sum(weights.values())
    if total_weight == 0:
        return 0.0
    total = sum(scores.get(name, 0) * w for name, w in weights.items())
    return round(total / total_weight, 1)
`,
    tests: String.raw`def test_weighted():
    assert loop_score({"concepts": 80, "design": 60}, {"concepts": 3, "design": 1}) == 75.0


def test_missing_round_scores_zero():
    assert loop_score({"concepts": 80}, {"concepts": 1, "design": 1}) == 40.0


def test_equal_weights():
    assert loop_score({"a": 80, "b": 60}, {"a": 1, "b": 1}) == 70.0


def _run_tests():
    tests = [
        ("weighted", test_weighted),
        ("missing round scores zero", test_missing_round_scores_zero),
        ("equal weights", test_equal_weights)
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
      "With weights 3 and 1, a score of 80 and 60 should average to 75, not 70. What average is the buggy code computing?",
      "The buggy code ignores weights entirely — and it ignores rounds missing from scores.",
      "Minimal fix: weight each score by its rubric weight, count missing rounds as 0, and divide by the total weight.",
    ],
  },
  quiz: [
    {
      question: "How does the 90 minutes of mock 5 split?",
      options: [
        "Intro 2, concepts 20, design 25, coding 25, incident 15, questions 3",
        "Six rounds of 15 minutes each",
        "Concepts 45, coding 45",
        "Design 60, incident 30",
      ],
      answer: 0,
      explain: "Introduction 2, concepts 20, design 25, coding 25, incident 15, questions for the interviewer 3.",
    },
    {
      question: "A candidate aces coding and collapses on the incident. Why does that fail the loop?",
      options: [
        "Coding is the only round that matters",
        "The loop tests range: concepts, design, coding and incident are weighted, so one strength cannot carry it",
        "The incident is not graded",
        "The interviewer only remembers the last round",
      ],
      answer: 1,
      explain: "The rubric weights all four main rounds. One strength cannot carry a loop that tests range.",
    },
    {
      question: "Why does the design round ask about the system from your introduction?",
      options: [
        "To catch you out",
        "The introduction is the source of the hardest questions — if you mention a system, be ready to design it",
        "Interviewers run out of questions",
        "It is a coincidence",
      ],
      answer: 1,
      explain: "The rounds connect. The system you introduce is the system you will be asked to design, scale and rescue.",
    },
    {
      question: "How should you handle a bad coding round before the incident round?",
      options: [
        "Carry the frustration in — it shows honesty",
        "Reset in ten seconds: breathe, sit up, answer fresh, because each round is graded on its own",
        "Apologise for the coding round at length",
        "Ask to redo the coding round",
      ],
      answer: 1,
      explain: "Carrying a bad round forward turns a 70 into a 50. The interviewer grades each round on its own; so should you.",
    },
    {
      question: "Why practise the full 90-minute loop, not just separate rounds?",
      options: [
        "Separate rounds are not graded",
        "Short mocks build skills; only the full loop builds stamina, and the incident comes when you are most tired",
        "The full loop is easier",
        "Interviewers prefer long mocks",
      ],
      answer: 1,
      explain: "Ninety minutes of thinking aloud is tiring, and the incident round lands last. Only full-length practice builds that stamina.",
    },
  ],
};
