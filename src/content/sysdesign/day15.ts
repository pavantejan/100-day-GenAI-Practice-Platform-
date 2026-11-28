import type { DayContent } from "../types";

/**
 * Day 15 — IDs, location and time-series.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday15: DayContent = {
  day: 15,
  phase: 1,
  kind: "content",
  title: "IDs, location and time-series",
  concept: "UUIDs, snowflake IDs, geo indexes",
  minutes: 80,
  sections: [
    {
      heading: "IDs that do not collide",
      text: `A database can hand out auto-incrementing ids, but only one writer can do it safely — and the id leaks information: user 42 signed up before user 43. UUIDs fix both: 128 random bits, generated anywhere, with a collision chance so small it is not worth calculating. The cost is size and randomness: random UUIDs scatter writes across a B-tree, which hurts insert performance.

Snowflake ids are the middle path: a 64-bit id built from a timestamp, a machine id and a sequence number. They are roughly time-ordered, so inserts stay clustered, and they are unique without a central coordinator — as long as each machine's id is unique and clocks do not go backwards.`,
      examples: [
        {
          title: "A UUID is 128 bits",
          code: String.raw`import uuid
u = uuid.UUID(int=12345)
print("version 4 UUIDs are random; this fixed one is", str(u)[:8], "...")
print("bits:", 128)`,
          expectedOutput: "version 4 UUIDs are random; this fixed one is 00000000 ...\nbits: 128",
        },
        {
          title: "Snowflake layout",
          code: String.raw`print("timestamp (41 bits) | machine (10 bits) | sequence (12 bits)")
print("41 bits of milliseconds is about 69 years")`,
          expectedOutput: "timestamp (41 bits) | machine (10 bits) | sequence (12 bits)\n41 bits of milliseconds is about 69 years",
        },
      ],
    },
    {
      heading: "Location: geohashes and grids",
      text: `Finding "restaurants near me" is a database problem: a query over two dimensions. A geohash turns a latitude and longitude into a single string by interleaving their bits — nearby places share a long common prefix, so a prefix search finds neighbours. The trade-off is the edge case: two places a metre apart can sit on opposite sides of a grid boundary and share almost no prefix.

The practical answer is to search the target cell plus its eight neighbours. It is not perfect, but it is a prefix lookup instead of a scan of every restaurant on Earth.`,
      examples: [
        {
          title: "Nearby places share a prefix",
          code: String.raw`print("geohash u4pruyd for one cafe")
print("geohash u4pruye for the cafe next door")
print("shared prefix: u4pruy — neighbours are a prefix search")`,
          expectedOutput: "geohash u4pruyd for one cafe\ngeohash u4pruye for the cafe next door\nshared prefix: u4pruy \u2014 neighbours are a prefix search",
        },
      ],
    },
    {
      heading: "Time-series: append-only and downsampled",
      text: `Metrics, logs and sensor readings are time-series data: append-only, ordered by time, almost never updated, and queried as ranges and aggregates. A relational table works until the volume arrives; then the design changes: partition by time, compress old partitions, and downsample — keep per-second data for a day, per-minute for a month, per-hour forever.

> Why it matters in production: ids, location and time are the three dimensions every system ends up indexing. The choice of id shapes your sharding; the choice of geo encoding shapes your nearest-neighbour queries; the choice of retention shapes your storage bill.`,
      examples: [
        {
          title: "Downsampling saves space",
          code: String.raw`per_second_day = 86400
per_minute_month = 43200
print("a day at 1s resolution:", per_second_day, "points")
print("a month at 1min resolution:", per_minute_month, "points")`,
          expectedOutput: "a day at 1s resolution: 86400 points\na month at 1min resolution: 43200 points",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`snowflake\` — build and decode a Snowflake-style id from timestamp, machine and sequence.
- \`geohash_prefix\` — the shared prefix of two geohash strings.
- \`downsample\` — average time-series points into fixed-size buckets.`,
      examples: [
        {
          title: "Buckets average the points",
          code: String.raw`points = [10, 12, 11, 20, 22, 21]
buckets = [points[i:i + 3] for i in range(0, len(points), 3)]
print([sum(b) / len(b) for b in buckets])`,
          expectedOutput: "[11.0, 21.0]",
        },
      ],
    },
  ],
  challenge: {
    title: "Snowflake IDs and time-series downsampling",
    prompt: `Implement \`snowflake_id\`, \`decode_snowflake\` and \`downsample\`. \`snowflake_id(timestamp_ms, machine_id, sequence)\` packs the values into one integer: timestamp in the top bits, then machine (10 bits), then sequence (12 bits): id = (timestamp_ms << 22) | (machine_id << 12) | sequence. \`decode_snowflake(id)\` returns (timestamp_ms, machine_id, sequence). \`downsample(points, bucket_size)\` takes a list of (timestamp, value) pairs and returns a list of (bucket_start, average) where bucket_start is timestamp floored to a multiple of bucket_size, averaged in order of first appearance.`,
    starter: String.raw`def snowflake_id(timestamp_ms, machine_id, sequence):
    """Pack timestamp, machine and sequence into one 64-bit id."""
    raise NotImplementedError("snowflake_id is not implemented yet")


def decode_snowflake(snow_id):
    """Unpack a snowflake id into (timestamp_ms, machine_id, sequence)."""
    raise NotImplementedError("decode_snowflake is not implemented yet")


def downsample(points, bucket_size):
    """Average values into fixed-size time buckets."""
    raise NotImplementedError("downsample is not implemented yet")
`,
    solution: String.raw`def snowflake_id(timestamp_ms, machine_id, sequence):
    """Pack timestamp, machine and sequence into one 64-bit id."""
    return (timestamp_ms << 22) | (machine_id << 12) | sequence


def decode_snowflake(snow_id):
    """Unpack a snowflake id into (timestamp_ms, machine_id, sequence)."""
    sequence = snow_id & 0xFFF
    machine_id = (snow_id >> 12) & 0x3FF
    timestamp_ms = snow_id >> 22
    return timestamp_ms, machine_id, sequence


def downsample(points, bucket_size):
    """Average values into fixed-size time buckets."""
    buckets = {}
    order = []
    for ts, value in points:
        start = (ts // bucket_size) * bucket_size
        if start not in buckets:
            buckets[start] = []
            order.append(start)
        buckets[start].append(value)
    return [(start, sum(buckets[start]) / len(buckets[start])) for start in order]
`,
    tests: String.raw`def test_snowflake():
    sid = snowflake_id(1000, 5, 7)
    assert decode_snowflake(sid) == (1000, 5, 7)
    assert snowflake_id(1000, 5, 8) > snowflake_id(1000, 5, 7)
    assert snowflake_id(1001, 5, 0) > snowflake_id(1000, 5, 4095)


def test_downsample():
    points = [(0, 10), (1, 20), (2, 30), (10, 100), (11, 200)]
    assert downsample(points, 10) == [(0, 20.0), (10, 150.0)]
    assert downsample([], 10) == []

def _run_tests():
    tests = [
        ("snowflake", test_snowflake),
        ("downsample", test_downsample)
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
      "Packing is shifts and OR: timestamp << 22, machine << 12, sequence in the low 12 bits.",
      "Unpacking is the reverse: mask the low 12 bits for the sequence, the next 10 for the machine, the rest is the timestamp.",
      "Minimal fix: bucket start is (ts // size) * size; average the values in each bucket, in first-appearance order.",
    ],
  },
  bugHunt: {
    title: "The snowflake decoder that reads the wrong machine",
    prompt: `Ids from machine 5 keep decoding as machine 9. The decoder below is the suspect. Only \`decode_snowflake\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def decode_snowflake(snow_id):
    sequence = snow_id & 0xFFF
    machine_id = (snow_id >> 12) & 0xFF
    timestamp_ms = snow_id >> 22
    return timestamp_ms, machine_id, sequence
`,
    solution: String.raw`def decode_snowflake(snow_id):
    sequence = snow_id & 0xFFF
    machine_id = (snow_id >> 12) & 0x3FF
    timestamp_ms = snow_id >> 22
    return timestamp_ms, machine_id, sequence
`,
    tests: String.raw`def test_machine_round_trip():
    sid = (1000 << 22) | (5 << 12) | 7
    assert decode_snowflake(sid) == (1000, 5, 7)


def test_machine_above_255():
    sid = (1000 << 22) | (300 << 12) | 1
    assert decode_snowflake(sid)[1] == 300

def _run_tests():
    tests = [
        ("machine round trip", test_machine_round_trip),
        ("machine above 255", test_machine_above_255)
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
      "The machine field is 10 bits wide. How many bits does the mask keep?",
      "0xFF keeps 8 bits; a 10-bit machine id loses its top two bits \u2014 300 becomes 44.",
      "Minimal fix: mask with 0x3FF (10 bits) instead of 0xFF.",
    ],
  },
  quiz: [
    {
      question: "Why use UUIDs instead of auto-increment ids?",
      options: [
        "They are shorter",
        "They can be generated anywhere without a coordinator, and they do not leak ordering",
        "They are faster to index",
        "They are numbers",
      ],
      answer: 1,
      explain: "UUIDs need no central writer and reveal nothing about creation order; auto-increment ids need one writer and leak sequence.",
    },
    {
      question: "What makes Snowflake ids roughly time-ordered?",
      options: [
        "The random bits",
        "The timestamp sits in the top bits, so later ids sort after earlier ones",
        "The machine id",
        "The sequence number",
      ],
      answer: 1,
      explain: "Timestamp-first layout means ids sort in creation order, keeping B-tree inserts clustered.",
    },
    {
      question: "What breaks a Snowflake generator?",
      options: [
        "A fast clock",
        "Two machines sharing a machine id, or a clock moving backwards",
        "A large sequence",
        "A long timestamp",
      ],
      answer: 1,
      explain: "Uniqueness depends on distinct machine ids and a monotonic clock; either failure can produce duplicate ids.",
    },
    {
      question: "Why does a geohash search include neighbouring cells?",
      options: [
        "To make it slower",
        "Places a metre apart can fall on opposite sides of a grid boundary and share almost no prefix",
        "To use more storage",
        "To hide the location",
      ],
      answer: 1,
      explain: "Grid boundaries split neighbours, so searching only the target cell misses places just across the line.",
    },
    {
      question: "Why downsample old time-series data?",
      options: [
        "It is deleted anyway",
        "Per-second data for a day, per-minute for a month: old data is queried coarsely, so storing it finely wastes space",
        "It makes writes faster",
        "It is required by law",
      ],
      answer: 1,
      explain: "Retention tiers match query patterns: recent data needs fine resolution, old data only needs trends.",
    },
  ],
};
