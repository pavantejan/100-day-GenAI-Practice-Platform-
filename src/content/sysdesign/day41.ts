import type { DayContent } from "../types";

/**
 * Day 41 — Distributed coordination.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday41: DayContent = {
  day: 41,
  phase: 3,
  kind: "content",
  title: "Distributed coordination",
  concept: "ZooKeeper and etcd, configuration",
  minutes: 80,
  sections: [
    {
      heading: "Why services need a shared source of truth",
      text: `Ten replicas of a service all need the same answer to the same questions: which database is the leader right now, what is the current feature flag, which config is live. If each replica keeps its own copy, they drift apart, and drift is how you get two leaders or half the fleet on old config.

That is what a coordination service is for. ZooKeeper and etcd are small, strongly consistent stores that a whole cluster agrees on. Services read config from them, elect leaders through them, and watch them for changes instead of polling. The coordination store is the one place that is never allowed to disagree with itself.`,
      examples: [
        {
          title: "One config, every reader agrees",
          code: String.raw`config = {"leader": "db-2", "flag_new_checkout": True, "max_connections": 100}
print("leader:", config["leader"])
print("flag:", config["flag_new_checkout"])`,
          expectedOutput: "leader: db-2\nflag: True",
        },
        {
          title: "Watching beats polling",
          code: String.raw`# Polling: every service asks every second, even when nothing changed.
# Watching: the store pushes one notification per change.
polls_per_day = 10 * 86400
watches_per_day = 3  # three config changes today
print("polls:", polls_per_day)
print("watches:", watches_per_day)`,
          expectedOutput: "polls: 864000\nwatches: 3",
        },
      ],
    },
    {
      heading: "Versioned writes: compare-and-swap",
      text: `A coordination store never lets a blind write through. Every value carries a version number, and a write says which version it expects. If the version moved since you read it, your write is rejected and you must re-read. This is compare-and-swap (CAS), and it is how two operators, or two automated controllers, avoid silently overwriting each other.

The rule is simple: read the version, compute the new value, write with the version you read. If someone else got there first, you lose — loudly, not silently. Losing loudly is the feature.`,
      examples: [
        {
          title: "A stale write is rejected",
          code: String.raw`store = {"leader": ("db-2", 7)}  # (value, version)

def cas(key, value, expected_version):
    current, version = store[key]
    if version != expected_version:
        return False
    store[key] = (value, version + 1)
    return True

print(cas("leader", "db-3", 6))   # stale: current version is 7
print(cas("leader", "db-3", 7))   # fresh: succeeds
print(store["leader"])`,
          expectedOutput: "False\nTrue\n('db-3', 8)",
        },
      ],
    },
    {
      heading: "Leader election and locks, built on the same idea",
      text: `Leader election is CAS with a lease: a node writes "I am leader" with a short expiry, and keeps renewing it. If it dies, the lease expires and another node wins the write. A distributed lock is the same shape — whoever holds the key holds the lock, and the lock has a TTL so a crashed holder cannot block the system forever.

> Why it matters in production: every database failover, every scheduled job that must run exactly once, and every config rollout leans on one of these. When the coordination store is down, nothing can safely change — which is why it runs as a quorum of three or five nodes, never one.`,
      examples: [
        {
          title: "A lease that expires",
          code: String.raw`# Simulated clock: a lease taken at t=0 for 10s is dead at t=11.
lease = {"holder": "node-a", "expires_at": 10}
now = 11
print("holder alive:", now < lease["expires_at"])
print("node-b can take over:", now >= lease["expires_at"])`,
          expectedOutput: "holder alive: False\nnode-b can take over: True",
        },
      ],
    },
  ],
  challenge: {
    title: "Versioned config store with compare-and-swap",
    prompt: `Implement ConfigStore: \`put(key, value)\` stores the value and returns the new version (starting at 1); \`get(key)\` returns \`(value, version)\` or \`(None, 0)\` for a missing key; \`cas(key, value, expected_version)\` writes only when the stored version equals \`expected_version\` and returns True, otherwise returns False and changes nothing; \`watch(key, fn)\` registers a callback that is called with the new value on every successful put or cas.`,
    starter: String.raw`class ConfigStore:
    """Versioned key-value store with compare-and-swap and watchers."""

    def __init__(self):
        self._data = {}
        self._watchers = {}

    def put(self, key, value):
        """Store value, return the new version (first put is version 1)."""
        raise NotImplementedError("put is not implemented yet")

    def get(self, key):
        """Return (value, version), or (None, 0) when the key is missing."""
        raise NotImplementedError("get is not implemented yet")

    def cas(self, key, value, expected_version):
        """Write only if the stored version equals expected_version.
        Returns True on success, False (and no change) otherwise."""
        raise NotImplementedError("cas is not implemented yet")

    def watch(self, key, fn):
        """Register fn to be called with the new value on every change."""
        raise NotImplementedError("watch is not implemented yet")
`,
    solution: String.raw`class ConfigStore:
    """Versioned key-value store with compare-and-swap and watchers."""

    def __init__(self):
        self._data = {}
        self._watchers = {}

    def _notify(self, key, value):
        for fn in self._watchers.get(key, []):
            fn(value)

    def put(self, key, value):
        """Store value, return the new version (first put is version 1)."""
        version = self._data.get(key, (None, 0))[1] + 1
        self._data[key] = (value, version)
        self._notify(key, value)
        return version

    def get(self, key):
        """Return (value, version), or (None, 0) when the key is missing."""
        return self._data.get(key, (None, 0))

    def cas(self, key, value, expected_version):
        """Write only if the stored version equals expected_version.
        Returns True on success, False (and no change) otherwise."""
        _, version = self._data.get(key, (None, 0))
        if version != expected_version:
            return False
        self._data[key] = (value, version + 1)
        self._notify(key, value)
        return True

    def watch(self, key, fn):
        """Register fn to be called with the new value on every change."""
        self._watchers.setdefault(key, []).append(fn)
`,
    tests: String.raw`def test_put_versions():
    s = ConfigStore()
    assert s.put("leader", "db-2") == 1
    assert s.put("leader", "db-3") == 2
    assert s.get("leader") == ("db-3", 2)


def test_get_missing():
    s = ConfigStore()
    assert s.get("nope") == (None, 0)


def test_cas():
    s = ConfigStore()
    s.put("flag", True)
    assert s.cas("flag", False, 1) is True
    assert s.get("flag") == (False, 2)
    # Stale version: rejected, value untouched.
    assert s.cas("flag", True, 1) is False
    assert s.get("flag") == (False, 2)


def test_cas_missing_key():
    s = ConfigStore()
    assert s.cas("new", "x", 0) is True
    assert s.get("new") == ("x", 1)


def test_watch():
    s = ConfigStore()
    seen = []
    s.watch("leader", seen.append)
    s.put("leader", "db-2")
    s.cas("leader", "db-3", 1)
    assert seen == ["db-2", "db-3"]


def _run_tests():
    tests = [
        ("put versions increment", test_put_versions),
        ("get missing key", test_get_missing),
        ("cas accepts fresh, rejects stale", test_cas),
        ("cas on a missing key", test_cas_missing_key),
        ("watchers are notified", test_watch),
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
      "Keep a dict of key -> (value, version); the version is just the previous version plus one.",
      "cas is a guarded put: compare the stored version with expected_version first, and only write when they match.",
      "Minimal fix: put returns version + 1 and notifies watchers; cas checks equality, writes (value, version + 1) on match, and returns False without touching anything on mismatch.",
    ],
  },
  bugHunt: {
    title: "The compare-and-swap that accepted stale writes",
    prompt: `A failover controller moved the leader twice: two operators read version 7, both wrote, and the second write — based on stale data — won. The \`cas\` below is the suspect. Find the bug and fix it. Only \`cas\` is wrong; the rest of the store is fine.`,
    starter: String.raw`class ConfigStore:
    def __init__(self):
        self._data = {}

    def put(self, key, value):
        version = self._data.get(key, (None, 0))[1] + 1
        self._data[key] = (value, version)
        return version

    def get(self, key):
        return self._data.get(key, (None, 0))

    def cas(self, key, value, expected_version):
        _, version = self._data.get(key, (None, 0))
        if version >= expected_version:
            self._data[key] = (value, version + 1)
            return True
        return False
`,
    solution: String.raw`class ConfigStore:
    def __init__(self):
        self._data = {}

    def put(self, key, value):
        version = self._data.get(key, (None, 0))[1] + 1
        self._data[key] = (value, version)
        return version

    def get(self, key):
        return self._data.get(key, (None, 0))

    def cas(self, key, value, expected_version):
        _, version = self._data.get(key, (None, 0))
        if version == expected_version:
            self._data[key] = (value, version + 1)
            return True
        return False
`,
    tests: String.raw`def test_stale_cas_rejected():
    s = ConfigStore()
    s.put("leader", "db-2")  # version 1
    s.put("leader", "db-3")  # version 2
    assert s.cas("leader", "db-4", 1) is False
    assert s.get("leader") == ("db-3", 2)


def test_fresh_cas_accepted():
    s = ConfigStore()
    s.put("leader", "db-2")
    assert s.cas("leader", "db-3", 1) is True
    assert s.get("leader") == ("db-3", 2)


def test_future_version_rejected():
    s = ConfigStore()
    s.put("leader", "db-2")
    assert s.cas("leader", "db-3", 5) is False


def _run_tests():
    tests = [
        ("stale cas is rejected", test_stale_cas_rejected),
        ("fresh cas is accepted", test_fresh_cas_accepted),
        ("future version is rejected", test_future_version_rejected),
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
      "The two operators both read version 7. What comparison lets the second one write anyway?",
      "The guard uses >=, so any expected version at or below the current one passes \u2014 including a stale one.",
      "Minimal fix: compare with ==, not >=.",
    ],
  },
  quiz: [
    {
      question: "What is the job of a coordination service like ZooKeeper or etcd?",
      options: [
        "To store application data like a database",
        "To give the whole cluster one strongly consistent source of truth for config, leadership and locks",
        "To balance load across web servers",
        "To cache hot reads so the database is not hit",
      ],
      answer: 1,
      explain: "Coordination stores hold the small, critical state every node must agree on \u2014 who is leader, what config is live \u2014 with strong consistency.",
    },
    {
      question: "Two operators read version 7 of the leader key. One writes with version 7 and succeeds. What must happen to the second write with version 7?",
      options: [
        "It must also succeed, because both read the same version",
        "It must be rejected, because the version has moved to 8",
        "It must overwrite silently",
        "It must wait for the first operator to approve",
      ],
      answer: 1,
      explain: "Compare-and-swap only accepts the version you read. After the first write the version is 8, so the second stale write is rejected.",
    },
    {
      question: "Why does a leader lease need an expiry (TTL)?",
      options: [
        "To save disk space",
        "So a crashed leader stops blocking the system and another node can take over",
        "To make elections faster",
        "To encrypt the leader record",
      ],
      answer: 1,
      explain: "Without an expiry, a leader that crashes while holding the lease blocks everyone forever. The TTL bounds the damage.",
    },
    {
      question: "Why do services watch a config key instead of polling it every second?",
      options: [
        "Polling is not supported by etcd",
        "Watching pushes one notification per change instead of thousands of useless reads",
        "Watching is faster to code",
        "Polling cannot see config changes",
      ],
      answer: 1,
      explain: "Polling burns requests when nothing changed. A watch delivers exactly one notification per change, so the load tracks changes, not time.",
    },
    {
      question: "Why does a coordination store run as a quorum of three or five nodes instead of one?",
      options: [
        "One node is too slow",
        "So it survives node failures and still gives one consistent answer",
        "To shard the config data",
        "To cache more keys",
      ],
      answer: 1,
      explain: "The coordination store is the one place that may never disagree with itself, so it must survive a node dying \u2014 a quorum keeps it available and consistent.",
    },
  ],
};
