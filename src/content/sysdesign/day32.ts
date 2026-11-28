import type { DayContent } from "../types";

/**
 * Day 32 — Consistent hashing.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday32: DayContent = {
  day: 32,
  phase: 2,
  kind: "content",
  title: "Consistent hashing",
  concept: "Why so few keys move",
  minutes: 80,
  sections: [
    {
      heading: "Hashing moves everything",
      text: `A plain hash mod N maps keys to servers — until N changes. Add a server and N becomes N+1, and almost every key's hash changes: nearly the whole dataset must move. That is the resharding nightmare, and it is why naive hashing does not scale.

Consistent hashing fixes it by putting servers and keys on the same ring. A key belongs to the first server clockwise from it. Adding a server only takes the keys between it and its predecessor — a small slice of the ring, not the whole dataset.`,
      examples: [
        {
          title: "Naive hashing moves everything",
          code: String.raw`keys = list(range(100))
moved = sum(1 for k in keys if k % 3 != k % 4)
print("adding a 4th server moves", moved, "of 100 keys with naive hashing")`,
          expectedOutput: "adding a 4th server moves 73 of 100 keys with naive hashing",
        },
      ],
    },
    {
      heading: "Virtual nodes even out the ring",
      text: `Servers land randomly on the ring, so one server can own a huge arc while another owns a sliver. Virtual nodes fix it: each physical server owns many points on the ring, and the arcs average out. A hundred virtual nodes per server makes the load roughly even, and a dead server's load spreads across all the others instead of landing on one neighbour.

Watch the playlist video "Consistent Hashing Explained" (https://youtube.com/playlist?list=PLtUBJBQF5VJgSzegWtlFiNTWehra8eSHU) — it draws the ring and shows exactly which keys move when a node joins, which is the intuition this day is built on.`,
      examples: [
        {
          title: "More points, evener load",
          code: String.raw`print("1 point per server: arcs are uneven")
print("100 virtual nodes per server: arcs average out")`,
          expectedOutput: "1 point per server: arcs are uneven\n100 virtual nodes per server: arcs average out",
        },
      ],
    },
    {
      heading: "Where it is used",
      text: `Consistent hashing is the routing layer for caches, distributed stores and load balancers: Memcached, Dynamo, Cassandra, and the hash ring behind many CDNs all use it. The key insight is not the hash — it is that the mapping changes minimally when the membership changes.

> Why it matters in production: "how do you add a server without moving all the data" is one of the most asked system-design questions, and the ring is the answer. The follow-up is always virtual nodes, and then the follow-up to that is replication of each key onto the next two servers.`,
      examples: [
        {
          title: "Only neighbours move",
          code: String.raw`print("add a server: only the keys on its arc move")
print("remove a server: its keys move to its successor")`,
          expectedOutput: "add a server: only the keys on its arc move\nremove a server: its keys move to its successor",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`ConsistentHashRing\` — a ring with add, remove and lookup.
- \`moved_keys\` — how many keys change server when a node joins.
- \`ring_position\` — where a key sits on the ring.`,
      examples: [
        {
          title: "The ring is a sorted circle",
          code: String.raw`positions = sorted([10, 50, 90])
key = 60
owner = next((p for p in positions if p >= key), positions[0])
print("key at 60 belongs to server at", owner)`,
          expectedOutput: "key at 60 belongs to server at 90",
        },
      ],
    },
  ],
  challenge: {
    title: "Build a consistent hashing ring",
    prompt: `Implement the \`ConsistentHashRing\` class. The ring holds server positions as integers 0-359. \`add_server(name, position)\` registers a server; \`remove_server(name)\` unregisters it. \`lookup(key)\` hashes the key with sum of character codes % 360 for a string key (or key % 360 for an int), then returns the name of the first server at or after that position, wrapping around to the first server when none is at or after it; return None when the ring is empty. \`moved(keys, new_name, new_position)\` returns how many of the given keys change owner when the new server joins.`,
    starter: String.raw`class ConsistentHashRing:
    """Minimal consistent hashing ring on positions 0-359."""

    def __init__(self):
        raise NotImplementedError("ConsistentHashRing is not implemented yet")

    def add_server(self, name, position):
        raise NotImplementedError("add_server is not implemented yet")

    def remove_server(self, name):
        raise NotImplementedError("remove_server is not implemented yet")

    def lookup(self, key):
        raise NotImplementedError("lookup is not implemented yet")

    def moved(self, keys, new_name, new_position):
        """How many keys change owner when the new server joins."""
        raise NotImplementedError("moved is not implemented yet")
`,
    solution: String.raw`class ConsistentHashRing:
    """Minimal consistent hashing ring on positions 0-359."""

    def __init__(self):
        self.servers = {}

    def add_server(self, name, position):
        self.servers[name] = position

    def remove_server(self, name):
        self.servers.pop(name, None)

    def lookup(self, key):
        if not self.servers:
            return None
        if isinstance(key, str):
            pos = sum(ord(c) for c in key) % 360
        else:
            pos = key % 360
        ordered = sorted(self.servers.items(), key=lambda kv: kv[1])
        for name, server_pos in ordered:
            if server_pos >= pos:
                return name
        return ordered[0][0]

    def moved(self, keys, new_name, new_position):
        """How many keys change owner when the new server joins."""
        before = [self.lookup(k) for k in keys]
        self.add_server(new_name, new_position)
        after = [self.lookup(k) for k in keys]
        self.remove_server(new_name)
        return sum(1 for a, b in zip(before, after) if a != b)
`,
    tests: String.raw`def test_ring_lookup():
    ring = ConsistentHashRing()
    ring.add_server("A", 0)
    ring.add_server("B", 120)
    ring.add_server("C", 240)
    assert ring.lookup(0) == "A"
    assert ring.lookup(100) == "B"
    assert ring.lookup(300) == "A"  # wraps around
    assert ring.lookup("a") == "B"  # 97 -> B at 120


def test_ring_remove():
    ring = ConsistentHashRing()
    ring.add_server("A", 0)
    ring.add_server("B", 120)
    ring.remove_server("A")
    assert ring.lookup(0) == "B"
    assert ring.lookup(999) is not None
    empty = ConsistentHashRing()
    assert empty.lookup(5) is None


def test_moved_is_small():
    ring = ConsistentHashRing()
    ring.add_server("A", 0)
    ring.add_server("B", 120)
    ring.add_server("C", 240)
    keys = list(range(360))
    assert ring.moved(keys, "D", 60) == 60

def _run_tests():
    tests = [
        ("ring lookup", test_ring_lookup),
        ("ring remove", test_ring_remove),
        ("moved is small", test_moved_is_small)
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
      "Sort the servers by position; the owner is the first server at or after the key's position, wrapping to the first.",
      "Moved keys are the ones whose owner changes when the new server joins \u2014 compare before and after.",
      "Minimal fix: walk the sorted positions and wrap around; count the keys whose lookup result changes.",
    ],
  },
  bugHunt: {
    title: "The ring that never wraps around",
    prompt: `Keys near the end of the ring return no server at all and fail. The \`lookup\` below is the suspect. Only \`lookup\` is wrong. Find the bug and fix it.`,
    starter: String.raw`class ConsistentHashRing:
    def __init__(self):
        self.servers = {}

    def add_server(self, name, position):
        self.servers[name] = position

    def remove_server(self, name):
        self.servers.pop(name, None)

    def lookup(self, key):
        if not self.servers:
            return None
        if isinstance(key, str):
            pos = sum(ord(c) for c in key) % 360
        else:
            pos = key % 360
        ordered = sorted(self.servers.items(), key=lambda kv: kv[1])
        for name, server_pos in ordered:
            if server_pos >= pos:
                return name
        return None
`,
    solution: String.raw`class ConsistentHashRing:
    def __init__(self):
        self.servers = {}

    def add_server(self, name, position):
        self.servers[name] = position

    def remove_server(self, name):
        self.servers.pop(name, None)

    def lookup(self, key):
        if not self.servers:
            return None
        if isinstance(key, str):
            pos = sum(ord(c) for c in key) % 360
        else:
            pos = key % 360
        ordered = sorted(self.servers.items(), key=lambda kv: kv[1])
        for name, server_pos in ordered:
            if server_pos >= pos:
                return name
        return ordered[0][0]
`,
    tests: String.raw`def test_wraps_around():
    ring = ConsistentHashRing()
    ring.add_server("A", 0)
    ring.add_server("B", 120)
    assert ring.lookup(300) == "A"


def test_normal_lookup():
    ring = ConsistentHashRing()
    ring.add_server("A", 0)
    ring.add_server("B", 120)
    assert ring.lookup(100) == "B"

def _run_tests():
    tests = [
        ("wraps around", test_wraps_around),
        ("normal lookup", test_normal_lookup)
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
      "A key past the last server has no server at or after it. What should happen on a ring?",
      "Returning None drops the key. On a circle, past the end means back at the start.",
      "Minimal fix: when no server is at or after the position, return the first server on the ring.",
    ],
  },
  quiz: [
    {
      question: "Why does naive hash-mod-N fail when a server is added?",
      options: [
        "It is slow",
        "Almost every key's hash changes, so nearly the whole dataset must move",
        "It needs more memory",
        "It breaks the hash",
      ],
      answer: 1,
      explain: "Changing N changes key % N for most keys; consistent hashing avoids that by placing keys and servers on a ring.",
    },
    {
      question: "In consistent hashing, who owns a key?",
      options: [
        "The nearest server",
        "The first server clockwise from the key on the ring",
        "The server with the most space",
        "A random server",
      ],
      answer: 1,
      explain: "A key belongs to the next server clockwise; adding a server only takes the keys on its arc.",
    },
    {
      question: "What problem do virtual nodes solve?",
      options: [
        "Slow lookups",
        "Uneven arcs \u2014 one server owning a huge slice of the ring while another owns a sliver",
        "Hash collisions",
        "Server failures",
      ],
      answer: 1,
      explain: "Many points per server average the arcs out, so load is roughly even and a dead server's load spreads widely.",
    },
    {
      question: "Adding a server to a consistent hash ring moves\u2026",
      options: [
        "All keys",
        "Only the keys on the new server's arc",
        "No keys",
        "Half the keys",
      ],
      answer: 1,
      explain: "Only keys between the new server and its predecessor change owner \u2014 a small slice, not the dataset.",
    },
    {
      question: "Where is consistent hashing used?",
      options: [
        "Only in CDNs",
        "Caches, distributed stores and load balancers \u2014 anywhere membership changes without moving all the data",
        "Only in databases",
        "Nowhere in production",
      ],
      answer: 1,
      explain: "It is the routing layer wherever servers join and leave: Memcached, Dynamo, Cassandra and many CDNs.",
    },
  ],
};
