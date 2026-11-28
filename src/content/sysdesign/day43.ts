import type { DayContent } from "../types";

/**
 * Day 43 — Distributed transactions.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday43: DayContent = {
  day: 43,
  phase: 3,
  kind: "content",
  title: "Distributed transactions",
  concept: "2PC, sagas step by step",
  minutes: 80,
  sections: [
    {
      heading: "One transaction, many services",
      text: `A payment touches three services: reserve the item, charge the card, send the confirmation. If the charge fails after the reservation, the system is left half-done — money not taken, item held forever. A single database transaction cannot span three services, so distributed transactions need their own patterns.

Two-phase commit (2PC) asks every participant to vote first: can you commit? Only when all say yes does the coordinator say commit; one no means everyone aborts. It is correct, and it is slow and blocking — a participant that crashes mid-vote holds its locks until it recovers.`,
      examples: [
        {
          title: "Two-phase commit: one no aborts everything",
          code: String.raw`votes = {"inventory": "yes", "payment": "no", "notify": "yes"}
decision = "commit" if all(v == "yes" for v in votes.values()) else "abort"
print("votes:", votes)
print("decision:", decision)`,
          expectedOutput: "votes: {'inventory': 'yes', 'payment': 'no', 'notify': 'yes'}\ndecision: abort",
        },
        {
          title: "Two-phase commit: all yes commits",
          code: String.raw`votes = {"inventory": "yes", "payment": "yes", "notify": "yes"}
decision = "commit" if all(v == "yes" for v in votes.values()) else "abort"
print("decision:", decision)`,
          expectedOutput: "decision: commit",
        },
      ],
    },
    {
      heading: "Sagas: forward, then compensate",
      text: `A saga replaces the lock-and-vote with a sequence of local transactions, each paired with a compensating action that undoes it. Reserve the item (compensate: release it), charge the card (compensate: refund it), send the confirmation. If step three fails, the saga runs the compensations for steps one and two — in reverse order, last done first undone.

Sagas accept eventual consistency: for a moment, the item is reserved and the card is charged but no confirmation was sent. The compensations are what make that moment safe instead of permanent.`,
      examples: [
        {
          title: "A saga that fails compensates in reverse",
          code: String.raw`done = ["reserve item", "charge card"]
compensations = {"reserve item": "release item", "charge card": "refund card"}
for step in reversed(done):
    print("compensate:", compensations[step])`,
          expectedOutput: "compensate: refund card\ncompensate: release item",
        },
      ],
    },
    {
      heading: "Compensations must be idempotent",
      text: `A compensation can run twice — the saga may crash halfway through compensating and retry. So every compensating action must be safe to repeat: refunding the same charge twice must not refund twice. In practice that means each compensation carries an idempotency key, and the service checks it before acting.

> Why it matters in production: most real distributed transactions are sagas, not 2PC. When you design one, the compensations deserve as much review as the happy path — the failure path is the one that runs at 3am, and it is the one that double-charges customers when it is wrong.`,
      examples: [
        {
          title: "An idempotency key makes a retry safe",
          code: String.raw`processed = set()

def refund(key, amount):
    if key in processed:
        return "already refunded — skipped"
    processed.add(key)
    return f"refunded {amount}"

print(refund("refund-42", 500))
print(refund("refund-42", 500))`,
          expectedOutput: "refunded 500\nalready refunded \u2014 skipped",
        },
      ],
    },
  ],
  challenge: {
    title: "Saga simulator with compensations",
    prompt: `Implement \`run_saga(steps)\`: each step is a \`(do, compensate)\` pair of functions. Run each \`do\` in order, collecting results. If a \`do\` raises, run the compensations of the steps that already completed, in REVERSE order, and return \`("failed", failed_index, compensated)\` where \`compensated\` is the list of compensation results in the order they ran. If all steps succeed, return \`("ok", results, [])\`. A compensation is a function returning a string describing what it undid.`,
    starter: String.raw`def run_saga(steps):
    """Run a saga: list of (do, compensate) pairs.
    Returns ("ok", results, []) on success, or
    ("failed", failed_index, compensated) on failure,
    with compensations run in reverse order."""
    raise NotImplementedError("run_saga is not implemented yet")
`,
    solution: String.raw`def run_saga(steps):
    """Run a saga: list of (do, compensate) pairs.
    Returns ("ok", results, []) on success, or
    ("failed", failed_index, compensated) on failure,
    with compensations run in reverse order."""
    results = []
    completed = []
    for index, (do, compensate) in enumerate(steps):
        try:
            results.append(do())
        except Exception:
            compensated = [compensate() for _, compensate in reversed(completed)]
            return ("failed", index, compensated)
        completed.append((do, compensate))
    return ("ok", results, [])
`,
    tests: String.raw`def test_happy_path():
    steps = [
        (lambda: "reserved", lambda: "released"),
        (lambda: "charged", lambda: "refunded"),
        (lambda: "notified", lambda: "unsent"),
    ]
    assert run_saga(steps) == ("ok", ["reserved", "charged", "notified"], [])


def test_failure_compensates_in_reverse():
    def boom():
        raise RuntimeError("payment failed")

    steps = [
        (lambda: "reserved", lambda: "released"),
        (lambda: "charged", lambda: "refunded"),
        (boom, lambda: "unsent"),
    ]
    status, index, compensated = run_saga(steps)
    assert status == "failed"
    assert index == 2
    assert compensated == ["refunded", "released"]


def test_first_step_fails():
    def boom():
        raise RuntimeError("no stock")

    steps = [(boom, lambda: "released"), (lambda: "charged", lambda: "refunded")]
    status, index, compensated = run_saga(steps)
    assert status == "failed"
    assert index == 0
    assert compensated == []


def test_empty_saga():
    assert run_saga([]) == ("ok", [], [])


def _run_tests():
    tests = [
        ("happy path", test_happy_path),
        ("failure compensates in reverse", test_failure_compensates_in_reverse),
        ("first step fails", test_first_step_fails),
        ("empty saga", test_empty_saga),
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
      "Keep a list of the steps that already completed; only those have anything to undo.",
      "When a step raises, walk the completed list backwards and call each compensate.",
      "Minimal fix: track completed steps as you go; on failure return (\"failed\", index, [compensate() for _, compensate in reversed(completed)]).",
    ],
  },
  bugHunt: {
    title: "The saga that compensated in the wrong order",
    prompt: `A failed order left the system inconsistent: the refund ran before the reservation was released, and a step that depended on the reservation was undone first. The \`run_saga\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def run_saga(steps):
    results = []
    completed = []
    for index, (do, compensate) in enumerate(steps):
        try:
            results.append(do())
        except Exception:
            compensated = [compensate() for _, compensate in completed]
            return ("failed", index, compensated)
        completed.append((do, compensate))
    return ("ok", results, [])
`,
    solution: String.raw`def run_saga(steps):
    results = []
    completed = []
    for index, (do, compensate) in enumerate(steps):
        try:
            results.append(do())
        except Exception:
            compensated = [compensate() for _, compensate in reversed(completed)]
            return ("failed", index, compensated)
        completed.append((do, compensate))
    return ("ok", results, [])
`,
    tests: String.raw`def test_compensation_order():
    def boom():
        raise RuntimeError("failed")

    steps = [
        (lambda: "a", lambda: "undo-a"),
        (lambda: "b", lambda: "undo-b"),
        (boom, lambda: "undo-c"),
    ]
    _, _, compensated = run_saga(steps)
    assert compensated == ["undo-b", "undo-a"]


def test_happy_path_unchanged():
    steps = [(lambda: "a", lambda: "undo-a")]
    assert run_saga(steps) == ("ok", ["a"], [])


def _run_tests():
    tests = [
        ("compensation runs in reverse", test_compensation_order),
        ("happy path unchanged", test_happy_path_unchanged),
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
      "Compensations undo work in the opposite order it was done \u2014 last done, first undone.",
      "The buggy version walks the completed list forwards. What order does that produce?",
      "Minimal fix: wrap the completed list in reversed() when building the compensation list.",
    ],
  },
  quiz: [
    {
      question: "Why can a single database transaction not cover a payment across three services?",
      options: [
        "Databases are too slow",
        "Each service owns its own database, and no single transaction spans them",
        "Payments are not allowed in transactions",
        "Transactions only work for reads",
      ],
      answer: 1,
      explain: "A database transaction is scoped to one database. Three services with three databases need a cross-service pattern \u2014 2PC or a saga.",
    },
    {
      question: "In two-phase commit, one participant votes 'no'. What happens?",
      options: [
        "The others commit anyway",
        "The coordinator aborts the transaction everywhere",
        "The vote is ignored",
        "The transaction retries forever",
      ],
      answer: 1,
      explain: "2PC commits only when every participant votes yes. One no means the coordinator sends abort to all of them.",
    },
    {
      question: "A saga fails at step 3 of 5. What must happen next?",
      options: [
        "Nothing \u2014 steps 1 and 2 stay done",
        "The compensations for steps 1 and 2 run, in reverse order",
        "Step 3 is retried forever",
        "The saga restarts from step 1",
      ],
      answer: 1,
      explain: "The saga undoes the completed steps so the system returns to its starting state. Reverse order matters because later steps may depend on earlier ones.",
    },
    {
      question: "Why must a compensation action be idempotent?",
      options: [
        "To make it faster",
        "Because it may run twice if the saga crashes mid-compensation, and a repeat must be harmless",
        "Because compensations are optional",
        "To save database space",
      ],
      answer: 1,
      explain: "A crash during compensation means a retry. If refunding twice refunds twice, the retry itself creates the bug \u2014 so compensations carry idempotency keys.",
    },
    {
      question: "What is the main drawback of two-phase commit?",
      options: [
        "It is incorrect",
        "It blocks: a crashed participant holds its locks until it recovers",
        "It cannot handle reads",
        "It needs a saga to work",
      ],
      answer: 1,
      explain: "2PC holds locks from the vote until the decision. A participant that crashes in that window blocks everyone else \u2014 which is why most real systems use sagas instead.",
    },
  ],
};
