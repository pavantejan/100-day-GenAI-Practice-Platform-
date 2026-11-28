import type { DayContent } from "../types";

/**
 * System Design Day 84 — Design Redis.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday84: DayContent = {
  day: 84,
  phase: 5,
  kind: "content",
  title: "Design Redis",
  concept: "RESP, event loop, storage",
  minutes: 80,
  sections: [
    {
      heading: "Start with the numbers, not the boxes",
      text: `Redis is the answer to a specific question: what if the data lives in memory and the server does one thing at a time? The result is a data structure server that answers in under a millisecond, and the design interview is about why that trade — speed for durability, simplicity for scale — is worth making.

State the workload first: how many operations a second, how big the values are, how much data must survive a restart. A cache doing 100,000 reads a second with a 90 percent hit rate saves the database 90,000 queries a second; that is the number that justifies the service.

Watch: "Design Redis System Design Architecture" — https://youtube.com/playlist?list=PLtUBJBQF5VJgSzegWtlFiNTWehra8eSHU — it traces a command from the wire protocol to the data structure it touches, which is the path this day follows.`,
      examples: [
        {
          title: "What a cache saves the database",
          code: String.raw`reads_per_second = 100_000
hit_rate = 0.9
print("reads served from cache:", int(reads_per_second * hit_rate))
print("reads reaching the database:", int(reads_per_second * (1 - hit_rate)))`,
          expectedOutput: "reads served from cache: 90000\nreads reaching the database: 9999",
        },
        {
          title: "Memory for a million keys",
          code: String.raw`keys = 1_000_000
bytes_per_entry = 200
print("MB:", keys * bytes_per_entry // 1_000_000)`,
          expectedOutput: "MB: 200",
        },
      ],
    },
    {
      heading: "The API and the wire protocol",
      text: `Redis speaks RESP, a tiny text protocol: a command is an array of bulk strings, a reply is a simple string, an error, an integer, or a bulk string. The protocol is so small that a client can be written in an afternoon — and that smallness is the point, because the server spends its time on data structures, not parsing.

The core is a hash table of keys to values, where a value is not a blob but a data structure: strings, lists, sets, sorted sets, hashes. A leaderboard is a sorted set with the score as the ordering; a queue is a list with pushes on one end and pops on the other; a rate limiter is a counter with a TTL. The interview answer is never just key-value — it is which structure fits the job.

Commands run one at a time on a single thread. That sounds slow and is the opposite: no locks, no lock contention, and a simple command executes in microseconds, so one thread does tens of thousands of operations a second. The event loop watches all the sockets, runs the command that is ready, and moves on.`,
      examples: [
        {
          title: "A RESP command, as parts",
          code: String.raw`parts = ["SET", "user:42", "Pavan"]
print("command:", parts)
print("arguments:", len(parts) - 1)
print("reply:", "+OK")`,
          expectedOutput: "command: ['SET', 'user:42', 'Pavan']\narguments: 2\nreply: +OK",
        },
        {
          title: "A sorted set is a leaderboard",
          code: String.raw`scores = {"ana": 120, "bo": 150, "cy": 90}
ranked = sorted(scores.items(), key=lambda kv: -kv[1])
print(ranked)
print("leader:", ranked[0][0])`,
          expectedOutput: "[('bo', 150), ('ana', 120), ('cy', 90)]\nleader: bo",
        },
      ],
    },
    {
      heading: "Scale, failure, and trade-offs",
      text: `One thread has a hard limit, so Redis scales by sharding: keys are hashed into slots, slots live on different nodes, and a client asks the right node. The trade-off is that an operation touching two keys on two shards is no longer atomic — multi-key transactions are the first casualty of sharding, and the interview answer should say so.

Durability is a dial, not a switch. RDB snapshots the data every few minutes; AOF logs every write and replays it on restart. AOF is safer and slower; RDB is faster and loses the minutes since the last snapshot. Most deployments use both — RDB for fast restarts, AOF for the writes in between.

TTL is the eviction story: a key with a deadline disappears when the deadline passes, and memory pressure evicts by policy — least recently used is the usual one. A cache that never evicts is a cache that eventually runs out of memory at 3 a.m.

> Why it matters in production: Redis is the place where the single-threaded design, the protocol, and the data structures are one decision. The moment you can say what a TTL is for and what sharding breaks, you have the design.`,
      examples: [
        {
          title: "AOF replay cost after a restart",
          code: String.raw`writes_per_second = 5000
seconds_since_snapshot = 300
print("writes to replay:", writes_per_second * seconds_since_snapshot)`,
          expectedOutput: "writes to replay: 1500000",
        },
      ],
    },
  ],
  challenge: {
    title: "An in-memory store with TTL",
    prompt: `Implement \`TTLStore\`: \`set(key, value, ttl, now)\` stores a value that expires at \`now + ttl\`; \`get(key, now)\` returns the value, or \`None\` when the key is missing or expired — a key is expired when \`now >= expiry\`. Overwriting a key resets its TTL. \`delete(key)\` removes a key.`,
    starter: String.raw`class TTLStore:
    """In-memory key-value store with TTL.
    set(key, value, ttl, now): store until now + ttl.
    get(key, now): value, or None when missing or expired
    (expired means now >= expiry). delete(key) removes it."""

    def __init__(self):
        raise NotImplementedError("__init__ is not implemented yet")

    def set(self, key, value, ttl, now):
        raise NotImplementedError("set is not implemented yet")

    def get(self, key, now):
        raise NotImplementedError("get is not implemented yet")

    def delete(self, key):
        raise NotImplementedError("delete is not implemented yet")
`,
    solution: String.raw`class TTLStore:
    """In-memory key-value store with TTL.
    set(key, value, ttl, now): store until now + ttl.
    get(key, now): value, or None when missing or expired
    (expired means now >= expiry). delete(key) removes it."""

    def __init__(self):
        self._data = {}

    def set(self, key, value, ttl, now):
        self._data[key] = (value, now + ttl)

    def get(self, key, now):
        if key not in self._data:
            return None
        value, expiry = self._data[key]
        if now >= expiry:
            return None
        return value

    def delete(self, key):
        self._data.pop(key, None)
`,
    tests: String.raw`def test_get_before_expiry():
    s = TTLStore()
    s.set("k", "v", ttl=10, now=100)
    assert s.get("k", 105) == "v"


def test_expired_at_exactly_expiry():
    s = TTLStore()
    s.set("k", "v", ttl=10, now=100)
    assert s.get("k", 110) is None
    assert s.get("k", 111) is None


def test_missing_key():
    s = TTLStore()
    assert s.get("nope", 0) is None


def test_overwrite_resets_ttl():
    s = TTLStore()
    s.set("k", "old", ttl=10, now=100)
    s.set("k", "new", ttl=10, now=105)
    assert s.get("k", 112) == "new"
    assert s.get("k", 115) is None


def test_delete():
    s = TTLStore()
    s.set("k", "v", ttl=100, now=0)
    s.delete("k")
    assert s.get("k", 0) is None


def _run_tests():
    tests = [
        ("get before expiry", test_get_before_expiry),
        ("expired at exactly expiry", test_expired_at_exactly_expiry),
        ("missing key", test_missing_key),
        ("overwrite resets TTL", test_overwrite_resets_ttl),
        ("delete", test_delete)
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
      "Store the expiry time alongside the value, not the TTL itself.",
      "Expiry is now + ttl at set time; get compares the query time against the stored expiry.",
      "Minimal fix: self._data[key] = (value, now + ttl); get returns None when now >= expiry.",
    ],
  },
  bugHunt: {
    title: "The cache that serves stale keys",
    prompt: `A key is still returned one second past its TTL, and a downstream service reads data it should never have seen. The store below is the suspect — only the expiry check is wrong. Find the bug and fix it.`,
    starter: String.raw`class TTLStore:
    def __init__(self):
        self._data = {}

    def set(self, key, value, ttl, now):
        self._data[key] = (value, now + ttl)

    def get(self, key, now):
        if key not in self._data:
            return None
        value, expiry = self._data[key]
        if now > expiry:
            return None
        return value

    def delete(self, key):
        self._data.pop(key, None)
`,
    solution: String.raw`class TTLStore:
    def __init__(self):
        self._data = {}

    def set(self, key, value, ttl, now):
        self._data[key] = (value, now + ttl)

    def get(self, key, now):
        if key not in self._data:
            return None
        value, expiry = self._data[key]
        if now >= expiry:
            return None
        return value

    def delete(self, key):
        self._data.pop(key, None)
`,
    tests: String.raw`def test_expired_at_exactly_expiry():
    s = TTLStore()
    s.set("k", "v", ttl=10, now=100)
    assert s.get("k", 110) is None


def test_alive_one_second_before():
    s = TTLStore()
    s.set("k", "v", ttl=10, now=100)
    assert s.get("k", 109) == "v"


def _run_tests():
    tests = [
        ("expired at exactly expiry", test_expired_at_exactly_expiry),
        ("alive one second before", test_alive_one_second_before)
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
      "The bug shows at exactly the expiry second — one second earlier the key is alive, one second later it is gone.",
      "The check uses a strict greater-than, so the exact expiry instant still counts as alive.",
      "Minimal fix: expire when now >= expiry, not now > expiry.",
    ],
  },
  quiz: [
    {
      question: "Why is Redis single-threaded for commands?",
      options: [
        "It is an old design",
        "No locks and no lock contention — a simple command runs in microseconds, so one thread still does tens of thousands of ops a second",
        "Threads are not available",
        "It only serves one client",
      ],
      answer: 1,
      explain: "The single thread removes coordination cost entirely. The bottleneck becomes the network, not the locks.",
    },
    {
      question: "A leaderboard needs ranked scores with fast updates. Which Redis structure fits?",
      options: [
        "A plain string per user",
        "A sorted set — members ordered by score",
        "A list",
        "A hash",
      ],
      answer: 1,
      explain: "A sorted set keeps members ordered by score and updates one member without re-sorting the whole board.",
    },
    {
      question: "What does sharding break that a single Redis node provides?",
      options: [
        "TTL",
        "Atomic operations across keys that land on different shards",
        "Persistence",
        "The wire protocol",
      ],
      answer: 1,
      explain: "A transaction touching keys on two shards cannot be atomic. Sharding buys scale and costs multi-key atomicity.",
    },
    {
      question: "RDB snapshots every 5 minutes; AOF logs every write. What is the trade-off?",
      options: [
        "RDB is always better",
        "AOF is safer but slower; RDB restarts fast but loses the writes since the last snapshot",
        "AOF cannot replay",
        "RDB uses more disk",
      ],
      answer: 1,
      explain: "Durability is a dial. Most deployments use both: RDB for fast restarts, AOF for the writes in between.",
    },
    {
      question: "A cache with no eviction policy will eventually do what?",
      options: [
        "Get faster",
        "Run out of memory — usually at the worst hour",
        "Evict by itself",
        "Stop accepting writes safely",
      ],
      answer: 1,
      explain: "Without a TTL or an eviction policy, memory grows until the process dies. Eviction is part of the design, not an afterthought.",
    },
  ],
};
