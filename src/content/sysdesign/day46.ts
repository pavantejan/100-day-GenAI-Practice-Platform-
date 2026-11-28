import type { DayContent } from "../types";

/**
 * Day 46 — Partitioning strategies.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday46: DayContent = {
  day: 46,
  phase: 3,
  kind: "content",
  title: "Partitioning strategies",
  concept: "Range, hash, consistent hashing revisited",
  minutes: 80,
  sections: [
    {
      heading: "One table cannot hold everything",
      text: `A single database node has a ceiling: disk, memory, write throughput. Partitioning splits the data across nodes so each one holds a slice. The question is always the same — given a key, which node holds it? — and the answer is the partitioning strategy.

Range partitioning splits by key order: users A–M on node 1, N–Z on node 2. It makes range scans fast, but a hot range (every new user lands in the same range) overloads one node. Hash partitioning spreads keys evenly, but a range scan must ask every node.`,
      examples: [
        {
          title: "Range vs hash: where does the key go?",
          code: String.raw`def range_node(key):
    return "node-1" if key < "n" else "node-2"

def hash_node(key, nodes=4):
    return f"node-{sum(key.encode()) % nodes}"

print("range, user 'mira':", range_node("mira"))
print("range, user 'zoe':", range_node("zoe"))
print("hash, user 'mira':", hash_node("mira"))`,
          expectedOutput: "range, user 'mira': node-1\nrange, user 'zoe': node-2\nhash, user 'mira': node-1",
        },
      ],
    },
    {
      heading: "Consistent hashing: few keys move",
      text: `Plain hash partitioning has a nasty property: adding a node changes the divisor, so almost every key remaps. Consistent hashing fixes it by placing nodes and keys on the same ring. A key belongs to the first node clockwise from it. Adding a node only takes over the keys between it and its predecessor — a small slice of the ring, not the whole dataset.

Virtual nodes — many ring positions per physical node — even out the slices, so one node does not inherit a huge arc by luck. This is the same ring from Day 32, now doing the partitioning work.`,
      examples: [
        {
          title: "Adding a node moves only its slice",
          code: String.raw`# 100 keys on a ring of 4 nodes; a 5th node joins and takes ~1/5.
keys = list(range(100))
def owner(key, nodes):
    return key % nodes
before = [owner(k, 4) for k in keys]
after = [owner(k, 5) for k in keys]
moved_modulo = sum(1 for a, b in zip(before, after) if a != b)
print("keys moved by plain modulo hashing:", moved_modulo, "of 100")
print("consistent hashing moves about:", 100 // 5, "of 100")`,
          expectedOutput: "keys moved by plain modulo hashing: 80 of 100\nconsistent hashing moves about: 20 of 100",
        },
      ],
    },
    {
      heading: "Choosing a shard key",
      text: `The shard key decides everything: distribution, hot spots, and which queries are cheap. A good shard key spreads writes evenly, keeps related data together where queries need it, and never funnels a growing stream onto one node. Tenant id is usually good; a timestamp is usually terrible — every new write lands on the newest shard.

> Why it matters in production: re-sharding a live system is one of the most painful migrations there is. The shard key is a decision you live with for years, so the interview answer is not the algorithm — it is the reasoning about hot spots, growth, and query patterns.`,
      examples: [
        {
          title: "A timestamp shard key creates a hot shard",
          code: String.raw`# Every write this hour lands on the newest shard.
writes = ["2026-11-28T10:01", "2026-11-28T10:02", "2026-11-28T10:03"]
shards = {w: "shard-2026-11-28" for w in writes}
print("distinct shards used:", len(set(shards.values())))
print("writes on the hot shard:", len(writes))`,
          expectedOutput: "distinct shards used: 1\nwrites on the hot shard: 3",
        },
      ],
    },
  ],
  challenge: {
    title: "Consistent hashing ring with virtual nodes",
    prompt: `Implement HashRing: \`add_node(name, vnodes=100)\` adds \`vnodes\` virtual positions for the node; \`remove_node(name)\` removes them; \`get_node(key)\` returns the node owning the key (first node clockwise on the ring, wrapping around), or None when the ring is empty; \`keys_moved(keys, new_node)\` returns how many of the given keys change owner when \`new_node\` is added (without mutating the ring). Use md5 of the string as the hash, as an int.`,
    starter: String.raw`import hashlib


def _hash(value):
    return int(hashlib.md5(value.encode()).hexdigest(), 16)


class HashRing:
    """Consistent hashing ring with virtual nodes."""

    def __init__(self):
        self.ring = {}  # position -> node name
        self.sorted_keys = []

    def add_node(self, name, vnodes=100):
        """Add vnodes virtual positions for the node."""
        raise NotImplementedError("add_node is not implemented yet")

    def remove_node(self, name):
        """Remove all virtual positions of the node."""
        raise NotImplementedError("remove_node is not implemented yet")

    def get_node(self, key):
        """Node owning key, or None when the ring is empty."""
        raise NotImplementedError("get_node is not implemented yet")

    def keys_moved(self, keys, new_node):
        """How many keys change owner if new_node is added."""
        raise NotImplementedError("keys_moved is not implemented yet")
`,
    solution: String.raw`import hashlib


def _hash(value):
    return int(hashlib.md5(value.encode()).hexdigest(), 16)


class HashRing:
    """Consistent hashing ring with virtual nodes."""

    def __init__(self):
        self.ring = {}  # position -> node name
        self.sorted_keys = []

    def _rebuild(self):
        self.sorted_keys = sorted(self.ring)

    def add_node(self, name, vnodes=100):
        """Add vnodes virtual positions for the node."""
        for i in range(vnodes):
            self.ring[_hash(f"{name}#{i}")] = name
        self._rebuild()

    def remove_node(self, name):
        """Remove all virtual positions of the node."""
        self.ring = {p: n for p, n in self.ring.items() if n != name}
        self._rebuild()

    def get_node(self, key):
        """Node owning key, or None when the ring is empty."""
        if not self.ring:
            return None
        import bisect
        pos = _hash(key)
        idx = bisect.bisect_left(self.sorted_keys, pos)
        if idx == len(self.sorted_keys):
            idx = 0
        return self.ring[self.sorted_keys[idx]]

    def keys_moved(self, keys, new_node):
        """How many keys change owner if new_node is added."""
        before = {k: self.get_node(k) for k in keys}
        self.add_node(new_node)
        moved = sum(1 for k in keys if self.get_node(k) != before[k])
        self.remove_node(new_node)
        return moved
`,
    tests: String.raw`def test_empty_ring():
    ring = HashRing()
    assert ring.get_node("user-1") is None


def test_same_key_same_node():
    ring = HashRing()
    ring.add_node("n1")
    ring.add_node("n2")
    assert ring.get_node("user-1") == ring.get_node("user-1")


def test_all_nodes_used():
    ring = HashRing()
    for n in ("n1", "n2", "n3"):
        ring.add_node(n)
    owners = {ring.get_node(f"user-{i}") for i in range(300)}
    assert owners == {"n1", "n2", "n3"}


def test_adding_node_moves_few_keys():
    ring = HashRing()
    ring.add_node("n1")
    ring.add_node("n2")
    keys = [f"user-{i}" for i in range(1000)]
    moved = ring.keys_moved(keys, "n3")
    assert 0 < moved < 500, f"moved {moved} of 1000"


def test_remove_node_reassigns():
    ring = HashRing()
    ring.add_node("n1")
    ring.add_node("n2")
    ring.remove_node("n1")
    assert all(ring.get_node(f"user-{i}") == "n2" for i in range(50))


def _run_tests():
    tests = [
        ("empty ring returns None", test_empty_ring),
        ("same key, same node", test_same_key_same_node),
        ("all nodes get keys", test_all_nodes_used),
        ("adding a node moves few keys", test_adding_node_moves_few_keys),
        ("removing a node reassigns its keys", test_remove_node_reassigns),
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
      "Hash each virtual node as name#index, store position -> node, and keep the positions sorted.",
      "get_node hashes the key, binary-searches for the first position >= it, and wraps to position 0 when there is none.",
      "Minimal fix: add_node inserts vnodes md5 positions and re-sorts; get_node uses bisect_left with wrap-around; keys_moved snapshots owners, adds the node, counts changes, and removes it again.",
    ],
  },
  bugHunt: {
    title: "The ring that remapped everything",
    prompt: `Adding one node to the cluster moved nearly every key — the exact problem consistent hashing exists to prevent. The \`get_node\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`import hashlib


def _hash(value):
    return int(hashlib.md5(value.encode()).hexdigest(), 16)


class HashRing:
    def __init__(self):
        self.nodes = []

    def add_node(self, name, vnodes=100):
        if name not in self.nodes:
            self.nodes.append(name)

    def remove_node(self, name):
        self.nodes = [n for n in self.nodes if n != name]

    def get_node(self, key):
        if not self.nodes:
            return None
        return self.nodes[_hash(key) % len(self.nodes)]

    def keys_moved(self, keys, new_node):
        before = {k: self.get_node(k) for k in keys}
        self.add_node(new_node)
        moved = sum(1 for k in keys if self.get_node(k) != before[k])
        self.remove_node(new_node)
        return moved
`,
    solution: String.raw`import hashlib
import bisect


def _hash(value):
    return int(hashlib.md5(value.encode()).hexdigest(), 16)


class HashRing:
    def __init__(self):
        self.ring = {}
        self.sorted_keys = []

    def _rebuild(self):
        self.sorted_keys = sorted(self.ring)

    def add_node(self, name, vnodes=100):
        for i in range(vnodes):
            self.ring[_hash(f"{name}#{i}")] = name
        self._rebuild()

    def remove_node(self, name):
        self.ring = {p: n for p, n in self.ring.items() if n != name}
        self._rebuild()

    def get_node(self, key):
        if not self.ring:
            return None
        pos = _hash(key)
        idx = bisect.bisect_left(self.sorted_keys, pos)
        if idx == len(self.sorted_keys):
            idx = 0
        return self.ring[self.sorted_keys[idx]]

    def keys_moved(self, keys, new_node):
        before = {k: self.get_node(k) for k in keys}
        self.add_node(new_node)
        moved = sum(1 for k in keys if self.get_node(k) != before[k])
        self.remove_node(new_node)
        return moved
`,
    tests: String.raw`def test_adding_node_moves_few_keys():
    ring = HashRing()
    ring.add_node("n1")
    ring.add_node("n2")
    keys = [f"user-{i}" for i in range(1000)]
    moved = ring.keys_moved(keys, "n3")
    assert 0 < moved < 500, f"moved {moved} of 1000"


def test_same_key_same_node():
    ring = HashRing()
    ring.add_node("n1")
    ring.add_node("n2")
    assert ring.get_node("user-1") == ring.get_node("user-1")


def test_empty_ring():
    ring = HashRing()
    assert ring.get_node("user-1") is None


def _run_tests():
    tests = [
        ("adding a node moves few keys", test_adding_node_moves_few_keys),
        ("same key, same node", test_same_key_same_node),
        ("empty ring returns None", test_empty_ring),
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
      "The buggy get_node is plain modulo hashing: hash(key) % len(nodes). What happens to every key when len(nodes) changes?",
      "Consistent hashing needs a ring of positions, not a divisor \u2014 a key belongs to the next node clockwise from its hash.",
      "Minimal fix: store virtual-node positions on a sorted ring and look up the first position >= the key's hash, wrapping to the start.",
    ],
  },
  quiz: [
    {
      question: "Why does plain hash partitioning (key % N) break when a node is added?",
      options: [
        "The hash function changes",
        "The divisor N changes, so almost every key remaps to a different node",
        "Keys are deleted",
        "The new node is empty forever",
      ],
      answer: 1,
      explain: "With modulo hashing the node count is the divisor. Change N and nearly every key's remainder changes, so nearly every key moves.",
    },
    {
      question: "In consistent hashing, a key belongs to which node?",
      options: [
        "The node with the smallest id",
        "The first node clockwise from the key's hash on the ring",
        "A random node",
        "The least loaded node",
      ],
      answer: 1,
      explain: "Nodes and keys share one ring. The key's owner is the next node position clockwise from its hash \u2014 adding a node only takes over the keys in its arc.",
    },
    {
      question: "What are virtual nodes for?",
      options: [
        "To run the database in containers",
        "To give each physical node many ring positions, evening out the slices",
        "To back up the ring",
        "To speed up hashing",
      ],
      answer: 1,
      explain: "One position per node gives uneven arcs by luck. Many virtual positions per node average out, so each physical node holds a fair share.",
    },
    {
      question: "Range partitioning makes range scans fast. What is its main risk?",
      options: [
        "Keys are lost",
        "A hot range overloads one node while others sit idle",
        "It cannot store strings",
        "It needs consistent hashing",
      ],
      answer: 1,
      explain: "Range splits follow key order, so a burst of keys in one range \u2014 new users, today's timestamps \u2014 all land on the same node.",
    },
    {
      question: "Why is a timestamp usually a bad shard key?",
      options: [
        "Timestamps are too long",
        "Every new write lands on the newest shard, creating a permanent hot spot",
        "Timestamps cannot be hashed",
        "Old shards can never be read",
      ],
      answer: 1,
      explain: "Time only moves forward, so all fresh writes hit the newest shard. The shard key should spread writes evenly across all shards.",
    },
  ],
};
