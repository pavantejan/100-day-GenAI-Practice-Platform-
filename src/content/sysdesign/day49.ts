import type { DayContent } from "../types";

/**
 * Day 49 — Storage engines and probabilistic structures.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday49: DayContent = {
  day: 49,
  phase: 3,
  kind: "content",
  title: "Storage engines and probabilistic structures",
  concept: "LSM, Bloom filters",
  minutes: 80,
  sections: [
    {
      heading: "Writes are appends, reads are merges",
      text: `An LSM tree (used by RocksDB, Cassandra, LevelDB) never updates data in place. Writes go to an in-memory table, which is flushed to disk as an immutable sorted file — an SSTable — when it fills. Reads check the newest files first and merge the results. Old values are not deleted; they are shadowed by newer ones until a compaction merges the files and drops the dead entries.

The trade is clear: writes are fast because they are sequential appends, and reads pay by checking several files. Compaction is what keeps the read cost from growing without bound.`,
      examples: [
        {
          title: "Newer writes shadow older ones",
          code: String.raw`# Two SSTables; the newest file wins for a key.
sstable_old = {"user-1": "v1", "user-2": "v1"}
sstable_new = {"user-1": "v2"}
def read(key):
    for table in (sstable_new, sstable_old):
        if key in table:
            return table[key]
    return None
print("user-1:", read("user-1"))
print("user-2:", read("user-2"))`,
          expectedOutput: "user-1: v2\nuser-2: v1",
        },
      ],
    },
    {
      heading: "Bloom filters: a fast 'definitely not'",
      text: `Before reading several SSTables, an LSM checks a Bloom filter per file: a compact bit array that answers 'is this key possibly in this file?' A 'no' is always correct — the key is definitely absent, so the file is skipped. A 'yes' means 'maybe' — the key might be there, or the bits collided.

The filter never produces a false negative, only false positives, and the false-positive rate is tuned by the size of the bit array and the number of hash functions. It is a probabilistic structure: it trades a small, known error rate for a large saving in disk reads.`,
      examples: [
        {
          title: "A Bloom filter never says no wrongly",
          code: String.raw`import hashlib

def positions(key, size=64, k=3):
    out = []
    for i in range(k):
        h = int(hashlib.md5(f"{key}#{i}".encode()).hexdigest(), 16)
        out.append(h % size)
    return out

bits = [0] * 64
for key in ("alice", "bob"):
    for p in positions(key):
        bits[p] = 1

def maybe(key):
    return all(bits[p] for p in positions(key))

print("alice maybe present:", maybe("alice"))
print("carol maybe present:", maybe("carol"))`,
          expectedOutput: "alice maybe present: True\ncarol maybe present: False",
        },
      ],
    },
    {
      heading: "Compaction: merge, keep the newest, drop the dead",
      text: `Compaction reads several sorted runs and writes one: for each key, keep the entry with the highest sequence number and drop the rest; a tombstone (a deletion marker) drops the key entirely. The output is sorted, deduplicated, and smaller — and the Bloom filters get rebuilt over it.

> Why it matters in production: compaction is the background job that decides whether your LSM stays fast. Too little and reads check dozens of files; too much and the disk is busy rewriting data instead of serving it. The interview answer is the trade, not the algorithm.`,
      examples: [
        {
          title: "Compaction keeps the newest per key",
          code: String.raw`runs = [[("a", 1, 1), ("b", 2, 1)], [("a", 5, 2), ("c", 3, 2)]]
best = {}
for run in runs:
    for key, value, seq in run:
        if key not in best or seq > best[key][1]:
            best[key] = (value, seq)
print({k: v for k, (v, s) in sorted(best.items())})`,
          expectedOutput: "{'a': 5, 'b': 2, 'c': 3}",
        },
      ],
    },
  ],
  challenge: {
    title: "Bloom filter and LSM compaction",
    prompt: `Implement BloomFilter(size=64, k=3) with \`add(item)\` and \`__contains__\` (so \`item in bf\` works), using md5 of \`f"{item}#{i}"\` for hash i. A key that was added must always test present (no false negatives). Also implement \`compact(runs)\`: \`runs\` is a list of sorted runs, each a list of \`(key, value, seq)\` tuples; return a dict of key -> value keeping the highest \`seq\` per key, and dropping any key whose newest entry has \`value is None\` (a tombstone).`,
    starter: String.raw`import hashlib


class BloomFilter:
    """Bloom filter: no false negatives, possible false positives."""

    def __init__(self, size=64, k=3):
        self.size = size
        self.k = k
        self.bits = [0] * size

    def _positions(self, item):
        """The k bit positions for item."""
        raise NotImplementedError("_positions is not implemented yet")

    def add(self, item):
        """Set the item's bits."""
        raise NotImplementedError("add is not implemented yet")

    def __contains__(self, item):
        """True when the item may be present."""
        raise NotImplementedError("__contains__ is not implemented yet")


def compact(runs):
    """Merge sorted runs: keep the highest-seq entry per key.
    A newest entry with value None (tombstone) drops the key."""
    raise NotImplementedError("compact is not implemented yet")
`,
    solution: String.raw`import hashlib


class BloomFilter:
    """Bloom filter: no false negatives, possible false positives."""

    def __init__(self, size=64, k=3):
        self.size = size
        self.k = k
        self.bits = [0] * size

    def _positions(self, item):
        """The k bit positions for item."""
        out = []
        for i in range(self.k):
            digest = hashlib.md5(f"{item}#{i}".encode()).hexdigest()
            out.append(int(digest, 16) % self.size)
        return out

    def add(self, item):
        """Set the item's bits."""
        for p in self._positions(item):
            self.bits[p] = 1

    def __contains__(self, item):
        """True when the item may be present."""
        return all(self.bits[p] for p in self._positions(item))


def compact(runs):
    """Merge sorted runs: keep the highest-seq entry per key.
    A newest entry with value None (tombstone) drops the key."""
    best = {}
    for run in runs:
        for key, value, seq in run:
            if key not in best or seq > best[key][1]:
                best[key] = (value, seq)
    return {k: v for k, (v, _) in best.items() if v is not None}
`,
    tests: String.raw`def test_bloom_no_false_negatives():
    bf = BloomFilter()
    for item in ("alice", "bob", "carol", "dave"):
        bf.add(item)
    for item in ("alice", "bob", "carol", "dave"):
        assert item in bf


def test_bloom_absent_mostly_no():
    bf = BloomFilter(size=1024, k=3)
    for item in ("alice", "bob"):
        bf.add(item)
    assert "definitely-not-there-xyz" not in bf


def test_bloom_empty():
    bf = BloomFilter()
    assert "alice" not in bf


def test_compact_keeps_newest():
    runs = [[("a", 1, 1), ("b", 2, 1)], [("a", 5, 2), ("c", 3, 2)]]
    assert compact(runs) == {"a": 5, "b": 2, "c": 3}


def test_compact_tombstone():
    runs = [[("a", 1, 1), ("b", 2, 1)], [("a", None, 2)]]
    assert compact(runs) == {"b": 2}


def test_compact_empty():
    assert compact([]) == {}
    assert compact([[], []]) == {}


def _run_tests():
    tests = [
        ("bloom: no false negatives", test_bloom_no_false_negatives),
        ("bloom: absent item usually no", test_bloom_absent_mostly_no),
        ("bloom: empty filter", test_bloom_empty),
        ("compact keeps newest", test_compact_keeps_newest),
        ("compact tombstone drops key", test_compact_tombstone),
        ("compact empty runs", test_compact_empty),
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
      "A Bloom filter's k positions come from k different hashes of the same item \u2014 here, md5 of item#i for i in range(k).",
      "Compaction is a 'best per key' pass: track the highest sequence number seen for each key, then drop tombstones.",
      "Minimal fix: _positions hashes f\"{item}#{i}\" with md5 and mods by size; add sets those bits; __contains__ checks all of them; compact keeps the max-seq entry per key and filters out value None.",
    ],
  },
  bugHunt: {
    title: "The compaction that resurrected deleted keys",
    prompt: `Deleted keys came back after compaction: a tombstone was in the log, but the old value survived the merge. The \`compact\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def compact(runs):
    best = {}
    for run in runs:
        for key, value, seq in run:
            if key not in best or seq < best[key][1]:
                best[key] = (value, seq)
    return {k: v for k, (v, _) in best.items() if v is not None}
`,
    solution: String.raw`def compact(runs):
    best = {}
    for run in runs:
        for key, value, seq in run:
            if key not in best or seq > best[key][1]:
                best[key] = (value, seq)
    return {k: v for k, (v, _) in best.items() if v is not None}
`,
    tests: String.raw`def test_newest_wins():
    runs = [[("a", 1, 1)], [("a", 5, 2)]]
    assert compact(runs) == {"a": 5}


def test_tombstone_wins():
    runs = [[("a", 1, 1)], [("a", None, 2)]]
    assert compact(runs) == {}


def test_oldest_does_not_win():
    runs = [[("a", 1, 1), ("b", 2, 1)], [("a", 5, 2), ("c", 3, 2)]]
    assert compact(runs) == {"a": 5, "b": 2, "c": 3}


def _run_tests():
    tests = [
        ("newest wins", test_newest_wins),
        ("tombstone wins", test_tombstone_wins),
        ("oldest does not win", test_oldest_does_not_win),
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
      "Compaction keeps the entry with the highest sequence number per key. Which comparison does the buggy code use?",
      "The guard keeps an entry when its seq is smaller than the stored one \u2014 so the oldest entry wins, and a newer tombstone loses to the old value.",
      "Minimal fix: replace seq < best[key][1] with seq > best[key][1].",
    ],
  },
  quiz: [
    {
      question: "Why does an LSM tree never update data in place?",
      options: [
        "Updates are not supported",
        "Writes are sequential appends to a log and memtable, which is fast; old values are shadowed until compaction",
        "Disk space is unlimited",
        "Reads would be too fast",
      ],
      answer: 1,
      explain: "In-place updates need random disk seeks. Appending to a log and flushing sorted files turns writes into sequential I/O; the old value is simply hidden by the newer one.",
    },
    {
      question: "A Bloom filter says 'no' for a key. What does that mean?",
      options: [
        "The key might be present",
        "The key is definitely absent \u2014 Bloom filters never give false negatives",
        "The filter is full",
        "The key was deleted",
      ],
      answer: 1,
      explain: "A 'no' means at least one of the key's bits is unset, and bits are only ever set when a key is added. So 'no' is always correct; only 'yes' can be a false positive.",
    },
    {
      question: "What does compaction do in an LSM tree?",
      options: [
        "It compresses the WAL",
        "It merges sorted runs, keeps the newest entry per key, and drops dead entries and tombstoned keys",
        "It deletes the oldest data",
        "It rebuilds the indexes only",
      ],
      answer: 1,
      explain: "Compaction reads several SSTables and writes one clean one: newest value per key wins, tombstones remove their keys, and the dead versions disappear.",
    },
    {
      question: "Why does an LSM check a Bloom filter before reading an SSTable?",
      options: [
        "To sort the file",
        "To skip files that definitely do not contain the key, saving disk reads",
        "To decrypt the file",
        "To lock the file",
      ],
      answer: 1,
      explain: "A read may need to check many SSTables. The Bloom filter's 'definitely not' lets the reader skip most of them, so a read touches only the files that might hold the key.",
    },
    {
      question: "A tombstone is the newest entry for a key, but compaction keeps the old value. What went wrong?",
      options: [
        "The tombstone was too old",
        "Compaction kept the lowest sequence number instead of the highest",
        "The Bloom filter was wrong",
        "The key was never written",
      ],
      answer: 1,
      explain: "The newest entry wins, and a tombstone is a newest entry. Keeping the lowest sequence number resurrects deleted keys.",
    },
  ],
};
