import type { DayContent } from "../types";

/**
 * Day 24 — Consistency models.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday24: DayContent = {
  day: 24,
  phase: 2,
  kind: "content",
  title: "Consistency models",
  concept: "Weak, eventual, strong, read-your-writes",
  minutes: 80,
  sections: [
    {
      heading: "Consistency is a spectrum",
      text: `Consistency asks: after a write, what do reads see? Strong consistency says every read sees the latest write, everywhere, immediately. Eventual consistency says reads will see it — eventually — but a read right after a write may see the old value. Weak consistency promises even less.

The spectrum is a trade-off with availability and latency. Strong consistency needs coordination, and coordination costs round trips. Eventual consistency lets replicas answer from local data, fast, and converge later.`,
      examples: [
        {
          title: "The spectrum",
          code: String.raw`models = ["strong", "read-your-writes", "eventual", "weak"]
print("strongest -> weakest:", models)
print("strong costs coordination; eventual costs staleness")`,
          expectedOutput: "strongest -> weakest: ['strong', 'read-your-writes', 'eventual', 'weak']\nstrong costs coordination; eventual costs staleness",
        },
      ],
    },
    {
      heading: "Read-your-writes: the one users notice",
      text: `The consistency guarantee users actually feel is read-your-writes: after I change my name, I see the new name. A system can be eventually consistent globally and still give each user this guarantee, by routing their reads to the replica that has their write, or by keeping a session token of the last write's version.

The classic bug is the opposite: a user posts a comment, refreshes, and it is gone — because the read hit a replica that had not received the write yet. The fix is session stickiness to the leader, or a version check on read.`,
      examples: [
        {
          title: "A stale read after a write",
          code: String.raw`leader = {"name": "Ada"}
replica = {"name": "Ada"}  # not yet replicated
print("leader says:", leader["name"])
print("replica still says:", replica["name"])
print("the user just changed their name — and cannot see it")`,
          expectedOutput: "leader says: Ada\nreplica still says: Ada\nthe user just changed their name \u2014 and cannot see it",
        },
      ],
    },
    {
      heading: "Choosing a model",
      text: `Money wants strong consistency: a bank balance must not show two different values to two different readers. A social feed wants eventual: a like count a second stale is invisible, and the system stays fast under load. A shopping cart wants read-your-writes: my cart must show what I just added, even if other users see it a moment later.

> Why it matters in production: the interview question is always "what breaks if this is eventually consistent?" If the answer is "someone loses money or sees their own action vanish", the model is wrong for that data.`,
      examples: [
        {
          title: "Match the model to the data",
          code: String.raw`needs = {"bank balance": "strong", "like count": "eventual", "my own cart": "read-your-writes"}
for data, model in needs.items():
    print(data, "->", model)`,
          expectedOutput: "bank balance -> strong\nlike count -> eventual\nmy own cart -> read-your-writes",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`SessionStore\` — a store that gives read-your-writes within a session.
- \`is_stale\` — say whether a replica's version is behind the leader's.
- \`pick_model\` — choose a consistency model from the data's requirements.`,
      examples: [
        {
          title: "Versions make staleness visible",
          code: String.raw`leader_version = 5
replica_version = 3
print("stale:", replica_version < leader_version)
print("behind by", leader_version - replica_version, "writes")`,
          expectedOutput: "stale: True\nbehind by 2 writes",
        },
      ],
    },
  ],
  challenge: {
    title: "Read-your-writes sessions and staleness",
    prompt: `Implement the \`SessionStore\` class and the \`pick_model\` function. \`SessionStore\` wraps a dict \`store\` and a dict \`replica\`: \`write(key, value)\` writes to the store and records the version; \`read(key)\` returns the store value when the key was written in this session, otherwise the replica value (or None). \`pick_model(needs_strong, needs_own_writes)\` returns "strong" when strong consistency is needed, "read-your-writes" when only the user's own writes must be visible, and "eventual" otherwise. Also implement \`is_stale(replica_version, leader_version)\` returning replica_version < leader_version.`,
    starter: String.raw`def is_stale(replica_version, leader_version):
    """True when the replica is behind the leader."""
    raise NotImplementedError("is_stale is not implemented yet")


def pick_model(needs_strong, needs_own_writes):
    """Choose strong, read-your-writes or eventual."""
    raise NotImplementedError("pick_model is not implemented yet")


class SessionStore:
    """A store that guarantees read-your-writes within a session."""

    def __init__(self, store, replica):
        raise NotImplementedError("SessionStore is not implemented yet")

    def write(self, key, value):
        raise NotImplementedError("write is not implemented yet")

    def read(self, key):
        raise NotImplementedError("read is not implemented yet")
`,
    solution: String.raw`def is_stale(replica_version, leader_version):
    """True when the replica is behind the leader."""
    return replica_version < leader_version


def pick_model(needs_strong, needs_own_writes):
    """Choose strong, read-your-writes or eventual."""
    if needs_strong:
        return "strong"
    if needs_own_writes:
        return "read-your-writes"
    return "eventual"


class SessionStore:
    """A store that guarantees read-your-writes within a session."""

    def __init__(self, store, replica):
        self.store = store
        self.replica = replica
        self.written = set()

    def write(self, key, value):
        self.store[key] = value
        self.written.add(key)

    def read(self, key):
        if key in self.written:
            return self.store.get(key)
        return self.replica.get(key)
`,
    tests: String.raw`def test_is_stale():
    assert is_stale(3, 5) is True
    assert is_stale(5, 5) is False
    assert is_stale(6, 5) is False


def test_pick_model():
    assert pick_model(True, True) == "strong"
    assert pick_model(False, True) == "read-your-writes"
    assert pick_model(False, False) == "eventual"


def test_session_store():
    store, replica = {}, {"name": "Ada"}
    session = SessionStore(store, replica)
    assert session.read("name") == "Ada"
    session.write("name", "Grace")
    assert session.read("name") == "Grace"
    assert session.read("missing") is None

def _run_tests():
    tests = [
        ("is stale", test_is_stale),
        ("pick model", test_pick_model),
        ("session store", test_session_store)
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
      "Staleness is a version comparison: the replica is stale when its version is behind the leader's.",
      "Strong wins over read-your-writes, which wins over eventual \u2014 check in that order.",
      "Minimal fix: remember which keys the session wrote, and read those from the store, not the replica.",
    ],
  },
  bugHunt: {
    title: "The session that reads its own writes from the stale replica",
    prompt: `A user changes their name, refreshes, and sees the old name. The session store below is the suspect. Only \`read\` is wrong. Find the bug and fix it.`,
    starter: String.raw`class SessionStore:
    def __init__(self, store, replica):
        self.store = store
        self.replica = replica
        self.written = set()

    def write(self, key, value):
        self.store[key] = value
        self.written.add(key)

    def read(self, key):
        return self.replica.get(key)
`,
    solution: String.raw`class SessionStore:
    def __init__(self, store, replica):
        self.store = store
        self.replica = replica
        self.written = set()

    def write(self, key, value):
        self.store[key] = value
        self.written.add(key)

    def read(self, key):
        if key in self.written:
            return self.store.get(key)
        return self.replica.get(key)
`,
    tests: String.raw`def test_own_write_visible():
    session = SessionStore({}, {"name": "Ada"})
    session.write("name", "Grace")
    assert session.read("name") == "Grace"


def test_unwritten_reads_replica():
    session = SessionStore({}, {"name": "Ada"})
    assert session.read("name") == "Ada"

def _run_tests():
    tests = [
        ("own write visible", test_own_write_visible),
        ("unwritten reads replica", test_unwritten_reads_replica)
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
      "Read-your-writes means a key the session wrote must come from the store. Where does read look?",
      "read always consults the replica, so a fresh write is invisible until replication catches up.",
      "Minimal fix: when the key is in the written set, read it from the store.",
    ],
  },
  quiz: [
    {
      question: "What does strong consistency guarantee?",
      options: [
        "Reads are fast",
        "Every read sees the latest write, everywhere, immediately",
        "Writes never fail",
        "Replicas are identical forever",
      ],
      answer: 1,
      explain: "Strong consistency means no stale reads anywhere; it costs coordination to achieve.",
    },
    {
      question: "What is read-your-writes?",
      options: [
        "Everyone sees your write instantly",
        "You always see your own writes, even if others see them later",
        "Writes are synchronous",
        "Reads never hit a replica",
      ],
      answer: 1,
      explain: "It is the per-user guarantee: after I change something, I see the change \u2014 even in an eventually consistent system.",
    },
    {
      question: "Why is eventual consistency acceptable for a like count?",
      options: [
        "Likes do not matter",
        "A like count a second stale is invisible, and the system stays fast",
        "Likes are never read",
        "It is cheaper to store",
      ],
      answer: 1,
      explain: "The staleness is unnoticeable for that data, so the latency and availability win is worth it.",
    },
    {
      question: "A user posts a comment and it vanishes on refresh. What happened?",
      options: [
        "The comment was deleted",
        "The read hit a replica that had not received the write yet",
        "The database is down",
        "The user logged out",
      ],
      answer: 1,
      explain: "Without read-your-writes, a read can land on a lagging replica and the user's own action disappears.",
    },
    {
      question: "Which data most needs strong consistency?",
      options: [
        "A like count",
        "A bank balance",
        "A news feed",
        "A profile picture",
      ],
      answer: 1,
      explain: "Money must not show two different values to two readers; the cost of coordination is worth paying there.",
    },
  ],
};
