import type { DayContent } from "../types";

/**
 * Day 36 — Consensus.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday36: DayContent = {
  day: 36,
  phase: 2,
  kind: "content",
  title: "Consensus",
  concept: "Raft and Paxos, intuitively",
  minutes: 80,
  sections: [
    {
      heading: "Consensus: agreeing on one value",
      text: `Consensus is the problem underneath everything in this phase: a group of nodes must agree on one value — one leader, one log entry, one configuration — even when some nodes fail and messages are lost. It is harder than it looks: two nodes can each think they won, and the system must never let both act on it.

The safety rule is simple to state and hard to keep: a value is decided only when a majority agrees on it. A majority overlaps any other majority, so two different values cannot both win a majority. That overlap is the whole trick.`,
      examples: [
        {
          title: "Majorities overlap",
          code: String.raw`nodes = {1, 2, 3, 4, 5}
a = {1, 2, 3}
b = {3, 4, 5}
print("two majorities always share a node:", a & b)`,
          expectedOutput: "two majorities always share a node: {3}",
        },
      ],
    },
    {
      heading: "Raft, intuitively",
      text: `Raft elects a leader, and the leader replicates a log. The leader appends entries to its log and sends them to followers; an entry is committed when a majority has stored it. If the leader dies, the followers elect a new one, and the new leader must have the most complete log — which the election rule guarantees, because a candidate needs a majority's votes, and a majority overlaps the majority that committed the entry.

Raft's contribution is understandability: leader election, log replication and safety are separate pieces with clear rules, where Paxos packs them into one elegant but opaque protocol.`,
      examples: [
        {
          title: "Commit needs a majority",
          code: String.raw`nodes = 5
print("entries commit when", nodes // 2 + 1, "nodes have stored them")`,
          expectedOutput: "entries commit when 3 nodes have stored them",
        },
      ],
    },
    {
      heading: "Terms, votes and safety",
      text: `Raft divides time into terms. In each term, a node votes once, for the first candidate that asks. A candidate that collects a majority wins the term and becomes leader. The single vote per term is what prevents two leaders in one term, and the log-completeness rule is what prevents a new leader from losing committed entries.

> Why it matters in production: you will probably never implement Raft — etcd and Consul already did. The interview value is the intuition: majorities overlap, a term's single vote prevents split brain, and a committed entry survives a leader change.`,
      examples: [
        {
          title: "One vote per term",
          code: String.raw`print("a node votes once per term, for the first candidate")
print("two candidates cannot both win a majority in one term")`,
          expectedOutput: "a node votes once per term, for the first candidate\ntwo candidates cannot both win a majority in one term",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`has_quorum\` — whether a set of votes is a majority.
- \`can_win\` — whether a candidate can still win, given votes so far.
- \`RaftVote\` — a tiny voter that votes once per term.`,
      examples: [
        {
          title: "A majority is n//2 + 1",
          code: String.raw`for n in [3, 5, 7]:
    print(n, "nodes need", n // 2 + 1, "votes")`,
          expectedOutput: "3 nodes need 2 votes\n5 nodes need 3 votes\n7 nodes need 4 votes",
        },
      ],
    },
  ],
  challenge: {
    title: "Quorums and a single vote per term",
    prompt: `Implement \`has_quorum\`, \`RaftVote\` and \`committed\`. \`has_quorum(votes, total)\` returns True when votes > total // 2. \`RaftVote\` tracks votes per term: \`vote(term, candidate)\` returns True and records the vote when this term has no vote yet, otherwise False. \`committed(stored_by, total)\` takes a dict of node to the number of log entries stored and returns the highest log index stored on a majority of nodes — that is, sort the stored counts descending and take the value at position total // 2 (the majority's minimum).`,
    starter: String.raw`class RaftVote:
    """One vote per term, for the first candidate that asks."""

    def __init__(self):
        raise NotImplementedError("RaftVote is not implemented yet")

    def vote(self, term, candidate):
        raise NotImplementedError("vote is not implemented yet")


def has_quorum(votes, total):
    """True when votes are a majority of total."""
    raise NotImplementedError("has_quorum is not implemented yet")


def committed(stored_by, total):
    """Highest log index stored on a majority of nodes."""
    raise NotImplementedError("committed is not implemented yet")
`,
    solution: String.raw`class RaftVote:
    """One vote per term, for the first candidate that asks."""

    def __init__(self):
        self.voted = {}

    def vote(self, term, candidate):
        if term in self.voted:
            return False
        self.voted[term] = candidate
        return True


def has_quorum(votes, total):
    """True when votes are a majority of total."""
    return votes > total // 2


def committed(stored_by, total):
    """Highest log index stored on a majority of nodes."""
    counts = sorted(stored_by.values(), reverse=True)
    return counts[total // 2]
`,
    tests: String.raw`def test_raft_vote():
    voter = RaftVote()
    assert voter.vote(1, "a") is True
    assert voter.vote(1, "b") is False
    assert voter.vote(2, "b") is True


def test_has_quorum():
    assert has_quorum(3, 5) is True
    assert has_quorum(2, 5) is False
    assert has_quorum(2, 3) is True


def test_committed():
    assert committed({"n1": 10, "n2": 10, "n3": 8, "n4": 5, "n5": 5}, 5) == 8
    assert committed({"n1": 3, "n2": 3, "n3": 3}, 3) == 3

def _run_tests():
    tests = [
        ("raft vote", test_raft_vote),
        ("has quorum", test_has_quorum),
        ("committed", test_committed)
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
      "A majority is strictly more than half: votes > total // 2.",
      "One vote per term: record the first vote, refuse every later one in the same term.",
      "Minimal fix: sort the stored counts descending and take the value at index total // 2 \u2014 the majority's minimum.",
    ],
  },
  bugHunt: {
    title: "The voter that votes twice in one term",
    prompt: `Two candidates both won the same term and the cluster split its brain. The voter below is the suspect. Only \`vote\` is wrong. Find the bug and fix it.`,
    starter: String.raw`class RaftVote:
    def __init__(self):
        self.voted = {}

    def vote(self, term, candidate):
        self.voted[term] = candidate
        return True
`,
    solution: String.raw`class RaftVote:
    def __init__(self):
        self.voted = {}

    def vote(self, term, candidate):
        if term in self.voted:
            return False
        self.voted[term] = candidate
        return True
`,
    tests: String.raw`def test_one_vote_per_term():
    voter = RaftVote()
    assert voter.vote(1, "a") is True
    assert voter.vote(1, "b") is False


def test_new_term_votes_again():
    voter = RaftVote()
    voter.vote(1, "a")
    assert voter.vote(2, "b") is True

def _run_tests():
    tests = [
        ("one vote per term", test_one_vote_per_term),
        ("new term votes again", test_new_term_votes_again)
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
      "The vote is recorded but never checked. What should happen on the second vote in the same term?",
      "Every vote succeeds, so two candidates can each collect a majority in one term \u2014 a split brain.",
      "Minimal fix: return False when the term already has a recorded vote.",
    ],
  },
  quiz: [
    {
      question: "Why must a consensus decision need a majority?",
      options: [
        "It is faster",
        "Two majorities always overlap, so two different values cannot both win",
        "It is traditional",
        "It saves messages",
      ],
      answer: 1,
      explain: "Majority overlap is the safety trick: any two majorities share a node, so they cannot decide differently.",
    },
    {
      question: "In Raft, when is a log entry committed?",
      options: [
        "When the leader writes it",
        "When a majority of nodes have stored it",
        "When all nodes have it",
        "Immediately",
      ],
      answer: 1,
      explain: "Commit is a majority acknowledgement; after that, the entry survives any leader change.",
    },
    {
      question: "What does one vote per term prevent?",
      options: [
        "Slow elections",
        "Two leaders in the same term \u2014 split brain",
        "Lost votes",
        "Long terms",
      ],
      answer: 1,
      explain: "A node voting once per term means two candidates cannot both win a majority in one term.",
    },
    {
      question: "Why does Raft prefer a candidate with the most complete log?",
      options: [
        "It is faster",
        "So committed entries are never lost when leadership changes",
        "It has more votes",
        "It is the oldest node",
      ],
      answer: 1,
      explain: "The new leader must hold every committed entry; the election rule guarantees that by requiring a majority's votes.",
    },
    {
      question: "Why is Raft preferred over Paxos in interviews?",
      options: [
        "It is faster",
        "It is more understandable \u2014 election, replication and safety are separate, clear pieces",
        "It needs fewer nodes",
        "It is newer",
      ],
      answer: 1,
      explain: "Raft's contribution is understandability: the same safety as Paxos, in a form engineers can reason about.",
    },
  ],
};
