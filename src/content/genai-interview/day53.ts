import type { DayContent } from "../types";

/**
 * GenAI Interview Day 53 — Reviewing your own mock recordings.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday53: DayContent = {
  day: 53,
  phase: 3,
  kind: "content",
  title: "Reviewing your own mock recordings",
  concept: "Self-grade, honestly",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the recording",
      text: `You finish a mock, and the recording is sitting there. Watching yourself is uncomfortable, and that discomfort is the point — the recording shows what the interviewer saw, not what you felt.

Watch it once, end to end, with the rubric in hand and a pen. Score each answer the moment it ends, before the next one starts. Write down three things per answer: the example you gave, the trade-off you named, and the seconds it ran over or under. If the example cell is blank, the answer is capped; if the trade-off cell is blank, the same. The recording does not lie about either.

Then watch the stalls. Every "um", every ten-second silence, every sentence that restarted three times — mark them. They are not personality; they are rehearsal gaps, and each one has a fix: a prepared stall phrase, a planned structure, a shorter answer.`,
      examples: [
        {
          title: "Three things per answer",
          code: String.raw`notes = ["example", "trade-off", "seconds over or under"]
print(len(notes), "notes per answer")`,
          expectedOutput: "3 notes per answer",
        },
        {
          title: "First sentence holds the idea",
          code: String.raw`print("answer starts with the idea, not a preamble")`,
          expectedOutput: "answer starts with the idea, not a preamble",
        },
      ],
    },
    {
      heading: "The follow-ups the recording answers",
      text: `The recording answers questions your memory cannot. "Did I actually answer the question, or did I answer a different one?" — rewind and check: the first sentence of your answer should contain the idea, not a preamble. "How long did I spend on the introduction?" — the timer on the recording says, and two minutes is two minutes, not the four it felt like.

It also shows the body. Are you looking at the camera or at your notes? Are your hands still or fidgeting? Interviewers read confidence from the picture as much as from the words, and the recording is the only place you can see the picture.

Score the recording a second time, a day later, and compare the two score sheets. The gap between them is your grading bias: first-pass scores are usually generous, second-pass scores are usually honest. The second pass is the one to trust.`,
      examples: [
        {
          title: "Two passes, two scores",
          code: String.raw`print("first pass: generous. second pass: honest.")`,
          expectedOutput: "first pass: generous. second pass: honest.",
        },
      ],
    },
    {
      heading: "The wrong ways to review a recording",
      text: `The common wrong answers are about avoidance. "I will not watch it — I know how it went" — you know how it felt, and feeling is the least reliable record there is. "I will watch only the good parts" — the good parts need no fixing; the weak answers are the whole point of the exercise. "I will grade it once, right after, while I am tired" — first-pass grading is generous grading, and a generous grade hides the work.

Another trap: fixing the performance instead of the content. A smoother delivery of a wrong answer is still a wrong answer. Fix the content first — the missing example, the unnamed trade-off, the unmeasured result — and the delivery follows, because a structured answer is easier to say than a rambling one.

> Why it matters in production: this is the same discipline as reviewing a post-mortem or a code review. The record — the recording, the log, the diff — is the evidence. Judge the evidence, not the memory.`,
      examples: [
        {
          title: "Fix content before delivery",
          code: String.raw`print("a smooth wrong answer is still wrong")`,
          expectedOutput: "a smooth wrong answer is still wrong",
        },
      ],
    },
  ],
  challenge: {
    title: "Find the weakest topic in the scores",
    prompt: `Implement \`weakest_topic(scores)\`. \`scores\` maps topic names to 0-100 scores. Return the name of the lowest-scoring topic; ties go to the first topic in insertion order. An empty mapping returns "".

TIMEBOX: 10 minutes. Self-grade: the weakest topic is the one the next week of study goes to — getting it wrong wastes the week.`,
    starter: String.raw`def weakest_topic(scores):
    """Return the lowest-scoring topic name, first on ties.
    Empty scores gives ""."""
    raise NotImplementedError("weakest_topic is not implemented yet")
`,
    solution: String.raw`def weakest_topic(scores):
    """Return the lowest-scoring topic name, first on ties.
    Empty scores gives ""."""
    if not scores:
        return ""
    return min(scores, key=lambda name: scores[name])
`,
    tests: String.raw`def test_lowest():
    assert weakest_topic({"rag": 80, "agents": 55, "evals": 70}) == "agents"


def test_tie_goes_to_first():
    assert weakest_topic({"rag": 60, "agents": 60, "evals": 70}) == "rag"


def test_single_topic():
    assert weakest_topic({"rag": 90}) == "rag"


def test_empty():
    assert weakest_topic({}) == ""


def _run_tests():
    tests = [
        ("lowest wins", test_lowest),
        ("tie goes to first", test_tie_goes_to_first),
        ("single topic", test_single_topic),
        ("empty mapping", test_empty)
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
      "You need the name with the smallest score, not the smallest score itself.",
      "min with a key function picks the lowest-scoring name, and keeps the first on ties.",
      "Minimal fix: if not scores return ''; return min(scores, key=lambda name: scores[name]).",
    ],
  },
  bugHunt: {
    title: "The review that studies the strongest topic",
    prompt: `This scorer picks the topic to revisit, but the study week keeps going to the strongest topic instead of the weakest. The tests below pin down the behaviour. Find the bug and fix it — only the direction is wrong.`,
    starter: String.raw`def weakest_topic(scores):
    if not scores:
        return ""
    return max(scores, key=lambda name: scores[name])
`,
    solution: String.raw`def weakest_topic(scores):
    if not scores:
        return ""
    return min(scores, key=lambda name: scores[name])
`,
    tests: String.raw`def test_lowest():
    assert weakest_topic({"rag": 80, "agents": 55, "evals": 70}) == "agents"


def test_single_topic():
    assert weakest_topic({"rag": 90}) == "rag"


def test_empty():
    assert weakest_topic({}) == ""


def _run_tests():
    tests = [
        ("lowest wins", test_lowest),
        ("single topic", test_single_topic),
        ("empty mapping", test_empty)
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
      "With scores 80, 55 and 70, which topic should be revisited — and which does max pick?",
      "The function should return the minimum, not the maximum.",
      "Minimal fix: use min instead of max.",
    ],
  },
  quiz: [
    {
      question: "How should you watch a mock recording?",
      options: [
        "Only the good parts",
        "Once, end to end, rubric in hand, scoring each answer as it ends",
        "At double speed, to save time",
        "Not at all — you know how it went",
      ],
      answer: 1,
      explain: "Watch it end to end with the rubric, scoring each answer as it ends. The recording shows what the interviewer saw, not what you felt.",
    },
    {
      question: "What three things do you write down per answer?",
      options: [
        "The question, the time, the interviewer",
        "The example you gave, the trade-off you named, and the seconds over or under",
        "Your feelings, your confidence, your energy",
        "The words you stumbled on",
      ],
      answer: 1,
      explain: "Example, trade-off, timing. Blank example or trade-off cells cap the score — the recording does not lie about either.",
    },
    {
      question: "Why score the recording a second time, a day later?",
      options: [
        "To waste time",
        "First-pass scores are generous; second-pass scores are honest, and the gap is your grading bias",
        "The rubric changes overnight",
        "Interviewers require two scores",
      ],
      answer: 1,
      explain: "First-pass grading is generous grading. The second pass, a day later, is the one to trust.",
    },
    {
      question: "What should you fix first after watching a recording?",
      options: [
        "Your delivery and hand gestures",
        "The content — the missing example, the unnamed trade-off, the unmeasured result",
        "Your camera angle",
        "Your background",
      ],
      answer: 1,
      explain: "A smoother delivery of a wrong answer is still a wrong answer. Fix content first; delivery follows structure.",
    },
    {
      question: "What does a ten-second silence on the recording tell you?",
      options: [
        "Nothing — silence is normal",
        "It is a rehearsal gap with a fix: a prepared stall phrase or a planned structure",
        "The interviewer was rude",
        "The question was unfair",
      ],
      answer: 1,
      explain: "Stalls, restarts and long silences are rehearsal gaps, not personality. Each one has a fix.",
    },
  ],
};
