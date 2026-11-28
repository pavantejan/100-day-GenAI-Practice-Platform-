import type { DayContent } from "../types";

/**
 * GenAI Interview Day 41 — Timed mock 1: concepts.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday41: DayContent = {
  day: 41,
  phase: 3,
  kind: "content",
  title: "Timed mock 1: concepts",
  concept: "30 minutes, rubric",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the clock",
      text: `The interviewer asks: "Explain RAG to me in two minutes, then tell me where it breaks." That is the whole of mock 1 in one sentence: a concept question, a timebox, and a follow-up that probes the edges.

Mock 1 is 30 minutes and it is concepts only. Six questions, five minutes each, no coding, no design diagram. The rubric scores four things per answer: correct idea (40 percent), a concrete example (25 percent), a limitation or trade-off named (25 percent), and staying inside the timebox (10 percent). An answer that is correct but has no example scores 40 at best. An answer that is correct, has an example, and names the trade-off scores 90.

Run it like a real round. One person asks, or a timer and a question list if you are alone. Speak out loud — never answer in your head, because the interview grades what you say, not what you thought. When the timer ends, stop mid-sentence if you have to. Stopping is part of the drill.`,
      examples: [
        {
          title: "The rubric weights",
          code: String.raw`weights = {"idea": 40, "example": 25, "tradeoff": 25, "timebox": 10}
print(sum(weights.values()))
print("idea is worth", weights["idea"], "of 100")`,
          expectedOutput: "100\nidea is worth 40 of 100",
        },
        {
          title: "Five minutes per question",
          code: String.raw`questions = 6
minutes_each = 5
print(questions * minutes_each, "minutes for the whole mock")`,
          expectedOutput: "30 minutes for the whole mock",
        },
      ],
    },
    {
      heading: "How to grade yourself honestly",
      text: `Score each answer the moment the mock ends, while you still remember what you actually said. Use the rubric scorer in the challenge below: give each answer a 0 to 100 for the four rubric rows, and let the function do the weighting. Anything below 70 percent on a question is a weak answer, and weak answers go on the list for day 54.

The most common self-grading lie is the generous 80. You remember the good sentence and forget the thirty seconds of rambling before it. The fix is mechanical: write down, for each answer, the example you gave and the trade-off you named. If either cell is blank, the score is capped — no example means at most 65, no trade-off means at most 75. The rubric does not care how confident you sounded.

Three questions to use in this mock: "When does RAG beat fine-tuning?", "What breaks when the context window fills?", and "How do you know your retrieval is working?" If you can answer all three inside five minutes each, with an example and a trade-off, you pass mock 1.`,
      examples: [
        {
          title: "A score below 70 is weak",
          code: String.raw`scores = [85, 60, 90, 45, 75, 80]
weak = [s for s in scores if s < 70]
print("weak answers:", len(weak), "of", len(scores))`,
          expectedOutput: "weak answers: 2 of 6",
        },
      ],
    },
    {
      heading: "The wrong ways to run a mock",
      text: `The common wrong answers are about the format, not the content. "I will do the mock in my head and grade it later" — no, you will forget what you said within minutes, and the grade will be fiction. "I will take as long as each answer needs" — then you are not practising the interview, you are practising a lecture. "I will skip the rubric and judge by feel" — feel is what told you the last mock went fine.

Another trap: preparing perfect answers to six questions and reciting them. Interviewers notice recitation in seconds, and the first follow-up — "give me a case where that fails" — breaks it. The model answer is a structure you can fill live, not a script: idea in one sentence, example, trade-off, stop.

> Why it matters in production: the same rubric is how you will be judged on the call. A concept round is not a test of what you know; it is a test of what you can explain, with evidence, inside the time the interviewer gives you.`,
      examples: [
        {
          title: "The timebox, in seconds",
          code: String.raw`print(5 * 60, "seconds per answer")`,
          expectedOutput: "300 seconds per answer",
        },
      ],
    },
  ],
  challenge: {
    title: "Rubric scorer for a mock answer",
    prompt: `Implement \`rubric_score(answer, keywords)\`. The mock rubric for a concept answer checks three things in the spoken answer: the core idea keyword, a concrete example keyword, and a trade-off keyword. \`keywords\` is a list of three keywords in that order. Return the percentage of keywords found in the answer (case-insensitive): 0, 33, 67 or 100.

TIMEBOX: 10 minutes for this drill, then move on. Self-grade: 100 means all three rubric rows present; 67 or below means the answer needs a rewrite.`,
    starter: String.raw`def rubric_score(answer, keywords):
    """Return the percentage (0, 33, 67 or 100) of keywords found
    in answer, case-insensitive. Empty keywords scores 0."""
    raise NotImplementedError("rubric_score is not implemented yet")
`,
    solution: String.raw`def rubric_score(answer, keywords):
    """Return the percentage (0, 33, 67 or 100) of keywords found
    in answer, case-insensitive. Empty keywords scores 0."""
    if not keywords:
        return 0
    lower = answer.lower()
    found = sum(1 for kw in keywords if kw.lower() in lower)
    return round(100 * found / len(keywords))
`,
    tests: String.raw`def test_all_present():
    assert rubric_score("RAG retrieves chunks, for example menus, but retrieval can miss",
                        ["retrieves", "example", "miss"]) == 100


def test_two_of_three():
    assert rubric_score("RAG retrieves chunks, for example menus",
                        ["retrieves", "example", "miss"]) == 67


def test_one_of_three():
    assert rubric_score("RAG retrieves chunks",
                        ["retrieves", "example", "miss"]) == 33


def test_none_present():
    assert rubric_score("I like language models",
                        ["retrieves", "example", "miss"]) == 0


def test_case_insensitive():
    assert rubric_score("RAG RETRIEVES chunks",
                        ["retrieves", "example", "miss"]) == 33


def test_empty_keywords():
    assert rubric_score("anything", []) == 0


def _run_tests():
    tests = [
        ("all three keywords", test_all_present),
        ("two of three", test_two_of_three),
        ("one of three", test_one_of_three),
        ("none present", test_none_present),
        ("case insensitive", test_case_insensitive),
        ("empty keywords", test_empty_keywords)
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
      "Lowercase the answer once, then check each keyword against the lowered text.",
      "Count how many keywords appear, then divide by how many there are and multiply by 100.",
      "Minimal fix: if not keywords return 0; found = sum(1 for kw in keywords if kw.lower() in answer.lower()); return round(100 * found / len(keywords)).",
    ],
  },
  bugHunt: {
    title: "The scorer that never gives 100",
    prompt: `This rubric scorer is used to grade mock 1, but no answer ever scores 100, even a perfect one. The tests below pin down the behaviour. Find the bug and fix it — only the denominator is wrong.`,
    starter: String.raw`def rubric_score(answer, keywords):
    if not keywords:
        return 0
    lower = answer.lower()
    found = sum(1 for kw in keywords if kw.lower() in lower)
    return round(100 * found / (len(keywords) + 1))
`,
    solution: String.raw`def rubric_score(answer, keywords):
    if not keywords:
        return 0
    lower = answer.lower()
    found = sum(1 for kw in keywords if kw.lower() in lower)
    return round(100 * found / len(keywords))
`,
    tests: String.raw`def test_all_present_is_100():
    assert rubric_score("RAG retrieves chunks, for example menus, but retrieval can miss",
                        ["retrieves", "example", "miss"]) == 100


def test_two_of_three():
    assert rubric_score("RAG retrieves chunks, for example menus",
                        ["retrieves", "example", "miss"]) == 67


def test_none_present():
    assert rubric_score("I like language models",
                        ["retrieves", "example", "miss"]) == 0


def _run_tests():
    tests = [
        ("all present is 100", test_all_present_is_100),
        ("two of three", test_two_of_three),
        ("none present", test_none_present)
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
      "A perfect answer finds 3 of 3 keywords. What percentage does the buggy code compute for 3 of 3?",
      "The denominator is one too big. Work out 100 * 3 / 4 and compare it with 100.",
      "Minimal fix: divide by len(keywords), not len(keywords) + 1.",
    ],
  },
  quiz: [
    {
      question: "What does mock 1 cover, and how long is it?",
      options: [
        "Concepts only, 30 minutes",
        "System design, 45 minutes",
        "Coding drills, 45 minutes",
        "The full loop, 90 minutes",
      ],
      answer: 0,
      explain: "Mock 1 is concepts only: six questions, five minutes each, 30 minutes total.",
    },
    {
      question: "An answer is correct and has an example, but names no trade-off. What is its ceiling on the rubric?",
      options: [
        "100",
        "90",
        "75",
        "40",
      ],
      answer: 2,
      explain: "Idea (40) plus example (25) plus timebox (10) is 75. The missing trade-off row caps the score.",
    },
    {
      question: "Why must you answer mock questions out loud, not in your head?",
      options: [
        "Speaking is faster than thinking",
        "The interview grades what you say, and you forget silent answers within minutes",
        "The rubric requires audio",
        "Silent answers cannot be timed",
      ],
      answer: 1,
      explain: "A silent answer leaves no evidence to grade. You remember the good sentence and forget the ramble, so the self-grade becomes fiction.",
    },
    {
      question: "What is the most common self-grading lie?",
      options: [
        "Scoring too harshly",
        "The generous 80 — remembering the good sentence and forgetting the ramble",
        "Forgetting to time the answers",
        "Grading before the mock ends",
      ],
      answer: 1,
      explain: "The generous 80 comes from grading the answer you meant to give. Writing down the example and the trade-off you actually gave keeps it honest.",
    },
    {
      question: "What breaks a perfectly prepared, recited answer?",
      options: [
        "The timer",
        "The first follow-up, such as asking for a case where it fails",
        "The rubric weights",
        "The number of questions",
      ],
      answer: 1,
      explain: "Recitation collapses on the first follow-up. The model answer is a structure you fill live, not a script.",
    },
  ],
};
