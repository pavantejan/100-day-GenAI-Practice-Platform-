import type { DayContent } from "../types";

/**
 * Day 35 — Gossip protocols.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday35: DayContent = {
  day: 35,
  phase: 2,
  kind: "content",
  title: "Gossip protocols",
  concept: "Membership, failure detection",
  minutes: 80,
  sections: [
    {
      heading: "Gossip: rumours that converge",
      text: `Gossip protocols spread information the way rumours spread: each node periodically picks a random peer and shares what it knows. A new member, a dead node, a config change — within a logarithmic number of rounds, every node has heard it. There is no central registry, no leader, and no single point of failure.

The cost is eventual, not instant, knowledge. A node can be briefly wrong about who is alive, and the protocol must tolerate that — which is why gossip carries versions and timestamps, so newer information overwrites older.`,
      examples: [
        {
          title: "Rumours spread fast",
          code: String.raw`informed = 1
for round_no in range(1, 8):
    informed = min(100, informed * 2)
    print("round", round_no, "informed:", informed)`,
          expectedOutput: "round 1 informed: 2\nround 2 informed: 4\nround 3 informed: 8\nround 4 informed: 16\nround 5 informed: 32\nround 6 informed: 64\nround 7 informed: 100",
        },
      ],
    },
    {
      heading: "Failure detection without a heartbeat server",
      text: `A central heartbeat server is a single point of failure for failure detection. Gossip does it peer to peer: each node tracks when it last heard from each peer, directly or through gossip, and suspects a peer it has not heard from in a while. Suspicion is not certainty — a slow node looks dead — so suspicion spreads as a rumour and the group converges on a decision.

The trade-off is detection time versus false positives. A short timeout detects failures fast and suspects slow nodes; a long timeout is calm and slow to notice a real death.`,
      examples: [
        {
          title: "Silence means suspicion",
          code: String.raw`last_seen = {"a": 0, "b": 100}
now = 130
timeout = 30
print("suspect:", [n for n, t in last_seen.items() if now - t > timeout])`,
          expectedOutput: "suspect: ['a']",
        },
      ],
    },
    {
      heading: "Membership without a registry",
      text: `New nodes join by gossiping to a seed: "I am here". The rumour spreads, and the group learns the new member without any central list. Leaving is the same: a node gossips its departure, or the group notices its silence and removes it.

> Why it matters in production: gossip is how Cassandra, Consul and many caches learn their membership. The interview point is the trade-off: no central registry, eventual knowledge, and failure detection that is probabilistic, not certain.`,
      examples: [
        {
          title: "Join by telling one node",
          code: String.raw`print("a new node tells a seed; the rumour spreads")
print("no registry, no leader, no single point of failure")`,
          expectedOutput: "a new node tells a seed; the rumour spreads\nno registry, no leader, no single point of failure",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`gossip_round\` — one round of rumour spreading.
- \`suspects\` — which peers have gone quiet past a timeout.
- \`merge_membership\` — merge two membership views, newer wins.`,
      examples: [
        {
          title: "Newer information wins",
          code: String.raw`a = {"node": 1, "version": 3}
b = {"node": 1, "version": 5}
print("merged version:", max(a["version"], b["version"]))`,
          expectedOutput: "merged version: 5",
        },
      ],
    },
  ],
  challenge: {
    title: "Gossip rounds and failure detection",
    prompt: `Implement \`gossip_round\`, \`suspects\` and \`merge_views\`. \`gossip_round(informed, total)\` returns the number informed after one round where each informed node tells one new node: min(total, informed * 2). \`suspects(last_seen, now, timeout)\` returns the sorted list of nodes whose last-seen time is more than timeout ago (now - last_seen > timeout). \`merge_views(a, b)\` merges two {node: version} dicts, keeping the higher version per node.`,
    starter: String.raw`def gossip_round(informed, total):
    """Informed nodes after one gossip round."""
    raise NotImplementedError("gossip_round is not implemented yet")


def suspects(last_seen, now, timeout):
    """Nodes silent for longer than the timeout, sorted."""
    raise NotImplementedError("suspects is not implemented yet")


def merge_views(a, b):
    """Merge membership views; the higher version wins per node."""
    raise NotImplementedError("merge_views is not implemented yet")
`,
    solution: String.raw`def gossip_round(informed, total):
    """Informed nodes after one gossip round."""
    return min(total, informed * 2)


def suspects(last_seen, now, timeout):
    """Nodes silent for longer than the timeout, sorted."""
    return sorted(n for n, t in last_seen.items() if now - t > timeout)


def merge_views(a, b):
    """Merge membership views; the higher version wins per node."""
    out = dict(a)
    for node, version in b.items():
        out[node] = max(out.get(node, version), version)
    return out
`,
    tests: String.raw`def test_gossip_round():
    assert gossip_round(1, 100) == 2
    assert gossip_round(60, 100) == 100
    assert gossip_round(100, 100) == 100


def test_suspects():
    assert suspects({"a": 0, "b": 100, "c": 90}, 130, 30) == ["a", "c"]
    assert suspects({"a": 120}, 130, 30) == []


def test_merge_views():
    assert merge_views({"a": 3, "b": 1}, {"a": 5, "c": 2}) == {"a": 5, "b": 1, "c": 2}

def _run_tests():
    tests = [
        ("gossip round", test_gossip_round),
        ("suspects", test_suspects),
        ("merge views", test_merge_views)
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
      "Each informed node tells one new node per round, so the informed count doubles, capped at the total.",
      "Suspect a node when now minus its last-seen time exceeds the timeout \u2014 strictly greater.",
      "Minimal fix: double the informed count up to the total; keep the max version per node when merging.",
    ],
  },
  bugHunt: {
    title: "The failure detector that suspects everyone",
    prompt: `Healthy nodes keep being marked dead, and the cluster keeps rebalancing for no reason. The detector below is the suspect. Only \`suspects\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def suspects(last_seen, now, timeout):
    return sorted(n for n, t in last_seen.items() if now - t < timeout)
`,
    solution: String.raw`def suspects(last_seen, now, timeout):
    return sorted(n for n, t in last_seen.items() if now - t > timeout)
`,
    tests: String.raw`def test_quiet_nodes_suspected():
    assert suspects({"a": 0, "b": 100}, 130, 30) == ["a"]


def test_recent_nodes_clear():
    assert suspects({"a": 120}, 130, 30) == []

def _run_tests():
    tests = [
        ("quiet nodes suspected", test_quiet_nodes_suspected),
        ("recent nodes clear", test_recent_nodes_clear)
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
      "Silence is the signal: a node heard from recently is healthy. Which comparison flags the silent ones?",
      "The comparison is flipped: it suspects nodes heard from recently and clears the ones that went quiet.",
      "Minimal fix: suspect when now - last_seen is greater than the timeout.",
    ],
  },
  quiz: [
    {
      question: "How does gossip spread information?",
      options: [
        "Through a central server",
        "Each node periodically tells a random peer what it knows \u2014 rumours converge in logarithmic rounds",
        "By broadcast to all nodes",
        "By email",
      ],
      answer: 1,
      explain: "Gossip is peer-to-peer and decentralised; information spreads exponentially without any registry or leader.",
    },
    {
      question: "What is the cost of gossip's decentralisation?",
      options: [
        "It is slow",
        "Knowledge is eventual \u2014 a node can be briefly wrong about who is alive",
        "It needs a leader",
        "It uses too much bandwidth",
      ],
      answer: 1,
      explain: "Without a central source of truth, nodes learn things at different times and must tolerate temporary disagreement.",
    },
    {
      question: "How does gossip detect failures?",
      options: [
        "A central heartbeat server",
        "Each node tracks when it last heard from each peer and suspects the quiet ones",
        "By pinging all nodes",
        "It cannot",
      ],
      answer: 1,
      explain: "Failure detection is peer-to-peer: silence past a timeout means suspicion, and suspicion itself gossips around.",
    },
    {
      question: "Why does gossip carry versions?",
      options: [
        "To save space",
        "So newer information overwrites older when rumours meet",
        "To encrypt the data",
        "To order the nodes",
      ],
      answer: 1,
      explain: "Versions resolve conflicts between rumours: the higher version wins, so stale information cannot overwrite fresh.",
    },
    {
      question: "A short failure-detection timeout trades what for what?",
      options: [
        "Cost for speed",
        "Fast detection for false positives \u2014 slow nodes look dead",
        "Accuracy for money",
        "Nothing",
      ],
      answer: 1,
      explain: "Short timeouts notice real deaths fast but suspect merely slow nodes; long timeouts are calm and slow.",
    },
  ],
};
