import type { DayContent } from "../types";

/**
 * Day 10 — Message queues and streams.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday10: DayContent = {
  day: 10,
  phase: 1,
  kind: "content",
  title: "Message queues and streams",
  concept: "Task queues, backpressure",
  minutes: 80,
  sections: [
    {
      heading: "Decouple with a queue",
      text: `A message queue sits between a producer and a consumer. The producer drops a message in and moves on; the consumer picks it up when it is ready. Neither knows the other exists, and neither waits for the other.

That decoupling is the point. A checkout can return in 50ms while the email, the invoice and the analytics events are processed behind it. If the email service is down, the messages wait in the queue instead of failing the checkout.`,
      examples: [
        {
          title: "Produce, then consume later",
          code: String.raw`queue = []
queue.append("send welcome email")
queue.append("generate invoice")
print("producer done; queue holds", len(queue), "messages")
print("consumer processes:", queue.pop(0))`,
          expectedOutput: "producer done; queue holds 2 messages\nconsumer processes: send welcome email",
        },
      ],
    },
    {
      heading: "At-least-once, and the duplicate problem",
      text: `Most queues deliver at-least-once: a message can arrive twice — after a crash, after a timeout, after a retry. The consumer must cope, and the coping mechanism is idempotency: processing the same message twice must have the same effect as processing it once.

That is why queues and idempotency keys belong together. A consumer that charges a card on every delivery will double-charge on a redelivery; a consumer that checks a processed-message id first will not.`,
      examples: [
        {
          title: "Deduplicate by message id",
          code: String.raw`seen = set()
for msg_id in ["m1", "m2", "m1", "m3"]:
    if msg_id in seen:
        print(msg_id, "duplicate — skipped")
    else:
        seen.add(msg_id)
        print(msg_id, "processed")`,
          expectedOutput: "m1 processed\nm2 processed\nm1 duplicate \u2014 skipped\nm3 processed",
        },
      ],
    },
    {
      heading: "Backpressure: when the consumer cannot keep up",
      text: `A queue is not infinite. When producers outrun consumers, the queue grows, memory grows, and latency grows with it. Backpressure is the system pushing back: the queue rejects new messages, the producer slows down, or the producer sheds load by dropping low-priority work.

The alternative — an unbounded queue — just moves the failure later and makes it bigger. A bounded queue with a visible rejection is honest: it fails fast, at the producer, where the caller can retry, instead of failing slowly everywhere.

> Why it matters in production: every async system you design has a queue in it, and every queue has a producer that can outrun its consumer. Name the bound and the rejection policy, or the queue will name them for you at 3am.`,
      examples: [
        {
          title: "A bounded queue rejects",
          code: String.raw`capacity = 3
queue = ["a", "b", "c"]
print("queue full:", len(queue) >= capacity)
print("new message: rejected, producer retries later")`,
          expectedOutput: "queue full: True\nnew message: rejected, producer retries later",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`TaskQueue\` — a bounded queue with enqueue, dequeue and a full flag.
- \`dedupe\` — process a stream of messages, skipping duplicates by id.
- \`backlog\` — given produce and consume rates, say whether the queue grows forever.`,
      examples: [
        {
          title: "Rates decide the backlog",
          code: String.raw`produce, consume = 100, 80
print("backlog grows by", produce - consume, "messages per second")
print("a bounded queue fills in:", 1000 // (produce - consume), "seconds")`,
          expectedOutput: "backlog grows by 20 messages per second\na bounded queue fills in: 50 seconds",
        },
      ],
    },
  ],
  challenge: {
    title: "Build a bounded task queue",
    prompt: `Implement the \`TaskQueue\` class and the \`dedupe\` function. \`TaskQueue(capacity)\` supports \`enqueue(item)\` returning True when accepted and False when full, \`dequeue()\` returning the oldest item or None when empty, and \`size()\`. \`dedupe(messages)\` takes a list of (id, payload) pairs and returns the payloads in order, skipping any id seen before.`,
    starter: String.raw`class TaskQueue:
    """FIFO queue with a fixed capacity."""

    def __init__(self, capacity):
        raise NotImplementedError("TaskQueue is not implemented yet")

    def enqueue(self, item):
        raise NotImplementedError("enqueue is not implemented yet")

    def dequeue(self):
        raise NotImplementedError("dequeue is not implemented yet")

    def size(self):
        raise NotImplementedError("size is not implemented yet")


def dedupe(messages):
    """Return payloads in order, skipping duplicate ids."""
    raise NotImplementedError("dedupe is not implemented yet")
`,
    solution: String.raw`class TaskQueue:
    """FIFO queue with a fixed capacity."""

    def __init__(self, capacity):
        self.capacity = capacity
        self.items = []

    def enqueue(self, item):
        if len(self.items) >= self.capacity:
            return False
        self.items.append(item)
        return True

    def dequeue(self):
        if not self.items:
            return None
        return self.items.pop(0)

    def size(self):
        return len(self.items)


def dedupe(messages):
    """Return payloads in order, skipping duplicate ids."""
    seen = set()
    out = []
    for msg_id, payload in messages:
        if msg_id in seen:
            continue
        seen.add(msg_id)
        out.append(payload)
    return out
`,
    tests: String.raw`def test_task_queue():
    q = TaskQueue(2)
    assert q.enqueue("a") is True
    assert q.enqueue("b") is True
    assert q.enqueue("c") is False
    assert q.size() == 2
    assert q.dequeue() == "a"
    assert q.enqueue("c") is True
    assert q.dequeue() == "b"
    assert q.dequeue() == "c"
    assert q.dequeue() is None


def test_dedupe():
    assert dedupe([("m1", "a"), ("m2", "b"), ("m1", "a2"), ("m3", "c")]) == ["a", "b", "c"]
    assert dedupe([]) == []

def _run_tests():
    tests = [
        ("task queue", test_task_queue),
        ("dedupe", test_dedupe)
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
      "Enqueue rejects when the list is at capacity; dequeue pops from the front.",
      "Dedupe keeps a seen set of ids and skips any id already in it.",
      "Minimal fix: bounded list with pop(0) for FIFO; a seen set for dedupe.",
    ],
  },
  bugHunt: {
    title: "The queue that processes new work first",
    prompt: `Jobs are being processed in the wrong order — the newest email goes out first and the oldest waits. The queue below is the suspect. Only \`dequeue\` is wrong. Find the bug and fix it.`,
    starter: String.raw`class TaskQueue:
    def __init__(self, capacity):
        self.capacity = capacity
        self.items = []

    def enqueue(self, item):
        if len(self.items) >= self.capacity:
            return False
        self.items.append(item)
        return True

    def dequeue(self):
        if not self.items:
            return None
        return self.items.pop()

    def size(self):
        return len(self.items)
`,
    solution: String.raw`class TaskQueue:
    def __init__(self, capacity):
        self.capacity = capacity
        self.items = []

    def enqueue(self, item):
        if len(self.items) >= self.capacity:
            return False
        self.items.append(item)
        return True

    def dequeue(self):
        if not self.items:
            return None
        return self.items.pop(0)

    def size(self):
        return len(self.items)
`,
    tests: String.raw`def test_fifo_order():
    q = TaskQueue(3)
    q.enqueue("a")
    q.enqueue("b")
    q.enqueue("c")
    assert q.dequeue() == "a"
    assert q.dequeue() == "b"


def test_empty():
    q = TaskQueue(3)
    assert q.dequeue() is None

def _run_tests():
    tests = [
        ("fifo order", test_fifo_order),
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
      "Enqueue appends to the end. Which end should dequeue take from for FIFO order?",
      "pop() takes from the end \u2014 the newest item. That is a stack, not a queue.",
      "Minimal fix: dequeue with pop(0), the oldest item.",
    ],
  },
  quiz: [
    {
      question: "Why put a queue between checkout and the welcome email?",
      options: [
        "To make checkout slower",
        "So checkout returns fast and the email is processed behind it, even if the email service is down",
        "To save money",
        "To encrypt the email",
      ],
      answer: 1,
      explain: "Decoupling lets the fast path finish immediately while slow work happens asynchronously.",
    },
    {
      question: "What does at-least-once delivery mean for the consumer?",
      options: [
        "Messages never duplicate",
        "A message can arrive twice, so processing must be idempotent",
        "Messages arrive in order",
        "The queue never loses messages",
      ],
      answer: 1,
      explain: "Redelivery after a crash or timeout means the consumer must handle duplicates safely.",
    },
    {
      question: "What is backpressure?",
      options: [
        "The queue getting faster",
        "The system pushing back on producers when consumers cannot keep up \u2014 reject, slow down, or shed load",
        "A bigger queue",
        "A faster consumer",
      ],
      answer: 1,
      explain: "Backpressure is the honest signal that demand exceeds capacity, instead of an unbounded queue failing later.",
    },
    {
      question: "Why is an unbounded queue dangerous?",
      options: [
        "It is slow",
        "It just moves the failure later and makes it bigger \u2014 memory and latency grow without a bound",
        "It loses messages",
        "It cannot be monitored",
      ],
      answer: 1,
      explain: "Without a bound there is no rejection, so the queue grows until memory or latency kills the system.",
    },
    {
      question: "A consumer crashes after processing a message but before acknowledging it. What happens?",
      options: [
        "The message is lost",
        "The queue redelivers it \u2014 so the consumer must dedupe by id",
        "The producer retries",
        "Nothing",
      ],
      answer: 1,
      explain: "Unacknowledged messages are redelivered; idempotent processing by message id makes the duplicate harmless.",
    },
  ],
};
