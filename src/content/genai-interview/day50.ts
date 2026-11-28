import type { DayContent } from "../types";

/**
 * GenAI Interview Day 50 — Questions to ask the interviewer.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday50: DayContent = {
  day: 50,
  phase: 3,
  kind: "content",
  title: "Questions to ask the interviewer",
  concept: "Signal curiosity, not flattery",
  minutes: 80,
  sections: [
    {
      heading: "The question, and your turn",
      text: `The interviewer asks: "What questions do you have for us?" You have three minutes, and this is a graded round, not a courtesy.

Good questions signal curiosity about the work, not flattery about the company. "How is retrieval quality measured here — evals, human review, both?" shows you care about the same thing the team does. "What is the hardest GenAI problem the team is working on right now?" shows you want the hard work, not the easy work. "What would make someone successful in this role in the first 90 days?" shows you are already planning the job.

Ask two or three questions, in order of importance, and listen to the answers. A question you ask and then ignore is worse than no question — it tells the interviewer you were performing curiosity, not feeling it.`,
      examples: [
        {
          title: "Two or three questions",
          code: String.raw`questions = ["evals?", "hardest problem?", "success in 90 days?"]
print(len(questions), "questions")`,
          expectedOutput: "3 questions",
        },
        {
          title: "One question per interviewer",
          code: String.raw`print("manager: scope, engineer: evals, recruiter: timeline")`,
          expectedOutput: "manager: scope, engineer: evals, recruiter: timeline",
        },
      ],
    },
    {
      heading: "The follow-ups your questions invite",
      text: `Your questions invite follow-ups, and the good ones do. "How is retrieval quality measured?" may come back as "how would you measure it?" — and now you are answering with your real experience: eval sets, faithfulness checks, human review on a sample, the hallucination rate tracked week to week on the Wynn concierge. A question that turns into a conversation about your experience is the best outcome of the round.

Prepare a question for each interviewer, not one list for all of them. The hiring manager gets the scope and success question. The engineer gets the hardest-problem and the eval question. The recruiter gets the process and timeline question. Same curiosity, different angle — and it shows you were listening to who is in the room.

End with the process question: "What are the next steps, and when will I hear?" It is practical, it is expected, and it tells you when to follow up instead of guessing.`,
      examples: [
        {
          title: "End with next steps",
          code: String.raw`print("what are the next steps, and when will I hear?")`,
          expectedOutput: "what are the next steps, and when will I hear?",
        },
      ],
    },
    {
      heading: "The wrong questions to ask",
      text: `The common wrong answers are the questions that signal the wrong thing. "What does the company do?" — you should know that before the call; asking it now says you did not prepare. "How many holidays do I get?" — a fair question, but not in the first interview, and never as your first question. "Can I work from home?" — same: fair later, wrong first. "What is the salary?" — the recruiter's conversation, not the engineer's, and asked here it says the money is the only thing you care about.

Flattery questions are worse than no questions. "What is the best thing about working here?" sounds curious and says nothing; the interviewer has answered it a hundred times and learned nothing about you from it. Every question should teach you something real about the work, the team, or the decision — and, ideally, teach the interviewer something real about you.

> Why it matters in production: the questions round is the last impression. An interviewer who walks away thinking "they asked about our evals" remembers a candidate who cares about quality. An interviewer who walks away thinking "they asked about holidays" remembers something else.`,
      examples: [
        {
          title: "Curiosity, not flattery",
          code: String.raw`print("ask about the work, not about the perks")`,
          expectedOutput: "ask about the work, not about the perks",
        },
      ],
    },
  ],
  challenge: {
    title: "Count the open-ended questions",
    prompt: `Implement \`count_open(questions)\`. An open-ended question starts with how, what, why, which or tell, and ends with "?". Closed questions ("Is the team big?", "Do you use X?") do not count. Return how many of the list are open-ended.

TIMEBOX: 10 minutes. Self-grade: "How is retrieval measured?" counts; "Is the team big?" does not.`,
    starter: String.raw`def count_open(questions):
    """Return how many questions are open-ended: they start with
    how/what/why/which/tell and end with "?"."""
    raise NotImplementedError("count_open is not implemented yet")
`,
    solution: String.raw`def count_open(questions):
    """Return how many questions are open-ended: they start with
    how/what/why/which/tell and end with "?"."""
    starters = ("how", "what", "why", "which", "tell")
    count = 0
    for q in questions:
        text = q.strip().lower()
        if text.endswith("?") and text.startswith(starters):
            count += 1
    return count
`,
    tests: String.raw`def test_mixed():
    qs = ["How is retrieval measured?", "Is the team big?",
          "What does success look like in 90 days?"]
    assert count_open(qs) == 2


def test_all_open():
    qs = ["Why did you pick this stack?", "Which model serves most traffic?"]
    assert count_open(qs) == 2


def test_none_open():
    qs = ["Is the team big?", "Do you use Kubernetes?"]
    assert count_open(qs) == 0


def test_no_question_mark_does_not_count():
    assert count_open(["How is retrieval measured"]) == 0


def test_case_insensitive():
    assert count_open(["HOW do you evaluate?"]) == 1


def test_empty_list():
    assert count_open([]) == 0


def _run_tests():
    tests = [
        ("mixed list", test_mixed),
        ("all open", test_all_open),
        ("none open", test_none_open),
        ("no question mark", test_no_question_mark_does_not_count),
        ("case insensitive", test_case_insensitive),
        ("empty list", test_empty_list)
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
      "Two checks per question: it ends with '?' and it starts with one of the five openers.",
      "Lowercase and strip each question first, so 'HOW ...?' counts.",
      "Minimal fix: starters = ('how', 'what', 'why', 'which', 'tell'); count questions where text.endswith('?') and text.startswith(starters).",
    ],
  },
  bugHunt: {
    title: "The counter that counts every question",
    prompt: `This question counter is used to vet the questions list, but every question counts as open-ended — including "Is the team big?". The tests below pin down the behaviour. Find the bug and fix it — one check is missing.`,
    starter: String.raw`def count_open(questions):
    count = 0
    for q in questions:
        text = q.strip().lower()
        if text.endswith("?"):
            count += 1
    return count
`,
    solution: String.raw`def count_open(questions):
    starters = ("how", "what", "why", "which", "tell")
    count = 0
    for q in questions:
        text = q.strip().lower()
        if text.endswith("?") and text.startswith(starters):
            count += 1
    return count
`,
    tests: String.raw`def test_mixed():
    qs = ["How is retrieval measured?", "Is the team big?",
          "What does success look like in 90 days?"]
    assert count_open(qs) == 2


def test_none_open():
    qs = ["Is the team big?", "Do you use Kubernetes?"]
    assert count_open(qs) == 0


def test_all_open():
    qs = ["Why did you pick this stack?", "Which model serves most traffic?"]
    assert count_open(qs) == 2


def _run_tests():
    tests = [
        ("mixed list", test_mixed),
        ("none open", test_none_open),
        ("all open", test_all_open)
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
      "'Is the team big?' ends with a question mark — so what else distinguishes an open-ended question?",
      "Open-ended questions start with how, what, why, which or tell. The buggy code never checks the start.",
      "Minimal fix: also require text.startswith(('how', 'what', 'why', 'which', 'tell')).",
    ],
  },
  quiz: [
    {
      question: "What does a good question to the interviewer signal?",
      options: [
        "Flattery about the company",
        "Curiosity about the work — evals, the hardest problem, what success looks like",
        "Interest in holidays",
        "Knowledge of the stock price",
      ],
      answer: 1,
      explain: "Good questions are about the work itself. They show you care about the same things the team does.",
    },
    {
      question: "How many questions should you ask, and in what order?",
      options: [
        "As many as possible, in any order",
        "Two or three, in order of importance, and listen to the answers",
        "One, to save time",
        "None — asking questions looks needy",
      ],
      answer: 1,
      explain: "Two or three, most important first. A question you ask and then ignore is worse than no question.",
    },
    {
      question: "Your eval question comes back as 'how would you measure it?'. What is that?",
      options: [
        "A trap",
        "The best outcome — a question that turns into a conversation about your real experience",
        "A sign you asked the wrong question",
        "The end of the interview",
      ],
      answer: 1,
      explain: "A question that turns into a discussion of your experience is the best outcome of the round.",
    },
    {
      question: "Which question should you NOT ask first in an interview?",
      options: [
        "How is retrieval quality measured here?",
        "How many holidays do I get?",
        "What is the hardest GenAI problem right now?",
        "What would success look like in 90 days?",
      ],
      answer: 1,
      explain: "Holidays are a fair question later, never first. First questions should be about the work.",
    },
    {
      question: "How should the questions round end?",
      options: [
        "With a flattery question",
        "With the process question: what are the next steps, and when will I hear?",
        "By leaving early",
        "With a salary demand",
      ],
      answer: 1,
      explain: "End with next steps and timing. It is practical, expected, and tells you when to follow up.",
    },
  ],
};
