import type { DayContent } from "../types";

/**
 * Day 4 — Database fundamentals.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday04: DayContent = {
  day: 4,
  phase: 1,
  kind: "content",
  title: "Database fundamentals",
  concept: "SQL vs NoSQL, indexes, transactions",
  minutes: 80,
  sections: [
    {
      heading: "SQL vs NoSQL is a shape question",
      text: `SQL databases store rows in tables with a fixed schema and relationships enforced by the database. NoSQL covers everything else: documents, key-value pairs, wide columns, graphs. The choice is about the shape of your data and the queries you run, not about which is "better".

A ledger with accounts and transfers is relational: the transfer must debit one account and credit another, atomically, and the schema keeps the data honest. A session store is key-value: one key, one blob, no joins, and the only query is "give me this key". Pick the shape that matches the access pattern.`,
      examples: [
        {
          title: "The access pattern decides",
          code: String.raw`patterns = {"ledger": "relational — joins and atomic transfers", "session": "key-value — one key, one blob", "feed": "document — nested posts and comments"}
for name, shape in patterns.items():
    print(name, "->", shape)`,
          expectedOutput: "ledger -> relational \u2014 joins and atomic transfers\nsession -> key-value \u2014 one key, one blob\nfeed -> document \u2014 nested posts and comments",
        },
      ],
    },
    {
      heading: "Indexes: the lookup table for your table",
      text: `An index is a sorted copy of one column (plus a pointer back to the row). Looking up a user by email without an index scans every row; with an index it is a tree walk. The cost is write speed and storage: every insert updates every index, and every index is a copy of the data.

The classic mistake is indexing everything. An index on a column you never filter by is pure overhead; an index on a low-cardinality column like a boolean is barely better than a scan. Index the columns in your WHERE clauses, in the order the queries use them.`,
      examples: [
        {
          title: "Scan vs index lookup",
          code: String.raw`rows = 1_000_000
print("full scan touches", rows, "rows")
print("index lookup touches about", 20, "rows (tree depth)")`,
          expectedOutput: "full scan touches 1000000 rows\nindex lookup touches about 20 rows (tree depth)",
        },
      ],
    },
    {
      heading: "Transactions: ACID, in one paragraph each",
      text: `A transaction is a group of operations that succeed or fail together. Atomicity: all or nothing — a transfer that debits but never credits is a bug, not a partial success. Consistency: the database moves from one valid state to another; constraints hold at the end. Isolation: concurrent transactions do not see each other's half-finished work. Durability: once committed, the data survives a crash, because the write-ahead log hit disk first.

> Why it matters in production: every money movement, every inventory decrement, every "create the order and the payment together" is a transaction. If you cannot name the transaction boundary, you cannot say what happens when the process dies halfway through.`,
      examples: [
        {
          title: "Atomicity in one example",
          code: String.raw`balance = {"alice": 100, "bob": 50}
# transfer 30: debit AND credit, or neither
balance["alice"] -= 30
balance["bob"] += 30
print(balance)
print("total still:", sum(balance.values()))`,
          expectedOutput: "{'alice': 70, 'bob': 80}\ntotal still: 150",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`transfer\` — move money between two accounts atomically: validate first, then apply, and never leave a half-applied transfer.
- \`apply_log\` — replay a write-ahead log to rebuild state after a crash.`,
      examples: [
        {
          title: "Validate before you mutate",
          code: String.raw`accounts = {"alice": 100}
amount = 150
print("can transfer:", accounts["alice"] >= amount)
print("validate first, mutate second — never the other way round")`,
          expectedOutput: "can transfer: False\nvalidate first, mutate second \u2014 never the other way round",
        },
      ],
    },
  ],
  challenge: {
    title: "Atomic transfers and a write-ahead log",
    prompt: `Implement \`transfer\` and \`apply_log\`. \`transfer(accounts, sender, receiver, amount)\` returns a new dict with the money moved; it raises ValueError when the sender is missing, the receiver is missing, the amount is not positive, or the sender cannot afford it — and on any error the original dict is unchanged. \`apply_log(entries)\` replays a list of ("set", key, value) and ("delete", key) entries in order and returns the resulting dict.`,
    starter: String.raw`def transfer(accounts, sender, receiver, amount):
    """Move amount from sender to receiver atomically. Raises ValueError on bad input."""
    raise NotImplementedError("transfer is not implemented yet")


def apply_log(entries):
    """Replay write-ahead log entries in order; return the rebuilt dict."""
    raise NotImplementedError("apply_log is not implemented yet")
`,
    solution: String.raw`def transfer(accounts, sender, receiver, amount):
    """Move amount from sender to receiver atomically. Raises ValueError on bad input."""
    if sender not in accounts:
        raise ValueError("unknown sender")
    if receiver not in accounts:
        raise ValueError("unknown receiver")
    if amount <= 0:
        raise ValueError("amount must be positive")
    if accounts[sender] < amount:
        raise ValueError("insufficient funds")
    new = dict(accounts)
    new[sender] -= amount
    new[receiver] += amount
    return new


def apply_log(entries):
    """Replay write-ahead log entries in order; return the rebuilt dict."""
    state = {}
    for entry in entries:
        if entry[0] == "set":
            state[entry[1]] = entry[2]
        elif entry[0] == "delete":
            state.pop(entry[1], None)
    return state
`,
    tests: String.raw`def test_transfer():
    out = transfer({"alice": 100, "bob": 50}, "alice", "bob", 30)
    assert out == {"alice": 70, "bob": 80}
    assert sum(out.values()) == 150


def test_transfer_rejects():
    base = {"alice": 100, "bob": 50}
    for args in [("alice", "bob", 150), ("alice", "bob", 0), ("alice", "bob", -5),
                 ("carol", "bob", 10), ("alice", "carol", 10)]:
        try:
            transfer(base, *args)
        except ValueError:
            pass
        else:
            raise AssertionError(f"should have raised for {args}")
    assert base == {"alice": 100, "bob": 50}, "original must be unchanged"


def test_apply_log():
    entries = [("set", "a", 1), ("set", "b", 2), ("set", "a", 3), ("delete", "b")]
    assert apply_log(entries) == {"a": 3}
    assert apply_log([]) == {}

def _run_tests():
    tests = [
        ("transfer", test_transfer),
        ("transfer rejects", test_transfer_rejects),
        ("apply log", test_apply_log)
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
      "Check every failure first \u2014 unknown accounts, non-positive amount, insufficient funds \u2014 before touching any balance.",
      "Copy the dict, mutate the copy, return the copy; the caller's dict stays untouched on error.",
      "Minimal fix: validate all four conditions, then apply both updates to a copy; replay the log entry by entry in order.",
    ],
  },
  bugHunt: {
    title: "The transfer that debits but never credits",
    prompt: `A transfer of 30 left Alice 30 poorer and Bob unchanged — money vanished. The \`transfer\` below is the suspect. Only \`transfer\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def transfer(accounts, sender, receiver, amount):
    if sender not in accounts or receiver not in accounts:
        raise ValueError("unknown account")
    if amount <= 0:
        raise ValueError("amount must be positive")
    if accounts[sender] < amount:
        raise ValueError("insufficient funds")
    new = dict(accounts)
    new[sender] -= amount
    return new
`,
    solution: String.raw`def transfer(accounts, sender, receiver, amount):
    if sender not in accounts or receiver not in accounts:
        raise ValueError("unknown account")
    if amount <= 0:
        raise ValueError("amount must be positive")
    if accounts[sender] < amount:
        raise ValueError("insufficient funds")
    new = dict(accounts)
    new[sender] -= amount
    new[receiver] += amount
    return new
`,
    tests: String.raw`def test_credit_happens():
    out = transfer({"alice": 100, "bob": 50}, "alice", "bob", 30)
    assert out == {"alice": 70, "bob": 80}


def test_total_preserved():
    out = transfer({"alice": 100, "bob": 50}, "alice", "bob", 30)
    assert sum(out.values()) == 150

def _run_tests():
    tests = [
        ("credit happens", test_credit_happens),
        ("total preserved", test_total_preserved)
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
      "Money vanished: the debit happened, so where should the credit be?",
      "The function returns after the debit. The second half of the transfer is missing.",
      "Minimal fix: add new[receiver] += amount before returning.",
    ],
  },
  quiz: [
    {
      question: "When is a relational database the right choice?",
      options: [
        "When the data is a session blob",
        "When operations must be atomic across related rows, like a money transfer",
        "When there are no joins at all",
        "When the schema changes every day",
      ],
      answer: 1,
      explain: "Relational databases enforce atomic multi-row operations and constraints \u2014 exactly what a ledger needs.",
    },
    {
      question: "What does an index cost you?",
      options: [
        "Nothing \u2014 indexes are free",
        "Write speed and storage: every insert updates every index",
        "Read speed",
        "Disk space only",
      ],
      answer: 1,
      explain: "Every index is a maintained copy; writes pay for each one, so index only the columns you filter by.",
    },
    {
      question: "What does atomicity mean?",
      options: [
        "The transaction is fast",
        "All operations in the transaction succeed or none do",
        "The data is encrypted",
        "Only one user can connect",
      ],
      answer: 1,
      explain: "Atomicity is all-or-nothing: a half-applied transfer is a bug, never a partial success.",
    },
    {
      question: "Why does a database write to a write-ahead log before applying a change?",
      options: [
        "To make reads faster",
        "So a crash can be recovered by replaying the log \u2014 durability",
        "To compress the data",
        "To index the row",
      ],
      answer: 1,
      explain: "Durability comes from the log hitting disk first; after a crash the log is replayed to rebuild committed state.",
    },
    {
      question: "A lookup by email scans a million rows. What fixes it?",
      options: [
        "A bigger server",
        "An index on the email column",
        "A longer timeout",
        "More connections",
      ],
      answer: 1,
      explain: "An index turns a full scan into a tree walk of about twenty steps.",
    },
  ],
};
