import type { DayContent } from "../types";

/**
 * GenAI Interview Day 47 — STAR bank: ambiguity, trade-offs, failure.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday47: DayContent = {
  day: 47,
  phase: 3,
  kind: "content",
  title: "STAR bank: ambiguity, trade-offs, failure",
  concept: "Stories with a lesson",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the lesson",
      text: `The interviewer asks: "Tell me about a time you failed." That is the hardest STAR question, because the result is a bad one — and that is exactly why it is asked.

A failure story has the same four beats, plus a fifth: the lesson. Situation, task, action, result — and then what changed because of it. "I shipped a retrieval change without an eval gate; hallucination reports rose; I rolled it back, added the gate, and no un-gated change has shipped since." The result is honest — the failure happened — and the lesson is the point: the failure changed how you work.

Ambiguity and trade-off stories work the same way. Ambiguity: the requirements were unclear, so you named the assumption, shipped the smallest version, and let real use correct it. Trade-off: two good options, one cost, and the reason you picked the one you did — latency against cost, accuracy against speed — stated plainly, with the number that decided it.`,
      examples: [
        {
          title: "A failure story needs five beats",
          code: String.raw`beats = ["situation", "task", "action", "result", "lesson"]
print(len(beats), "beats")`,
          expectedOutput: "5 beats",
        },
        {
          title: "A trade-off has a cost",
          code: String.raw`print("smaller model: half the latency, 3 points of accuracy")`,
          expectedOutput: "smaller model: half the latency, 3 points of accuracy",
        },
      ],
    },
    {
      heading: "The follow-ups that test the lesson",
      text: `A failure story invites one follow-up above all: "What would you do differently?" The answer must be specific and already true: "I would add the eval gate before the change, not after — and that is what I do now." A lesson that is only a sentence is not a lesson; a lesson that changed your process is.

The trade-off follow-up is "what did you give up?" Every real trade-off has a cost, and the interviewer is checking that you know what it was. "We picked the smaller model and gave up 3 points of accuracy for half the latency" is an answer. "There were no downsides" is not — it means the trade-off was never real, or never understood.

The ambiguity follow-up is "how did you decide with so little information?" The answer is the mechanism: the assumption you wrote down, the smallest test you ran, the person you asked. "I guessed" is the only wrong answer; a named assumption plus a cheap test is a method.`,
      examples: [
        {
          title: "Ambiguity needs a named assumption",
          code: String.raw`print("assumption written down, smallest test run")`,
          expectedOutput: "assumption written down, smallest test run",
        },
      ],
    },
    {
      heading: "The wrong ways to tell a failure story",
      text: `The common wrong answers are about honesty. "I will pick a failure that was really a success" — the disguised-strength failure ("I worked too hard") is the oldest trick in interviewing, and interviewers spot it in the first sentence. "I will blame the circumstances" — a failure with no personal action in it is not a story about you, and it teaches nothing. "I will keep the lesson vague" — "I learned a lot" is not a lesson; a lesson names the process that changed.

Another trap: the failure with no result at all. Even a failure story needs a result beat — what happened, measured — before the lesson. Without it, the interviewer cannot tell whether the failure mattered, and the lesson floats free of any evidence.

> Why it matters in production: the teams that learn from failure are the teams that write post-mortems. A candidate who can name a failure, own their part, and show the changed process is a candidate a team trusts on call.`,
      examples: [
        {
          title: "The lesson must change the process",
          code: String.raw`print("eval gate before the change, not after")`,
          expectedOutput: "eval gate before the change, not after",
        },
      ],
    },
  ],
  challenge: {
    title: "Does a failure story carry a real lesson?",
    prompt: `Implement \`has_lesson(story)\`. A failure story is only usable when its "lesson" is present, non-blank, and at least 20 characters long — a real lesson takes a sentence, not a phrase. Return True only when all three hold.

TIMEBOX: 10 minutes. Self-grade: a story with a one-word lesson is not usable, however good the failure itself is.`,
    starter: String.raw`def has_lesson(story):
    """Return True only when story["lesson"] is present, non-blank,
    and at least 20 characters long."""
    raise NotImplementedError("has_lesson is not implemented yet")
`,
    solution: String.raw`def has_lesson(story):
    """Return True only when story["lesson"] is present, non-blank,
    and at least 20 characters long."""
    lesson = story.get("lesson", "")
    return bool(lesson.strip()) and len(lesson.strip()) >= 20
`,
    tests: String.raw`def test_real_lesson():
    story = {"lesson": "I added the eval gate before the change, not after."}
    assert has_lesson(story) is True


def test_missing_lesson():
    assert has_lesson({}) is False


def test_blank_lesson():
    assert has_lesson({"lesson": "   "}) is False


def test_too_short_lesson():
    assert has_lesson({"lesson": "I learned a lot."}) is False


def test_exactly_twenty_chars():
    assert has_lesson({"lesson": "12345678901234567890"}) is True


def _run_tests():
    tests = [
        ("real lesson", test_real_lesson),
        ("missing lesson", test_missing_lesson),
        ("blank lesson", test_blank_lesson),
        ("too short lesson", test_too_short_lesson),
        ("exactly twenty chars", test_exactly_twenty_chars)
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
      "Three conditions, all required: present, non-blank, and long enough.",
      "Strip the lesson first, then check it is non-empty and at least 20 characters.",
      "Minimal fix: lesson = story.get('lesson', ''); return bool(lesson.strip()) and len(lesson.strip()) >= 20.",
    ],
  },
  bugHunt: {
    title: "The checker that accepts a one-word lesson",
    prompt: `This lesson checker is used to vet the failure stories, but stories with a one-word lesson keep passing. The tests below pin down the behaviour. Find the bug and fix it — the length check is missing.`,
    starter: String.raw`def has_lesson(story):
    lesson = story.get("lesson", "")
    return bool(lesson.strip())
`,
    solution: String.raw`def has_lesson(story):
    lesson = story.get("lesson", "")
    return bool(lesson.strip()) and len(lesson.strip()) >= 20
`,
    tests: String.raw`def test_too_short_lesson():
    assert has_lesson({"lesson": "I learned a lot."}) is False


def test_real_lesson():
    story = {"lesson": "I added the eval gate before the change, not after."}
    assert has_lesson(story) is True


def test_missing_lesson():
    assert has_lesson({}) is False


def _run_tests():
    tests = [
        ("too short lesson", test_too_short_lesson),
        ("real lesson", test_real_lesson),
        ("missing lesson", test_missing_lesson)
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
      "'I learned a lot.' is non-blank — so what else should the checker require?",
      "A real lesson takes a sentence. The spec requires at least 20 characters.",
      "Minimal fix: also require len(lesson.strip()) >= 20.",
    ],
  },
  quiz: [
    {
      question: "What does a failure story add to the four STAR beats?",
      options: [
        "A fifth beat: the lesson — what changed because of it",
        "A longer situation",
        "A second result",
        "An apology",
      ],
      answer: 0,
      explain: "Failure stories add the lesson: the process that changed because the failure happened.",
    },
    {
      question: "What is wrong with 'I worked too hard' as a failure?",
      options: [
        "It is too honest",
        "It is a disguised strength, not a failure, and interviewers spot it in the first sentence",
        "It has no situation",
        "It is too short",
      ],
      answer: 1,
      explain: "The disguised-strength failure is the oldest trick in interviewing. Pick a real failure you owned.",
    },
    {
      question: "The trade-off follow-up is 'what did you give up?'. What is the wrong answer?",
      options: [
        "'We gave up 3 points of accuracy for half the latency'",
        "'There were no downsides'",
        "'We gave up the larger model's accuracy for cost'",
        "'We gave up speed for accuracy'",
      ],
      answer: 1,
      explain: "Every real trade-off has a cost. 'No downsides' means the trade-off was never real or never understood.",
    },
    {
      question: "How do you decide under ambiguity, in a way an interviewer accepts?",
      options: [
        "Guess quickly and commit",
        "Name the assumption, run the smallest test, ask the right person",
        "Wait for perfect information",
        "Copy what a competitor did",
      ],
      answer: 1,
      explain: "A named assumption plus a cheap test is a method. 'I guessed' is the only wrong answer.",
    },
    {
      question: "What makes a lesson real rather than vague?",
      options: [
        "It is long",
        "It names the process that changed — for example, the eval gate now runs before the change",
        "It mentions learning",
        "It blames the circumstances",
      ],
      answer: 1,
      explain: "'I learned a lot' is not a lesson. A lesson names the process that changed because of the failure.",
    },
  ],
};
