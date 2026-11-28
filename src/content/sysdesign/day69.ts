import type { DayContent } from "../types";

/**
 * Day 69 — CQRS and event sourcing.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday69: DayContent = {
  day: 69,
  phase: 4,
  kind: "content",
  title: "CQRS and event sourcing",
  concept: "Read-write separation, replay",
  minutes: 80,
  sections: [
    {
      heading: "Reads and writes want different shapes",
      text: `CQRS — Command Query Responsibility Segregation — splits the write side from the read side. Writes go through commands that validate and change state; reads go through query models shaped exactly for the screen that shows them. A checkout write cares about correctness; a product-listing read cares about speed and denormalised data. One model serves both badly; two models serve each well.

The split is not free: the read model must be kept in sync with the writes, usually by events, and it lags — a read just after a write may show the old value. That lag is the price, and the design names it.`,
      examples: [
        {
          title: "One write, two read shapes",
          code: String.raw`order = {"id": 42, "items": ["book", "pen"], "total": 500}
# The checkout screen needs the full order; the list screen needs id + total.
print("checkout view:", order)
print("list view:", {"id": order["id"], "total": order["total"]})`,
          expectedOutput: "checkout view: {'id': 42, 'items': ['book', 'pen'], 'total': 500}\nlist view: {'id': 42, 'total': 500}",
        },
      ],
    },
    {
      heading: "Event sourcing: the log is the state",
      text: `Event sourcing stores the events, not the current state. The account's balance is not a row in a table; it is the sum of every Deposit and Withdrawal event ever recorded. The current state is a projection — a fold over the event log — and it can be rebuilt at any time by replaying the log from the start.

That rebuild is the superpower: a bug in the projection is fixed by fixing the code and replaying, not by hand-editing rows. And the log answers questions a current-state table cannot: what was the balance last Tuesday, and which events changed it.`,
      examples: [
        {
          title: "State is a fold over events",
          code: String.raw`events = [("deposit", 100), ("deposit", 50), ("withdraw", 30)]
balance = 0
for kind, amount in events:
    balance += amount if kind == "deposit" else -amount
print("balance:", balance)
print("replay the same events, get the same balance — every time")`,
          expectedOutput: "balance: 120\nreplay the same events, get the same balance \u2014 every time",
        },
      ],
    },
    {
      heading: "Snapshots keep replay fast",
      text: `Replaying a million events to answer 'what is the balance' is slow, so event-sourced systems snapshot the projection every N events and replay only the events after the snapshot. The snapshot is a cache of the fold, not the truth — the log is still the truth, and a corrupt snapshot is fixed by rebuilding it from the log.

> Why it matters in production: event sourcing trades storage and replay cost for a complete audit trail and rebuildable state. It fits domains where the history matters — money, orders, bookings — and it is overkill where only the current value matters.`,
      examples: [
        {
          title: "A snapshot plus the events after it",
          code: String.raw`snapshot = {"balance": 120, "after_event": 2}
later = [("deposit", 30), ("withdraw", 10)]
balance = snapshot["balance"]
for kind, amount in later:
    balance += amount if kind == "deposit" else -amount
print("balance:", balance)`,
          expectedOutput: "balance: 140",
        },
      ],
    },
  ],
  challenge: {
    title: "Event store with replay and snapshots",
    prompt: `Implement EventStore: \`append(type, payload)\` adds an event with a sequence number (starting at 1) and returns the event dict; \`rebuild()\` replays all events into an account state dict \`{"balance": int, "name": str or None}\` applying "deposit" (add amount), "withdraw" (subtract amount), "rename" (set name); \`snapshot()\` returns the current rebuilt state plus \`"after_seq"\` (the last sequence number); \`rebuild_from(snapshot)\` replays only events after the snapshot's \`after_seq\` on top of the snapshot's state and returns the state.`,
    starter: String.raw`class EventStore:
    """Append-only event log with replay and snapshots."""

    def __init__(self):
        self.events = []

    def append(self, type, payload):
        """Append an event, return it with its sequence number."""
        raise NotImplementedError("append is not implemented yet")

    def rebuild(self):
        """Replay all events into {"balance": int, "name": str|None}."""
        raise NotImplementedError("rebuild is not implemented yet")

    def snapshot(self):
        """Current state plus after_seq (the last sequence number)."""
        raise NotImplementedError("snapshot is not implemented yet")

    def rebuild_from(self, snapshot):
        """Replay only the events after the snapshot's after_seq."""
        raise NotImplementedError("rebuild_from is not implemented yet")
`,
    solution: String.raw`class EventStore:
    """Append-only event log with replay and snapshots."""

    def __init__(self):
        self.events = []

    def append(self, type, payload):
        """Append an event, return it with its sequence number."""
        event = {"seq": len(self.events) + 1, "type": type, "payload": payload}
        self.events.append(event)
        return event

    def _apply(self, state, event):
        if event["type"] == "deposit":
            state["balance"] += event["payload"]["amount"]
        elif event["type"] == "withdraw":
            state["balance"] -= event["payload"]["amount"]
        elif event["type"] == "rename":
            state["name"] = event["payload"]["name"]
        return state

    def rebuild(self):
        """Replay all events into {"balance": int, "name": str|None}."""
        state = {"balance": 0, "name": None}
        for event in self.events:
            self._apply(state, event)
        return state

    def snapshot(self):
        """Current state plus after_seq (the last sequence number)."""
        state = self.rebuild()
        state["after_seq"] = self.events[-1]["seq"] if self.events else 0
        return state

    def rebuild_from(self, snapshot):
        """Replay only the events after the snapshot's after_seq."""
        state = {"balance": snapshot["balance"], "name": snapshot["name"]}
        for event in self.events:
            if event["seq"] > snapshot["after_seq"]:
                self._apply(state, event)
        return state
`,
    tests: String.raw`def test_rebuild():
    store = EventStore()
    store.append("deposit", {"amount": 100})
    store.append("deposit", {"amount": 50})
    store.append("withdraw", {"amount": 30})
    store.append("rename", {"name": "Pavan"})
    assert store.rebuild() == {"balance": 120, "name": "Pavan"}


def test_append_sequences():
    store = EventStore()
    assert store.append("deposit", {"amount": 1})["seq"] == 1
    assert store.append("deposit", {"amount": 1})["seq"] == 2


def test_empty_rebuild():
    assert EventStore().rebuild() == {"balance": 0, "name": None}


def test_snapshot_and_rebuild_from():
    store = EventStore()
    store.append("deposit", {"amount": 100})
    store.append("deposit", {"amount": 50})
    snap = store.snapshot()
    assert snap == {"balance": 150, "name": None, "after_seq": 2}
    store.append("withdraw", {"amount": 30})
    assert store.rebuild_from(snap) == {"balance": 120, "name": None}
    assert store.rebuild() == {"balance": 120, "name": None}


def test_snapshot_empty():
    snap = EventStore().snapshot()
    assert snap == {"balance": 0, "name": None, "after_seq": 0}


def _run_tests():
    tests = [
        ("rebuild", test_rebuild),
        ("append sequences", test_append_sequences),
        ("empty rebuild", test_empty_rebuild),
        ("snapshot and rebuild from", test_snapshot_and_rebuild_from),
        ("snapshot empty store", test_snapshot_empty),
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
      "The state is a fold: start from {balance: 0, name: None} and apply each event in sequence order.",
      "A snapshot records the state and the sequence it covers; rebuilding from it replays only the events after that sequence.",
      "Minimal fix: _apply handles deposit (+amount), withdraw (-amount) and rename; rebuild folds all events; snapshot adds after_seq; rebuild_from starts from the snapshot state and applies events with seq > after_seq.",
    ],
  },
  bugHunt: {
    title: "The replay that ran backwards",
    prompt: `After a snapshot restore, balances were wrong: a deposit and a withdrawal had swapped their effect, because the replay ran the events in reverse. The \`rebuild_from\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`class EventStore:
    def __init__(self):
        self.events = []

    def append(self, type, payload):
        event = {"seq": len(self.events) + 1, "type": type, "payload": payload}
        self.events.append(event)
        return event

    def _apply(self, state, event):
        if event["type"] == "deposit":
            state["balance"] += event["payload"]["amount"]
        elif event["type"] == "withdraw":
            state["balance"] -= event["payload"]["amount"]
        elif event["type"] == "rename":
            state["name"] = event["payload"]["name"]
        return state

    def rebuild(self):
        state = {"balance": 0, "name": None}
        for event in self.events:
            self._apply(state, event)
        return state

    def snapshot(self):
        state = self.rebuild()
        state["after_seq"] = self.events[-1]["seq"] if self.events else 0
        return state

    def rebuild_from(self, snapshot):
        state = {"balance": snapshot["balance"], "name": snapshot["name"]}
        for event in reversed(self.events):
            if event["seq"] > snapshot["after_seq"]:
                self._apply(state, event)
        return state
`,
    solution: String.raw`class EventStore:
    def __init__(self):
        self.events = []

    def append(self, type, payload):
        event = {"seq": len(self.events) + 1, "type": type, "payload": payload}
        self.events.append(event)
        return event

    def _apply(self, state, event):
        if event["type"] == "deposit":
            state["balance"] += event["payload"]["amount"]
        elif event["type"] == "withdraw":
            state["balance"] -= event["payload"]["amount"]
        elif event["type"] == "rename":
            state["name"] = event["payload"]["name"]
        return state

    def rebuild(self):
        state = {"balance": 0, "name": None}
        for event in self.events:
            self._apply(state, event)
        return state

    def snapshot(self):
        state = self.rebuild()
        state["after_seq"] = self.events[-1]["seq"] if self.events else 0
        return state

    def rebuild_from(self, snapshot):
        state = {"balance": snapshot["balance"], "name": snapshot["name"]}
        for event in self.events:
            if event["seq"] > snapshot["after_seq"]:
                self._apply(state, event)
        return state
`,
    tests: String.raw`def test_rebuild_from_order():
    store = EventStore()
    store.append("deposit", {"amount": 100})
    store.append("rename", {"name": "first"})
    snap = store.snapshot()
    store.append("rename", {"name": "second"})
    store.append("rename", {"name": "third"})
    store.append("deposit", {"amount": 50})
    # Forward replay ends with the last rename; reversed replay ends
    # with the earlier one.
    assert store.rebuild_from(snap) == {"balance": 150, "name": "third"}


def test_rebuild_from_matches_rebuild():
    store = EventStore()
    store.append("deposit", {"amount": 100})
    snap = store.snapshot()
    store.append("withdraw", {"amount": 30})
    store.append("rename", {"name": "Pavan"})
    assert store.rebuild_from(snap) == store.rebuild()


def _run_tests():
    tests = [
        ("rebuild from keeps order", test_rebuild_from_order),
        ("rebuild from matches rebuild", test_rebuild_from_matches_rebuild),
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
      "The balance came out right in the test but the name was wrong \u2014 the last rename applied was the earlier one. What order did the replay run in?",
      "The buggy rebuild_from iterates reversed(self.events), so the earliest event after the snapshot is applied last and wins.",
      "Minimal fix: iterate self.events in order, not reversed.",
    ],
  },
  quiz: [
    {
      question: "What does CQRS split, and why?",
      options: [
        "The database into shards",
        "Writes from reads, so each side can use the model shaped for its job \u2014 correctness for writes, speed and denormalised shape for reads",
        "The team into two",
        "The API into versions",
      ],
      answer: 1,
      explain: "A checkout write and a product-listing read want different shapes. One model serves both badly; CQRS lets each side be shaped for its own job.",
    },
    {
      question: "In event sourcing, where is the state?",
      options: [
        "In a table holding the current values",
        "In the event log \u2014 the current state is a fold (replay) over the events",
        "In the cache",
        "In the snapshot only",
      ],
      answer: 1,
      explain: "The log is the truth. The balance is the sum of every deposit and withdrawal; replay the log and you rebuild the state exactly.",
    },
    {
      question: "What is a snapshot in event sourcing?",
      options: [
        "A backup of the log",
        "A cached projection at some sequence number, so replay only needs the events after it",
        "A photo of the database",
        "A copy of the code",
      ],
      answer: 1,
      explain: "Replaying a million events is slow. A snapshot caches the fold up to a sequence number, and replay covers only what came after \u2014 the log stays the truth if the snapshot is corrupt.",
    },
    {
      question: "A projection has a bug. How is it fixed in an event-sourced system?",
      options: [
        "By hand-editing the rows",
        "By fixing the projection code and replaying the log \u2014 the state is rebuilt, not patched",
        "By restoring a backup",
        "By deleting the log",
      ],
      answer: 1,
      explain: "Because the state is derived from the log, a bug in the derivation is fixed by fixing the code and re-running the fold. No hand-edits, no drift.",
    },
    {
      question: "What is the price of CQRS?",
      options: [
        "Slower writes",
        "The read model lags the writes \u2014 a read just after a write may show the old value \u2014 and the sync must be maintained",
        "More databases",
        "No price",
      ],
      answer: 1,
      explain: "The read model is updated from the write side, usually by events, so it is eventually consistent. The design must name that lag and the features that cannot tolerate it.",
    },
  ],
};
