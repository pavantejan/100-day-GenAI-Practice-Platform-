import type { DayContent } from "../types";

/**
 * Day 34 — Distributed locks.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday34: DayContent = {
  day: 34,
  phase: 2,
  kind: "content",
  title: "Distributed locks",
  concept: "Fencing, leases, Redlock",
  minutes: 80,
  sections: [
    {
      heading: "A lock across machines",
      text: `Two processes on different machines need to agree that only one of them runs a job. A local mutex cannot do it — the processes do not share memory. A distributed lock is a lock held in a shared store: Redis, ZooKeeper, etcd. Acquire it, do the work, release it.

The hard part is not acquiring the lock. It is everything that happens when the holder dies, the network partitions, or the lock is held too long. A lock that is never released is a deadlock; a lock released by the wrong process is a disaster.`,
      examples: [
        {
          title: "One holder at a time",
          code: String.raw`lock = {"owner": None}
print("acquire when owner is None, release only if you are the owner")`,
          expectedOutput: "acquire when owner is None, release only if you are the owner",
        },
      ],
    },
    {
      heading: "Leases and fencing tokens",
      text: `A lease is a lock with an expiry: hold it for 30 seconds, renew it while you work, lose it when you stop renewing. If the holder crashes, the lease expires and someone else can take over — no deadlock, no manual cleanup.

A fencing token is a monotonically increasing number handed out with each lock acquisition. The storage checks the token on every write and rejects writes from an old token. That stops the classic failure: a process that was paused, lost its lock, and wakes up thinking it still holds it.`,
      examples: [
        {
          title: "Old tokens are rejected",
          code: String.raw`current_token = 5
print("write with token 3:", "rejected" if 3 < current_token else "accepted")
print("write with token 5:", "accepted")`,
          expectedOutput: "write with token 3: rejected\nwrite with token 5: accepted",
        },
      ],
    },
    {
      heading: "Redlock, and the argument about it",
      text: `Redlock acquires the lock on a majority of independent Redis nodes, with a short timeout on each attempt. It is simple and widely used — and famously contested: its critics argue that clock skew and GC pauses can break its safety, and that a single-node lock with fencing is safer in practice.

Watch the playlist video "Design Distributed Locks" (https://youtube.com/playlist?list=PLtUBJBQF5VJgSzegWtlFiNTWehra8eSHU) — it walks through the lock, the lease and the fencing token, which are the three ideas this day turns on.

> Why it matters in production: the interview question is never "how do you take a lock" — it is "what happens when the holder dies, or the clock skews, or two holders think they hold it?" The lease and the fencing token are the answers.`,
      examples: [
        {
          title: "Majority wins",
          code: String.raw`nodes = 5
print("Redlock needs a majority:", nodes // 2 + 1, "of", nodes, "nodes")`,
          expectedOutput: "Redlock needs a majority: 3 of 5 nodes",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`Lock\` — a lease-based lock with acquire, release and expiry.
- \`fenced_write\` — accept a write only when its token is current.
- \`redlock_quorum\` — how many nodes a majority needs.`,
      examples: [
        {
          title: "A lease expires on its own",
          code: String.raw`lease_until = 100
now = 150
print("lease expired:", now > lease_until)
print("a crashed holder stops blocking everyone")`,
          expectedOutput: "lease expired: True\na crashed holder stops blocking everyone",
        },
      ],
    },
  ],
  challenge: {
    title: "Lease locks and fencing tokens",
    prompt: `Implement the \`LeaseLock\` class and \`fenced_write\`. \`LeaseLock\` has \`acquire(owner, now, ttl)\` returning True and recording the owner and expiry when the lock is free or expired, otherwise False; \`release(owner)\` frees the lock only when the caller is the current owner; \`holder(now)\` returns the owner when the lease has not expired, else None. \`fenced_write(current_token, token, value)\` returns ("ok", value) when token >= current_token, otherwise ("rejected", None). Also implement \`quorum(n)\` returning n // 2 + 1.`,
    starter: String.raw`class LeaseLock:
    """A lock with a lease: it expires if the holder stops renewing."""

    def __init__(self):
        raise NotImplementedError("LeaseLock is not implemented yet")

    def acquire(self, owner, now, ttl):
        raise NotImplementedError("acquire is not implemented yet")

    def release(self, owner):
        raise NotImplementedError("release is not implemented yet")

    def holder(self, now):
        raise NotImplementedError("holder is not implemented yet")


def fenced_write(current_token, token, value):
    """Accept the write only when its fencing token is current."""
    raise NotImplementedError("fenced_write is not implemented yet")


def quorum(n):
    """Nodes needed for a majority."""
    raise NotImplementedError("quorum is not implemented yet")
`,
    solution: String.raw`class LeaseLock:
    """A lock with a lease: it expires if the holder stops renewing."""

    def __init__(self):
        self.owner = None
        self.expiry = 0

    def acquire(self, owner, now, ttl):
        if self.owner is not None and now < self.expiry:
            return False
        self.owner = owner
        self.expiry = now + ttl
        return True

    def release(self, owner):
        if self.owner == owner:
            self.owner = None
            self.expiry = 0

    def holder(self, now):
        if self.owner is not None and now < self.expiry:
            return self.owner
        return None


def fenced_write(current_token, token, value):
    """Accept the write only when its fencing token is current."""
    if token >= current_token:
        return ("ok", value)
    return ("rejected", None)


def quorum(n):
    """Nodes needed for a majority."""
    return n // 2 + 1
`,
    tests: String.raw`def test_lease_lock():
    lock = LeaseLock()
    assert lock.acquire("a", 0, 10) is True
    assert lock.acquire("b", 5, 10) is False
    assert lock.holder(5) == "a"
    assert lock.acquire("b", 10, 10) is True  # expired at exactly now + ttl
    lock.release("a")  # a is not the owner; no-op
    assert lock.holder(11) == "b"
    lock.release("b")
    assert lock.holder(11) is None


def test_fenced_write():
    assert fenced_write(5, 5, "x") == ("ok", "x")
    assert fenced_write(5, 6, "x") == ("ok", "x")
    assert fenced_write(5, 3, "x") == ("rejected", None)


def test_quorum():
    assert quorum(5) == 3
    assert quorum(3) == 2
    assert quorum(1) == 1

def _run_tests():
    tests = [
        ("lease lock", test_lease_lock),
        ("fenced write", test_fenced_write),
        ("quorum", test_quorum)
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
      "Acquire succeeds when the lock is free or the lease has expired; otherwise it fails.",
      "Release only frees the lock for the current owner \u2014 a stranger's release is a no-op.",
      "Minimal fix: expiry is now + ttl; a write is fenced when its token is below the current one.",
    ],
  },
  bugHunt: {
    title: "The lock anyone can steal",
    prompt: `A job ran twice because a second process released the first process's lock and took it. The \`release\` below is the suspect. Only \`release\` is wrong. Find the bug and fix it.`,
    starter: String.raw`class LeaseLock:
    def __init__(self):
        self.owner = None
        self.expiry = 0

    def acquire(self, owner, now, ttl):
        if self.owner is not None and now < self.expiry:
            return False
        self.owner = owner
        self.expiry = now + ttl
        return True

    def release(self, owner):
        self.owner = None
        self.expiry = 0

    def holder(self, now):
        if self.owner is not None and now < self.expiry:
            return self.owner
        return None
`,
    solution: String.raw`class LeaseLock:
    def __init__(self):
        self.owner = None
        self.expiry = 0

    def acquire(self, owner, now, ttl):
        if self.owner is not None and now < self.expiry:
            return False
        self.owner = owner
        self.expiry = now + ttl
        return True

    def release(self, owner):
        if self.owner == owner:
            self.owner = None
            self.expiry = 0

    def holder(self, now):
        if self.owner is not None and now < self.expiry:
            return self.owner
        return None
`,
    tests: String.raw`def test_stranger_cannot_release():
    lock = LeaseLock()
    lock.acquire("a", 0, 100)
    lock.release("b")
    assert lock.holder(5) == "a"


def test_owner_can_release():
    lock = LeaseLock()
    lock.acquire("a", 0, 100)
    lock.release("a")
    assert lock.holder(5) is None

def _run_tests():
    tests = [
        ("stranger cannot release", test_stranger_cannot_release),
        ("owner can release", test_owner_can_release)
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
      "Release takes an owner argument. Does it check it?",
      "Any process can release any lock, so a second process can steal the lock mid-job.",
      "Minimal fix: only clear the lock when the caller is the current owner.",
    ],
  },
  quiz: [
    {
      question: "Why can't a local mutex lock work across machines?",
      options: [
        "It is too slow",
        "Processes on different machines do not share memory, so the lock must live in a shared store",
        "It needs more CPU",
        "It is not fair",
      ],
      answer: 1,
      explain: "A mutex guards memory in one process; distributed processes need a lock in Redis, ZooKeeper or etcd.",
    },
    {
      question: "What is a lease?",
      options: [
        "A permanent lock",
        "A lock with an expiry \u2014 it frees itself when the holder stops renewing",
        "A read lock",
        "A lock without an owner",
      ],
      answer: 1,
      explain: "Leases expire, so a crashed holder stops blocking everyone without manual cleanup.",
    },
    {
      question: "What does a fencing token prevent?",
      options: [
        "Slow writes",
        "A paused process that lost its lock waking up and writing as if it still holds it",
        "Deadlocks",
        "Network partitions",
      ],
      answer: 1,
      explain: "The token is checked on every write; stale tokens are rejected, so only the current holder's writes land.",
    },
    {
      question: "What does Redlock require?",
      options: [
        "One Redis node",
        "A majority of independent Redis nodes",
        "No timeout",
        "A single lock",
      ],
      answer: 1,
      explain: "Redlock acquires the lock on a majority of nodes, so a minority failing does not block or falsely grant it.",
    },
    {
      question: "A lock is never released because its holder crashed. What saves the system?",
      options: [
        "A bigger lock",
        "A lease expiry \u2014 the lock frees itself after the TTL",
        "A manual restart",
        "A second lock",
      ],
      answer: 1,
      explain: "Without a lease, a crashed holder deadlocks everyone; with one, the lock expires and another process can proceed.",
    },
  ],
};
