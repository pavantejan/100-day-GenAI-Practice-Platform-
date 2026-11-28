import type { DayContent } from "../types";

/**
 * Day 45 — Distributed consistency.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday45: DayContent = {
  day: 45,
  phase: 3,
  kind: "content",
  title: "Distributed consistency",
  concept: "Linearizability, quorum reads and writes",
  minutes: 80,
  sections: [
    {
      heading: "How strong is 'consistent'?",
      text: `Consistency is a spectrum, and each level buys something with latency. Weak consistency promises nothing about when a write becomes visible. Eventual consistency promises it will, given time. Strong consistency — linearizability — promises that once a write returns, every later read sees it, as if there were one single copy of the data.

Most systems live in the middle: read-your-writes (you always see your own updates), monotonic reads (you never see an older value after a newer one), and causal consistency (related writes appear in order). The interview question is always the same: which guarantee does this feature actually need, and what are you paying for the stronger one?`,
      examples: [
        {
          title: "Read-your-writes, or a confusing UI",
          code: String.raw`# You change your display name, reload, and see the old one:
# that is a read-your-writes violation. Your own writes must be visible to you.
writes = {"name": "Pavan"}
reads_after_write = {"name": "Pavan"}
print("read-your-writes holds:", reads_after_write["name"] == writes["name"])`,
          expectedOutput: "read-your-writes holds: True",
        },
        {
          title: "Monotonic reads: never go backwards",
          code: String.raw`seen_versions = [3, 3, 4, 4, 5]
print("never goes backwards:", all(b >= a for a, b in zip(seen_versions, seen_versions[1:])))`,
          expectedOutput: "never goes backwards: True",
        },
      ],
    },
    {
      heading: "Quorums: the arithmetic of agreement",
      text: `With N replicas, a write quorum W and a read quorum R, the rule W + R > N guarantees every read overlaps with the last write. With N = 5, W = 3 and R = 3, any read touches at least one replica that saw the latest write — so the reader can pick the value with the highest version and return it.

Tune the numbers to the workload: W = 5, R = 1 makes writes slow and reads fast; W = 1, R = 5 is the opposite. The sum is what matters — drop below N and a read can miss the latest write entirely.`,
      examples: [
        {
          title: "W + R > N guarantees overlap",
          code: String.raw`for N, W, R in [(5, 3, 3), (5, 5, 1), (5, 1, 5), (5, 2, 2)]:
    print(f"N={N} W={W} R={R}: overlap guaranteed:", W + R > N)`,
          expectedOutput: "N=5 W=3 R=3: overlap guaranteed: True\nN=5 W=5 R=1: overlap guaranteed: True\nN=5 W=1 R=5: overlap guaranteed: True\nN=5 W=2 R=2: overlap guaranteed: False",
        },
      ],
    },
    {
      heading: "Linearizability is expensive \u2014 spend it where it counts",
      text: `Linearizability needs a quorum on every operation, and a quorum needs a round trip to a majority. That is fine for a bank balance and wasteful for a like count. The skill is choosing per feature: strong for money, ledgers and locks; eventual for feeds, counts and caches.

> Why it matters in production: the most common consistency bug is not a broken quorum — it is a feature that assumed strong consistency and got eventual. Name the guarantee each feature needs, in the design doc, before the code is written.`,
      examples: [
        {
          title: "Versioned values make the newest one obvious",
          code: String.raw`replicas = [("v1", 1), ("v3", 3), ("v2", 2)]
newest = max(replicas, key=lambda r: r[1])
print("newest value:", newest)`,
          expectedOutput: "newest value: ('v3', 3)",
        },
      ],
    },
  ],
  challenge: {
    title: "Quorum store with versioned values",
    prompt: `Implement QuorumStore with N=5 replicas, W=3, R=3. \`write(key, value)\` stamps a new version (starting at 1, incrementing per write to that key) and stores \`(value, version)\` on the first W replicas; \`read(key)\` reads the first R replicas and returns the value with the highest version, or None when no replica has the key; \`version(key)\` returns the highest version stored for the key, or 0. \`stale_replica(index, key, value, version)\` is a test helper that overwrites one replica directly to simulate lag.`,
    starter: String.raw`class QuorumStore:
    """N=5 replicas, write quorum W=3, read quorum R=3."""

    def __init__(self, n=5, w=3, r=3):
        self.n = n
        self.w = w
        self.r = r
        self.replicas = [dict() for _ in range(n)]
        self.versions = {}

    def write(self, key, value):
        """Write to W replicas with a new version. Return the version."""
        raise NotImplementedError("write is not implemented yet")

    def read(self, key):
        """Read R replicas, return the value with the highest version."""
        raise NotImplementedError("read is not implemented yet")

    def version(self, key):
        """Highest version stored for the key, or 0."""
        raise NotImplementedError("version is not implemented yet")

    def stale_replica(self, index, key, value, version):
        """Test helper: overwrite one replica directly."""
        self.replicas[index][key] = (value, version)
`,
    solution: String.raw`class QuorumStore:
    """N=5 replicas, write quorum W=3, read quorum R=3."""

    def __init__(self, n=5, w=3, r=3):
        self.n = n
        self.w = w
        self.r = r
        self.replicas = [dict() for _ in range(n)]
        self.versions = {}

    def write(self, key, value):
        """Write to W replicas with a new version. Return the version."""
        version = self.versions.get(key, 0) + 1
        self.versions[key] = version
        for i in range(self.w):
            self.replicas[i][key] = (value, version)
        return version

    def read(self, key):
        """Read R replicas, return the value with the highest version."""
        best = None
        best_version = -1
        for i in range(self.r):
            if key in self.replicas[i]:
                value, version = self.replicas[i][key]
                if version > best_version:
                    best, best_version = value, version
        return best

    def version(self, key):
        """Highest version stored for the key, or 0."""
        return self.versions.get(key, 0)

    def stale_replica(self, index, key, value, version):
        """Test helper: overwrite one replica directly."""
        self.replicas[index][key] = (value, version)
`,
    tests: String.raw`def test_write_then_read():
    s = QuorumStore()
    assert s.write("balance", 100) == 1
    assert s.read("balance") == 100
    assert s.version("balance") == 1


def test_versions_increment():
    s = QuorumStore()
    s.write("k", "a")
    assert s.write("k", "b") == 2
    assert s.read("k") == "b"


def test_stale_replica_ignored():
    s = QuorumStore()
    s.write("k", "new")
    s.stale_replica(0, "k", "old", 0)  # replica 0 lags behind
    assert s.read("k") == "new"


def test_read_missing():
    s = QuorumStore()
    assert s.read("nope") is None
    assert s.version("nope") == 0


def test_quorum_overlap():
    # W + R > N: every read overlaps the last write's replicas.
    s = QuorumStore()
    assert s.w + s.r > s.n


def _run_tests():
    tests = [
        ("write then read", test_write_then_read),
        ("versions increment", test_versions_increment),
        ("stale replica ignored", test_stale_replica_ignored),
        ("read missing key", test_read_missing),
        ("quorum overlap holds", test_quorum_overlap),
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
      "Version every write, and store (value, version) pairs on the replicas \u2014 the version is what lets a reader tell new from old.",
      "A read looks at R replicas and keeps the value with the highest version it finds.",
      "Minimal fix: write stamps versions[key] + 1 and writes to the first W replicas; read scans the first R replicas and returns the value with the highest version, or None.",
    ],
  },
  bugHunt: {
    title: "The quorum read that trusted the first replica",
    prompt: `Users sometimes saw yesterday's balance after a deposit. The read path below is the suspect: it returns the first replica's value instead of the newest. Find the bug and fix it.`,
    starter: String.raw`class QuorumStore:
    def __init__(self, n=5, w=3, r=3):
        self.n = n
        self.w = w
        self.r = r
        self.replicas = [dict() for _ in range(n)]
        self.versions = {}

    def write(self, key, value):
        version = self.versions.get(key, 0) + 1
        self.versions[key] = version
        for i in range(self.w):
            self.replicas[i][key] = (value, version)
        return version

    def read(self, key):
        for i in range(self.r):
            if key in self.replicas[i]:
                return self.replicas[i][key][0]
        return None

    def version(self, key):
        return self.versions.get(key, 0)

    def stale_replica(self, index, key, value, version):
        self.replicas[index][key] = (value, version)
`,
    solution: String.raw`class QuorumStore:
    def __init__(self, n=5, w=3, r=3):
        self.n = n
        self.w = w
        self.r = r
        self.replicas = [dict() for _ in range(n)]
        self.versions = {}

    def write(self, key, value):
        version = self.versions.get(key, 0) + 1
        self.versions[key] = version
        for i in range(self.w):
            self.replicas[i][key] = (value, version)
        return version

    def read(self, key):
        best = None
        best_version = -1
        for i in range(self.r):
            if key in self.replicas[i]:
                value, version = self.replicas[i][key]
                if version > best_version:
                    best, best_version = value, version
        return best

    def version(self, key):
        return self.versions.get(key, 0)

    def stale_replica(self, index, key, value, version):
        self.replicas[index][key] = (value, version)
`,
    tests: String.raw`def test_read_picks_newest():
    s = QuorumStore()
    s.write("k", "new")
    s.stale_replica(0, "k", "old", 0)
    assert s.read("k") == "new"


def test_read_still_works():
    s = QuorumStore()
    s.write("k", "v1")
    assert s.read("k") == "v1"


def test_read_missing():
    s = QuorumStore()
    assert s.read("nope") is None


def _run_tests():
    tests = [
        ("read picks the newest version", test_read_picks_newest),
        ("read still works", test_read_still_works),
        ("read missing key", test_read_missing),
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
      "The read returns the first replica that has the key. What if that replica is the stale one?",
      "A quorum read must compare versions across all R replicas and return the highest.",
      "Minimal fix: scan all R replicas, track the highest version seen, and return its value.",
    ],
  },
  quiz: [
    {
      question: "With N=5 replicas, W=3 and R=3, why can a read always find the latest write?",
      options: [
        "Because reads are faster than writes",
        "Because W + R > N, so every read overlaps the write's replicas",
        "Because all 5 replicas are always in sync",
        "Because the leader answers every read",
      ],
      answer: 1,
      explain: "W + R = 6 > 5, so any read quorum and any write quorum share at least one replica. The reader picks the highest version among the replicas it touches.",
    },
    {
      question: "What does linearizability promise?",
      options: [
        "Writes become visible eventually",
        "Once a write returns, every later read sees it, as if there were one copy",
        "Reads are always fast",
        "Writes never fail",
      ],
      answer: 1,
      explain: "Linearizability is the strongest guarantee: the system behaves as if there were a single copy, with operations taking effect at one instant.",
    },
    {
      question: "You change your display name, reload, and see the old name. Which guarantee was violated?",
      options: [
        "Eventual consistency",
        "Read-your-writes",
        "Monotonic reads",
        "Causal consistency",
      ],
      answer: 1,
      explain: "Read-your-writes says you always see your own updates. Seeing the old name after your own write breaks exactly that.",
    },
    {
      question: "A like count uses W=1, R=1. What consistency does it get?",
      options: [
        "Strong",
        "Weak \u2014 a read may miss the latest write entirely",
        "Linearizable",
        "Causal",
      ],
      answer: 1,
      explain: "With W + R = 2 < 5, the read quorum may not overlap the write quorum at all, so a read can return a stale count. That is fine for likes, not for money.",
    },
    {
      question: "Which feature most needs linearizability?",
      options: [
        "A video like count",
        "A bank balance",
        "A news feed",
        "A search autocomplete",
      ],
      answer: 1,
      explain: "Money needs the strongest guarantee: once a deposit returns, every later balance read must include it. Feeds and counts can be eventual.",
    },
  ],
};
