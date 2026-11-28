import type { DayContent } from "../types";

/**
 * GenAI Interview Day 57 — Review and phase exam.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday57: DayContent = {
  day: 57,
  phase: 3,
  kind: "exam",
  title: "Review and phase exam",
  concept: "Full mock, timed",
  minutes: 80,
  sections: [
    {
      heading: "Phase 3 recap: the four ideas that matter most",
      text: `Sixteen days of mocks and behavioural practice, four ideas that everything else hangs on:

1. A mock is a rehearsal, not a performance. The timebox is the point: 30 minutes for concepts, 45 for design and coding, 90 for the full loop. If you run over, the rubric marks it — in a real interview the clock does the same.
2. STAR stories are evidence, not anecdotes. Situation, task, action, result — and the result must be a number or a concrete outcome, not "it went well". A story without a result is a story the interviewer forgets.
3. "Tell me about yourself" is a two-minute tour of your real resume, in order: what you do now, the two systems that prove it, and the role you want next. Nothing invented, nothing borrowed from someone else's career.
4. Weak topics are found by grading, not by feeling. The self-grade rubric, the mock recordings and the lowest scores tell you where the next week goes. Feeling ready and being ready are different things; the scores decide.

If you can run a 30-minute concept mock inside the timebox, tell a STAR story with a measured result, and give your two-minute intro without notes, you are ready for the exam.`,
      examples: [
        {
          title: "The phase in four lines",
          code: String.raw`print("timebox, STAR with a result, real resume, grade honestly")`,
          expectedOutput: "timebox, STAR with a result, real resume, grade honestly",
        },
      ],
    },
    {
      heading: "How the exam works",
      text: `This is a timed exam: 80 minutes, no AI help, no notes beyond what you can recall. It is a full mock: one concept round, one design question, one coding drill and one incident scenario, in that order, against the clock.

A pass is 4 out of 5 on the quiz below, and an honest self-grade of at least 70 percent on the mock itself using the rubrics from days 41 to 45. If you score below 4, do not move on — go back to the day that covers the question you missed, redo its challenge, and retake the exam. The buffer day exists for exactly this.

Close the AI tools, set a timer, and answer from what you know. The exam measures what stuck, and what stuck is what you can use on the call.`,
      examples: [],
    },
  ],
  quiz: [
    {
      question: "A 30-minute concept mock runs to 42 minutes. What does the rubric say?",
      options: [
        "Nothing — extra time shows depth",
        "It marks the timebox as missed; in a real interview the clock does the same",
        "It only matters if the answers were wrong",
        "The mock is void and must be redone from scratch",
      ],
      answer: 1,
      explain: "The timebox is part of the grade. Running over is a miss even with good answers, because a real interview ends when the time ends.",
    },
    {
      question: "Which STAR story will the interviewer remember?",
      options: [
        "One with a long, detailed situation",
        "One with a measured result, such as a percentage or a time saved",
        "One where the team did most of the work",
        "One told without any numbers, to stay general",
      ],
      answer: 1,
      explain: "Results are the evidence. A number or a concrete outcome is what survives in the interviewer's notes; adjectives do not.",
    },
    {
      question: "What belongs in your two-minute introduction?",
      options: [
        "Every job you have ever held, in detail",
        "What you do now, the two systems that prove it, and the role you want next",
        "Your salary expectations and notice period",
        "A list of every tool you have ever touched",
      ],
      answer: 1,
      explain: "Two minutes fits a tour, not a CV reading. Current role, proof from real systems, and the direction you want — all from your real resume.",
    },
    {
      question: "How do you find your weak topics after a mock?",
      options: [
        "By how confident you felt during it",
        "By grading against the rubric and reading the lowest scores",
        "By asking a friend whether it sounded good",
        "By counting how many questions you were asked",
      ],
      answer: 1,
      explain: "Feeling ready is not being ready. The rubric scores and the recording show exactly which topics lost points.",
    },
    {
      question: "You do not know the answer to a question mid-mock. What is the best move?",
      options: [
        "Bluff through it confidently",
        "Say so plainly, think aloud about how you would find out, and offer the nearest thing you do know",
        "Stay silent until the interviewer moves on",
        "Change the subject to a topic you know",
      ],
      answer: 1,
      explain: "Interviewers grade the stall as much as the answer. A graceful, honest stall with thinking aloud keeps the round moving and shows judgement.",
    },
  ],
};
