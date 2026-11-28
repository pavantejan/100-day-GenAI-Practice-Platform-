import type { DayContent } from "../types";

/**
 * Day 59 — Capstone 3 — design a distributed counter and leaderboard.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday59: DayContent = {
  day: 59,
  phase: 3,
  kind: "capstone",
  title: "Capstone 3 \u2014 design a distributed counter and leaderboard",
  concept: "Estimation drills and the finished doc",
  minutes: 80,
  brief: `Capstone 3, day 2 — tests and demo: the simulator's test suite passes, the estimation drills check out, and the finished design doc is ready to present. The demo shows concurrent increments with no losses, a single-node failure with no lost committed increments, and a correct top 10.

Acceptance criteria: the design doc is finished with the estimation drills included; the test suite passes, including the concurrent-increment test and the node-failure test; the demo runs end to end and the top 10 is correct.`,
  sections: [
    {
      heading: "What you are finishing today",
      text: `Capstone 3, day 2 — tests and demo: the simulator's test suite passes, the estimation drills check out, and the finished design doc is ready to present. The demo shows concurrent increments with no losses, a single-node failure with no lost committed increments, and a correct top 10.

Today is the proof day. Yesterday's design made promises; today's tests check them. The estimation drills are part of the doc, not an afterthought: increments per second per shard, leaderboard fan-out cost, replication lag window, and the storage the counters need over a year.`,
      examples: [
        {
          title: "Leaderboard top 10, merged from shards",
          code: String.raw`shards = [{"a": 50, "b": 30}, {"c": 45, "d": 10}, {"e": 60}]
merged = {}
for shard in shards:
    merged.update(shard)
top10 = sorted(merged.items(), key=lambda kv: kv[1], reverse=True)[:10]
print("top:", top10)`,
          expectedOutput: "top: [('e', 60), ('a', 50), ('c', 45), ('b', 30), ('d', 10)]",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `Work in this order.

1. **Tests.** Concurrent increments from many writers: the total equals the number of increments, never less. A node failure mid-write: committed increments survive. The leaderboard: the top 10 matches a brute-force sort of all the data.
2. **Estimation drills.** Run the numbers in the doc: per-shard write rate, fan-out cost for a leaderboard read, lag window for cross-region totals, and yearly storage. If a number does not fit, say so and change the design — that is what the drills are for.
3. **Demo.** A scripted run: start the simulator, fire concurrent increments, kill a node, show the total is intact, show the top 10. Record it or run it live — either way, the numbers on screen are the acceptance criteria, passing.

Stop when the test suite is green and the doc is finished. The buffer day is for the demo and for fixing whatever the tests found.`,
      examples: [],
    },
    {
      heading: "What to deliver by the end of the day",
      text: `A finished design doc with estimation drills, a passing test suite, and a demo you can run end to end. If a test fails, the design is wrong or the simulator is wrong — find out which before you present it, because the interviewer will ask.`,
      examples: [],
    },
  ],
};
