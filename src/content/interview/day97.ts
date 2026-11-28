import type { DayContent } from "../types";

export const iday97: DayContent = {
  day: 97,
  phase: 5,
  kind: "exam",
  title: "Review and phase exam",
  concept: "Timed, no AI help",
  minutes: 80,
  sections: [
    {
      heading: "Phase 5 recap: performance, not knowledge",
      text: `Phase 5 taught no new patterns. It taught performance: timed revision across all four earlier phases, full mock loops with think-aloud, design-flavoured coding, weak-topic drills, and speed. The exam today samples the whole program, not just this phase — a pattern question from each phase, a mock-format question, and a design question.

The three ideas that matter most: first, recognition beats recall — match the question's signal to a pattern, then code the move. Second, the clock is part of the problem — ten minutes per problem in a revision set, twenty in a mock, and the timer does not negotiate. Third, recovery is a skill — a wrong first approach, said out loud and fixed by tracing the smallest failing example, is a pass, not a fail.

If you can name the pattern, budget the time, and recover from a wrong start, you are ready for the capstone loop. That is what today measures.`,
      examples: [
        {
          title: "The three ideas that matter most",
          code: String.raw`print("1. Recognition beats recall: signal -> pattern -> move")
print("2. The clock is part of the problem: 10 min per revision problem")
print("3. Recovery is a skill: say it, trace it, fix one line")`,
          expectedOutput: "1. Recognition beats recall: signal -> pattern -> move\n2. The clock is part of the problem: 10 min per revision problem\n3. Recovery is a skill: say it, trace it, fix one line",
        },
      ],
    },
    {
      heading: "How the exam works",
      text: `This exam is timed and closed: no AI help, no notes, no peeking at earlier days. Five questions below, and the phase gate is 80 percent — four out of five. That is the same gate as every earlier phase, and it means the same thing: you may miss one question, but you may not miss the pattern behind it.

Take it in one sitting, in order, without going back to change answers. After you finish, write down the one question you were least sure about and drill its pattern tomorrow morning, cold, before the capstone. The exam is a diagnostic, not a verdict — its job is to point at the last weak spot before the full mock loop.`,
      examples: [
      ],
    },
  ],
  quiz: [
    {
      question: "Which pattern solves 'find two numbers that add to a target' on unsorted input?",
      options: [
        "Two pointers",
        "Hash-map complement",
        "Binary search",
        "Sliding window",
      ],
      answer: 1,
      explain: "Unsorted input means no pointer rule — look up the complement target minus x in a hash map.",
    },
    {
      question: "In a 30-minute three-problem revision set, what is the time budget per problem?",
      options: [
        "30 minutes",
        "About 10 minutes",
        "5 minutes",
        "As long as it takes",
      ],
      answer: 1,
      explain: "Ten minutes each. Overrunning on problem one starves problems two and three.",
    },
    {
      question: "A correct BST validation must check each node against what?",
      options: [
        "Only its parent",
        "Low and high bounds inherited from its ancestors",
        "Only its children",
        "The root value",
      ],
      answer: 1,
      explain: "Parent-only checks miss grandparent violations; bounds passed down the recursion catch them.",
    },
    {
      question: "In regex matching DP, what are the two meanings of star?",
      options: [
        "Repeat once, or match anything",
        "Skip the element, or use it one more time",
        "Match one char, or match the whole string",
        "Greedy, or lazy",
      ],
      answer: 1,
      explain: "Zero occurrences (dp[i][j-2]) or one more occurrence (dp[i-1][j]) — the two pulls in the table.",
    },
    {
      question: "When your first approach fails in a mock, what is the recovery script?",
      options: [
        "Delete everything and restart",
        "Say what is wrong, trace the smallest failing example, change one line",
        "Stay silent and keep typing",
        "Move to the next problem",
      ],
      answer: 1,
      explain: "Narrate the failure, trace by hand, change one thing at a time — never restart from scratch.",
    },
  ],
};
