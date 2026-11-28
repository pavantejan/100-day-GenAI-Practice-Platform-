import type { DayContent } from "../types";

/**
 * GenAI Interview Day 46 — STAR bank: leadership, ownership, conflict.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday46: DayContent = {
  day: 46,
  phase: 3,
  kind: "content",
  title: "STAR bank: leadership, ownership, conflict",
  concept: "Stories with a result",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the story",
      text: `The interviewer asks: "Tell me about a time you took ownership of something that was failing." That is a STAR question, and it wants a story, not an opinion.

STAR is four beats: Situation — one sentence of context; Task — what was yours to do; Action — what you actually did, in the first person; Result — the measured outcome. "I owned the Wynn RAG concierge's retrieval quality when hallucination reports rose; I traced it to stale chunks from a CMS change, rebuilt the ingestion check, and the hallucination rate fell back within a week" — that is a STAR story in one breath. Every beat is present, and the result is a change you can point to.

Keep a bank of six stories, not sixty. Leadership, ownership and conflict are the three this day covers; ambiguity, trade-offs and failure come tomorrow. One story can serve two prompts if the beats are honest — ownership and leadership often share a story — but never force a story onto a question it does not answer.`,
      examples: [
        {
          title: "The four STAR beats",
          code: String.raw`beats = ["situation", "task", "action", "result"]
print(len(beats), "beats")`,
          expectedOutput: "4 beats",
        },
        {
          title: "Action gets the time",
          code: String.raw`print("situation: 1 sentence, action: the story")`,
          expectedOutput: "situation: 1 sentence, action: the story",
        },
      ],
    },
    {
      heading: "The follow-ups that test the story",
      text: `A STAR story invites three follow-ups. "What did you do personally, versus the team?" — the answer must keep the "I" beats: what you decided, what you wrote, what you owned. A story that slides into "we" at the action beat loses its point. "What would you do differently?" — the answer is one concrete change, not a shrug: "I would have added the ingestion check before the CMS change shipped, not after." "What was the hardest part?" — the answer is the real difficulty: the ambiguous signal, the stakeholder who disagreed, the deadline that did not move.

Prepare the follow-up line for each story in advance. A story without a prepared "what I would do differently" sounds finished before the interviewer is done with it.

Conflict stories have one extra rule: describe the disagreement, never the person. "We disagreed on whether to ship the fallback" is a conflict story. "My manager was unreasonable" is a complaint, and interviewers hear the difference immediately.`,
      examples: [
        {
          title: "A result is a number",
          code: String.raw`print("manual effort down about 60 percent — Unilever")`,
          expectedOutput: "manual effort down about 60 percent \u2014 Unilever",
        },
      ],
    },
    {
      heading: "The wrong ways to tell a STAR story",
      text: `The common wrong answers are about the beats. "I will tell the story and let the result speak for itself" — the result is the beat most candidates skip, and a story without a result is a story the interviewer forgets. "I will describe the situation in detail so they understand" — two minutes of context and thirty seconds of action is a story told backwards; the action is the point, so it gets the time. "I will use 'we' throughout, to sound collaborative" — collaboration is a value, but the interviewer is hiring you, and the action beat must be yours.

Another trap: inventing a bigger result than the story supports. "Reduced manual effort by 60 percent" is a real number from the Unilever work — use it where it belongs, and never attach it to a different story. A borrowed number is easy to spot: the follow-up asks how it was measured, and a borrowed number has no measurement behind it.

> Why it matters in production: the STAR bank is evidence, and evidence is what hiring decisions are made from. Six honest stories, each with a result, beat twenty vague ones.`,
      examples: [
        {
          title: "Six stories in the bank",
          code: String.raw`print(3 + 3, "stories across two days")`,
          expectedOutput: "6 stories across two days",
        },
      ],
    },
  ],
  challenge: {
    title: "Check a STAR story has all four beats",
    prompt: `Implement \`star_missing(story)\`. \`story\` maps the four STAR beats — "situation", "task", "action", "result" — to text. Return a list of the beats that are missing or blank (whitespace only counts as blank), in STAR order. A complete story returns an empty list.

TIMEBOX: 10 minutes. Self-grade: a complete story returns [], a story missing its result returns ["result"] — and a missing result is the most common STAR failure.`,
    starter: String.raw`def star_missing(story):
    """Return the STAR beats missing or blank in story, in order
    situation, task, action, result."""
    raise NotImplementedError("star_missing is not implemented yet")
`,
    solution: String.raw`def star_missing(story):
    """Return the STAR beats missing or blank in story, in order
    situation, task, action, result."""
    beats = ["situation", "task", "action", "result"]
    return [b for b in beats if not story.get(b, "").strip()]
`,
    tests: String.raw`def test_complete_story():
    story = {"situation": "s", "task": "t", "action": "a", "result": "r"}
    assert star_missing(story) == []


def test_missing_result():
    story = {"situation": "s", "task": "t", "action": "a"}
    assert star_missing(story) == ["result"]


def test_blank_action():
    story = {"situation": "s", "task": "t", "action": "   ", "result": "r"}
    assert star_missing(story) == ["action"]


def test_multiple_missing_in_order():
    story = {"task": "t"}
    assert star_missing(story) == ["situation", "action", "result"]


def test_empty_story():
    assert star_missing({}) == ["situation", "task", "action", "result"]


def _run_tests():
    tests = [
        ("complete story", test_complete_story),
        ("missing result", test_missing_result),
        ("blank action", test_blank_action),
        ("multiple missing, in order", test_multiple_missing_in_order),
        ("empty story", test_empty_story)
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
      "Walk the four beats in STAR order and keep the ones whose text is missing or blank.",
      "Whitespace-only text counts as blank — strip it before checking.",
      "Minimal fix: return [b for b in beats if not story.get(b, '').strip()] with beats in STAR order.",
    ],
  },
  bugHunt: {
    title: "The checker that never flags a missing result",
    prompt: `This STAR checker is used to vet the story bank, but stories with no result keep passing. The tests below pin down the behaviour. Find the bug and fix it — one beat is never checked.`,
    starter: String.raw`def star_missing(story):
    beats = ["situation", "task", "action"]
    return [b for b in beats if not story.get(b, "").strip()]
`,
    solution: String.raw`def star_missing(story):
    beats = ["situation", "task", "action", "result"]
    return [b for b in beats if not story.get(b, "").strip()]
`,
    tests: String.raw`def test_missing_result_is_flagged():
    story = {"situation": "s", "task": "t", "action": "a"}
    assert star_missing(story) == ["result"]


def test_complete_story():
    story = {"situation": "s", "task": "t", "action": "a", "result": "r"}
    assert star_missing(story) == []


def test_missing_action():
    story = {"situation": "s", "task": "t", "result": "r"}
    assert star_missing(story) == ["action"]


def _run_tests():
    tests = [
        ("missing result is flagged", test_missing_result_is_flagged),
        ("complete story", test_complete_story),
        ("missing action", test_missing_action)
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
      "The story in the failing test has situation, task and action — but no result. Which beats does the checker look at?",
      "Count the beats in the checker's list. STAR has four.",
      "Minimal fix: add 'result' to the beats list.",
    ],
  },
  quiz: [
    {
      question: "What are the four STAR beats, in order?",
      options: [
        "Situation, task, action, result",
        "Story, theory, answer, review",
        "Situation, team, action, reward",
        "Start, try, adapt, repeat",
      ],
      answer: 0,
      explain: "Situation, task, action, result — one sentence of context, what was yours, what you did, the measured outcome.",
    },
    {
      question: "Which beat do candidates most often skip?",
      options: [
        "Situation",
        "Task",
        "Action",
        "Result",
      ],
      answer: 3,
      explain: "The result. A story without a measured outcome is a story the interviewer forgets.",
    },
    {
      question: "The interviewer asks what you did personally. What must the story keep?",
      options: [
        "The 'we' beats throughout",
        "The 'I' beats in the action: what you decided, wrote and owned",
        "The team size",
        "The project name",
      ],
      answer: 1,
      explain: "The action beat must stay first-person. Sliding into 'we' at the action loses the point of the question.",
    },
    {
      question: "How should a conflict story describe the disagreement?",
      options: [
        "Describe the disagreement, never the person",
        "Name who was unreasonable",
        "Avoid mentioning any disagreement",
        "Blame the process, not the people",
      ],
      answer: 0,
      explain: "'We disagreed on whether to ship the fallback' is a conflict story. 'My manager was unreasonable' is a complaint.",
    },
    {
      question: "How many stories should the STAR bank hold?",
      options: [
        "Sixty, one per possible question",
        "Six honest ones with results, not sixty vague ones",
        "One perfect story for everything",
        "As many as you can memorise",
      ],
      answer: 1,
      explain: "Six stories with real results beat twenty vague ones. One story can honestly serve two prompts.",
    },
  ],
};
