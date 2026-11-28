import type { DayContent } from "../types";

/**
 * System Design Day 89 — Design a chat system.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday89: DayContent = {
  day: 89,
  phase: 5,
  kind: "content",
  title: "Design a chat system",
  concept: "WhatsApp-style, ordering and delivery",
  minutes: 80,
  sections: [
    {
      heading: "Start with the numbers, not the boxes",
      text: `A chat system is a delivery problem with an ordering problem inside it. Billions of messages a day, most of them in one-to-one chats, a few in groups that fan out to thousands — and every message must arrive in the order it was sent, exactly once, even when the recipient is offline for a week.

State the numbers first: messages a day, average message size, the share that are group messages. A billion messages a day at 200 bytes each is 200 GB of new text a day before media — and media, not text, is what fills the storage.

The user-visible contract is small: sent, delivered, read. Three ticks that hide a queue, a fan-out, an offline store, and a reconciliation protocol.`,
      examples: [
        {
          title: "Messages and storage per day",
          code: String.raw`messages_per_day = 1_000_000_000
bytes_per_message = 200
print("GB of text per day:", messages_per_day * bytes_per_message // 1_000_000_000)
print("messages per second:", messages_per_day // 86400)`,
          expectedOutput: "GB of text per day: 200\nmessages per second: 11574",
        },
        {
          title: "Group messages multiply the work",
          code: String.raw`group_share = 0.2
avg_group_size = 50
print("extra deliveries per group message:", avg_group_size - 1)`,
          expectedOutput: "extra deliveries per group message: 49",
        },
      ],
    },
    {
      heading: "The API and the ordering problem",
      text: `The API is four calls: send a message, fetch a conversation, mark messages read, and listen for new ones over a long-lived connection. The send call does the least work — it accepts the message, assigns it a sequence number in the conversation, and hands it to the delivery pipeline. The sequence number is the ordering contract: within one conversation, messages are delivered in sequence-number order, not arrival order, because arrival order is whatever the network felt like.

Each conversation has its own sequence, not a global one. A global sequence would be a single bottleneck for a billion messages a day; per-conversation sequences are independent and scale by sharding on the conversation id. The client keeps the highest sequence it has seen, and on reconnect it asks for everything after it — that is how an offline week reconciles without losing a message.

Delivery receipts are a second stream, not part of the message. Sent means the server accepted it; delivered means the recipient's device acknowledged it; read means the recipient opened the conversation. Each receipt is a tiny message with its own idempotency, because a retried receipt must not double-count.`,
      examples: [
        {
          title: "Sequence numbers order a conversation",
          code: String.raw`messages = [(3, "third"), (1, "first"), (2, "second")]
ordered = sorted(messages, key=lambda m: m[0])
print([text for _, text in ordered])`,
          expectedOutput: "['first', 'second', 'third']",
        },
        {
          title: "Reconnect asks for what is missing",
          code: String.raw`last_seen_seq = 41
server_latest_seq = 45
print("messages to fetch:", server_latest_seq - last_seen_seq)`,
          expectedOutput: "messages to fetch: 4",
        },
      ],
    },
    {
      heading: "Scale, failure, and trade-offs",
      text: `The hot path is the send-and-fan-out pipeline: accept, sequence, store, fan out to online recipients, queue for offline ones. Online delivery rides a long-lived connection per device; offline delivery waits in the per-user inbox until the device reconnects. A message is never lost because the recipient is offline — the queue is durable, and the retry is the reconnect.

Deduplication is by message id. A client that retries a send after a timeout — did it go through or not — must not create two copies of the same message. The server records the message id on first accept and returns the existing message on a duplicate send: at-least-once delivery with idempotent accept.

The trade-off to name: ordering versus availability. A strict per-conversation order means a missing sequence number blocks everything after it until it arrives or is declared lost. Most systems wait briefly, then deliver with a gap marker and backfill — a hole in the conversation is better than a frozen one.

> Why it matters in production: chat looks simple because the ordering contract is small. The design that wins names the sequence, the dedup key, and the offline queue — the three things that make sent, delivered, read actually true.`,
      examples: [
        {
          title: "End-to-end encryption changes nothing here",
          code: String.raw`print("ordering key: per-conversation sequence")
print("dedup key: message id")
print("offline store: per-user inbox queue")`,
          expectedOutput: "ordering key: per-conversation sequence\ndedup key: message id\noffline store: per-user inbox queue",
        },
      ],
    },
  ],
  challenge: {
    title: "Merge an inbox: dedupe and order",
    prompt: `Implement \`merge_inbox(messages)\`. Each message is a dict with \`id\`, \`seq\` (sequence number in the conversation) and \`ts\` (arrival timestamp). Return the message ids deduplicated by \`id\` (keep the first occurrence) and sorted by \`seq\` ascending; ties on \`seq\` break by smaller \`id\`.`,
    starter: String.raw`def merge_inbox(messages):
    """Dedupe by id (keep first), sort by seq, tie by id.
    Returns the ordered list of message ids."""
    raise NotImplementedError("merge_inbox is not implemented yet")
`,
    solution: String.raw`def merge_inbox(messages):
    """Dedupe by id (keep first), sort by seq, tie by id.
    Returns the ordered list of message ids."""
    seen = set()
    unique = []
    for m in messages:
        if m["id"] in seen:
            continue
        seen.add(m["id"])
        unique.append(m)
    ordered = sorted(unique, key=lambda m: (m["seq"], m["id"]))
    return [m["id"] for m in ordered]
`,
    tests: String.raw`def test_orders_by_seq_not_arrival():
    msgs = [{"id": "m3", "seq": 3, "ts": 100},
            {"id": "m1", "seq": 1, "ts": 102},
            {"id": "m2", "seq": 2, "ts": 101}]
    assert merge_inbox(msgs) == ["m1", "m2", "m3"]


def test_dedupe_keeps_first():
    msgs = [{"id": "m1", "seq": 1, "ts": 100},
            {"id": "m1", "seq": 1, "ts": 100},
            {"id": "m2", "seq": 2, "ts": 101}]
    assert merge_inbox(msgs) == ["m1", "m2"]


def test_tie_on_seq_breaks_by_id():
    msgs = [{"id": "m2", "seq": 1, "ts": 100},
            {"id": "m1", "seq": 1, "ts": 100}]
    assert merge_inbox(msgs) == ["m1", "m2"]


def test_same_timestamp_different_seq():
    msgs = [{"id": "m2", "seq": 2, "ts": 100},
            {"id": "m1", "seq": 1, "ts": 100}]
    assert merge_inbox(msgs) == ["m1", "m2"]


def test_empty():
    assert merge_inbox([]) == []


def _run_tests():
    tests = [
        ("orders by seq not arrival", test_orders_by_seq_not_arrival),
        ("dedupe keeps first", test_dedupe_keeps_first),
        ("tie on seq breaks by id", test_tie_on_seq_breaks_by_id),
        ("same timestamp different seq", test_same_timestamp_different_seq),
        ("empty", test_empty)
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
      "Dedupe first, then sort — a duplicate must not appear twice in the output.",
      "The sort key is the sequence number, not the timestamp: arrival order is whatever the network felt like.",
      "Minimal fix: keep the first occurrence of each id, then sorted(unique, key=lambda m: (m['seq'], m['id'])).",
    ],
  },
  bugHunt: {
    title: "The chat that shows messages out of order",
    prompt: `Messages in a conversation keep appearing out of order — a message sent second shows up first, but only when both arrive in the same second. The merge function below is the suspect — only the sort is wrong. Find the bug and fix it.`,
    starter: String.raw`def merge_inbox(messages):
    seen = set()
    unique = []
    for m in messages:
        if m["id"] in seen:
            continue
        seen.add(m["id"])
        unique.append(m)
    ordered = sorted(unique, key=lambda m: m["ts"])
    return [m["id"] for m in ordered]
`,
    solution: String.raw`def merge_inbox(messages):
    seen = set()
    unique = []
    for m in messages:
        if m["id"] in seen:
            continue
        seen.add(m["id"])
        unique.append(m)
    ordered = sorted(unique, key=lambda m: (m["seq"], m["id"]))
    return [m["id"] for m in ordered]
`,
    tests: String.raw`def test_same_timestamp_different_seq():
    msgs = [{"id": "m2", "seq": 2, "ts": 100},
            {"id": "m1", "seq": 1, "ts": 100}]
    assert merge_inbox(msgs) == ["m1", "m2"]


def test_dedupe_still_works():
    msgs = [{"id": "m1", "seq": 1, "ts": 100},
            {"id": "m1", "seq": 1, "ts": 100}]
    assert merge_inbox(msgs) == ["m1"]


def _run_tests():
    tests = [
        ("same timestamp different seq", test_same_timestamp_different_seq),
        ("dedupe still works", test_dedupe_still_works)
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
      "The bug only shows when two messages share a timestamp. What does the sort key use?",
      "Sorting by arrival timestamp orders by network luck, not by sending order — the sequence number is the ordering contract.",
      "Minimal fix: sort by (seq, id), not by ts.",
    ],
  },
  quiz: [
    {
      question: "Why does each conversation have its own sequence numbers, not one global sequence?",
      options: [
        "It is simpler to code",
        "A global sequence would be a single bottleneck for a billion messages a day; per-conversation sequences shard independently",
        "Global sequences are not supported",
        "Conversations are private",
      ],
      answer: 1,
      explain: "Ordering is only needed within one conversation. A global order is a global bottleneck nobody needs.",
    },
    {
      question: "A client retries a send after a timeout. What stops the message appearing twice?",
      options: [
        "The client never retries",
        "The message id: the server records it on first accept and returns the existing message on a duplicate send",
        "The sequence number",
        "The timestamp",
      ],
      answer: 1,
      explain: "At-least-once delivery plus idempotent accept. The message id is the dedup key.",
    },
    {
      question: "A recipient is offline for a week. What happens to their messages?",
      options: [
        "They are lost",
        "They wait in a durable per-user inbox queue until the device reconnects and asks for everything after its last seen sequence",
        "They are emailed instead",
        "They are delivered when the sender retries",
      ],
      answer: 1,
      explain: "Offline delivery is a queue, not a hope. Reconnect reconciles by last-seen sequence number.",
    },
    {
      question: "What do the three ticks — sent, delivered, read — actually mean?",
      options: [
        "They are decorative",
        "Sent: server accepted it. Delivered: the device acknowledged it. Read: the recipient opened the conversation",
        "They all mean the same thing",
        "They measure speed",
      ],
      answer: 1,
      explain: "Each tick is a different acknowledgement in a different stream. Conflating them hides where a message actually is.",
    },
    {
      question: "A sequence number is missing and everything after it stalls. What is the better trade-off?",
      options: [
        "Wait forever",
        "Deliver with a gap marker and backfill — a hole in the conversation beats a frozen one",
        "Drop the conversation",
        "Restart the server",
      ],
      answer: 1,
      explain: "Strict ordering blocks on a gap. A short wait, then a visible gap with backfill, keeps the conversation usable.",
    },
  ],
};
