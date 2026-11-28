import type { DayContent } from "../types";

/**
 * Day 11 — API design in practice.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday11: DayContent = {
  day: 11,
  phase: 1,
  kind: "content",
  title: "API design in practice",
  concept: "Versioning, pagination, idempotency keys",
  minutes: 80,
  sections: [
    {
      heading: "Versioning: never break a client",
      text: `APIs live longer than the code behind them, and clients upgrade on their own schedule. Versioning is the promise that yesterday's client keeps working: \`/v1/users\` stays exactly as it was, and the new shape ships as \`/v2/users\`.

The rules that keep the promise: only add fields, never remove or rename them in a version; never change the meaning of a field; and keep the old version running until its clients have actually moved. A breaking change without a new version is a deploy that breaks someone else's production.`,
      examples: [
        {
          title: "Additive changes are safe",
          code: String.raw`v1 = {"id": 1, "name": "Ada"}
v2 = {"id": 1, "name": "Ada", "email": "ada@x.com"}
print("v1 clients ignore the new field:", "email" not in v1)
print("v2 adds a field; nothing is removed or renamed")`,
          expectedOutput: "v1 clients ignore the new field: True\nv2 adds a field; nothing is removed or renamed",
        },
      ],
    },
    {
      heading: "Pagination: never return everything",
      text: `A list endpoint without pagination is a denial-of-service attack you wrote yourself. Ten million rows, one response, one very unhappy database and client. Pagination returns a page at a time: offset-based (\`?page=3&size=20\`) is simple and breaks when rows are inserted mid-list; cursor-based (\`?after=last_id\`) is stable, because the cursor names a position, not a count.

Cursor pagination is the default for feeds and timelines. Offset pagination is fine for admin screens where the data barely changes.`,
      examples: [
        {
          title: "Offset vs cursor",
          code: String.raw`items = list(range(1, 101))
page, size = 3, 20
print("offset page 3:", items[(page - 1) * size:page * size][:3], "...")
print("cursor after id 40:", [i for i in items if i > 40][:3], "...")`,
          expectedOutput: "offset page 3: [41, 42, 43] ...\ncursor after id 40: [41, 42, 43] ...",
        },
      ],
    },
    {
      heading: "Idempotency keys: safe retries",
      text: `Networks fail after the server has done the work but before the client hears about it. The client retries, and without protection the payment is charged twice. An idempotency key fixes it: the client sends a unique key with the request, the server stores the key with the result, and a retry with the same key returns the stored result instead of doing the work again.

> Why it matters in production: every money endpoint, every "create" that a client might retry, needs an idempotency key. It is the difference between a retry and a double charge.`,
      examples: [
        {
          title: "Same key, same result",
          code: String.raw`store = {}
def create_order(key, amount):
    if key in store:
        return store[key]
    store[key] = {"order_id": 42, "amount": amount}
    return store[key]

print(create_order("key-1", 500))
print(create_order("key-1", 500))
print("one order, not two")`,
          expectedOutput: "{'order_id': 42, 'amount': 500}\n{'order_id': 42, 'amount': 500}\none order, not two",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`paginate\` — return one page of items, offset-style, with a next-page flag.
- \`paginate_cursor\` — return items after a cursor id, with the next cursor.
- \`IdempotencyStore\` — store a result by key and return it on a repeat.`,
      examples: [
        {
          title: "A page knows if there is more",
          code: String.raw`items = list(range(1, 11))
page = items[0:3]
print("page:", page, "has more:", len(items) > 3)`,
          expectedOutput: "page: [1, 2, 3] has more: True",
        },
      ],
    },
  ],
  challenge: {
    title: "Pagination and idempotency keys",
    prompt: `Implement \`paginate\`, \`paginate_cursor\` and the \`IdempotencyStore\` class. \`paginate(items, page, size)\` returns (page_items, has_more): page is 1-based. \`paginate_cursor(items, after_id, size)\` takes a list of (id, value) pairs sorted by id and returns (values_after, next_cursor) where next_cursor is the id of the last returned item, or None when there is nothing more. \`IdempotencyStore\` has \`run(key, fn)\`: when the key is new it calls fn, stores the result and returns it; when the key repeats it returns the stored result without calling fn again.`,
    starter: String.raw`def paginate(items, page, size):
    """Return (page_items, has_more) for 1-based page."""
    raise NotImplementedError("paginate is not implemented yet")


def paginate_cursor(items, after_id, size):
    """Return (values after after_id, next_cursor or None)."""
    raise NotImplementedError("paginate_cursor is not implemented yet")


class IdempotencyStore:
    """Store results by key so retries return the first result."""

    def __init__(self):
        raise NotImplementedError("IdempotencyStore is not implemented yet")

    def run(self, key, fn):
        raise NotImplementedError("run is not implemented yet")
`,
    solution: String.raw`def paginate(items, page, size):
    """Return (page_items, has_more) for 1-based page."""
    start = (page - 1) * size
    page_items = items[start:start + size]
    has_more = start + size < len(items)
    return page_items, has_more


def paginate_cursor(items, after_id, size):
    """Return (values after after_id, next_cursor or None)."""
    rest = [(i, v) for i, v in items if after_id is None or i > after_id]
    chosen = rest[:size]
    values = [v for _, v in chosen]
    next_cursor = chosen[-1][0] if len(rest) > size else None
    return values, next_cursor


class IdempotencyStore:
    """Store results by key so retries return the first result."""

    def __init__(self):
        self.store = {}

    def run(self, key, fn):
        if key not in self.store:
            self.store[key] = fn()
        return self.store[key]
`,
    tests: String.raw`def test_paginate():
    items = list(range(1, 11))
    assert paginate(items, 1, 3) == ([1, 2, 3], True)
    assert paginate(items, 4, 3) == ([10], False)
    assert paginate(items, 5, 3) == ([], False)


def test_paginate_cursor():
    items = [(1, "a"), (2, "b"), (3, "c"), (4, "d")]
    assert paginate_cursor(items, None, 2) == (["a", "b"], 2)
    assert paginate_cursor(items, 2, 2) == (["c", "d"], None)
    assert paginate_cursor(items, 4, 2) == ([], None)


def test_idempotency_store():
    calls = {"n": 0}
    store = IdempotencyStore()

    def make():
        calls["n"] += 1
        return {"order_id": 42}

    assert store.run("k1", make) == {"order_id": 42}
    assert store.run("k1", make) == {"order_id": 42}
    assert calls["n"] == 1
    assert store.run("k2", make) == {"order_id": 42}
    assert calls["n"] == 2

def _run_tests():
    tests = [
        ("paginate", test_paginate),
        ("paginate cursor", test_paginate_cursor),
        ("idempotency store", test_idempotency_store)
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
      "Offset pagination is a slice: start at (page - 1) * size.",
      "Cursor pagination filters to ids after the cursor, then takes size items; the next cursor is the last returned id, only when more remain.",
      "Minimal fix: store the result under the key on first run and return it without calling fn on repeats.",
    ],
  },
  bugHunt: {
    title: "The idempotency store that charges twice",
    prompt: `A payment was charged twice after a client retry. The idempotency store below is the suspect. Only \`run\` is wrong. Find the bug and fix it.`,
    starter: String.raw`class IdempotencyStore:
    def __init__(self):
        self.store = {}

    def run(self, key, fn):
        result = fn()
        self.store[key] = result
        return result
`,
    solution: String.raw`class IdempotencyStore:
    def __init__(self):
        self.store = {}

    def run(self, key, fn):
        if key not in self.store:
            self.store[key] = fn()
        return self.store[key]
`,
    tests: String.raw`def test_retry_does_not_rerun():
    calls = {"n": 0}
    store = IdempotencyStore()

    def make():
        calls["n"] += 1
        return "done"

    store.run("k1", make)
    store.run("k1", make)
    assert calls["n"] == 1


def test_new_key_runs():
    store = IdempotencyStore()
    assert store.run("k1", lambda: 1) == 1
    assert store.run("k2", lambda: 2) == 2

def _run_tests():
    tests = [
        ("retry does not rerun", test_retry_does_not_rerun),
        ("new key runs", test_new_key_runs)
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
      "The function is called on every run \u2014 including the retry. What should be checked before calling it?",
      "The store is written but never read. The key is stored after the work, so the work happens every time.",
      "Minimal fix: return the stored result when the key exists; only call fn for a new key.",
    ],
  },
  quiz: [
    {
      question: "Why version an API?",
      options: [
        "To make it faster",
        "So yesterday's clients keep working when the shape changes",
        "To hide the code",
        "To charge more",
      ],
      answer: 1,
      explain: "Versioning is the promise that existing clients do not break when the API evolves.",
    },
    {
      question: "What is the safe way to change a versioned API?",
      options: [
        "Rename fields freely",
        "Only add fields \u2014 never remove or rename them in a version",
        "Change field meanings",
        "Delete the old version immediately",
      ],
      answer: 1,
      explain: "Additive changes keep old clients working; removals and renames break them.",
    },
    {
      question: "Why is cursor pagination more stable than offset pagination?",
      options: [
        "It is faster",
        "The cursor names a position, so inserts mid-list do not shift the page",
        "It returns more items",
        "It needs no database",
      ],
      answer: 1,
      explain: "Offset counts rows, so an insert before the page shifts everything; a cursor anchors on the last seen id.",
    },
    {
      question: "What does an idempotency key protect against?",
      options: [
        "Slow networks",
        "A retry doing the work twice \u2014 the second request returns the stored result",
        "Duplicate users",
        "Expired tokens",
      ],
      answer: 1,
      explain: "The server stores the first result under the key, so a retried request returns it instead of re-executing.",
    },
    {
      question: "A list endpoint returns ten million rows in one response. What is wrong?",
      options: [
        "Nothing",
        "No pagination \u2014 it is a self-inflicted denial of service on the database and the client",
        "The rows are too small",
        "The client is too slow",
      ],
      answer: 1,
      explain: "List endpoints must page; returning everything at once exhausts the database, the network and the client.",
    },
  ],
};
