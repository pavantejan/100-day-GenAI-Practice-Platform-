import type { DayContent } from "../types";

/**
 * Day 25 — CAP and PACELC.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday25: DayContent = {
  day: 25,
  phase: 2,
  kind: "content",
  title: "CAP and PACELC",
  concept: "CP vs AP in practice",
  minutes: 80,
  sections: [
    {
      heading: "CAP: pick two, and the partition picks for you",
      text: `CAP says a distributed system cannot have consistency, availability and partition tolerance all at once. When the network partitions — and it will — you must choose: keep serving with possibly stale data (availability), or stop serving until the partition heals (consistency). Partition tolerance is not optional: networks fail, so the real choice is CP or AP.

A CP system refuses writes it cannot coordinate; an AP system accepts them and reconciles later. A bank's ledger is CP. A shopping cart is AP — a cart that accepts an item during a partition and merges later is better than a cart that refuses to work.`,
      examples: [
        {
          title: "The partition forces the choice",
          code: String.raw`print("network partitions: consistency or availability?")
print("ledger -> CP: refuse the write, stay correct")
print("cart -> AP: accept it, reconcile later")`,
          expectedOutput: "network partitions: consistency or availability?\nledger -> CP: refuse the write, stay correct\ncart -> AP: accept it, reconcile later",
        },
      ],
    },
    {
      heading: "PACELC: what happens when there is no partition",
      text: `CAP only speaks about partitions. PACELC adds the other half: when there is no partition, do you trade latency for consistency, or consistency for latency? A system can be PA/EL — available during a partition, and low-latency otherwise — or PC/EC, consistent in both cases at the cost of waiting.

Most real systems are PA/EL: available when partitioned, and fast when not, accepting eventual consistency throughout. Naming the PACELC choice is what separates an answer that quotes CAP from one that understands the trade-off.`,
      examples: [
        {
          title: "Two choices, not one",
          code: String.raw`print("during a partition: availability or consistency?")
print("otherwise: latency or consistency?")
print("PA/EL is the common answer: available, and fast")`,
          expectedOutput: "during a partition: availability or consistency?\notherwise: latency or consistency?\nPA/EL is the common answer: available, and fast",
        },
      ],
    },
    {
      heading: "CP and AP in practice",
      text: `In practice the choice is per-operation, not per-system. The same application can be CP for payments and AP for likes, because different data tolerates different guarantees. The design doc names the choice per data type, with the reason — and the reconciliation strategy for the AP parts, because "reconcile later" is a design, not a hope.

> Why it matters in production: an interviewer who hears "we choose AP" will ask "what happens to the writes made during the partition?" The answer must name the merge rule: last-write-wins, a CRDT, or a human queue.`,
      examples: [
        {
          title: "Reconciliation needs a rule",
          code: String.raw`print("AP writes during a partition need a merge rule:")
print("last-write-wins, a CRDT, or a manual queue")`,
          expectedOutput: "AP writes during a partition need a merge rule:\nlast-write-wins, a CRDT, or a manual queue",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`choose_cap\` — pick CP or AP from the data's needs.
- \`merge_last_write_wins\` — reconcile two versions by timestamp.
- \`available_during_partition\` — say whether a system stays up given its CAP choice.`,
      examples: [
        {
          title: "Last write wins",
          code: String.raw`a = ("cart", 100, "add shoes")
b = ("cart", 105, "add hat")
print("winner:", max(a, b, key=lambda x: x[1]))`,
          expectedOutput: "winner: ('cart', 105, 'add hat')",
        },
      ],
    },
  ],
  challenge: {
    title: "CAP choices and partition reconciliation",
    prompt: `Implement \`choose_cap\`, \`merge_last_write_wins\` and \`available_during_partition\`. \`choose_cap(needs_strong_consistency)\` returns "CP" when strong consistency is needed, otherwise "AP". \`merge_last_write_wins(a, b)\` takes two (value, timestamp) pairs and returns the value with the later timestamp; on a tie, return a's value. \`available_during_partition(choice)\` returns True for "AP" and False for "CP".`,
    starter: String.raw`def choose_cap(needs_strong_consistency):
    """CP when strong consistency is needed, else AP."""
    raise NotImplementedError("choose_cap is not implemented yet")


def merge_last_write_wins(a, b):
    """Reconcile two (value, timestamp) versions; later wins, ties go to a."""
    raise NotImplementedError("merge_last_write_wins is not implemented yet")


def available_during_partition(choice):
    """True when the system stays available during a partition."""
    raise NotImplementedError("available_during_partition is not implemented yet")
`,
    solution: String.raw`def choose_cap(needs_strong_consistency):
    """CP when strong consistency is needed, else AP."""
    return "CP" if needs_strong_consistency else "AP"


def merge_last_write_wins(a, b):
    """Reconcile two (value, timestamp) versions; later wins, ties go to a."""
    if b[1] > a[1]:
        return b[0]
    return a[0]


def available_during_partition(choice):
    """True when the system stays available during a partition."""
    return choice == "AP"
`,
    tests: String.raw`def test_choose_cap():
    assert choose_cap(True) == "CP"
    assert choose_cap(False) == "AP"


def test_merge_last_write_wins():
    assert merge_last_write_wins(("shoes", 100), ("hat", 105)) == "hat"
    assert merge_last_write_wins(("shoes", 105), ("hat", 100)) == "shoes"
    assert merge_last_write_wins(("a", 100), ("b", 100)) == "a"


def test_available_during_partition():
    assert available_during_partition("AP") is True
    assert available_during_partition("CP") is False

def _run_tests():
    tests = [
        ("choose cap", test_choose_cap),
        ("merge last write wins", test_merge_last_write_wins),
        ("available during partition", test_available_during_partition)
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
      "Strong consistency needs coordination, so a partition forces a refusal \u2014 that is CP.",
      "Later timestamp wins; a tie keeps the first version, so the merge is deterministic.",
      "Minimal fix: CP refuses during a partition, AP serves; last-write-wins compares timestamps.",
    ],
  },
  bugHunt: {
    title: "The merge that keeps the older write",
    prompt: `After a partition heals, carts show the older item instead of the newer one. The merge below is the suspect. Only \`merge_last_write_wins\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def merge_last_write_wins(a, b):
    if b[1] < a[1]:
        return b[0]
    return a[0]
`,
    solution: String.raw`def merge_last_write_wins(a, b):
    if b[1] > a[1]:
        return b[0]
    return a[0]
`,
    tests: String.raw`def test_later_wins():
    assert merge_last_write_wins(("shoes", 100), ("hat", 105)) == "hat"


def test_earlier_stays():
    assert merge_last_write_wins(("shoes", 105), ("hat", 100)) == "shoes"

def _run_tests():
    tests = [
        ("later wins", test_later_wins),
        ("earlier stays", test_earlier_stays)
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
      "The comparison picks a winner \u2014 but which timestamp does it favour? Trace b at 105 against a at 100.",
      "The comparison is flipped: it returns b when b is older, so the stale write wins the merge.",
      "Minimal fix: return b's value only when b's timestamp is greater than a's.",
    ],
  },
  quiz: [
    {
      question: "What does CAP say you must give up during a partition?",
      options: [
        "Partition tolerance",
        "Either consistency or availability \u2014 you cannot have both while partitioned",
        "Latency",
        "Storage",
      ],
      answer: 1,
      explain: "Partitions are unavoidable, so the real choice is CP or AP; partition tolerance itself is not optional.",
    },
    {
      question: "A bank ledger should be\u2026",
      options: [
        "AP",
        "CP \u2014 correctness beats availability for money",
        "Neither",
        "Eventually consistent",
      ],
      answer: 1,
      explain: "Money must stay correct; refusing a write during a partition is better than recording a wrong balance.",
    },
    {
      question: "What does PACELC add to CAP?",
      options: [
        "Nothing",
        "The trade-off when there is no partition: latency versus consistency",
        "A third choice",
        "A faster network",
      ],
      answer: 1,
      explain: "CAP covers partitions; PACELC also asks what you trade when the network is healthy.",
    },
    {
      question: "An AP system accepts writes during a partition. What must its design name?",
      options: [
        "The database",
        "The reconciliation rule for those writes when the partition heals",
        "The load balancer",
        "The cache TTL",
      ],
      answer: 1,
      explain: "'Reconcile later' is a design: last-write-wins, a CRDT, or a manual queue \u2014 not a hope.",
    },
    {
      question: "Most real systems are PA/EL. What does that mean?",
      options: [
        "Consistent always",
        "Available during a partition, low-latency otherwise \u2014 accepting eventual consistency",
        "Partitioned always",
        "Slow but correct",
      ],
      answer: 1,
      explain: "PA/EL trades consistency for availability and latency in both cases, which is the common production choice.",
    },
  ],
};
