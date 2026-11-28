import type { DayContent } from "../types";

/**
 * Day 42 — Consensus deep dive.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday42: DayContent = {
  day: 42,
  phase: 3,
  kind: "content",
  title: "Consensus deep dive",
  concept: "Log replication, leader leases",
  minutes: 80,
  sections: [
    {
      heading: "One log, copied everywhere",
      text: `Consensus is the problem of getting several machines to agree on one sequence of events, even when some of them crash. The standard shape is a replicated log: the leader appends entries to its log and copies them to followers. An entry is committed only when a majority of nodes have stored it — after that, it survives any single crash, because any future majority overlaps with the majority that stored it.

That overlap is the whole trick. With five nodes, any two majorities share at least one node, so a committed entry can never be lost: some node in every future majority has it.`,
      examples: [
        {
          title: "Majorities always overlap",
          code: String.raw`nodes = {"a", "b", "c", "d", "e"}
majority1 = {"a", "b", "c"}
majority2 = {"c", "d", "e"}
print("overlap:", sorted(majority1 & majority2))
print("majority size for 5 nodes:", 5 // 2 + 1)`,
          expectedOutput: "overlap: ['c']\nmajority size for 5 nodes: 3",
        },
        {
          title: "Append, then replicate",
          code: String.raw`log = []
log.append("set x = 1")
log.append("set y = 2")
print("leader log:", log)
print("entries:", len(log))`,
          expectedOutput: "leader log: ['set x = 1', 'set y = 2']\nentries: 2",
        },
      ],
    },
    {
      heading: "Commit needs a majority, not everyone",
      text: `Waiting for every follower would make one slow node block the whole system. Waiting for a majority is enough: the leader counts acknowledgements, and the moment a majority has stored an entry, the commit index moves forward and the entry becomes visible to readers.

The commit index is the highest entry stored on a majority. If three of five nodes have entries up to index 4, but only two have index 5, the commit index is 4 — even though one node is ahead. The fast node does not decide; the majority does.`,
      examples: [
        {
          title: "The commit index follows the majority",
          code: String.raw`# acks[follower] = highest index that follower has stored
acks = {"f1": 5, "f2": 4, "f3": 4, "f4": 2}
# leader counts itself, so it needs 2 of 4 followers at an index
def commit_index(acks, total_nodes):
    for idx in sorted(set(acks.values()), reverse=True):
        have = 1 + sum(1 for v in acks.values() if v >= idx)
        if have * 2 > total_nodes:
            return idx
    return 0

print("commit index:", commit_index(acks, 5))`,
          expectedOutput: "commit index: 4",
        },
      ],
    },
    {
      heading: "Leader leases: the guard against two leaders",
      text: `A leader that is partitioned away from the cluster must stop acting like a leader. Otherwise the old leader and the new leader both accept writes, and the log splits. The guard is a lease: the leader must hear from a majority within a short window to keep its authority. Silence means it steps down.

> Why it matters in production: every 'split brain' incident you have heard of is a consensus failure — two nodes both believing they are in charge. Leases and majority commit are what stop it, and they cost nothing until the day they save you.`,
      examples: [
        {
          title: "A leader that cannot reach a majority steps down",
          code: String.raw`# Simulated clock: the leader last heard from a majority at t=0.
last_contact = 0
lease_seconds = 5
for now in (3, 6):
    print(f"t={now}: leader is", "active" if now - last_contact < lease_seconds else "stepped down")`,
          expectedOutput: "t=3: leader is active\nt=6: leader is stepped down",
        },
      ],
    },
  ],
  challenge: {
    title: "Replicated log with majority commit",
    prompt: `Implement ReplicatedLog for a 5-node cluster (the leader counts as one node). \`append(entry)\` adds the entry and returns its 1-based index; \`ack(follower, index)\` records that a follower has stored entries up to \`index\` (only the highest index per follower counts); \`commit_index()\` returns the highest index stored on a majority of nodes (leader + followers), or 0 when nothing is committed; \`committed_entries()\` returns the committed entries in order.`,
    starter: String.raw`class ReplicatedLog:
    """Leader-side log for a 5-node cluster. Majority = 3 nodes."""

    def __init__(self, total_nodes=5):
        self.total_nodes = total_nodes
        self.log = []
        self.acks = {}

    def append(self, entry):
        """Append an entry, return its 1-based index."""
        raise NotImplementedError("append is not implemented yet")

    def ack(self, follower, index):
        """Record that follower has stored entries up to index."""
        raise NotImplementedError("ack is not implemented yet")

    def commit_index(self):
        """Highest index stored on a majority of nodes, else 0."""
        raise NotImplementedError("commit_index is not implemented yet")

    def committed_entries(self):
        """The committed entries, in log order."""
        raise NotImplementedError("committed_entries is not implemented yet")
`,
    solution: String.raw`class ReplicatedLog:
    """Leader-side log for a 5-node cluster. Majority = 3 nodes."""

    def __init__(self, total_nodes=5):
        self.total_nodes = total_nodes
        self.log = []
        self.acks = {}

    def append(self, entry):
        """Append an entry, return its 1-based index."""
        self.log.append(entry)
        return len(self.log)

    def ack(self, follower, index):
        """Record that follower has stored entries up to index."""
        self.acks[follower] = max(self.acks.get(follower, 0), index)

    def commit_index(self):
        """Highest index stored on a majority of nodes, else 0."""
        majority = self.total_nodes // 2 + 1
        for idx in range(len(self.log), 0, -1):
            have = 1 + sum(1 for v in self.acks.values() if v >= idx)
            if have >= majority:
                return idx
        return 0

    def committed_entries(self):
        """The committed entries, in log order."""
        return self.log[:self.commit_index()]
`,
    tests: String.raw`def test_append_indexes():
    log = ReplicatedLog()
    assert log.append("a") == 1
    assert log.append("b") == 2
    assert log.commit_index() == 0


def test_majority_commits():
    log = ReplicatedLog()
    log.append("a")
    log.append("b")
    log.ack("f1", 2)
    assert log.commit_index() == 0  # leader + 1 follower = 2, need 3
    log.ack("f2", 2)
    assert log.commit_index() == 2
    assert log.committed_entries() == ["a", "b"]


def test_fast_follower_does_not_decide():
    log = ReplicatedLog()
    for e in ("a", "b", "c", "d"):
        log.append(e)
    log.ack("f1", 4)  # one follower far ahead
    log.ack("f2", 2)
    log.ack("f3", 2)
    assert log.commit_index() == 2


def test_ack_keeps_highest():
    log = ReplicatedLog()
    log.append("a")
    log.ack("f1", 1)
    log.ack("f1", 0)  # a stale ack must not lower the stored index
    log.ack("f2", 1)
    assert log.commit_index() == 1


def test_three_node_cluster():
    log = ReplicatedLog(total_nodes=3)
    log.append("a")
    log.ack("f1", 1)
    assert log.commit_index() == 1  # leader + 1 follower = majority of 3


def _run_tests():
    tests = [
        ("append returns 1-based indexes", test_append_indexes),
        ("majority commits", test_majority_commits),
        ("fast follower does not decide", test_fast_follower_does_not_decide),
        ("ack keeps the highest index", test_ack_keeps_highest),
        ("three-node cluster", test_three_node_cluster),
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
      "The leader holds every entry it appended, so it counts as one holder of every index.",
      "Walk the indexes from the top down and return the first index held by at least a majority.",
      "Minimal fix: majority is total_nodes // 2 + 1; for each index from len(log) down to 1, count 1 (leader) plus followers with ack >= index, and return the first index where the count reaches the majority.",
    ],
  },
  bugHunt: {
    title: "The commit index that trusted the fastest follower",
    prompt: `A follower briefly raced ahead, and the leader marked entries committed that most nodes had never stored — then the leader crashed and those entries were gone. The \`commit_index\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`class ReplicatedLog:
    def __init__(self, total_nodes=5):
        self.total_nodes = total_nodes
        self.log = []
        self.acks = {}

    def append(self, entry):
        self.log.append(entry)
        return len(self.log)

    def ack(self, follower, index):
        self.acks[follower] = max(self.acks.get(follower, 0), index)

    def commit_index(self):
        if not self.acks:
            return 0
        return max(self.acks.values())

    def committed_entries(self):
        return self.log[:self.commit_index()]
`,
    solution: String.raw`class ReplicatedLog:
    def __init__(self, total_nodes=5):
        self.total_nodes = total_nodes
        self.log = []
        self.acks = {}

    def append(self, entry):
        self.log.append(entry)
        return len(self.log)

    def ack(self, follower, index):
        self.acks[follower] = max(self.acks.get(follower, 0), index)

    def commit_index(self):
        majority = self.total_nodes // 2 + 1
        for idx in range(len(self.log), 0, -1):
            have = 1 + sum(1 for v in self.acks.values() if v >= idx)
            if have >= majority:
                return idx
        return 0

    def committed_entries(self):
        return self.log[:self.commit_index()]
`,
    tests: String.raw`def test_one_fast_follower_is_not_a_majority():
    log = ReplicatedLog()
    for e in ("a", "b", "c"):
        log.append(e)
    log.ack("f1", 3)
    assert log.commit_index() == 0


def test_majority_still_commits():
    log = ReplicatedLog()
    for e in ("a", "b"):
        log.append(e)
    log.ack("f1", 2)
    log.ack("f2", 2)
    assert log.commit_index() == 2


def test_no_acks_no_commit():
    log = ReplicatedLog()
    log.append("a")
    assert log.commit_index() == 0


def _run_tests():
    tests = [
        ("one fast follower is not a majority", test_one_fast_follower_is_not_a_majority),
        ("majority still commits", test_majority_still_commits),
        ("no acks, no commit", test_no_acks_no_commit),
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
      "The commit index is the highest index stored on a majority \u2014 not the highest index any single node has.",
      "max(acks) trusts the fastest follower. One node is never a majority of five.",
      "Minimal fix: walk indexes from the top down and return the first index held by at least total_nodes // 2 + 1 nodes, counting the leader.",
    ],
  },
  quiz: [
    {
      question: "In a 5-node cluster, how many nodes must store an entry before it is committed?",
      options: [
        "All 5",
        "Any 2",
        "Any 3 \u2014 a majority",
        "Just the leader",
      ],
      answer: 2,
      explain: "A majority of 5 is 3. Any two majorities overlap, so a committed entry survives any single crash and any future election.",
    },
    {
      question: "One follower has stored entries up to index 9, two others only up to index 5, and the leader has all 9. What is the commit index?",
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
      question: "Why does consensus wait for a majority instead of every follower?",
      options: [
        "Majorities are faster to count",
        "Waiting for everyone lets one slow or dead node block the whole system",
        "Followers cannot store entries",
        "The leader does not trust followers",
      ],
      answer: 1,
      explain: "Requiring all nodes makes availability equal to the slowest node. A majority is enough for durability, because any future majority overlaps with it.",
    },
    {
      question: "A leader is partitioned away from the rest of the cluster. What stops it from accepting writes?",
      options: [
        "Its log is full",
        "Its lease expires because it cannot hear from a majority",
        "The followers delete its log",
        "It runs out of disk",
      ],
      answer: 1,
      explain: "The leader must hear from a majority within its lease window to keep authority. Silence means it steps down, so it cannot accept writes that nobody else sees.",
    },
    {
      question: "Two majorities in a 5-node cluster always share at least one node. Why does that matter?",
      options: [
        "It makes elections faster",
        "It guarantees a committed entry is present in any future majority, so it can never be lost",
        "It reduces network traffic",
        "It lets the cluster run with fewer nodes",
      ],
      answer: 1,
      explain: "Overlap is the durability argument: whatever majority committed the entry, every future majority contains a node that has it, so the entry survives elections and crashes.",
    },
  ],
};
