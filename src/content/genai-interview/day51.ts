import type { DayContent } from "../types";

/**
 * GenAI Interview Day 51 — Handling I don't know and thinking aloud.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday51: DayContent = {
  day: 51,
  phase: 3,
  kind: "content",
  title: "Handling I don't know and thinking aloud",
  concept: "The graceful stall",
  minutes: 80,
  sections: [
    {
      heading: "The question you cannot answer",
      text: `The interviewer asks something you do not know. The silence lasts two seconds, then five. That silence is the test — not the question.

The graceful stall has four beats, and they take about fifteen seconds: admit it plainly ("I don't know that one"), say what you do know that is nearest to it, reason out loud about how you would find out, and offer to come back to it. "I don't know the exact ColBERT scoring formula. I know it is late interaction — token-level vectors scored with MaxSim — and I would check the paper's scoring section and verify it against a small example." That answer scores, because it shows judgement, honesty, and a method.

Bluffing is the alternative, and it fails twice: first when the follow-up exposes it, and second when the interviewer stops trusting everything else you said. One bluff poisons the round. One honest "I don't know" does not.`,
      examples: [
        {
          title: "The stall is fifteen seconds",
          code: String.raw`print(15, "seconds: admit, nearest knowledge, method, offer")`,
          expectedOutput: "15 seconds: admit, nearest knowledge, method, offer",
        },
        {
          title: "One bluff poisons the round",
          code: String.raw`print("honest gap: fine. bluff: trust gone.")`,
          expectedOutput: "honest gap: fine. bluff: trust gone.",
        },
      ],
    },
    {
      heading: "Thinking aloud is a skill, not a habit",
      text: `Thinking aloud means narrating the reasoning, not the confusion. "The query has three parts, so I will handle the retrieval part first" is thinking aloud. "Um, let me think, um" is not — it is the sound of a candidate who has not practised speaking while thinking.

Practise the narration on easy problems first. Solve a chunker out loud, naming each step before you write it. Then solve a design question out loud, naming the requirements before the boxes. The narration becomes automatic, and when a hard question lands, the narration carries you through the stall instead of the silence carrying you.

Three stall phrases, ready to use: "I don't know that directly — the nearest thing I know is..." for a knowledge gap; "Let me think through it out loud" for a problem to work through; "My first guess would be X, and I would verify it by Y" for a question with a checkable answer. Rehearse them until they come out without thinking.`,
      examples: [
        {
          title: "Three stall phrases",
          code: String.raw`phrases = ["I don't know that directly", "Let me think through it out loud", "My first guess would be"]
print(len(phrases), "phrases ready")`,
          expectedOutput: "3 phrases ready",
        },
      ],
    },
    {
      heading: "The wrong ways to stall",
      text: `The common wrong answers are about the silence. "I will stay silent until the answer comes" — silence reads as panic, and after ten seconds the interviewer moves on having learned nothing. "I will guess confidently and hope" — a confident wrong answer is worse than an honest gap, because the follow-up will expose it and the trust is gone. "I will change the subject to something I know" — the interviewer notices the swerve immediately, and the question stays unanswered.

Another trap: the over-long stall. Fifteen seconds of graceful stalling is a skill; sixty seconds of "let me think" is a filibuster. If the reasoning is not producing an answer, say so: "I am not going to get there from first principles in the time we have — here is how I would find out after the call." That sentence ends the stall with dignity, and the interviewer moves on with a good impression.

> Why it matters in production: the graceful stall is the same skill as an incident update. "We don't know the cause yet, here is what we have ruled out, here is what we check next" is how senior engineers talk under pressure — in interviews and on call.`,
      examples: [
        {
          title: "Sixty seconds is a filibuster",
          code: String.raw`print(60, "seconds of 'let me think' is too long")`,
          expectedOutput: "60 seconds of 'let me think' is too long",
        },
      ],
    },
  ],
  challenge: {
    title: "Classify a stall by confidence",
    prompt: `Implement \`stall_class(confidence)\`. Confidence is 0 to 100. At 70 or above, answer directly ("answer"). From 40 to 69, think aloud and work through it ("partial"). Below 40, stall gracefully ("unknown"). Return the category string.

TIMEBOX: 10 minutes. Self-grade: 70 is "answer", 69 is "partial", 40 is "partial", 39 is "unknown" — the boundaries are the test.`,
    starter: String.raw`def stall_class(confidence):
    """Return "answer" for confidence >= 70, "partial" for 40-69,
    and "unknown" below 40."""
    raise NotImplementedError("stall_class is not implemented yet")
`,
    solution: String.raw`def stall_class(confidence):
    """Return "answer" for confidence >= 70, "partial" for 40-69,
    and "unknown" below 40."""
    if confidence >= 70:
        return "answer"
    if confidence >= 40:
        return "partial"
    return "unknown"
`,
    tests: String.raw`def test_answer():
    assert stall_class(70) == "answer"
    assert stall_class(100) == "answer"


def test_partial():
    assert stall_class(69) == "partial"
    assert stall_class(40) == "partial"


def test_unknown():
    assert stall_class(39) == "unknown"
    assert stall_class(0) == "unknown"


def _run_tests():
    tests = [
        ("answer range", test_answer),
        ("partial range", test_partial),
        ("unknown range", test_unknown)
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
      "Check the highest threshold first: 70 or above is 'answer'.",
      "Then 40 or above is 'partial'. Anything lower is 'unknown'.",
      "Minimal fix: if confidence >= 70 return 'answer'; if confidence >= 40 return 'partial'; return 'unknown'.",
    ],
  },
  bugHunt: {
    title: "The stall that answers too early",
    prompt: `This classifier decides whether to answer directly or stall, but candidates keep answering questions they only half-know. The tests below pin down the behaviour. Find the bug and fix it — one threshold is wrong.`,
    starter: String.raw`def stall_class(confidence):
    if confidence >= 60:
        return "answer"
    if confidence >= 40:
        return "partial"
    return "unknown"
`,
    solution: String.raw`def stall_class(confidence):
    if confidence >= 70:
        return "answer"
    if confidence >= 40:
        return "partial"
    return "unknown"
`,
    tests: String.raw`def test_69_is_partial():
    assert stall_class(69) == "partial"


def test_70_is_answer():
    assert stall_class(70) == "answer"


def test_39_is_unknown():
    assert stall_class(39) == "unknown"


def _run_tests():
    tests = [
        ("69 is partial", test_69_is_partial),
        ("70 is answer", test_70_is_answer),
        ("39 is unknown", test_39_is_unknown)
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
      "A confidence of 69 should be 'partial'. What does the buggy code return for 69?",
      "One threshold is ten too low. The spec says 70 or above answers directly.",
      "Minimal fix: change the answer threshold from 60 to 70.",
    ],
  },
  quiz: [
    {
      question: "What are the four beats of a graceful stall?",
      options: [
        "Silence, guess, hope, move on",
        "Admit it plainly, say the nearest thing you know, reason out loud about how you would find out, offer to come back",
        "Change the subject, bluff, apologise, leave",
        "Ask for a hint, wait, guess, repeat",
      ],
      answer: 1,
      explain: "Admit, nearest knowledge, method, offer — about fifteen seconds, and the answer scores on judgement and honesty.",
    },
    {
      question: "Why is bluffing worse than an honest 'I don't know'?",
      options: [
        "It wastes time",
        "The follow-up exposes it, and one bluff makes the interviewer distrust everything else you said",
        "It is slower",
        "Interviewers expect bluffing",
      ],
      answer: 1,
      explain: "One bluff poisons the round. One honest gap does not.",
    },
    {
      question: "What is thinking aloud, properly done?",
      options: [
        "Saying 'um' while you think",
        "Narrating the reasoning — the steps and the plan — not the confusion",
        "Talking continuously without pausing",
        "Repeating the question back",
      ],
      answer: 1,
      explain: "Thinking aloud is narrating the reasoning. Practise it on easy problems so it is automatic on hard ones.",
    },
    {
      question: "How long should a graceful stall last?",
      options: [
        "As long as it takes",
        "About fifteen seconds",
        "Sixty seconds",
        "Two minutes",
      ],
      answer: 1,
      explain: "Fifteen seconds is a skill; sixty seconds of 'let me think' is a filibuster. If the reasoning is not producing an answer, say so and move on.",
    },
    {
      question: "What is the best stall phrase for a question with a checkable answer?",
      options: [
        "'I have no idea'",
        "'My first guess would be X, and I would verify it by Y'",
        "'Let me change the subject'",
        "'That is not my area'",
      ],
      answer: 1,
      explain: "A guess plus a verification method shows judgement. A bare guess shows only confidence.",
    },
  ],
};
