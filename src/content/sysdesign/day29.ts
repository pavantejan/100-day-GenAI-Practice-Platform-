import type { DayContent } from "../types";

/**
 * Day 29 — Database scaling: sharding and federation.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday29: DayContent = {
  day: 29,
  phase: 2,
  kind: "content",
  title: "Database scaling: sharding and federation",
  concept: "Choosing a shard key",
  minutes: 80,
  sections: [
    {
      heading: "Split the data, not the database",
      text: `Replication scales reads. Sharding scales writes: split the data across machines so each one holds a slice and takes a slice of the writes. A user id hashes to a shard number, and that shard owns the user's rows. Ten shards take ten times the write load of one.

The hard part is not the split — it is the query that needs data from every shard. A query by user id goes to one shard; a query across all users fans out to all of them and merges the results. Design the shard key around the queries, not around the tables.`,
      examples: [
        {
          title: "Hash the key, pick the shard",
          code: String.raw`shards = 4
for user_id in [101, 202, 303, 404]:
    print("user", user_id, "-> shard", user_id % shards)`,
          expectedOutput: "user 101 -> shard 1\nuser 202 -> shard 2\nuser 303 -> shard 3\nuser 404 -> shard 0",
        },
      ],
    },
    {
      heading: "Choosing a shard key",
      text: `A good shard key spreads load evenly and keeps common queries on one shard. User id is the classic key for a user-centric product: most queries are "this user's data". A bad key is a timestamp — every new write lands on the newest shard, the hot shard, while the old shards idle. A worse key is a low-cardinality column like country: three shards hold everything, the rest hold nothing.

The key must also be stable. Changing the shard key means moving the data, and moving the data is the most expensive operation a sharded system ever does.`,
      examples: [
        {
          title: "A timestamp key makes a hot shard",
          code: String.raw`print("shard by day: today all writes go to today's shard")
print("shard by user id: writes spread across all shards")`,
          expectedOutput: "shard by day: today all writes go to today's shard\nshard by user id: writes spread across all shards",
        },
      ],
    },
    {
      heading: "Federation: split by function",
      text: `Federation splits by function instead of by key: users on one database, orders on another, analytics on a third. Each database is smaller and its queries are simpler, and no cross-database join is ever needed — because each service owns its own data.

> Why it matters in production: sharding is the answer when one database cannot take the writes, and the shard key is the decision that lives longest. Get it wrong and the reshard is a migration; get it right and the system scales by adding shards.`,
      examples: [
        {
          title: "Federation splits by function",
          code: String.raw`dbs = {"users": "user data", "orders": "order data", "analytics": "events"}
for name, data in dbs.items():
    print(name, "->", data)`,
          expectedOutput: "users -> user data\norders -> order data\nanalytics -> events",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`shard_for\` — hash a key to a shard number.
- \`shard_distribution\` — count how many keys land on each shard.
- \`needs_scatter\` — say whether a query touches one shard or all of them.`,
      examples: [
        {
          title: "Even distribution is the goal",
          code: String.raw`keys = list(range(1000))
counts = [0] * 4
for k in keys:
    counts[k % 4] += 1
print("keys per shard:", counts)`,
          expectedOutput: "keys per shard: [250, 250, 250, 250]",
        },
      ],
    },
  ],
  challenge: {
    title: "Shard keys and scatter-gather",
    prompt: `Implement \`shard_for\`, \`distribution\` and \`needs_scatter\`. \`shard_for(key, num_shards)\` returns a deterministic shard number for an integer key: key % num_shards; for a string key, use the sum of its character codes % num_shards. \`distribution(keys, num_shards)\` returns a list of counts per shard. \`needs_scatter(query_key, shard_key)\` returns False when the query filters on the shard key (one shard), True otherwise (scatter-gather across all shards).`,
    starter: String.raw`def shard_for(key, num_shards):
    """Shard number for an int or string key."""
    raise NotImplementedError("shard_for is not implemented yet")


def distribution(keys, num_shards):
    """Count of keys per shard."""
    raise NotImplementedError("distribution is not implemented yet")


def needs_scatter(query_key, shard_key):
    """True when the query cannot target a single shard."""
    raise NotImplementedError("needs_scatter is not implemented yet")
`,
    solution: String.raw`def shard_for(key, num_shards):
    """Shard number for an int or string key."""
    if isinstance(key, str):
        return sum(ord(c) for c in key) % num_shards
    return key % num_shards


def distribution(keys, num_shards):
    """Count of keys per shard."""
    counts = [0] * num_shards
    for key in keys:
        counts[shard_for(key, num_shards)] += 1
    return counts


def needs_scatter(query_key, shard_key):
    """True when the query cannot target a single shard."""
    return query_key != shard_key
`,
    tests: String.raw`def test_shard_for():
    assert shard_for(101, 4) == 1
    assert shard_for(100, 4) == 0
    assert shard_for("abc", 4) == (97 + 98 + 99) % 4
    assert shard_for(101, 4) == shard_for(101, 4)


def test_distribution():
    assert distribution(list(range(8)), 4) == [2, 2, 2, 2]
    assert distribution([], 4) == [0, 0, 0, 0]


def test_needs_scatter():
    assert needs_scatter("user_id", "user_id") is False
    assert needs_scatter("email", "user_id") is True

def _run_tests():
    tests = [
        ("shard for", test_shard_for),
        ("distribution", test_distribution),
        ("needs scatter", test_needs_scatter)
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
      "Integer keys use modulo; string keys sum their character codes first, then modulo.",
      "Distribution counts each key's shard; an even key range should come out even.",
      "Minimal fix: a query on the shard key targets one shard; anything else scatters across all of them.",
    ],
  },
  bugHunt: {
    title: "The shard function that sends everything to one shard",
    prompt: `One shard is at 100% CPU and the other three are idle. The shard function below is the suspect. Only \`shard_for\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def shard_for(key, num_shards):
    if isinstance(key, str):
        return sum(ord(c) for c in key) % num_shards
    return key // num_shards
`,
    solution: String.raw`def shard_for(key, num_shards):
    if isinstance(key, str):
        return sum(ord(c) for c in key) % num_shards
    return key % num_shards
`,
    tests: String.raw`def test_spreads():
    counts = [0] * 4
    for k in range(8):
        counts[shard_for(k, 4)] += 1
    assert counts == [2, 2, 2, 2]


def test_stable():
    assert shard_for(101, 4) == 1

def _run_tests():
    tests = [
        ("spreads", test_spreads),
        ("stable", test_stable)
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
      "Integer division by the shard count: where do keys 0..7 land with 4 shards?",
      "key // num_shards groups consecutive keys together \u2014 0..3 all land on shard 0, and the shards fill up in order instead of spreading.",
      "Minimal fix: use modulo, not division, so consecutive keys spread across shards.",
    ],
  },
  quiz: [
    {
      question: "What does sharding scale that replication does not?",
      options: [
        "Reads",
        "Writes \u2014 each shard takes a slice of the write load",
        "Storage only",
        "Latency",
      ],
      answer: 1,
      explain: "Replication copies all writes to every machine; sharding splits the writes across machines.",
    },
    {
      question: "What makes a good shard key?",
      options: [
        "A timestamp",
        "One that spreads load evenly and keeps common queries on a single shard",
        "A country column",
        "A boolean",
      ],
      answer: 1,
      explain: "The key must distribute writes and match the query pattern, or queries fan out to every shard.",
    },
    {
      question: "Why is a timestamp a bad shard key?",
      options: [
        "Timestamps are long",
        "Every new write lands on the newest shard \u2014 a hot shard \u2014 while old shards idle",
        "Timestamps repeat",
        "It is hard to hash",
      ],
      answer: 1,
      explain: "Time-ordered keys concentrate all current writes on one shard instead of spreading them.",
    },
    {
      question: "A query filters on email, but the shard key is user id. What happens?",
      options: [
        "It hits one shard",
        "It scatters across all shards and merges the results",
        "It fails",
        "It hits the cache",
      ],
      answer: 1,
      explain: "Without the shard key in the filter, the system cannot know which shard holds the row, so it must ask all of them.",
    },
    {
      question: "What is federation?",
      options: [
        "Sharding by hash",
        "Splitting by function \u2014 users, orders and analytics on separate databases",
        "Replicating data",
        "Caching",
      ],
      answer: 1,
      explain: "Federation splits by domain, so each database is smaller and no cross-database join is needed.",
    },
  ],
};
