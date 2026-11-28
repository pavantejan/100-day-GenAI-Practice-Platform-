import type { DayContent } from "../types";

/**
 * Day 68 — Event-driven architecture.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday68: DayContent = {
  day: 68,
  phase: 4,
  kind: "content",
  title: "Event-driven architecture",
  concept: "Events, consumers, ordering",
  minutes: 80,
  sections: [
    {
      heading: "State changes are events, and events are the interface",
      text: `In an event-driven system, a service does not call another service to make something happen — it publishes an event saying something happened: OrderPlaced, PaymentCaptured, StockReserved. Other services subscribe and react: the warehouse ships, the email service sends a confirmation, the analytics pipeline records it. The producer does not know who consumes, and the consumer does not know who produced.

That decoupling is the payoff. Adding a new consumer — a fraud check, a recommendation update — means subscribing to an event, not changing the producer. The event log becomes the system's memory: replay it and you rebuild the state.

Watch: 'Event-Driven Architecture Explained End-to-End' from the System Design Full Course by Microsoft SDE playlist (https://youtube.com/playlist?list=PLtUBJBQF5VJgSzegWtlFiNTWehra8eSHU) — it walks the whole flow from producer to consumer and shows where ordering and retries fit, which is exactly this day's material.`,
      examples: [
        {
          title: "One event, many consumers",
          code: String.raw`event = {"type": "OrderPlaced", "order_id": 42, "total": 500}
consumers = ["warehouse", "email", "analytics", "fraud-check"]
for c in consumers:
    print(c, "reacts to", event["type"])`,
          expectedOutput: "warehouse reacts to OrderPlaced\nemail reacts to OrderPlaced\nanalytics reacts to OrderPlaced\nfraud-check reacts to OrderPlaced",
        },
      ],
    },
    {
      heading: "Ordering: per key, not global",
      text: `A global order across all events is expensive and usually unnecessary. What matters is the order per key: all events for one order, one user, one account must arrive in the order they happened — an OrderCancelled after an OrderPlaced, never before. The mechanism is partitioning by key: every event for a key goes to the same partition, and a partition is consumed in order.

A consumer that processes partitions in parallel keeps the per-key order (each key's events are still sequential) while scaling across keys. The bug is the consumer that parallelises within a key — then the order is whatever the scheduler felt like.`,
      examples: [
        {
          title: "Same key, same partition, in order",
          code: String.raw`def partition(key, n=4):
    return sum(key.encode()) % n

events = [("order-42", "placed"), ("order-42", "paid"), ("order-42", "shipped")]
for key, what in events:
    print(key, what, "-> partition", partition(key))`,
          expectedOutput: "order-42 placed -> partition 3\norder-42 paid -> partition 3\norder-42 shipped -> partition 3",
        },
      ],
    },
    {
      heading: "Failures: retry, then dead-letter",
      text: `A consumer that fails on an event retries it — with backoff, a few times — and then gives up and parks it in a dead-letter queue. The dead-letter queue is not a bin; it is an inbox for a human or a fixer process. The event stays there, inspectable, until someone decides what to do with it.

The consumer's processing must be idempotent, because at-least-once delivery means an event can arrive twice. And the consumer must never block the partition on a poison event — one bad message must not stall every event behind it.

> Why it matters in production: event-driven systems fail on ordering and on poison events. Get the partition key right, make the consumer idempotent, and give failures a dead-letter home — and the architecture stays decoupled instead of becoming a debugging maze.`,
      examples: [
        {
          title: "After N failures, the event goes to the dead-letter queue",
          code: String.raw`max_retries = 3
attempts = 3
print("event failed", attempts, "times")
print("destination:", "dead-letter queue" if attempts >= max_retries else "retry")`,
          expectedOutput: "event failed 3 times\ndestination: dead-letter queue",
        },
      ],
    },
  ],
  challenge: {
    title: "Event bus with per-key ordering and a dead-letter queue",
    prompt: `Implement EventBus(max_retries=3): \`publish(topic, key, payload)\` appends an event with a per-key sequence number (starting at 1 per key) and returns the event dict \`{"topic":..., "key":..., "payload":..., "seq":...}\`; \`consume(topic, handler)\` processes that topic's events in per-key order (events sorted by (key, seq)) and returns \`(processed, dead_lettered)\`: an event whose handler raises is retried up to \`max_retries\` times, then moved to the dead-letter list; \`dead_letter()\` returns the list of dead-lettered events. A handler that succeeds on a later retry counts as processed.`,
    starter: String.raw`class EventBus:
    """In-memory event bus: per-key ordering, retries, dead-letter queue."""

    def __init__(self, max_retries=3):
        self.max_retries = max_retries
        self.events = []
        self._seq = {}
        self._dead = []

    def publish(self, topic, key, payload):
        """Append an event with a per-key sequence number. Return the event."""
        raise NotImplementedError("publish is not implemented yet")

    def consume(self, topic, handler):
        """Process the topic's events in (key, seq) order.
        Returns (processed, dead_lettered) counts."""
        raise NotImplementedError("consume is not implemented yet")

    def dead_letter(self):
        """The dead-lettered events."""
        raise NotImplementedError("dead_letter is not implemented yet")
`,
    solution: String.raw`class EventBus:
    """In-memory event bus: per-key ordering, retries, dead-letter queue."""

    def __init__(self, max_retries=3):
        self.max_retries = max_retries
        self.events = []
        self._seq = {}
        self._dead = []

    def publish(self, topic, key, payload):
        """Append an event with a per-key sequence number. Return the event."""
        seq = self._seq.get(key, 0) + 1
        self._seq[key] = seq
        event = {"topic": topic, "key": key, "payload": payload, "seq": seq}
        self.events.append(event)
        return event

    def consume(self, topic, handler):
        """Process the topic's events in (key, seq) order.
        Returns (processed, dead_lettered) counts."""
        mine = sorted(
            (e for e in self.events if e["topic"] == topic),
            key=lambda e: (e["key"], e["seq"]))
        processed = 0
        dead = 0
        for event in mine:
            ok = False
            for _ in range(self.max_retries):
                try:
                    handler(event)
                    ok = True
                    break
                except Exception:
                    continue
            if ok:
                processed += 1
            else:
                self._dead.append(event)
                dead += 1
        self.events = [e for e in self.events if e["topic"] != topic]
        return (processed, dead)

    def dead_letter(self):
        """The dead-lettered events."""
        return list(self._dead)
`,
    tests: String.raw`def test_publish_sequences():
    bus = EventBus()
    e1 = bus.publish("orders", "order-42", "placed")
    e2 = bus.publish("orders", "order-42", "paid")
    e3 = bus.publish("orders", "order-7", "placed")
    assert (e1["seq"], e2["seq"], e3["seq"]) == (1, 2, 1)


def test_consume_in_order():
    bus = EventBus()
    bus.publish("orders", "b-key", "first")
    bus.publish("orders", "a-key", "first")
    bus.publish("orders", "a-key", "second")
    seen = []
    processed, dead = bus.consume("orders", lambda e: seen.append((e["key"], e["seq"])))
    assert (processed, dead) == (3, 0)
    assert seen == [("a-key", 1), ("a-key", 2), ("b-key", 1)]


def test_retry_then_success():
    bus = EventBus(max_retries=3)
    bus.publish("orders", "k", "x")
    attempts = {"n": 0}

    def flaky(event):
        attempts["n"] += 1
        if attempts["n"] < 3:
            raise RuntimeError("boom")

    processed, dead = bus.consume("orders", flaky)
    assert (processed, dead) == (1, 0)
    assert attempts["n"] == 3


def test_dead_letter_after_max_retries():
    bus = EventBus(max_retries=2)
    bus.publish("orders", "k", "poison")

    def always_fails(event):
        raise RuntimeError("boom")

    processed, dead = bus.consume("orders", always_fails)
    assert (processed, dead) == (0, 1)
    assert len(bus.dead_letter()) == 1
    assert bus.dead_letter()[0]["payload"] == "poison"


def test_other_topics_untouched():
    bus = EventBus()
    bus.publish("orders", "k", "x")
    bus.publish("billing", "k", "y")
    bus.consume("orders", lambda e: None)
    assert len(bus.events) == 1
    assert bus.events[0]["topic"] == "billing"


def _run_tests():
    tests = [
        ("publish sequences per key", test_publish_sequences),
        ("consume in per-key order", test_consume_in_order),
        ("retry then success", test_retry_then_success),
        ("dead letter after max retries", test_dead_letter_after_max_retries),
        ("other topics untouched", test_other_topics_untouched),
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
      "Sequence numbers are per key, not global \u2014 track the last sequence per key in a dict.",
      "Consume in (key, seq) order, and retry the handler up to max_retries times before dead-lettering; a success on any attempt counts as processed.",
      "Minimal fix: publish stamps seq per key; consume sorts by (key, seq), tries the handler max_retries times, dead-letters on repeated failure, and removes the topic's events afterwards.",
    ],
  },
  bugHunt: {
    title: "The dead-letter queue that filled on the first failure",
    prompt: `Every transient error sent its event straight to the dead-letter queue — the queue filled with events that would have succeeded on a retry. The \`consume\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`class EventBus:
    def __init__(self, max_retries=3):
        self.max_retries = max_retries
        self.events = []
        self._seq = {}
        self._dead = []

    def publish(self, topic, key, payload):
        seq = self._seq.get(key, 0) + 1
        self._seq[key] = seq
        event = {"topic": topic, "key": key, "payload": payload, "seq": seq}
        self.events.append(event)
        return event

    def consume(self, topic, handler):
        mine = sorted(
            (e for e in self.events if e["topic"] == topic),
            key=lambda e: (e["key"], e["seq"]))
        processed = 0
        dead = 0
        for event in mine:
            try:
                handler(event)
                processed += 1
            except Exception:
                self._dead.append(event)
                dead += 1
        self.events = [e for e in self.events if e["topic"] != topic]
        return (processed, dead)

    def dead_letter(self):
        return list(self._dead)
`,
    solution: String.raw`class EventBus:
    def __init__(self, max_retries=3):
        self.max_retries = max_retries
        self.events = []
        self._seq = {}
        self._dead = []

    def publish(self, topic, key, payload):
        seq = self._seq.get(key, 0) + 1
        self._seq[key] = seq
        event = {"topic": topic, "key": key, "payload": payload, "seq": seq}
        self.events.append(event)
        return event

    def consume(self, topic, handler):
        mine = sorted(
            (e for e in self.events if e["topic"] == topic),
            key=lambda e: (e["key"], e["seq"]))
        processed = 0
        dead = 0
        for event in mine:
            ok = False
            for _ in range(self.max_retries):
                try:
                    handler(event)
                    ok = True
                    break
                except Exception:
                    continue
            if ok:
                processed += 1
            else:
                self._dead.append(event)
                dead += 1
        self.events = [e for e in self.events if e["topic"] != topic]
        return (processed, dead)

    def dead_letter(self):
        return list(self._dead)
`,
    tests: String.raw`def test_transient_failure_recovers():
    bus = EventBus(max_retries=3)
    bus.publish("orders", "k", "x")
    attempts = {"n": 0}

    def flaky(event):
        attempts["n"] += 1
        if attempts["n"] < 2:
            raise RuntimeError("boom")

    processed, dead = bus.consume("orders", flaky)
    assert (processed, dead) == (1, 0)
    assert bus.dead_letter() == []


def test_permanent_failure_dead_letters():
    bus = EventBus(max_retries=2)
    bus.publish("orders", "k", "x")
    processed, dead = bus.consume("orders", lambda e: (_ for _ in ()).throw(RuntimeError("boom")))
    assert (processed, dead) == (0, 1)


def _run_tests():
    tests = [
        ("transient failure recovers", test_transient_failure_recovers),
        ("permanent failure dead-letters", test_permanent_failure_dead_letters),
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
      "The buggy consume calls the handler once and dead-letters on the first exception. What is max_retries for?",
      "A transient failure should be retried up to max_retries times; only repeated failure earns the dead-letter queue.",
      "Minimal fix: wrap the handler call in a retry loop of max_retries attempts, and dead-letter only when every attempt fails.",
    ],
  },
  quiz: [
    {
      question: "What is the main payoff of event-driven architecture?",
      options: [
        "It is faster than direct calls",
        "Decoupling: the producer does not know its consumers, so adding one means subscribing, not changing the producer",
        "It needs no database",
        "It guarantees ordering globally",
      ],
      answer: 1,
      explain: "Events are the interface. A new consumer \u2014 a fraud check, an analytics feed \u2014 subscribes to an event instead of requiring a change to the producer.",
    },
    {
      question: "Why must events for one key go to the same partition?",
      options: [
        "To save disk",
        "Because order is only guaranteed within a partition, and per-key order is what the business needs",
        "To balance the load",
        "To encrypt them",
      ],
      answer: 1,
      explain: "A partition is consumed in order. Same key, same partition means an OrderCancelled can never overtake the OrderPlaced for the same order.",
    },
    {
      question: "A consumer fails on an event three times. What should happen?",
      options: [
        "Retry forever",
        "Park it in the dead-letter queue for a human or fixer process, and move on to the next event",
        "Delete it",
        "Stop the whole partition",
      ],
      answer: 1,
      explain: "The dead-letter queue is the failure's home: inspectable, retryable later, and \u2014 crucially \u2014 not blocking the events behind it.",
    },
    {
      question: "Why must event consumers be idempotent?",
      options: [
        "To make them faster",
        "Because at-least-once delivery means an event can arrive twice, and the second delivery must be harmless",
        "To save memory",
        "To order events",
      ],
      answer: 1,
      explain: "Redelivery is guaranteed. A consumer that charges a card on every delivery double-charges; an idempotent one dedupes on the event id.",
    },
    {
      question: "What can the event log be used for, besides delivery?",
      options: [
        "Nothing \u2014 it is transient",
        "Replay: rebuild state from the log, which makes the log the system's memory",
        "Backups only",
        "Logging only",
      ],
      answer: 1,
      explain: "Events record every state change in order. Replaying them rebuilds the state \u2014 that is the foundation of event sourcing, in Day 69.",
    },
  ],
};
