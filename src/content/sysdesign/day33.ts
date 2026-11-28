import type { DayContent } from "../types";

/**
 * Day 33 — Leader election.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday33: DayContent = {
  day: 33,
  phase: 2,
  kind: "content",
  title: "Leader election",
  concept: "Bully vs Ring",
  minutes: 80,
  sections: [
    {
      heading: "Why a leader at all",
      text: `Many distributed jobs need exactly one coordinator: one node that assigns work, one that writes the log, one that holds the lock. Leader election is how a group of nodes agrees on which one that is — and agrees again, quickly, when the leader dies.

The election must be safe (never two leaders at once) and live (a new leader is eventually chosen). Those two properties are in tension, and every algorithm trades between them.`,
      examples: [
        {
          title: "One coordinator, not two",
          code: String.raw`print("two leaders assigning the same work: double processing")
print("no leader: nothing gets assigned")
print("election must give exactly one, eventually")`,
          expectedOutput: "two leaders assigning the same work: double processing\nno leader: nothing gets assigned\nelection must give exactly one, eventually",
        },
      ],
    },
    {
      heading: "Bully: the biggest id wins",
      text: `In the Bully algorithm, a node that notices the leader is gone sends an election message to every node with a bigger id. If any answers, it backs off and waits; if none answers, it declares itself leader and tells everyone. The biggest live id always wins — hence the name.

Bully is simple and chatty: an election is O(n) messages, and a flapping leader can trigger elections constantly. It also needs to know every node's id, which is fine in a small fixed cluster and awkward in a large dynamic one.`,
      examples: [
        {
          title: "Biggest live id wins",
          code: String.raw`nodes = [1, 2, 3, 4, 5]
alive = [1, 2, 4]
print("leader:", max(alive))
print("node 5 died, so node 4 takes over")`,
          expectedOutput: "leader: 4\nnode 5 died, so node 4 takes over",
        },
      ],
    },
    {
      heading: "Ring: pass the token around",
      text: `In the Ring algorithm, nodes sit in a logical circle. A node that starts an election sends its id around the ring; each node adds its own id if it is bigger, and the message comes back with the biggest id in the group. The winner then announces itself.

The ring uses fewer messages than Bully in the worst case, but a single dead node breaks the circle unless the algorithm skips it — and the election takes a full trip around the ring, so it is slower to converge.

Watch the playlist video "Leader Election Algorithm Explained (Bully vs Ring)" (https://youtube.com/playlist?list=PLtUBJBQF5VJgSzegWtlFiNTWehra8eSHU) — it runs both algorithms on the same failure, which is the comparison to remember.

> Why it matters in production: in practice, most systems do not implement Bully or Ring — they use ZooKeeper, etcd or Raft, which solve election as part of consensus. The interview value of Bully and Ring is the intuition: biggest id wins, and the group must agree on exactly one.`,
      examples: [
        {
          title: "The ring carries the biggest id",
          code: String.raw`ring = [1, 2, 3, 4]
print("election message collects ids around the ring")
print("winner:", max(ring))`,
          expectedOutput: "election message collects ids around the ring\nwinner: 4",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`bully_elect\` — the winner among live nodes.
- \`ring_elect\` — the winner after a trip around the ring.
- \`needs_election\` — say whether a leader failure requires an election.`,
      examples: [
        {
          title: "Election is just a max",
          code: String.raw`alive = [2, 5, 3]
print("leader:", max(alive))`,
          expectedOutput: "leader: 5",
        },
      ],
    },
  ],
  challenge: {
    title: "Simulate Bully and Ring elections",
    prompt: `Implement \`bully_elect\`, \`ring_elect\` and \`elect\`. \`bully_elect(alive)\` returns the largest id in the list of live node ids, or None when none is alive. \`ring_elect(nodes, start)\` simulates a ring election starting at the given node: walk the ring from start, collecting ids, and return the largest id seen. \`elect(algorithm, nodes, start=None)\` dispatches: "bully" calls bully_elect on nodes, "ring" calls ring_elect with start (defaulting to nodes[0] when start is None).`,
    starter: String.raw`def bully_elect(alive):
    """Largest live id, or None."""
    raise NotImplementedError("bully_elect is not implemented yet")


def ring_elect(nodes, start):
    """Largest id seen on a trip around the ring from start."""
    raise NotImplementedError("ring_elect is not implemented yet")


def elect(algorithm, nodes, start=None):
    """Run the named election algorithm."""
    raise NotImplementedError("elect is not implemented yet")
`,
    solution: String.raw`def bully_elect(alive):
    """Largest live id, or None."""
    if not alive:
        return None
    return max(alive)


def ring_elect(nodes, start):
    """Largest id seen on a trip around the ring from start."""
    if not nodes:
        return None
    i = nodes.index(start)
    seen = []
    for _ in range(len(nodes)):
        seen.append(nodes[i])
        i = (i + 1) % len(nodes)
    return max(seen)


def elect(algorithm, nodes, start=None):
    """Run the named election algorithm."""
    if algorithm == "bully":
        return bully_elect(nodes)
    if algorithm == "ring":
        if not nodes:
            return None
        return ring_elect(nodes, start if start is not None else nodes[0])
    raise ValueError("unknown algorithm")
`,
    tests: String.raw`def test_bully_elect():
    assert bully_elect([1, 2, 4]) == 4
    assert bully_elect([]) is None
    assert bully_elect([3]) == 3


def test_ring_elect():
    assert ring_elect([1, 2, 3, 4], 3) == 4
    assert ring_elect([1, 2, 3, 4], 4) == 4
    assert ring_elect([], 1) is None


def test_elect():
    assert elect("bully", [1, 2, 4]) == 4
    assert elect("ring", [1, 2, 3, 4], 2) == 4
    assert elect("ring", [1, 2, 3, 4]) == 4

def _run_tests():
    tests = [
        ("bully elect", test_bully_elect),
        ("ring elect", test_ring_elect),
        ("elect", test_elect)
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
      "Bully is a max over the live ids; an empty group has no leader.",
      "Ring walks the whole circle from the start node, collecting ids, and returns the largest.",
      "Minimal fix: both algorithms return the largest id; ring starts at the given node and wraps around.",
    ],
  },
  bugHunt: {
    title: "The election that picks the smallest id",
    prompt: `After a leader failure, the smallest node keeps becoming leader and the system keeps re-electing. The \`bully_elect\` below is the suspect. Only \`bully_elect\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def bully_elect(alive):
    if not alive:
        return None
    return min(alive)
`,
    solution: String.raw`def bully_elect(alive):
    if not alive:
        return None
    return max(alive)
`,
    tests: String.raw`def test_picks_largest():
    assert bully_elect([1, 2, 4]) == 4


def test_single_node():
    assert bully_elect([3]) == 3

def _run_tests():
    tests = [
        ("picks largest", test_picks_largest),
        ("single node", test_single_node)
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
      "Bully is named for the biggest id winning. Which function does this code call?",
      "min() elects the smallest id \u2014 the opposite of the Bully rule, so the weakest node leads.",
      "Minimal fix: use max(alive) instead of min(alive).",
    ],
  },
  quiz: [
    {
      question: "What must a leader election guarantee?",
      options: [
        "Speed",
        "Safety \u2014 never two leaders at once \u2014 and liveness \u2014 a new leader is eventually chosen",
        "The biggest server wins",
        "No messages",
      ],
      answer: 1,
      explain: "Exactly one leader, eventually: safety forbids split brain, liveness forbids a leaderless stall.",
    },
    {
      question: "How does the Bully algorithm pick a leader?",
      options: [
        "The first node to notice",
        "The biggest live id wins",
        "A random node",
        "The fastest node",
      ],
      answer: 1,
      explain: "A node challenges all bigger ids; if none answers, it declares itself leader \u2014 so the largest live id always wins.",
    },
    {
      question: "What is Bully's main cost?",
      options: [
        "It is slow to converge",
        "It is chatty \u2014 an election is O(n) messages, and a flapping leader triggers elections constantly",
        "It needs a ring",
        "It elects two leaders",
      ],
      answer: 1,
      explain: "Every candidate messages every bigger node, so elections are message-heavy and flapping causes storms.",
    },
    {
      question: "How does the Ring algorithm elect a leader?",
      options: [
        "By voting",
        "An election message travels the whole circle collecting ids; the biggest wins and announces itself",
        "By random choice",
        "By timeout",
      ],
      answer: 1,
      explain: "The ring passes the election around, gathering the largest id, then the winner announces itself.",
    },
    {
      question: "In practice, what do most systems use instead of Bully or Ring?",
      options: [
        "Nothing",
        "ZooKeeper, etcd or Raft \u2014 election as part of consensus",
        "A human",
        "A database",
      ],
      answer: 1,
      explain: "Production systems delegate election to a consensus service; Bully and Ring are the intuition behind them.",
    },
  ],
};
