import type { DayContent } from "../types";

/**
 * Day 48 — Stream processing.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday48: DayContent = {
  day: 48,
  phase: 3,
  kind: "content",
  title: "Stream processing",
  concept: "Windows, exactly-once, Kafka partitions",
  minutes: 80,
  sections: [
    {
      heading: "Data that never stops",
      text: `Batch processing asks a question about data that already exists. Stream processing asks a question about data that keeps arriving: how many orders in the last minute, which users are active right now, is this card being used in two cities at once. The data is unbounded, so the answers are always over a window of time, not over 'all of it'.

A stream processor reads events one by one, keeps small state — counters per window, a set of seen event ids — and emits results as windows close. The hard parts are lateness, duplicates, and ordering, and each one has a standard answer.`,
      examples: [
        {
          title: "A tumbling window is a fixed bucket",
          code: String.raw`events = [(3, 5), (7, 2), (12, 4), (18, 1)]  # (second, value)
windows = {}
for ts, value in events:
    bucket = (ts // 10) * 10
    windows[bucket] = windows.get(bucket, 0) + value
print(windows)`,
          expectedOutput: "{0: 7, 10: 5}",
        },
        {
          title: "Partitions keep order per key",
          code: String.raw`def partition(key, n=4):
    return sum(key.encode()) % n

for user in ("alice", "bob", "alice", "carol"):
    print(user, "-> partition", partition(user))`,
          expectedOutput: "alice -> partition 2\nbob -> partition 3\nalice -> partition 2\ncarol -> partition 1",
        },
      ],
    },
    {
      heading: "Exactly-once: dedupe, don't hope",
      text: `Kafka delivers at-least-once: a consumer that crashes after processing but before committing its offset will see the same events again. The fix is not to beg the broker for exactly-once delivery — it is to make processing idempotent. Keep a set of event ids you have already applied, and skip any event whose id is already in the set.

That set is the whole trick, and it is also the cost: it grows with the stream, so it is usually windowed (ids for the last hour) or stored in a compact structure. The rule stands either way — duplicates are skipped by id, never by luck.`,
      examples: [
        {
          title: "Dedupe by event id",
          code: String.raw`seen = set()
total = 0
for event_id, value in [("e1", 5), ("e2", 3), ("e1", 5), ("e3", 2)]:
    if event_id in seen:
        print(event_id, "duplicate — skipped")
        continue
    seen.add(event_id)
    total += value
print("total:", total)`,
          expectedOutput: "e1 duplicate \u2014 skipped\ntotal: 10",
        },
      ],
    },
    {
      heading: "Watermarks and late events",
      text: `Events arrive out of order: a phone with a bad clock, a retry, a slow network. A watermark is the processor's statement that 'no event older than this will arrive' — usually 'the newest timestamp seen, minus a small allowed lateness'. When the watermark passes a window's end, the window closes and its result is emitted. An event older than the watermark is late, and it is dropped or sent to a side output — never silently folded into a closed window.

> Why it matters in production: every 'the dashboard was wrong for ten minutes' incident is a windowing or dedupe bug. State the window, the lateness policy, and the dedupe rule in the design, and test them with duplicates and out-of-order events.`,
      examples: [
        {
          title: "A late event is dropped",
          code: String.raw`watermark = 20  # no event older than 20 will be accepted
for event_id, ts in [("e1", 25), ("e2", 15), ("e3", 30)]:
    print(event_id, ts, "->", "accepted" if ts >= watermark else "late, dropped")`,
          expectedOutput: "e1 25 -> accepted\ne2 15 -> late, dropped\ne3 30 -> accepted",
        },
      ],
    },
  ],
  challenge: {
    title: "Windowed counter with exactly-once dedupe",
    prompt: `Implement WindowedCounter(window_seconds=10): \`add(event_id, ts, value)\` adds the value to the tumbling window containing \`ts\`, ignoring duplicates by \`event_id\` and ignoring events older than the watermark; \`watermark\` is the highest timestamp seen minus \`allowed_lateness\` (default 5); \`window_total(start)\` returns the total for the window starting at \`start\`, or 0; \`windows()\` returns a dict of window start -> total for all non-empty windows.`,
    starter: String.raw`class WindowedCounter:
    """Tumbling windows with dedupe by event id and a watermark."""

    def __init__(self, window_seconds=10, allowed_lateness=5):
        self.window_seconds = window_seconds
        self.allowed_lateness = allowed_lateness
        self.seen = set()
        self.totals = {}
        self.max_ts = None

    @property
    def watermark(self):
        """Highest timestamp seen minus allowed lateness."""
        raise NotImplementedError("watermark is not implemented yet")

    def add(self, event_id, ts, value):
        """Add value to its window. Returns True if accepted, False if
        the event is a duplicate or late (older than the watermark)."""
        raise NotImplementedError("add is not implemented yet")

    def window_total(self, start):
        """Total for the window starting at start, or 0."""
        raise NotImplementedError("window_total is not implemented yet")

    def windows(self):
        """Dict of window start -> total for non-empty windows."""
        raise NotImplementedError("windows is not implemented yet")
`,
    solution: String.raw`class WindowedCounter:
    """Tumbling windows with dedupe by event id and a watermark."""

    def __init__(self, window_seconds=10, allowed_lateness=5):
        self.window_seconds = window_seconds
        self.allowed_lateness = allowed_lateness
        self.seen = set()
        self.totals = {}
        self.max_ts = None

    @property
    def watermark(self):
        """Highest timestamp seen minus allowed lateness."""
        if self.max_ts is None:
            return None
        return self.max_ts - self.allowed_lateness

    def add(self, event_id, ts, value):
        """Add value to its window. Returns True if accepted, False if
        the event is a duplicate or late (older than the watermark)."""
        if event_id in self.seen:
            return False
        if self.watermark is not None and ts < self.watermark:
            return False
        self.seen.add(event_id)
        if self.max_ts is None or ts > self.max_ts:
            self.max_ts = ts
        start = (ts // self.window_seconds) * self.window_seconds
        self.totals[start] = self.totals.get(start, 0) + value
        return True

    def window_total(self, start):
        """Total for the window starting at start, or 0."""
        return self.totals.get(start, 0)

    def windows(self):
        """Dict of window start -> total for non-empty windows."""
        return dict(self.totals)
`,
    tests: String.raw`def test_window_totals():
    c = WindowedCounter()
    c.add("e1", 3, 5)
    c.add("e2", 7, 2)
    c.add("e3", 12, 4)
    assert c.window_total(0) == 7
    assert c.window_total(10) == 4
    assert c.window_total(20) == 0


def test_duplicate_ignored():
    c = WindowedCounter()
    assert c.add("e1", 3, 5) is True
    assert c.add("e1", 3, 5) is False
    assert c.window_total(0) == 5


def test_late_event_dropped():
    c = WindowedCounter(allowed_lateness=5)
    c.add("e1", 30, 1)  # watermark becomes 25
    assert c.add("e2", 20, 10) is False  # 20 < 25: late
    assert c.window_total(20) == 0
    assert c.add("e3", 26, 2) is True


def test_watermark():
    c = WindowedCounter(allowed_lateness=5)
    assert c.watermark is None
    c.add("e1", 30, 1)
    assert c.watermark == 25


def test_windows_dict():
    c = WindowedCounter()
    c.add("e1", 3, 5)
    c.add("e2", 12, 4)
    assert c.windows() == {0: 5, 10: 4}


def _run_tests():
    tests = [
        ("window totals", test_window_totals),
        ("duplicate ignored", test_duplicate_ignored),
        ("late event dropped", test_late_event_dropped),
        ("watermark math", test_watermark),
        ("windows dict", test_windows_dict),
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
      "The watermark is max_ts minus allowed_lateness, and it only exists after the first event.",
      "Check the duplicate and the lateness before touching the totals \u2014 a rejected event must not be recorded as seen or counted.",
      "Minimal fix: in add, return False when the id is in seen or ts < watermark; otherwise record the id, update max_ts, and add to the bucket (ts // window_seconds) * window_seconds.",
    ],
  },
  bugHunt: {
    title: "The counter that counted every duplicate",
    prompt: `A redelivered event inflated the per-minute totals: the same order was counted twice. The \`add\` below checks for duplicates — but only after it has already counted the event. Find the bug and fix it.`,
    starter: String.raw`class WindowedCounter:
    def __init__(self, window_seconds=10, allowed_lateness=5):
        self.window_seconds = window_seconds
        self.allowed_lateness = allowed_lateness
        self.seen = set()
        self.totals = {}
        self.max_ts = None

    @property
    def watermark(self):
        if self.max_ts is None:
            return None
        return self.max_ts - self.allowed_lateness

    def add(self, event_id, ts, value):
        start = (ts // self.window_seconds) * self.window_seconds
        self.totals[start] = self.totals.get(start, 0) + value
        if event_id in self.seen:
            return False
        self.seen.add(event_id)
        if self.max_ts is None or ts > self.max_ts:
            self.max_ts = ts
        return True

    def window_total(self, start):
        return self.totals.get(start, 0)
`,
    solution: String.raw`class WindowedCounter:
    def __init__(self, window_seconds=10, allowed_lateness=5):
        self.window_seconds = window_seconds
        self.allowed_lateness = allowed_lateness
        self.seen = set()
        self.totals = {}
        self.max_ts = None

    @property
    def watermark(self):
        if self.max_ts is None:
            return None
        return self.max_ts - self.allowed_lateness

    def add(self, event_id, ts, value):
        if event_id in self.seen:
            return False
        if self.watermark is not None and ts < self.watermark:
            return False
        self.seen.add(event_id)
        if self.max_ts is None or ts > self.max_ts:
            self.max_ts = ts
        start = (ts // self.window_seconds) * self.window_seconds
        self.totals[start] = self.totals.get(start, 0) + value
        return True

    def window_total(self, start):
        return self.totals.get(start, 0)
`,
    tests: String.raw`def test_duplicate_not_counted():
    c = WindowedCounter()
    c.add("e1", 3, 5)
    c.add("e1", 3, 5)
    assert c.window_total(0) == 5


def test_first_event_counts():
    c = WindowedCounter()
    assert c.add("e1", 3, 5) is True
    assert c.window_total(0) == 5


def _run_tests():
    tests = [
        ("duplicate is not counted", test_duplicate_not_counted),
        ("first event counts", test_first_event_counts),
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
      "The duplicate check runs after the total has already been increased. What does the second delivery do?",
      "The guard must run before the state changes, not after \u2014 a check that runs after the write is a log line, not a guard.",
      "Minimal fix: move the seen-check (and the watermark check) to the top of add, before the totals are touched.",
    ],
  },
  quiz: [
    {
      question: "Why are stream results always computed over windows instead of 'all the data'?",
      options: [
        "Windows are faster to code",
        "The data is unbounded \u2014 it never ends, so an answer needs a time boundary",
        "Batch jobs cannot use windows",
        "Kafka requires windows",
      ],
      answer: 1,
      explain: "A stream has no end, so 'the total' is undefined without a window. A tumbling window turns an endless stream into finite buckets with answers.",
    },
    {
      question: "Kafka delivers at-least-once. How does a consumer get exactly-once results?",
      options: [
        "By asking Kafka for exactly-once delivery",
        "By making processing idempotent \u2014 deduping on event id before applying",
        "By committing offsets faster",
        "By using one partition",
      ],
      answer: 1,
      explain: "Redelivery is guaranteed to happen. The consumer keeps a set of applied event ids and skips any event it has already seen \u2014 the dedupe is what makes the effect exactly-once.",
    },
    {
      question: "What is a watermark?",
      options: [
        "A logo on the dashboard",
        "The processor's statement that no event older than this timestamp will be accepted",
        "The newest event's timestamp",
        "A limit on window size",
      ],
      answer: 1,
      explain: "The watermark is usually the newest timestamp seen minus allowed lateness. When it passes a window's end, the window closes; older events are late and dropped.",
    },
    {
      question: "Two events for the same user go to different partitions. What breaks?",
      options: [
        "Nothing",
        "Ordering per user is lost, because order is only guaranteed within a partition",
        "The events are duplicated",
        "Kafka rejects them",
      ],
      answer: 1,
      explain: "Kafka orders within a partition only. Same-key events must land on the same partition (same key -> same partition) for their order to mean anything.",
    },
    {
      question: "A late event arrives after its window closed. What should happen?",
      options: [
        "Fold it silently into the closed window",
        "Drop it or send it to a side output \u2014 never silently change a published result",
        "Reopen the window",
        "Count it in the next window",
      ],
      answer: 1,
      explain: "A closed window's result may already be published. Silently changing it corrupts downstream totals; late events are dropped or routed aside, by policy.",
    },
  ],
};
