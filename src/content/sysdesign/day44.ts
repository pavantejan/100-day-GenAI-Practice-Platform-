import type { DayContent } from "../types";

/**
 * Day 44 — Replication internals.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday44: DayContent = {
  day: 44,
  phase: 3,
  kind: "content",
  title: "Replication internals",
  concept: "WAL, snapshots, anti-entropy",
  minutes: 80,
  sections: [
    {
      heading: "Write it down before you do it",
      text: `A database does not write a change straight into its tables. It appends the change to a write-ahead log (WAL) first, on disk, and only then applies it. If the machine crashes mid-write, the log is replayed on recovery and nothing committed is lost. The WAL is the durability; the tables are just a cache of what the log says.

Replication is the same log, shipped. The leader streams its WAL to followers, and each follower applies the entries in order. Same log, same order, same state — that is the whole replication contract.`,
      examples: [
        {
          title: "The log is the source of truth",
          code: String.raw`wal = []
wal.append("set balance = 100")
wal.append("set balance = 150")
state = {}
for entry in wal:
    key, _, value = entry[4:].partition(" = ")
    state[key] = int(value)
print("replayed state:", state)`,
          expectedOutput: "replayed state: {'balance': 150}",
        },
        {
          title: "A follower applies entries in order",
          code: String.raw`entries = ["a=1", "a=2", "b=3"]
state = {}
for e in entries:
    k, v = e.split("=")
    state[k] = int(v)
print(state)`,
          expectedOutput: "{'a': 2, 'b': 3}",
        },
      ],
    },
    {
      heading: "Snapshots keep the log short",
      text: `A log that grows forever is a recovery that takes forever. So a replica periodically takes a snapshot — the full state at some index — and throws away the log entries the snapshot already covers. A new follower gets the snapshot plus the entries after it, instead of the whole history.

The boundary matters: a snapshot at index 3 covers entries 1–3. Entries after 3 are still needed. Keep an entry the snapshot already covers and you apply it twice; drop one it does not cover and the replica is missing a change.`,
      examples: [
        {
          title: "A snapshot covers its entries",
          code: String.raw`snapshot_index = 3
log = {1: "a=1", 2: "a=2", 3: "b=3", 4: "a=5"}
kept = {i: v for i, v in log.items() if i > snapshot_index}
print("snapshot covers entries up to:", snapshot_index)
print("kept after snapshot:", kept)`,
          expectedOutput: "snapshot covers entries up to: 3\nkept after snapshot: {4: 'a=5'}",
        },
      ],
    },
    {
      heading: "Anti-entropy: replicas compare notes",
      text: `Even with a log stream, replicas drift — a missed message, a restarted node, a bad disk. Anti-entropy is the background repair: replicas periodically compare what they have and copy the missing entries. The simplest version is a version vector or a Merkle tree, but the shape is the same: find what you are missing, ask for it, apply it in order.

> Why it matters in production: replication lag is the gap between the leader's log and a follower's. Reads from a lagging follower are stale reads, and anti-entropy is what closes the gap when the stream drops a message instead of letting the drift become permanent.`,
      examples: [
        {
          title: "Finding the missing entries",
          code: String.raw`leader = {1, 2, 3, 4, 5}
follower = {1, 2, 4}
missing = sorted(leader - follower)
print("follower is missing:", missing)`,
          expectedOutput: "follower is missing: [3, 5]",
        },
      ],
    },
  ],
  challenge: {
    title: "WAL with snapshots and anti-entropy",
    prompt: `Implement Wal: \`append(entry)\` adds the entry and returns its 1-based index; \`snapshot(up_to)\` records a snapshot at \`up_to\`, drops log entries with index <= up_to, and returns the snapshot index; \`entries_since(index)\` returns the entries with index > index, as a list of \`(index, entry)\` pairs; \`missing(other_indexes)\` returns the sorted list of indexes this WAL has that the other side lacks.`,
    starter: String.raw`class Wal:
    """Write-ahead log with snapshots and anti-entropy helpers."""

    def __init__(self):
        self.entries = {}  # index -> entry
        self.snapshot_index = 0

    def append(self, entry):
        """Append an entry, return its 1-based index."""
        raise NotImplementedError("append is not implemented yet")

    def snapshot(self, up_to):
        """Snapshot at up_to: drop entries with index <= up_to.
        Return the snapshot index."""
        raise NotImplementedError("snapshot is not implemented yet")

    def entries_since(self, index):
        """Entries with index > index, as (index, entry) pairs, in order."""
        raise NotImplementedError("entries_since is not implemented yet")

    def missing(self, other_indexes):
        """Sorted indexes this WAL has that the other side lacks."""
        raise NotImplementedError("missing is not implemented yet")
`,
    solution: String.raw`class Wal:
    """Write-ahead log with snapshots and anti-entropy helpers."""

    def __init__(self):
        self.entries = {}  # index -> entry
        self.snapshot_index = 0

    def append(self, entry):
        """Append an entry, return its 1-based index."""
        index = (max(self.entries) if self.entries else self.snapshot_index) + 1
        self.entries[index] = entry
        return index

    def snapshot(self, up_to):
        """Snapshot at up_to: drop entries with index <= up_to.
        Return the snapshot index."""
        self.entries = {i: e for i, e in self.entries.items() if i > up_to}
        self.snapshot_index = max(self.snapshot_index, up_to)
        return self.snapshot_index

    def entries_since(self, index):
        """Entries with index > index, as (index, entry) pairs, in order."""
        return [(i, self.entries[i]) for i in sorted(self.entries) if i > index]

    def missing(self, other_indexes):
        """Sorted indexes this WAL has that the other side lacks."""
        return sorted(set(self.entries) - set(other_indexes))
`,
    tests: String.raw`def test_append_indexes():
    w = Wal()
    assert w.append("a=1") == 1
    assert w.append("a=2") == 2


def test_snapshot_drops_covered():
    w = Wal()
    for e in ("a=1", "a=2", "b=3", "a=5"):
        w.append(e)
    assert w.snapshot(3) == 3
    assert w.entries_since(0) == [(4, "a=5")]
    assert w.entries_since(3) == [(4, "a=5")]


def test_append_after_snapshot():
    w = Wal()
    for e in ("a=1", "a=2"):
        w.append(e)
    w.snapshot(2)
    assert w.append("b=3") == 3
    assert w.entries_since(2) == [(3, "b=3")]


def test_missing():
    w = Wal()
    for e in ("a=1", "a=2", "b=3", "a=5"):
        w.append(e)
    assert w.missing([1, 2, 4]) == [3]


def test_entries_since_empty():
    w = Wal()
    w.append("a=1")
    assert w.entries_since(1) == []


def _run_tests():
    tests = [
        ("append returns 1-based indexes", test_append_indexes),
        ("snapshot drops covered entries", test_snapshot_drops_covered),
        ("append continues after snapshot", test_append_after_snapshot),
        ("missing entries listed", test_missing),
        ("entries_since with nothing new", test_entries_since_empty),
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
      "The next index is one more than the highest index the WAL has ever had \u2014 a snapshot must not reset the counter.",
      "snapshot keeps only entries with index > up_to, and records up_to as the new snapshot index.",
      "Minimal fix: append uses max(entries) or snapshot_index, whichever is higher, plus one; snapshot filters to i > up_to; entries_since filters to i > index in sorted order.",
    ],
  },
  bugHunt: {
    title: "The snapshot that kept applying the same entry twice",
    prompt: `After every snapshot, replicas replayed one entry twice — the entry at the snapshot boundary. Balances drifted by exactly one update. The \`snapshot\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`class Wal:
    def __init__(self):
        self.entries = {}
        self.snapshot_index = 0

    def append(self, entry):
        index = (max(self.entries) if self.entries else self.snapshot_index) + 1
        self.entries[index] = entry
        return index

    def snapshot(self, up_to):
        self.entries = {i: e for i, e in self.entries.items() if i >= up_to}
        self.snapshot_index = max(self.snapshot_index, up_to)
        return self.snapshot_index

    def entries_since(self, index):
        return [(i, self.entries[i]) for i in sorted(self.entries) if i > index]
`,
    solution: String.raw`class Wal:
    def __init__(self):
        self.entries = {}
        self.snapshot_index = 0

    def append(self, entry):
        index = (max(self.entries) if self.entries else self.snapshot_index) + 1
        self.entries[index] = entry
        return index

    def snapshot(self, up_to):
        self.entries = {i: e for i, e in self.entries.items() if i > up_to}
        self.snapshot_index = max(self.snapshot_index, up_to)
        return self.snapshot_index

    def entries_since(self, index):
        return [(i, self.entries[i]) for i in sorted(self.entries) if i > index]
`,
    tests: String.raw`def test_snapshot_boundary_not_kept():
    w = Wal()
    for e in ("a=1", "a=2", "b=3"):
        w.append(e)
    w.snapshot(2)
    assert 2 not in w.entries
    assert w.entries_since(2) == [(3, "b=3")]


def test_snapshot_keeps_later():
    w = Wal()
    for e in ("a=1", "a=2", "b=3"):
        w.append(e)
    w.snapshot(1)
    assert w.entries_since(1) == [(2, "a=2"), (3, "b=3")]


def _run_tests():
    tests = [
        ("snapshot boundary entry is dropped", test_snapshot_boundary_not_kept),
        ("later entries are kept", test_snapshot_keeps_later),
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
      "A snapshot at index 2 covers entries 1 and 2. Which entries should survive it?",
      "The filter keeps entries with index >= up_to, so the boundary entry stays in the log and gets replayed.",
      "Minimal fix: keep entries with index > up_to, not >= up_to.",
    ],
  },
  quiz: [
    {
      question: "Why does a database write to the WAL before applying the change to its tables?",
      options: [
        "The WAL is faster to read",
        "So a crash loses nothing committed \u2014 the log is replayed on recovery",
        "To save disk space",
        "To avoid locking the tables",
      ],
      answer: 1,
      explain: "The WAL is the durability. Tables are a cache of the log; after a crash, replaying the log restores every committed change.",
    },
    {
      question: "A replica takes a snapshot at index 3. Which log entries can it safely drop?",
      options: [
        "All of them",
        "Entries 1\u20133, which the snapshot already covers",
        "Entries after 3",
        "None \u2014 snapshots never drop entries",
      ],
      answer: 1,
      explain: "The snapshot is the full state at index 3, so entries 1\u20133 are already inside it. Entries after 3 are still needed.",
    },
    {
      question: "What is anti-entropy for?",
      options: [
        "Encrypting the replication stream",
        "Background repair: replicas compare what they have and copy the missing entries",
        "Compressing the WAL",
        "Electing a new leader",
      ],
      answer: 1,
      explain: "Streams drop messages and nodes restart. Anti-entropy periodically compares replicas and closes the gap, instead of letting drift become permanent.",
    },
    {
      question: "A follower applies replicated entries out of order. What breaks?",
      options: [
        "Nothing \u2014 order does not matter",
        "The follower's state diverges from the leader's, because later entries may depend on earlier ones",
        "The WAL grows faster",
        "The leader crashes",
      ],
      answer: 1,
      explain: "Replication is same log, same order, same state. Applying entry 5 before entry 4 produces a state the leader never had.",
    },
    {
      question: "A snapshot at index 3 keeps the entry at index 3 in the log as well. What happens on replay?",
      options: [
        "Nothing \u2014 replays are free",
        "Entry 3 is applied twice, and the state drifts by one update",
        "The snapshot is ignored",
        "The log is truncated",
      ],
      answer: 1,
      explain: "The boundary entry is inside the snapshot and in the log. Replaying it applies the same change twice \u2014 the classic off-by-one in snapshot code.",
    },
  ],
};
