import type { DayContent } from "../types";

/**
 * System Design Day 82 — Design Google Docs.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday82: DayContent = {
  day: 82,
  phase: 5,
  kind: "content",
  title: "Design Google Docs",
  concept: "Real-time collaboration",
  minutes: 80,
  sections: [
    {
      heading: "Start with the numbers, not the boxes",
      text: `A collaborative document is a consistency problem wearing a word processor's clothes. Two people typing in the same paragraph must both see a single document, not two diverging copies — and the typing must feel instant, so every keystroke is a message that has to reach the other editor in tens of milliseconds.

State the scale first: how many documents, how many concurrent editors per document, how many operations a second. Most documents have one or two editors; the hard case is the shared doc with fifty people typing at once, where every keystroke fans out to forty-nine others.

Watch: "Design Google Docs System Design Architecture" — https://youtube.com/playlist?list=PLtUBJBQF5VJgSzegWtlFiNTWehra8eSHU — it shows the collaboration flow — operations, transforms, and presence — as one pipeline, which is the shape this day follows.`,
      examples: [
        {
          title: "Operations per second at peak",
          code: String.raw`concurrent_editors = 100_000
keystrokes_per_second = 2
ops_per_second = concurrent_editors * keystrokes_per_second
print("ops per second:", ops_per_second)
print("messages fanned out per op:", 49)`,
          expectedOutput: "ops per second: 200000\nmessages fanned out per op: 49",
        },
        {
          title: "How much does a document weigh?",
          code: String.raw`pages = 50
chars_per_page = 2000
print("characters:", pages * chars_per_page)
print("storage at 1 byte per char:", pages * chars_per_page, "bytes")`,
          expectedOutput: "characters: 100000\nstorage at 1 byte per char: 100000 bytes",
        },
      ],
    },
    {
      heading: "The API and the operation model",
      text: `The document is not stored as a string that gets overwritten. It is stored as a log of operations — insert this text here, delete these characters there — plus periodic snapshots. A new editor loads the latest snapshot and replays the operations after it, which is how a document recovers after a crash without losing the last hour of typing.

Operations have a problem: two editors insert at the same position at the same time. Operational transformation fixes it by adjusting the second operation's position to account for the first — an insert before your cursor shifts your cursor forward by the inserted length. CRDTs solve the same problem differently, by giving every character a permanent, orderable id, so merging is just sorting. Either answer is acceptable in an interview; what matters is naming the conflict and the rule that resolves it.

Presence is a separate channel from the document: cursor positions and selections travel over the same WebSocket but never touch the operation log. Mixing them is how a cursor jump corrupts a paragraph.`,
      examples: [
        {
          title: "Apply a log of operations",
          code: String.raw`def apply_ops(text, ops):
    for kind, pos, arg in ops:
        if kind == "insert":
            text = text[:pos] + arg + text[pos:]
        elif kind == "delete":
            text = text[:pos] + text[pos + arg:]
    return text

print(apply_ops("hello", [("insert", 5, " world")]))
print(apply_ops("hello world", [("delete", 5, 6)]))`,
          expectedOutput: "hello world\nhello",
        },
        {
          title: "An insert shifts later positions",
          code: String.raw`def shift(pos, other_pos, other_len):
    if other_pos <= pos:
        return pos + other_len
    return pos

print(shift(5, 2, 3))
print(shift(5, 8, 3))
print(shift(5, 5, 2))`,
          expectedOutput: "8\n5\n7",
        },
      ],
    },
    {
      heading: "Scale, failure, and trade-offs",
      text: `The unit of scale is one document: all operations on a single document must pass through one ordering point, or two editors diverge. That is usually one server (or one shard) per document, and the shard is chosen by document id. A viral document with thousands of editors is the known hard case — you throttle, you batch, and you accept that presence updates degrade before edits do.

Persistence is snapshots plus the operation log, the same shape as a database write-ahead log. The log is the truth; the snapshot is a shortcut. If the server dies mid-keystroke, the client re-sends its unacknowledged operations, and the server deduplicates by operation id — at-least-once delivery with idempotent apply, so a retried keystroke never appears twice.

The trade-off to name: strong ordering per document versus global scale. You get real-time collaboration by giving up on ordering operations across different documents, which nobody needs — no user edits two documents as one atomic act.

> Why it matters in production: real-time collaboration is a log with a merge rule. If you can say where the log lives, what the merge rule is, and what a retry does, you have the design.`,
      examples: [
        {
          title: "Snapshot plus log beats full rewrites",
          code: String.raw`doc_chars = 100_000
ops_since_snapshot = 200
bytes_per_op = 20
print("snapshot bytes:", doc_chars)
print("log bytes since snapshot:", ops_since_snapshot * bytes_per_op)
print("sending the log is cheaper by:", doc_chars // (ops_since_snapshot * bytes_per_op), "x")`,
          expectedOutput: "snapshot bytes: 100000\nlog bytes since snapshot: 4000\nsending the log is cheaper by: 25 x",
        },
      ],
    },
  ],
  challenge: {
    title: "Transform one insert against another",
    prompt: `Implement \`transform_insert(pos, text, other_pos, other_text)\`: two users insert at the same time. Return the adjusted position of the first insert after accounting for the second. If the other insert lands at or before your position, your position shifts right by the length of the other text; otherwise it stays. Equal positions shift too — the other insert wins the tie.`,
    starter: String.raw`def transform_insert(pos, text, other_pos, other_text):
    """Adjust pos of an insert after a concurrent insert.
    Returns the new position for the first insert."""
    raise NotImplementedError("transform_insert is not implemented yet")
`,
    solution: String.raw`def transform_insert(pos, text, other_pos, other_text):
    """Adjust pos of an insert after a concurrent insert.
    Returns the new position for the first insert."""
    if other_pos <= pos:
        return pos + len(other_text)
    return pos
`,
    tests: String.raw`def test_other_before_shifts():
    assert transform_insert(5, "X", 2, "ab") == 7


def test_other_after_no_shift():
    assert transform_insert(2, "X", 5, "ab") == 2


def test_equal_position_shifts():
    assert transform_insert(3, "a", 3, "bc") == 5


def test_empty_other_text():
    assert transform_insert(4, "X", 0, "") == 4


def test_insert_at_start():
    assert transform_insert(0, "hi", 0, "yo") == 2


def _run_tests():
    tests = [
        ("other insert before shifts", test_other_before_shifts),
        ("other insert after does not shift", test_other_after_no_shift),
        ("equal position shifts", test_equal_position_shifts),
        ("empty other text changes nothing", test_empty_other_text),
        ("insert at start", test_insert_at_start)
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
      "Compare the other insert's position with yours — only an insert at or before your position moves you.",
      "The shift amount is the length of the other inserted text, not 1.",
      "Minimal fix: if other_pos <= pos: return pos + len(other_text), else return pos.",
    ],
  },
  bugHunt: {
    title: "The transform that drops a concurrent edit",
    prompt: `Two editors insert at the exact same position and one of the inserts vanishes from the merged document. The transform below is the suspect — only \`transform_insert\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def transform_insert(pos, text, other_pos, other_text):
    if other_pos < pos:
        return pos + len(other_text)
    return pos
`,
    solution: String.raw`def transform_insert(pos, text, other_pos, other_text):
    if other_pos <= pos:
        return pos + len(other_text)
    return pos
`,
    tests: String.raw`def test_equal_position_shifts():
    assert transform_insert(3, "a", 3, "bc") == 5


def test_before_still_shifts():
    assert transform_insert(5, "X", 2, "ab") == 7


def test_after_still_no_shift():
    assert transform_insert(2, "X", 5, "ab") == 2


def _run_tests():
    tests = [
        ("equal position shifts", test_equal_position_shifts),
        ("before still shifts", test_before_still_shifts),
        ("after still does not shift", test_after_still_no_shift)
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
      "The bug only shows when both inserts land at the same position. What does the comparison do with equality?",
      "With a strict less-than, an equal position does not shift — both inserts land on the same spot and one overwrites the other.",
      "Minimal fix: use <= so an insert at the same position shifts right too.",
    ],
  },
  quiz: [
    {
      question: "Why is a document stored as a log of operations plus snapshots?",
      options: [
        "It uses less disk",
        "A new editor replays the log after the snapshot, and the log is the truth if the server crashes",
        "Snapshots are faster to type into",
        "Logs compress better",
      ],
      answer: 1,
      explain: "The log is the durable truth; the snapshot is a shortcut. Recovery is replay, not reconstruction from memory.",
    },
    {
      question: "Two editors insert at the same position at the same time. What resolves it?",
      options: [
        "The faster typist wins",
        "Operational transformation shifts one position, or a CRDT orders the characters — a merge rule decides, not luck",
        "The document locks for one editor",
        "The later insert is dropped",
      ],
      answer: 1,
      explain: "Concurrent edits need a deterministic merge rule. OT adjusts positions; CRDTs give characters orderable ids.",
    },
    {
      question: "Why does a retried keystroke never appear twice in the document?",
      options: [
        "Keystrokes are never retried",
        "Operations carry ids and applying is idempotent — a duplicate is recognised and skipped",
        "The client types slowly",
        "The server locks the document",
      ],
      answer: 1,
      explain: "At-least-once delivery plus idempotent apply: the same operation id applied twice has the effect of applying it once.",
    },
    {
      question: "Why does one document's operations pass through a single ordering point?",
      options: [
        "It is cheaper",
        "Two editors on one document diverge unless their operations are ordered in one place",
        "Databases require it",
        "WebSockets only connect to one server",
      ],
      answer: 1,
      explain: "Per-document ordering is what keeps every editor looking at the same document. Cross-document ordering is unnecessary.",
    },
    {
      question: "Cursor positions and selections travel on the same connection as edits. What must never happen?",
      options: [
        "They must never be encrypted",
        "Presence updates must never enter the operation log — a cursor jump must not rewrite text",
        "They must never be sent",
        "They must arrive before the edits",
      ],
      answer: 1,
      explain: "Presence is a separate channel with a separate purpose. Mixing it into the edit log corrupts the document.",
    },
  ],
};
