import type { DayContent } from "../types";

/**
 * Day 28 — Database scaling: replication.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday28: DayContent = {
  day: 28,
  phase: 2,
  kind: "content",
  title: "Database scaling: replication",
  concept: "Leader-follower, multi-leader",
  minutes: 80,
  sections: [
    {
      heading: "One writer, many readers",
      text: `Replication copies data to more than one machine. The leader takes writes and streams them to followers, which serve reads. Writes stay on one machine, so there is no write conflict; reads scale by adding followers. The cost is lag: a follower is always slightly behind the leader, and a read from a follower can be stale.

That lag is the design question. A dashboard can read from a follower; a user reading their own just-written post cannot — or rather, should not, unless you want the "my post vanished" bug from Day 24.`,
      examples: [
        {
          title: "Lag is a number",
          code: String.raw`leader_version = 100
follower_version = 97
print("replication lag:", leader_version - follower_version, "writes")`,
          expectedOutput: "replication lag: 3 writes",
        },
      ],
    },
    {
      heading: "Synchronous vs asynchronous",
      text: `Synchronous replication waits: the write is not acknowledged until a follower confirms it. It is slower, and a dead follower blocks writes — but the data is safe on two machines before the client hears "done". Asynchronous replication acknowledges immediately and streams later: fast, and a leader crash can lose the writes that had not yet replicated.

The choice is durability versus latency, and the middle ground is semi-synchronous: wait for one follower, not all of them. Most production systems live in that middle.`,
      examples: [
        {
          title: "The durability trade-off",
          code: String.raw`print("sync: slow, safe — acknowledged only when a follower confirms")
print("async: fast, risky — a crash can lose unreplicated writes")
print("semi-sync: wait for one follower — the usual middle")`,
          expectedOutput: "sync: slow, safe \u2014 acknowledged only when a follower confirms\nasync: fast, risky \u2014 a crash can lose unreplicated writes\nsemi-sync: wait for one follower \u2014 the usual middle",
        },
      ],
    },
    {
      heading: "Multi-leader: writes everywhere, conflicts somewhere",
      text: `Multi-leader lets every region take writes, which is what a global product needs for latency — a user in India should not wait for a round trip to Virginia to post. The price is conflicts: two leaders can accept writes to the same row, and the system must resolve them when the writes meet.

Watch the playlist video "Database Replication Explained" (https://youtube.com/playlist?list=PLtUBJBQF5VJgSzegWtlFiNTWehra8eSHU) — it shows leader-follower and multi-leader side by side, which is the comparison this day turns on.

> Why it matters in production: replication is the first database scaling answer, and lag is its first failure mode. Name the lag, name who can read from a follower, and name what happens when the leader dies.`,
      examples: [
        {
          title: "Conflicts need a rule",
          code: String.raw`print("two leaders, one row, two writes — who wins?")
print("last-write-wins, a merge rule, or a human")`,
          expectedOutput: "two leaders, one row, two writes \u2014 who wins?\nlast-write-wins, a merge rule, or a human",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`replicate\` — apply a leader's log to a follower, tracking lag.
- \`read_from\` — choose leader or follower for a read, by staleness tolerance.
- \`promote\` — pick the most up-to-date follower as the new leader.`,
      examples: [
        {
          title: "The freshest follower leads",
          code: String.raw`followers = {"f1": 97, "f2": 99, "f3": 95}
print("promote:", max(followers, key=followers.get))`,
          expectedOutput: "promote: f2",
        },
      ],
    },
  ],
  challenge: {
    title: "Leader-follower replication, simulated",
    prompt: `Implement \`apply_log\`, \`choose_read\` and \`promote\`. \`apply_log(follower, entries)\` applies a list of (key, value) writes to a follower dict in order and returns the number of entries applied. \`choose_read(needs_fresh, lag)\` returns "leader" when the read needs fresh data or the follower lag is more than 0, otherwise "follower". \`promote(followers)\` takes a dict of follower name to last applied log index and returns the name with the highest index, or None when there are no followers; ties break by the order the followers appear.`,
    starter: String.raw`def apply_log(follower, entries):
    """Apply writes to the follower; return how many were applied."""
    raise NotImplementedError("apply_log is not implemented yet")


def choose_read(needs_fresh, lag):
    """Leader or follower for this read."""
    raise NotImplementedError("choose_read is not implemented yet")


def promote(followers):
    """Most up-to-date follower, or None."""
    raise NotImplementedError("promote is not implemented yet")
`,
    solution: String.raw`def apply_log(follower, entries):
    """Apply writes to the follower; return how many were applied."""
    for key, value in entries:
        follower[key] = value
    return len(entries)


def choose_read(needs_fresh, lag):
    """Leader or follower for this read."""
    if needs_fresh or lag > 0:
        return "leader"
    return "follower"


def promote(followers):
    """Most up-to-date follower, or None."""
    if not followers:
        return None
    best = None
    for name, index in followers.items():
        if best is None or index > followers[best]:
            best = name
    return best
`,
    tests: String.raw`def test_apply_log():
    follower = {"a": 1}
    assert apply_log(follower, [("b", 2), ("a", 3)]) == 2
    assert follower == {"a": 3, "b": 2}


def test_choose_read():
    assert choose_read(True, 0) == "leader"
    assert choose_read(False, 5) == "leader"
    assert choose_read(False, 0) == "follower"


def test_promote():
    assert promote({"f1": 97, "f2": 99, "f3": 95}) == "f2"
    assert promote({}) is None
    assert promote({"f1": 10, "f2": 10}) == "f1"

def _run_tests():
    tests = [
        ("apply log", test_apply_log),
        ("choose read", test_choose_read),
        ("promote", test_promote)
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
      "Apply the log entries in order \u2014 a later write to the same key overwrites the earlier one.",
      "Fresh reads and lagging followers both go to the leader; only a caught-up follower serves stale-tolerant reads.",
      "Minimal fix: track the highest log index, keeping the first follower on a tie.",
    ],
  },
  bugHunt: {
    title: "The failover that promotes the stalest follower",
    prompt: `After a leader crash, the new leader was missing the last hundred writes. The \`promote\` below is the suspect. Only \`promote\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def promote(followers):
    if not followers:
        return None
    best = None
    for name, index in followers.items():
        if best is None or index < followers[best]:
            best = name
    return best
`,
    solution: String.raw`def promote(followers):
    if not followers:
        return None
    best = None
    for name, index in followers.items():
        if best is None or index > followers[best]:
            best = name
    return best
`,
    tests: String.raw`def test_promotes_freshest():
    assert promote({"f1": 97, "f2": 99, "f3": 95}) == "f2"


def test_tie_keeps_first():
    assert promote({"f1": 10, "f2": 10}) == "f1"

def _run_tests():
    tests = [
        ("promotes freshest", test_promotes_freshest),
        ("tie keeps first", test_tie_keeps_first)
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
      "The new leader should be the follower that is least behind. Which comparison picks that one?",
      "The comparison is flipped: it keeps the smallest index, promoting the stalest follower and losing the most writes.",
      "Minimal fix: keep the follower when its index is greater than the current best.",
    ],
  },
  quiz: [
    {
      question: "Why replicate a database?",
      options: [
        "To make writes faster",
        "To scale reads across followers and survive a leader failure",
        "To save disk",
        "To encrypt data",
      ],
      answer: 1,
      explain: "Followers serve reads and stand by to become the leader; the leader stays the single writer.",
    },
    {
      question: "What is replication lag?",
      options: [
        "The time a write takes",
        "How far behind the leader a follower is",
        "Network latency",
        "The failover time",
      ],
      answer: 1,
      explain: "Lag is the gap between leader and follower; a read from a lagging follower can be stale.",
    },
    {
      question: "When is synchronous replication the right choice?",
      options: [
        "When latency matters most",
        "When a write must be safe on two machines before the client hears 'done'",
        "When there are many followers",
        "When reads dominate",
      ],
      answer: 1,
      explain: "Sync waits for a follower's confirmation, so acknowledged writes survive a leader crash \u2014 at the cost of latency.",
    },
    {
      question: "What does multi-leader buy, and what does it cost?",
      options: [
        "Faster reads; nothing",
        "Writes in every region for latency; write conflicts that need a resolution rule",
        "Simpler code; more servers",
        "Strong consistency; availability",
      ],
      answer: 1,
      explain: "Multi-leader removes the cross-region write round trip, but two leaders can write the same row and the merge must be designed.",
    },
    {
      question: "The leader dies. Which follower should be promoted?",
      options: [
        "The first one",
        "The most up-to-date \u2014 the highest log index \u2014 to lose the fewest writes",
        "The one with the most disk",
        "A random one",
      ],
      answer: 1,
      explain: "Promoting the freshest follower minimises lost writes; promoting a stale one throws away committed work.",
    },
  ],
};
