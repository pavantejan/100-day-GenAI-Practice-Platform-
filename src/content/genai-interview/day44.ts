import type { DayContent } from "../types";

/**
 * GenAI Interview Day 44 — Timed mock 4: incident scenario.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday44: DayContent = {
  day: 44,
  phase: 3,
  kind: "content",
  title: "Timed mock 4: incident scenario",
  concept: "30 minutes, rubric",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the incident",
      text: `The interviewer asks: "Hallucination rate doubled overnight. You are on call. Walk me through the first 30 minutes." That is mock 4: an incident scenario, 30 minutes, no code, just triage.

The 30 minutes split three ways: detect and scope (10 minutes), contain (10), and fix plus prevent (10). The rubric scores four things: a structured triage — what changed, who is affected, how bad (35 percent), containment before root cause (25), a fix with evidence it worked (25), and prevention so it cannot recur (15). Jumping straight to a fix scores at most 65, because triage and containment are 60 percent of the round.

Start with the three triage questions, in order: what changed — a model swap, a prompt change, a new data load, a config edit; who is affected — which users, which queries, what share of traffic; how bad — the hallucination rate before and after, measured, not felt. "Doubled" is a claim; the eval dashboard is the evidence. If you cannot measure it, you cannot scope it.`,
      examples: [
        {
          title: "Hallucination rate doubled",
          code: String.raw`before = 6
after = 12
print("increase:", after - before, "points, x", after // before)`,
          expectedOutput: "increase: 6 points, x 2",
        },
        {
          title: "Share of traffic affected",
          code: String.raw`affected = 250
total = 1000
print(affected / total * 100, "percent of traffic")`,
          expectedOutput: "25.0 percent of traffic",
        },
      ],
    },
    {
      heading: "Contain first, fix second",
      text: `Containment comes before root cause, and interviewers watch for that ordering. While the cause is unknown, stop the bleeding: roll back the last change, route traffic to the previous model, disable the suspect feature flag, or cap the affected query type. A rollback is not an admission of defeat; it is the fastest containment there is, and it buys the time to investigate properly.

Then the fix, with evidence. "We reverted the prompt change and the hallucination rate fell from 12 percent back to 6 percent on the eval set" is a fix. "We think it was the prompt" is not. The evidence is always a before-and-after number on the same eval, not a feeling that answers look better now.

Prevention closes the round: the eval gate that should have caught the change before it shipped, the canary that should have limited the blast radius, the alert that should have fired when the rate moved. An incident with no prevention action will recur, and the interviewer knows it.`,
      examples: [
        {
          title: "Rollback buys time",
          code: String.raw`print("contain first, root cause second")`,
          expectedOutput: "contain first, root cause second",
        },
      ],
    },
    {
      heading: "The wrong ways to handle an incident",
      text: `The common wrong answers are about order and evidence. "I would immediately retrain the model" — retraining is the slowest, most expensive fix available, and it starts before anyone knows what changed. "I would add more guardrails" — guardrails are prevention, not containment, and they do not stop the bleeding tonight. "I would check the logs" — which logs, looking for what? A triage without a hypothesis is just reading.

Another trap: blaming the model. "The model got worse" is almost never the cause of an overnight change; the model did not change overnight, something around it did — the prompt, the data, the retrieval, the config. Start with what changed in your system, not with what changed in the provider's.

> Why it matters in production: this is the incident drill shape from Phase 2, days 21 to 28. Detect, triage, contain, fix with evidence, prevent — the same five steps, whether the incident is a hallucination spike or a cost blow-up.`,
      examples: [
        {
          title: "Before and after, same eval",
          code: String.raw`before = 6
after = 6
print("fixed:", before == after)`,
          expectedOutput: "fixed: True",
        },
      ],
    },
  ],
  challenge: {
    title: "Triage severity from impact and urgency",
    prompt: `Implement \`triage_severity(impact, urgency)\`. Both are scored 1 to 5. The combined score is impact + urgency: 9 or more is "P1", 7 or 8 is "P2", 5 or 6 is "P3", anything lower is "P4". Triage decides what gets contained first.

TIMEBOX: 30 minutes for the whole mock; this drill is 10 minutes of it. Self-grade: correct severities on the boundary cases is a pass; a P1 scored as a P2 is a fail — in a real incident that delay costs users.`,
    starter: String.raw`def triage_severity(impact, urgency):
    """Return "P1", "P2", "P3" or "P4" from impact + urgency.
    9+ is P1, 7-8 is P2, 5-6 is P3, below 5 is P4."""
    raise NotImplementedError("triage_severity is not implemented yet")
`,
    solution: String.raw`def triage_severity(impact, urgency):
    """Return "P1", "P2", "P3" or "P4" from impact + urgency.
    9+ is P1, 7-8 is P2, 5-6 is P3, below 5 is P4."""
    score = impact + urgency
    if score >= 9:
        return "P1"
    if score >= 7:
        return "P2"
    if score >= 5:
        return "P3"
    return "P4"
`,
    tests: String.raw`def test_p1():
    assert triage_severity(5, 5) == "P1"
    assert triage_severity(5, 4) == "P1"


def test_p2():
    assert triage_severity(4, 4) == "P2"
    assert triage_severity(5, 2) == "P2"


def test_p3():
    assert triage_severity(3, 3) == "P3"
    assert triage_severity(4, 1) == "P3"


def test_p4():
    assert triage_severity(2, 2) == "P4"
    assert triage_severity(1, 1) == "P4"


def test_boundary_8_is_p2_not_p1():
    assert triage_severity(4, 4) == "P2"


def _run_tests():
    tests = [
        ("P1 cases", test_p1),
        ("P2 cases", test_p2),
        ("P3 cases", test_p3),
        ("P4 cases", test_p4),
        ("boundary 8 is P2", test_boundary_8_is_p2_not_p1)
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
      "Add impact and urgency first, then compare the total against the thresholds from the top down.",
      "Check the highest threshold first: 9 or more is P1, then 7, then 5.",
      "Minimal fix: score = impact + urgency; if score >= 9 return P1; if score >= 7 return P2; if score >= 5 return P3; else P4.",
    ],
  },
  bugHunt: {
    title: "The triage that downgrades P1s",
    prompt: `This triage function is used on call, but P1 incidents keep getting scored as P2 and contained late. The tests below pin down the behaviour. Find the bug and fix it — only one threshold is wrong.`,
    starter: String.raw`def triage_severity(impact, urgency):
    score = impact + urgency
    if score >= 10:
        return "P1"
    if score >= 7:
        return "P2"
    if score >= 5:
        return "P3"
    return "P4"
`,
    solution: String.raw`def triage_severity(impact, urgency):
    score = impact + urgency
    if score >= 9:
        return "P1"
    if score >= 7:
        return "P2"
    if score >= 5:
        return "P3"
    return "P4"
`,
    tests: String.raw`def test_nine_is_p1():
    assert triage_severity(5, 4) == "P1"


def test_ten_is_p1():
    assert triage_severity(5, 5) == "P1"


def test_eight_is_p2():
    assert triage_severity(4, 4) == "P2"


def _run_tests():
    tests = [
        ("9 is P1", test_nine_is_p1),
        ("10 is P1", test_ten_is_p1),
        ("8 is P2", test_eight_is_p2)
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
      "A score of 9 should be P1. What does the buggy code return for 9?",
      "One threshold is one too high. The spec says 9 or more is P1.",
      "Minimal fix: change the P1 threshold from 10 to 9.",
    ],
  },
  quiz: [
    {
      question: "How does the 30 minutes of mock 4 split?",
      options: [
        "Detect and scope 10, contain 10, fix and prevent 10",
        "Fix 30, no triage",
        "Detect 5, fix 25",
        "Contain 30",
      ],
      answer: 0,
      explain: "Detect and scope 10 minutes, contain 10, fix plus prevent 10.",
    },
    {
      question: "What are the three triage questions, in order?",
      options: [
        "What changed, who is affected, how bad",
        "Who is to blame, how much will it cost, when will it end",
        "What is the fix, who fixes it, how long will it take",
        "Which logs, which dashboard, which alert",
      ],
      answer: 0,
      explain: "What changed, who is affected, how bad — measured, not felt.",
    },
    {
      question: "Why does containment come before root cause?",
      options: [
        "Root cause is not graded",
        "Containment stops the bleeding while the cause is still unknown, and buys time to investigate",
        "Containment is easier to explain",
        "Root cause takes too long to say",
      ],
      answer: 1,
      explain: "While the cause is unknown, a rollback or a feature-flag flip stops the damage. Investigating first leaves users exposed.",
    },
    {
      question: "What counts as evidence that a fix worked?",
      options: [
        "Answers look better now",
        "A before-and-after number on the same eval",
        "The team agrees it is fixed",
        "No new complaints for an hour",
      ],
      answer: 1,
      explain: "Evidence is a before-and-after number on the same eval set — for example the hallucination rate back from 12 percent to 6 percent.",
    },
    {
      question: "Hallucination rate doubled overnight. What is almost never the cause?",
      options: [
        "A prompt change",
        "A new data load",
        "The model itself getting worse overnight",
        "A config edit",
      ],
      answer: 2,
      explain: "The model did not change overnight; something around it did. Start with what changed in your system — prompt, data, retrieval, config.",
    },
  ],
};
