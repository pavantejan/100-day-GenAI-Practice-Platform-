import type { DayContent } from "../types";

/**
 * System Design Day 97 — Review and phase exam.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday97: DayContent = {
  day: 97,
  phase: 5,
  kind: "exam",
  title: "Review and phase exam",
  concept: "Full design round, timed",
  minutes: 80,
  sections: [
    {
      heading: "Phase 5 recap: the four ideas that matter most",
      text: `Sixteen days, four ideas that everything else hangs on:

1. **The method is the design.** Requirements and numbers first, then API and data, then the deep dive, then scale and trade-offs. A round that skips the numbers is a diagram, and a round with no trade-offs is a wish.
2. **Every classic case has one hard part.** Uber is the matching race, Docs is the merge rule, Reels is the pre-paid feed, Redis is the single thread, chat is the sequence number, video is the ladder, payments is the ledger, tenancy is the boundary, autocomplete is the prefix index. Name the hard part first and design it; the rest is plumbing.
3. **The GenAI cases add three criteria.** Retrieval quality, evaluation, and guardrails — the RAG platform, the agent platform, and the gateway are judged on those, and a classic-systems answer that never mentions them fails the case.
4. **Mocks are the only free failures.** Two timed rounds, graded honestly against a rubric, with the debrief naming the one fix. The 7-day plan exists to drill the weakest criterion, not to re-read the phase.

If you can run a 45-minute mock, grade it, and name the one thing to fix, you are ready for the exam.`,
      examples: [
        {
          title: "The phase in four lines",
          code: String.raw`print("method, hard part, genai criteria, mocks")`,
          expectedOutput: "method, hard part, genai criteria, mocks",
        },
      ],
    },
    {
      heading: "How the exam works",
      text: `This is a timed exam: 80 minutes, no AI help, no notes beyond what you can recall. It is a full design round on a case from this phase — a classic case or a GenAI case, your choice — run exactly like the mocks: requirements, API and data, deep dive, scale and trade-offs, then the questions you would ask.

A pass is 4 out of 5 on the quiz below, and a mock you can grade honestly. If you score below 4, do not move on and hope it fixes itself — go back to the day that covers the question you missed, redo its challenge and bug hunt, and retake the exam. The capstone is next, and it is graded on the same rubric the mocks used.

Close the AI tools, set a timer for 80 minutes, and design from what you know. The exam measures what stuck, and what stuck is what you can use in the room.`,
      examples: [],
    },
  ],
  quiz: [
    {
      question: "A design round opens with the scale. Why?",
      options: [
        "It impresses the interviewer",
        "Scale decides the architecture — a design for one city and a design for a country share boxes but not bottlenecks",
        "It fills time",
        "The interviewer expects it",
      ],
      answer: 1,
      explain: "Numbers first, boxes second. The bottleneck follows from the scale, not from the diagram.",
    },
    {
      question: "Two riders, one driver, same instant. What must the design guarantee?",
      options: [
        "The faster rider wins",
        "Only one rider gets the driver — the claim must be atomic",
        "Both share the ride",
        "The driver picks",
      ],
      answer: 1,
      explain: "Matching is a race. The claim is a single atomic write, or the same driver is promised twice.",
    },
    {
      question: "A RAG platform swaps embedding models and retrieval quality collapses. What was the missing contract?",
      options: [
        "A better model",
        "The embedding dimension is a schema-level contract — the index must be rebuilt or the deploy rejected by a config check",
        "More documents",
        "A bigger cache",
      ],
      answer: 1,
      explain: "Dimension is a contract between model and index. A swap without a re-index silently returns garbage.",
    },
    {
      question: "A payment is retried after a timeout. What stops a double charge?",
      options: [
        "The timeout",
        "The idempotency key — the retry returns the original result without moving money again",
        "The refund API",
        "The balance cache",
      ],
      answer: 1,
      explain: "Without the key a retry is a second charge. The key makes the retry a no-op.",
    },
    {
      question: "A tenant's settings page lists another tenant's keys. What failed?",
      options: [
        "The database",
        "The tenancy boundary — the filter belongs in the data layer, enforced for every query, not in one handler",
        "The frontend",
        "The billing service",
      ],
      answer: 1,
      explain: "Tenancy is a security boundary. A filter that lives in every handler is a filter one handler will forget.",
    },
  ],
};
