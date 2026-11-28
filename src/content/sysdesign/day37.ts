import type { DayContent } from "../types";

/**
 * Day 37 — Review and phase exam.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday37: DayContent = {
  day: 37,
  phase: 2,
  kind: "exam",
  title: "Review and phase exam",
  concept: "Timed, no AI help",
  minutes: 80,
  sections: [
    {
      heading: "Phase 2 recap: the four ideas that matter most",
      text: `Sixteen days, four ideas that everything else hangs on:

1. **Scale the bottleneck.** Horizontal scaling needs stateless services; vertical scaling has a ceiling. The bottleneck is the saturated resource, and adding servers anywhere else makes the problem worse, not better.
2. **Availability is a budget.** Nines are minutes of downtime a month, the error budget is the failure you may spend, and MTTR is usually the cheaper lever. Four nines is a business decision, not an engineering boast.
3. **Consistency is a choice per data type.** Strong for money, read-your-writes for your own actions, eventual for counts nobody notices. CAP forces the choice during a partition; PACELC forces it the rest of the time too.
4. **Distribution is agreement.** Replication, sharding, consistent hashing, leader election, locks, gossip and consensus are all the same problem in different clothes: nodes agreeing on something despite failures, with majorities and versions as the tools.

If you can explain each of those in two sentences and write the token bucket's cousin — the consistent hashing ring, the lease lock, the Raft voter — from memory, you are ready for the exam.`,
      examples: [
        {
          title: "The phase in four lines",
          code: String.raw`print("scale the bottleneck, not the system")
print("availability is a budget of minutes")
print("consistency is a choice per data type")
print("distribution is agreement despite failures")`,
          expectedOutput: "scale the bottleneck, not the system\navailability is a budget of minutes\nconsistency is a choice per data type\ndistribution is agreement despite failures",
        },
      ],
    },
    {
      heading: "How the exam works",
      text: `This is a timed exam: 80 minutes, no AI help, no notes beyond what you can recall. The questions below sample the phase's main themes — scalability, availability, consistency, and distributed agreement — one question per theme.

A pass is 4 out of 5. That is the bar because the phase gate is real: exam at 80% or above plus a working capstone. If you score below 4, do not move on and hope it fixes itself — go back to the day that covers the question you missed, redo its challenge and bug hunt, and retake the exam. The buffer day exists for exactly this.

Close the AI tools, set a timer for 80 minutes, and answer from what you know. The exam measures what stuck, and what stuck is what you can use on Monday.`,
      examples: [
      ],
    },
  ],
  quiz: [
    {
      question: "The database is at 98% CPU and the app servers at 40%. What do you scale?",
      options: [
        "The app servers",
        "The database \u2014 it is the bottleneck",
        "The cache",
        "Everything equally",
      ],
      answer: 1,
      explain: "Scale the saturated resource; more app servers only send more queries to an already saturated database.",
    },
    {
      question: "An SLO of 99.9% over a million requests allows how many failures?",
      options: [
        "100",
        "1,000",
        "10,000",
        "100,000",
      ],
      answer: 1,
      explain: "0.1% of a million is 1,000 \u2014 that is the error budget for the period.",
    },
    {
      question: "A user changes their profile picture and still sees the old one. Which guarantee is missing?",
      options: [
        "Strong consistency",
        "Read-your-writes \u2014 their own write must be visible to them",
        "Eventual consistency",
        "Availability",
      ],
      answer: 1,
      explain: "The user's own action vanished because the read hit a lagging replica; read-your-writes fixes exactly that.",
    },
    {
      question: "Adding a server to a naive hash-mod-N sharding scheme moves\u2026",
      options: [
        "Only a few keys",
        "Nearly every key \u2014 the hash changes for almost all of them",
        "No keys",
        "Half the keys",
      ],
      answer: 1,
      explain: "Changing N changes key % N for most keys; consistent hashing exists to avoid exactly this.",
    },
    {
      question: "Two candidates both win the same Raft term. What rule was broken?",
      options: [
        "The majority rule",
        "One vote per term \u2014 a node voting twice lets two candidates each win a majority",
        "The log rule",
        "The timeout rule",
      ],
      answer: 1,
      explain: "A single vote per term is what prevents two leaders in one term; without it, the cluster splits its brain.",
    },
  ],
};
