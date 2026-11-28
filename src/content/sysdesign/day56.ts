import type { DayContent } from "../types";

/**
 * Day 56 — Multi-region and active-active.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday56: DayContent = {
  day: 56,
  phase: 3,
  kind: "content",
  title: "Multi-region and active-active",
  concept: "Replication lag, conflict resolution",
  minutes: 80,
  sections: [
    {
      heading: "Why one region is never enough",
      text: `A region can fail: a power cut, a network cut, a bad deploy that only hits one datacenter. Multi-region spreads the system so that one region's failure is a traffic shift, not an outage. The price is replication lag — a write in Mumbai takes time to reach Frankfurt — and conflicts, when two regions accept writes to the same record before either has seen the other's.

The design question is which consistency the feature needs across regions. Strong consistency across regions is slow: every write waits for a round trip between continents. Most systems choose async replication and a conflict rule, and reserve synchronous replication for the few records that cannot conflict.`,
      examples: [
        {
          title: "Replication lag is a window of staleness",
          code: String.raw`# A write in Mumbai at t=0 reaches Frankfurt at t=0.3s.
# For 0.3s, Frankfurt reads the old value.
lag_ms = 300
print("stale-read window:", lag_ms, "ms")
print("reads in Frankfurt see the write after:", lag_ms, "ms")`,
          expectedOutput: "stale-read window: 300 ms\nreads in Frankfurt see the write after: 300 ms",
        },
      ],
    },
    {
      heading: "Conflicts and the rules that resolve them",
      text: `When two regions write the same record, the system needs a rule that both sides apply identically, so they converge to the same value without talking. Last-writer-wins uses timestamps: the write with the higher timestamp wins, and a tie breaks deterministically — by region name, for example. It is simple, and it silently drops the loser's write, so it fits counters and settings, not money.

For data that must not lose a write, the answer is not a rule but a structure: a CRDT, where concurrent updates merge instead of overwriting — a set union, a counter that adds both sides' increments. The merge is the design.`,
      examples: [
        {
          title: "Last-writer-wins, with a deterministic tie-break",
          code: String.raw`a = ("profile", "Mumbai", 100)   # (value, region, timestamp)
b = ("profile", "Frankfurt", 100)
# Same timestamp: the higher region name wins, so both sides agree.
winner = max(a, b, key=lambda r: (r[2], r[1]))
print("winner:", winner)`,
          expectedOutput: "winner: ('profile', 'Mumbai', 100)",
        },
        {
          title: "A counter CRDT never loses an increment",
          code: String.raw`# Each region keeps its own count; the merge adds them.
mumbai, frankfurt = 5, 3
print("merged total:", mumbai + frankfurt)`,
          expectedOutput: "merged total: 8",
        },
      ],
    },
    {
      heading: "Failover is a decision, not a reflex",
      text: `Automatic failover is fast and dangerous: a network partition can make the standby think the primary is dead when it is merely unreachable, and then both regions accept writes. The safer shape is a health signal from several observers plus a human-confirmed switch for the cases that matter, or an automated switch with fencing — the old primary is blocked from writing before the new one starts.

> Why it matters in production: the worst multi-region incidents are not the outages — they are the failovers that created two primaries. Fencing first, traffic second, always.`,
      examples: [
        {
          title: "Fencing stops the old primary writing",
          code: String.raw`primary = {"region": "mumbai", "fenced": False}
# Before Frankfurt takes over, Mumbai is fenced: its writes are rejected.
primary["fenced"] = True
print("Mumbai can write:", not primary["fenced"])
print("Frankfurt takes over only after fencing")`,
          expectedOutput: "Mumbai can write: False\nFrankfurt takes over only after fencing",
        },
      ],
    },
  ],
  challenge: {
    title: "Last-writer-wins merge across regions",
    prompt: `Implement \`merge_records(local, remote)\`: each side is a dict of key -> \`(value, ts, region)\`. Return a merged dict where, per key, the record with the higher \`ts\` wins; on a tie, the record with the lexicographically higher \`region\` wins. Also implement \`lag_ms(write_ts, read_ts)\` returning \`read_ts - write_ts\` (how stale a read is), and \`stale_reads(reads, lag_threshold_ms)\` returning the count of reads whose lag exceeds the threshold; \`reads\` is a list of \`(write_ts, read_ts)\` pairs.`,
    starter: String.raw`def merge_records(local, remote):
    """Merge two replicas with last-writer-wins.
    Higher ts wins; ties break by higher region name."""
    raise NotImplementedError("merge_records is not implemented yet")


def lag_ms(write_ts, read_ts):
    """How stale a read is, in milliseconds."""
    raise NotImplementedError("lag_ms is not implemented yet")


def stale_reads(reads, lag_threshold_ms):
    """Count of reads whose lag exceeds the threshold."""
    raise NotImplementedError("stale_reads is not implemented yet")
`,
    solution: String.raw`def merge_records(local, remote):
    """Merge two replicas with last-writer-wins.
    Higher ts wins; ties break by higher region name."""
    merged = dict(local)
    for key, record in remote.items():
        if key not in merged:
            merged[key] = record
            continue
        local_value, local_ts, local_region = merged[key]
        value, ts, region = record
        if (ts, region) > (local_ts, local_region):
            merged[key] = record
    return merged


def lag_ms(write_ts, read_ts):
    """How stale a read is, in milliseconds."""
    return read_ts - write_ts


def stale_reads(reads, lag_threshold_ms):
    """Count of reads whose lag exceeds the threshold."""
    return sum(1 for w, r in reads if lag_ms(w, r) > lag_threshold_ms)
`,
    tests: String.raw`def test_newer_wins():
    local = {"k": ("old", 10, "mumbai")}
    remote = {"k": ("new", 20, "frankfurt")}
    assert merge_records(local, remote) == {"k": ("new", 20, "frankfurt")}


def test_older_loses():
    local = {"k": ("new", 20, "mumbai")}
    remote = {"k": ("old", 10, "frankfurt")}
    assert merge_records(local, remote) == {"k": ("new", 20, "mumbai")}


def test_tie_breaks_by_region():
    local = {"k": ("a", 10, "frankfurt")}
    remote = {"k": ("b", 10, "mumbai")}
    assert merge_records(local, remote)["k"][0] == "b"  # mumbai > frankfurt


def test_disjoint_keys_merge():
    local = {"a": ("1", 5, "mumbai")}
    remote = {"b": ("2", 5, "frankfurt")}
    assert merge_records(local, remote) == {
        "a": ("1", 5, "mumbai"), "b": ("2", 5, "frankfurt")}


def test_lag_math():
    assert lag_ms(1000, 1300) == 300
    assert stale_reads([(1000, 1300), (1000, 1050), (1000, 2000)], 200) == 2
    assert stale_reads([], 200) == 0


def _run_tests():
    tests = [
        ("newer wins", test_newer_wins),
        ("older loses", test_older_loses),
        ("tie breaks by region", test_tie_breaks_by_region),
        ("disjoint keys merge", test_disjoint_keys_merge),
        ("lag math", test_lag_math),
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
      "Compare (ts, region) tuples: Python compares tuples element by element, so the region only matters when the timestamps tie.",
      "Start the merged dict from local, then let remote overwrite a key only when its (ts, region) is greater.",
      "Minimal fix: per key, keep the record with the higher (ts, region); lag is read_ts - write_ts; stale_reads counts lags above the threshold.",
    ],
  },
  bugHunt: {
    title: "The merge that kept the first write it saw",
    prompt: `After a partition healed, replicas disagreed: the older write won the merge, and the newer update vanished. The \`merge_records\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def merge_records(local, remote):
    merged = dict(local)
    for key, record in remote.items():
        if key not in merged:
            merged[key] = record
    return merged
`,
    solution: String.raw`def merge_records(local, remote):
    merged = dict(local)
    for key, record in remote.items():
        if key not in merged:
            merged[key] = record
            continue
        local_value, local_ts, local_region = merged[key]
        value, ts, region = record
        if (ts, region) > (local_ts, local_region):
            merged[key] = record
    return merged
`,
    tests: String.raw`def test_remote_newer_wins():
    local = {"k": ("old", 10, "mumbai")}
    remote = {"k": ("new", 20, "frankfurt")}
    assert merge_records(local, remote)["k"][0] == "new"


def test_local_newer_kept():
    local = {"k": ("new", 20, "mumbai")}
    remote = {"k": ("old", 10, "frankfurt")}
    assert merge_records(local, remote)["k"][0] == "new"


def test_tie_break():
    local = {"k": ("a", 10, "frankfurt")}
    remote = {"k": ("b", 10, "mumbai")}
    assert merge_records(local, remote)["k"][0] == "b"


def _run_tests():
    tests = [
        ("remote newer wins", test_remote_newer_wins),
        ("local newer kept", test_local_newer_kept),
        ("tie breaks by region", test_tie_break),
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
      "The merge only adds keys it has never seen. What happens when both sides have the same key with different timestamps?",
      "The buggy version never compares timestamps \u2014 the first write it saw wins, whatever its age.",
      "Minimal fix: when the key exists on both sides, replace it when the remote (ts, region) is greater than the local one.",
    ],
  },
  quiz: [
    {
      question: "Why does multi-region replication create conflicts?",
      options: [
        "Because regions are far apart",
        "Because two regions can accept writes to the same record before either has seen the other's \u2014 replication lag means neither knows yet",
        "Because of time zones",
        "Because regions use different databases",
      ],
      answer: 1,
      explain: "Async replication has a lag window. Inside that window, both regions can write the same key, and the system needs a deterministic rule to converge them.",
    },
    {
      question: "Two regions write the same record with the same timestamp. How does last-writer-wins stay deterministic?",
      options: [
        "It picks randomly",
        "It breaks the tie with a fixed rule both sides apply, such as the higher region name",
        "It keeps both",
        "It asks the user",
      ],
      answer: 1,
      explain: "Both sides must reach the same answer without talking. A deterministic tie-break \u2014 higher region name \u2014 guarantees they converge to the same value.",
    },
    {
      question: "What is the main drawback of last-writer-wins?",
      options: [
        "It is slow",
        "It silently drops the losing write, so it fits settings and counters, not money",
        "It needs a quorum",
        "It cannot handle ties",
      ],
      answer: 1,
      explain: "LWW resolves a conflict by discarding one side's update. For data where no write may be lost, use a CRDT that merges instead of overwriting.",
    },
    {
      question: "Why must the old primary be fenced before the standby takes over?",
      options: [
        "To save power",
        "So a merely unreachable primary cannot keep writing \u2014 otherwise two primaries accept writes and the data splits",
        "To speed up failover",
        "To clear its cache",
      ],
      answer: 1,
      explain: "A partition can make a live primary look dead. Without fencing, the failover creates two primaries and the system diverges \u2014 the worst multi-region failure.",
    },
    {
      question: "A write in Mumbai reaches Frankfurt 300ms later. What does that mean for a Frankfurt reader?",
      options: [
        "Reads are always stale",
        "For 300ms after the write, Frankfurt may read the old value \u2014 a known, bounded staleness window",
        "Frankfurt can never read the new value",
        "Writes are blocked for 300ms",
      ],
      answer: 1,
      explain: "Replication lag is a window of staleness, not a failure. The design names the window, and features that cannot tolerate it read from the write region instead.",
    },
  ],
};
