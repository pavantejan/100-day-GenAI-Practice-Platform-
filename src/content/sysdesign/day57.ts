import type { DayContent } from "../types";

/**
 * Day 57 — Review and phase exam (Phase 3).
 * Verified: see scripts/verify-content.mjs.
 */
export const sday57: DayContent = {
  day: 57,
  phase: 3,
  kind: "exam",
  title: "Review and phase exam",
  concept: "Timed, no AI help",
  minutes: 80,
  sections: [
    {
      heading: "Phase 3 recap: the four ideas that matter most",
      text: `Sixteen days, four ideas that everything else hangs on:

1. **Agreement is a quorum, not a conversation.** Consensus, quorums and consistent hashing all rest on the same arithmetic: majorities overlap, so a committed entry is never lost, and a ring lets a new node take a slice instead of the whole dataset.
2. **Transactions across services are sagas.** 2PC is correct and blocking; sagas are compensations in reverse order, and every compensation must be idempotent, because it may run twice.
3. **Replication is a log, and the log needs care.** WAL first, snapshots at the boundary, anti-entropy to close the drift — and the off-by-one at the snapshot boundary is the bug that replays an entry twice.
4. **Resilience is a set of named defences.** Circuit breakers, backoff with jitter, bulkheads, health checks that tell liveness from readiness, RPO/RTO with drills, and last-writer-wins across regions. Each defence belongs to a specific failure, and the classifier that names the failure first is the one that picks the right defence.

If you can explain each of those in two sentences and write the code for the quorum store, the saga, the circuit breaker and the consistent-hash ring from memory, you are ready for the exam.`,
      examples: [
        {
          title: "The phase in four lines",
          code: String.raw`# Day 41-42: coordination, consensus — agreement is a quorum
# Day 43-46: sagas, WAL, quorums, hashing — the distributed toolkit
# Day 47-50: MapReduce, streams, LSM, failure modes — the machinery
# Day 51-56: breakers, retries, bulkheads, health, DR, multi-region — resilience
print("agreement, sagas, replication, resilience")`,
          expectedOutput: "agreement, sagas, replication, resilience",
        },
      ],
    },
    {
      heading: "How the exam works",
      text: `This is a timed exam: 80 minutes, no AI help, no notes beyond what you can recall. The questions below sample the phase's main themes — consensus and quorums, distributed transactions, replication internals, and resilience patterns — one question per theme.

A pass is 4 out of 5. That is the bar because the phase gate is real: exam at 80% or above plus a working capstone. If you score below 4, do not move on and hope it fixes itself — go back to the day that covers the question you missed, redo its challenge and bug hunt, and retake the exam. The buffer day exists for exactly this.

Close the AI tools, set a timer for 80 minutes, and answer from what you know. The exam measures what stuck, and what stuck is what you can use on Monday.`,
      examples: [],
    },
  ],
  quiz: [
    {
      question: "In a 5-node cluster, a follower has entries up to index 9 while two others have only up to index 5. What is the commit index?",
      options: [
        "9",
        "5",
        "7",
        "0",
      ],
      answer: 1,
      explain: "Index 5 is held by the leader plus three followers \u2014 a majority. Index 9 is held by only the leader and one follower, so it is not committed.",
    },
    {
      question: "A saga fails at step 3. What must the compensations do?",
      options: [
        "Run for steps 1 and 2 in forward order",
        "Run for steps 1 and 2 in reverse order",
        "Run for all five steps",
        "Nothing \u2014 the saga restarts",
      ],
      answer: 1,
      explain: "Compensations undo completed work in reverse order \u2014 last done, first undone \u2014 because later steps may depend on earlier ones.",
    },
    {
      question: "A snapshot at index 3 keeps the entry at index 3 in the log. What happens on replay?",
      options: [
        "Nothing",
        "Entry 3 is applied twice and the state drifts",
        "The snapshot is ignored",
        "The log is truncated",
      ],
      answer: 1,
      explain: "The boundary entry is inside the snapshot and in the log. Replaying it applies the same change twice \u2014 the classic snapshot off-by-one.",
    },
    {
      question: "With N=5, W=3, R=3, a read returns the first replica's value instead of the newest. What breaks?",
      options: [
        "Nothing \u2014 replicas agree",
        "Stale reads: a lagging replica can answer with yesterday's value",
        "Writes slow down",
        "The quorum is violated",
      ],
      answer: 1,
      explain: "The quorum guarantees overlap, but only the version comparison uses it. Returning the first replica ignores the overlap and serves stale data.",
    },
    {
      question: "A pod's database is down but the process is alive. What should the orchestrator do?",
      options: [
        "Restart the pod",
        "Keep the pod alive but stop sending it traffic \u2014 readiness fails, liveness passes",
        "Keep serving traffic to it",
        "Delete the pod",
      ],
      answer: 1,
      explain: "Liveness is about the process, readiness about the dependencies. Restarting a healthy pod over a dead database causes a restart storm.",
    },
  ],
};
