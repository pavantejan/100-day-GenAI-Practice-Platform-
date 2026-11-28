import type { DayContent } from "../types";

/**
 * Day 58 — Capstone 3 — design a distributed counter and leaderboard.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday58: DayContent = {
  day: 58,
  phase: 3,
  kind: "capstone",
  title: "Capstone 3 \u2014 design a distributed counter and leaderboard",
  concept: "Design doc and Python simulator",
  minutes: 80,
  brief: `Capstone 3 — design a distributed counter and leaderboard: a design doc plus a Python simulator. The counter must stay correct when increments arrive from many regions at once; the leaderboard must serve the top 10 fast. Portfolio artifact #3.

Acceptance criteria: the design doc names the consistency model and the conflict rule; the simulator shows a sharded counter with no lost increments under concurrent writes; the leaderboard returns the correct top 10; a single-node failure does not lose a committed increment; the test suite passes.`,
  sections: [
    {
      heading: "What you are building today",
      text: `Capstone 3 is a distributed counter and leaderboard: a design doc plus a Python simulator. The counter must stay correct when increments arrive from many regions at once; the leaderboard must serve the top 10 fast. This is portfolio artifact #3 — the first thing in the program that is a distributed system, not a single process.

Today is the design day. The doc is the deliverable: requirements, API, data model, scale, trade-offs — the method from Day 76, applied to a real problem. The simulator is the proof that the design works: a sharded counter with no lost increments under concurrent writes, and a leaderboard that returns the correct top 10.

Acceptance criteria, written as tests that must pass: the design doc names the consistency model and the conflict rule; the simulator shows a sharded counter with no lost increments under concurrent writes; the leaderboard returns the correct top 10; a single-node failure does not lose a committed increment; the test suite passes.`,
      examples: [
        {
          title: "A sharded counter sketch",
          code: String.raw`# Each shard owns its slice of keys; the total is the sum of the shards.
shards = [{"likes": 5}, {"likes": 3}, {"likes": 7}]
total = sum(s["likes"] for s in shards)
print("shards:", [s["likes"] for s in shards])
print("total likes:", total)`,
          expectedOutput: "shards: [5, 3, 7]\ntotal likes: 15",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `Work in this order, and do not skip ahead — each milestone is a working artifact, not a half-written file.

1. **Requirements.** Who writes, who reads, how fast, how correct. Name the consistency model: the counter is a CRDT-style sum across shards, so no increment is ever lost; the leaderboard is eventually consistent and may lag by seconds.
2. **Sharding.** Pick the shard key (the counter id, hashed) and the shard count. Show the math: 10,000 increments per second across 10 shards is 1,000 per shard, and each shard's write is a local increment, not a cross-shard transaction.
3. **Leaderboard.** The top 10 is a sorted set per shard, merged at read time — or a single aggregated structure rebuilt from shard snapshots. Name the trade-off: merge-at-read is always fresh and costs a fan-out; a cached leaderboard is fast and stale.
4. **Failure.** One shard dies: its increments are on its replicas, and the quorum read still returns the committed total. Write down what happens to the leaderboard while the shard is down.

Stop at the end of milestone 4 with a design doc and a simulator skeleton that runs end to end. Tests and the demo are tomorrow.`,
      examples: [],
    },
    {
      heading: "What to deliver by the end of the day",
      text: `A design doc (requirements, API, data model, scale, trade-offs) and a simulator skeleton: a sharded counter that increments and totals, and a leaderboard that returns the top 10 from the shard data. Run it once with a single shard and once with ten, and check the totals agree.

Do not add a web UI, do not add real networking, and do not optimise the leaderboard before the tests exist. The capstone is judged on the acceptance criteria, and every extra feature is time taken from the tests and demo tomorrow.`,
      examples: [],
    },
  ],
};
