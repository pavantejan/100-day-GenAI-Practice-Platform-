import type { DayContent } from "../types";

/**
 * Day 26 — Distributed systems fundamentals.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday26: DayContent = {
  day: 26,
  phase: 2,
  kind: "content",
  title: "Distributed systems fundamentals",
  concept: "Clocks, ordering, partial failure",
  minutes: 80,
  sections: [
    {
      heading: "There is no now",
      text: `In a distributed system there is no single clock and no single "now". Two servers' clocks differ by milliseconds — or seconds, when NTP fails — and a timestamp from one cannot be compared with a timestamp from another. Ordering events by wall-clock time is a bug waiting for a clock skew.

The fix is logical clocks. A Lamport clock is a counter: each event increments it, and a message carries the sender's clock so the receiver can catch up. It orders events causally — if A caused B, A's clock is smaller — but it cannot tell you that two events were concurrent. Vector clocks can, at the cost of a vector per node.`,
      examples: [
        {
          title: "Lamport clock in three lines",
          code: String.raw`clock = 0
clock += 1  # local event
print("after an event:", clock)
clock = max(clock, 7) + 1  # received a message stamped 7
print("after receiving:", clock)`,
          expectedOutput: "after an event: 1\nafter receiving: 8",
        },
      ],
    },
    {
      heading: "Partial failure is the normal case",
      text: `A single machine either works or it does not. A distributed system fails partially: one node is down, one link is slow, one disk is full, and the rest keep working. The system must be designed for that — every remote call can time out, every node can be unreachable, and "the system is down" is rarely the right description.

That is why timeouts, retries and idempotency are not extras. They are the interface between components that fail independently, and a design without them assumes a reliability the network does not offer.`,
      examples: [
        {
          title: "Every call can fail",
          code: String.raw`outcomes = ["ok", "timeout", "slow", "error"]
print("a remote call returns one of:", outcomes)
print("the caller must handle all four")`,
          expectedOutput: "a remote call returns one of: ['ok', 'timeout', 'slow', 'error']\nthe caller must handle all four",
        },
      ],
    },
    {
      heading: "Ordering, exactly-once, and other lies",
      text: `Three things distributed systems cannot promise cheaply: total ordering of all events, exactly-once delivery, and a consistent view of the world. What they can promise is cheaper: causal ordering with logical clocks, at-least-once delivery with idempotent consumers, and a consistent view within one partition.

> Why it matters in production: the interview trap is a design that assumes the network is reliable, the clocks agree, or a message arrives exactly once. Name the assumption, and the design earns trust.`,
      examples: [
        {
          title: "At-least-once plus idempotency",
          code: String.raw`print("exactly-once delivery is not achievable cheaply")
print("at-least-once + an idempotent consumer is")`,
          expectedOutput: "exactly-once delivery is not achievable cheaply\nat-least-once + an idempotent consumer is",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`LamportClock\` — a clock with tick and receive.
- \`causally_before\` — compare two Lamport timestamps (smaller is earlier, equal means concurrent or unrelated).
- \`call_with_timeout\` — simulate a call that returns a result or times out.`,
      examples: [
        {
          title: "Receive catches up",
          code: String.raw`clock = 3
received = 7
clock = max(clock, received) + 1
print("clock after receiving a message stamped 7:", clock)`,
          expectedOutput: "clock after receiving a message stamped 7: 8",
        },
      ],
    },
  ],
  challenge: {
    title: "Lamport clocks and partial failure",
    prompt: `Implement the \`LamportClock\` class and \`call_with_timeout\`. \`LamportClock\` starts at 0: \`tick()\` increments the clock by 1 and returns it; \`receive(remote)\` sets the clock to max(local, remote) + 1 and returns it. \`call_with_timeout(fn, timeout_ms, elapsed_ms)\` returns fn() when elapsed_ms is at most timeout_ms, otherwise returns "TIMEOUT" without calling fn. Also implement \`is_concurrent(a, b)\` returning True when two Lamport timestamps are equal (no causal order can be inferred).`,
    starter: String.raw`class LamportClock:
    """Logical clock: tick on local events, catch up on receive."""

    def __init__(self):
        raise NotImplementedError("LamportClock is not implemented yet")

    def tick(self):
        raise NotImplementedError("tick is not implemented yet")

    def receive(self, remote):
        raise NotImplementedError("receive is not implemented yet")


def is_concurrent(a, b):
    """True when two Lamport timestamps show no causal order."""
    raise NotImplementedError("is_concurrent is not implemented yet")


def call_with_timeout(fn, timeout_ms, elapsed_ms):
    """Return fn() when it finishes in time, else TIMEOUT."""
    raise NotImplementedError("call_with_timeout is not implemented yet")
`,
    solution: String.raw`class LamportClock:
    """Logical clock: tick on local events, catch up on receive."""

    def __init__(self):
        self.clock = 0

    def tick(self):
        self.clock += 1
        return self.clock

    def receive(self, remote):
        self.clock = max(self.clock, remote) + 1
        return self.clock


def is_concurrent(a, b):
    """True when two Lamport timestamps show no causal order."""
    return a == b


def call_with_timeout(fn, timeout_ms, elapsed_ms):
    """Return fn() when it finishes in time, else TIMEOUT."""
    if elapsed_ms <= timeout_ms:
        return fn()
    return "TIMEOUT"
`,
    tests: String.raw`def test_lamport_clock():
    clock = LamportClock()
    assert clock.tick() == 1
    assert clock.tick() == 2
    assert clock.receive(7) == 8
    assert clock.tick() == 9


def test_is_concurrent():
    assert is_concurrent(5, 5) is True
    assert is_concurrent(5, 6) is False


def test_call_with_timeout():
    assert call_with_timeout(lambda: "ok", 100, 50) == "ok"
    assert call_with_timeout(lambda: "ok", 100, 100) == "ok"
    assert call_with_timeout(lambda: "ok", 100, 101) == "TIMEOUT"

def _run_tests():
    tests = [
        ("lamport clock", test_lamport_clock),
        ("is concurrent", test_is_concurrent),
        ("call with timeout", test_call_with_timeout)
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
      "Tick adds one; receive takes the max of local and remote, then adds one.",
      "Equal Lamport timestamps mean no causal order can be inferred \u2014 the events may be concurrent.",
      "Minimal fix: max(local, remote) + 1 on receive; the timeout compares elapsed against the limit.",
    ],
  },
  bugHunt: {
    title: "The clock that forgets what it heard",
    prompt: `Events are being ordered wrong after messages arrive: a node that received a message stamped 7 still stamps its next event 4. The clock below is the suspect. Only \`receive\` is wrong. Find the bug and fix it.`,
    starter: String.raw`class LamportClock:
    def __init__(self):
        self.clock = 0

    def tick(self):
        self.clock += 1
        return self.clock

    def receive(self, remote):
        self.clock = remote + 1
        return self.clock
`,
    solution: String.raw`class LamportClock:
    def __init__(self):
        self.clock = 0

    def tick(self):
        self.clock += 1
        return self.clock

    def receive(self, remote):
        self.clock = max(self.clock, remote) + 1
        return self.clock
`,
    tests: String.raw`def test_receive_keeps_local_progress():
    clock = LamportClock()
    for _ in range(10):
        clock.tick()
    assert clock.receive(7) == 11


def test_receive_catches_up():
    clock = LamportClock()
    assert clock.receive(7) == 8

def _run_tests():
    tests = [
        ("receive keeps local progress", test_receive_keeps_local_progress),
        ("receive catches up", test_receive_catches_up)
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
      "Receive should never move the clock backwards. What happens when the local clock is ahead of the remote stamp?",
      "Setting the clock to remote + 1 discards local progress \u2014 a clock at 10 drops to 8.",
      "Minimal fix: take max(local, remote) before adding 1.",
    ],
  },
  quiz: [
    {
      question: "Why can two servers' timestamps not be compared directly?",
      options: [
        "They use different time zones",
        "Their clocks skew \u2014 there is no single 'now' across machines",
        "Timestamps are encrypted",
        "Clocks are too slow",
      ],
      answer: 1,
      explain: "Clock skew means a timestamp from one machine cannot be ordered against another's; logical clocks exist for that reason.",
    },
    {
      question: "What does a Lamport clock guarantee?",
      options: [
        "Exact wall-clock time",
        "If A caused B, A's timestamp is smaller \u2014 causal order",
        "Total order of all events",
        "Synchronised clocks",
      ],
      answer: 1,
      explain: "Lamport clocks order causally related events; concurrent events may share a timestamp.",
    },
    {
      question: "What is partial failure?",
      options: [
        "The whole system is down",
        "One node or link fails while the rest keep working \u2014 the normal case in distributed systems",
        "A slow disk",
        "A bad deploy",
      ],
      answer: 1,
      explain: "Distributed systems fail in parts, not as a whole, so every remote call must handle timeouts and unreachable nodes.",
    },
    {
      question: "Why is exactly-once delivery not the default promise?",
      options: [
        "It is too slow",
        "It is not achievable cheaply \u2014 at-least-once plus an idempotent consumer is the practical answer",
        "Networks are reliable",
        "It needs more memory",
      ],
      answer: 1,
      explain: "Exactly-once needs coordination on every delivery; at-least-once with dedupe by id gets the same effect for less.",
    },
    {
      question: "A message arrives stamped 7 at a node whose clock is 10. What should its clock become?",
      options: [
        "8",
        "11 \u2014 max(10, 7) + 1",
        "7",
        "17",
      ],
      answer: 1,
      explain: "Receive takes the max of local and remote, then adds one, so the clock never moves backwards.",
    },
  ],
};
