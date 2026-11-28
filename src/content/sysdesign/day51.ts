import type { DayContent } from "../types";

/**
 * Day 51 — Circuit breakers.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday51: DayContent = {
  day: 51,
  phase: 3,
  kind: "content",
  title: "Circuit breakers",
  concept: "States, thresholds, half-open",
  minutes: 80,
  sections: [
    {
      heading: "Stop calling a service that is already down",
      text: `When a dependency starts failing, the worst thing a caller can do is keep calling it — every call waits for a timeout, holds a thread, and adds load to a service that is already struggling. A circuit breaker sits between the caller and the dependency and watches the failures. Past a threshold, it opens: calls fail immediately, without touching the network, until the dependency has had time to recover.

The name comes from electrical breakers: they trip to protect the circuit, and someone resets them later. The software version resets itself.`,
      examples: [
        {
          title: "Fail fast instead of waiting for a timeout",
          code: String.raw`# 100 calls, each timing out after 2 seconds: 200 seconds of waiting.
# With an open breaker: 100 calls, each failing in 0 seconds.
calls = 100
print("without breaker:", calls * 2, "seconds wasted")
print("with open breaker:", calls * 0, "seconds wasted")`,
          expectedOutput: "without breaker: 200 seconds wasted\nwith open breaker: 0 seconds wasted",
        },
      ],
    },
    {
      heading: "Three states, one rule each",
      text: `Closed is normal: calls go through, failures are counted. Open is tripped: calls fail immediately, no network traffic. Half-open is the probe: after a cooldown, one trial call is allowed through. If it succeeds, the breaker closes and traffic resumes; if it fails, the breaker opens again for another cooldown.

The half-open probe is the subtle part. Letting all traffic through at once would hammer a half-recovered service; letting one call through tests the water without drowning it.`,
      examples: [
        {
          title: "The three states",
          code: String.raw`states = ["closed", "open", "half-open"]
transitions = {
    "closed": "too many failures -> open",
    "open": "cooldown passes -> half-open",
    "half-open": "trial succeeds -> closed, trial fails -> open",
}
for s in states:
    print(s, ":", transitions[s])`,
          expectedOutput: "closed : too many failures -> open\nopen : cooldown passes -> half-open\nhalf-open : trial succeeds -> closed, trial fails -> open",
        },
      ],
    },
    {
      heading: "Tuning the breaker",
      text: `The threshold is usually a count or a rate over a window: 5 failures in a row, or a 50% error rate over 10 requests. The cooldown is long enough for the dependency to recover — seconds for a flaky service, longer for one that is restarting. Too sensitive and the breaker flaps; too slow and it is decoration.

> Why it matters in production: the breaker is what turns one service's outage into a fast error instead of a slow one. A fast error is retryable, degradable, and visible. A slow timeout is none of those — it is a thread held, a queue filling, and a cascade starting.`,
      examples: [
        {
          title: "Threshold as a rate, not just a count",
          code: String.raw`requests = 20
failures = 11
rate = failures / requests
print("error rate:", rate)
print("breaker trips at 50%:", rate >= 0.5)`,
          expectedOutput: "error rate: 0.55\nbreaker trips at 50%: True",
        },
      ],
    },
  ],
  challenge: {
    title: "Circuit breaker state machine",
    prompt: `Implement CircuitBreaker(threshold=3, reset_after=10, now_fn) where \`now_fn\` returns the current time in seconds (injectable for tests). \`call(fn)\` runs \`fn()\` and returns its result while closed; on failure it counts the failure and opens the breaker once the count reaches \`threshold\`, re-raising the error; while open it raises CircuitOpen without calling \`fn\`; after \`reset_after\` seconds it moves to half-open and allows one trial call — a success closes the breaker and resets the failure count, a failure re-opens it. \`state\` is a property returning "closed", "open" or "half-open".`,
    starter: String.raw`class CircuitOpen(Exception):
    """Raised when the breaker is open and the call is rejected."""


class CircuitBreaker:
    """Circuit breaker with closed / open / half-open states."""

    def __init__(self, threshold=3, reset_after=10, now_fn=None):
        import time
        self.threshold = threshold
        self.reset_after = reset_after
        self.now_fn = now_fn or time.time
        self.failures = 0
        self.opened_at = None
        self._state = "closed"

    @property
    def state(self):
        """Current state, moving open -> half-open when the cooldown passes."""
        raise NotImplementedError("state is not implemented yet")

    def call(self, fn):
        """Run fn through the breaker, following the state rules."""
        raise NotImplementedError("call is not implemented yet")
`,
    solution: String.raw`class CircuitOpen(Exception):
    """Raised when the breaker is open and the call is rejected."""


class CircuitBreaker:
    """Circuit breaker with closed / open / half-open states."""

    def __init__(self, threshold=3, reset_after=10, now_fn=None):
        import time
        self.threshold = threshold
        self.reset_after = reset_after
        self.now_fn = now_fn or time.time
        self.failures = 0
        self.opened_at = None
        self._state = "closed"

    @property
    def state(self):
        """Current state, moving open -> half-open when the cooldown passes."""
        if self._state == "open" and self.opened_at is not None:
            if self.now_fn() - self.opened_at >= self.reset_after:
                self._state = "half-open"
        return self._state

    def call(self, fn):
        """Run fn through the breaker, following the state rules."""
        if self.state == "open":
            raise CircuitOpen("circuit is open")
        try:
            result = fn()
        except Exception:
            self.failures += 1
            if self.state == "half-open" or self.failures >= self.threshold:
                self._state = "open"
                self.opened_at = self.now_fn()
            raise
        self.failures = 0
        self._state = "closed"
        return result
`,
    tests: String.raw`def test_closed_passes_through():
    clock = [0.0]
    b = CircuitBreaker(now_fn=lambda: clock[0])
    assert b.call(lambda: "ok") == "ok"
    assert b.state == "closed"


def test_opens_after_threshold():
    clock = [0.0]
    b = CircuitBreaker(threshold=3, now_fn=lambda: clock[0])

    def boom():
        raise RuntimeError("down")

    for _ in range(2):
        try:
            b.call(boom)
        except RuntimeError:
            pass
    assert b.state == "closed"
    try:
        b.call(boom)
    except RuntimeError:
        pass
    assert b.state == "open"


def test_open_rejects_without_calling():
    clock = [0.0]
    b = CircuitBreaker(threshold=1, now_fn=lambda: clock[0])

    def boom():
        raise RuntimeError("down")

    try:
        b.call(boom)
    except RuntimeError:
        pass
    called = []
    try:
        b.call(lambda: called.append(1))
    except CircuitOpen:
        pass
    else:
        raise AssertionError("should have raised CircuitOpen")
    assert called == []


def test_half_open_trial_success_closes():
    clock = [0.0]
    b = CircuitBreaker(threshold=1, reset_after=10, now_fn=lambda: clock[0])

    def boom():
        raise RuntimeError("down")

    try:
        b.call(boom)
    except RuntimeError:
        pass
    clock[0] = 11.0
    assert b.state == "half-open"
    assert b.call(lambda: "ok") == "ok"
    assert b.state == "closed"


def test_half_open_trial_failure_reopens():
    clock = [0.0]
    b = CircuitBreaker(threshold=1, reset_after=10, now_fn=lambda: clock[0])

    def boom():
        raise RuntimeError("down")

    try:
        b.call(boom)
    except RuntimeError:
        pass
    clock[0] = 11.0
    try:
        b.call(boom)
    except RuntimeError:
        pass
    assert b.state == "open"
    clock[0] = 12.0
    assert b.state == "open"  # cooldown restarts from the new trip


def _run_tests():
    tests = [
        ("closed passes through", test_closed_passes_through),
        ("opens after threshold", test_opens_after_threshold),
        ("open rejects without calling", test_open_rejects_without_calling),
        ("half-open success closes", test_half_open_trial_success_closes),
        ("half-open failure reopens", test_half_open_trial_failure_reopens),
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
      "The state property is where open becomes half-open: when the cooldown has passed since opened_at.",
      "A failure in half-open re-opens immediately \u2014 one bad trial is enough, no threshold needed there.",
      "Minimal fix: state checks now - opened_at >= reset_after to become half-open; call raises CircuitOpen while open, counts failures and opens at threshold, and on success resets failures to 0 and closes.",
    ],
  },
  bugHunt: {
    title: "The breaker that never closed again",
    prompt: `After an outage the breaker opened correctly — and then stayed open forever, even though the dependency had recovered. The \`call\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`class CircuitOpen(Exception):
    pass


class CircuitBreaker:
    def __init__(self, threshold=3, reset_after=10, now_fn=None):
        import time
        self.threshold = threshold
        self.reset_after = reset_after
        self.now_fn = now_fn or time.time
        self.failures = 0
        self.opened_at = None
        self._state = "closed"

    @property
    def state(self):
        if self._state == "open" and self.opened_at is not None:
            if self.now_fn() - self.opened_at >= self.reset_after:
                self._state = "half-open"
        return self._state

    def call(self, fn):
        if self.state == "open":
            raise CircuitOpen("circuit is open")
        try:
            result = fn()
        except Exception:
            self.failures += 1
            if self.failures >= self.threshold:
                self._state = "open"
                self.opened_at = self.now_fn()
            raise
        self.failures = 0
        return result
`,
    solution: String.raw`class CircuitOpen(Exception):
    pass


class CircuitBreaker:
    def __init__(self, threshold=3, reset_after=10, now_fn=None):
        import time
        self.threshold = threshold
        self.reset_after = reset_after
        self.now_fn = now_fn or time.time
        self.failures = 0
        self.opened_at = None
        self._state = "closed"

    @property
    def state(self):
        if self._state == "open" and self.opened_at is not None:
            if self.now_fn() - self.opened_at >= self.reset_after:
                self._state = "half-open"
        return self._state

    def call(self, fn):
        if self.state == "open":
            raise CircuitOpen("circuit is open")
        try:
            result = fn()
        except Exception:
            self.failures += 1
            if self.state == "half-open" or self.failures >= self.threshold:
                self._state = "open"
                self.opened_at = self.now_fn()
            raise
        self.failures = 0
        self._state = "closed"
        return result
`,
    tests: String.raw`def test_half_open_failure_reopens():
    clock = [0.0]
    b = CircuitBreaker(threshold=3, reset_after=10, now_fn=lambda: clock[0])

    def boom():
        raise RuntimeError("down")

    for _ in range(3):
        try:
            b.call(boom)
        except RuntimeError:
            pass
    assert b.state == "open"
    clock[0] = 11.0
    assert b.state == "half-open"
    try:
        b.call(boom)
    except RuntimeError:
        pass
    assert b.state == "open"


def test_half_open_success_closes():
    clock = [0.0]
    b = CircuitBreaker(threshold=1, reset_after=10, now_fn=lambda: clock[0])

    def boom():
        raise RuntimeError("down")

    try:
        b.call(boom)
    except RuntimeError:
        pass
    clock[0] = 11.0
    assert b.call(lambda: "ok") == "ok"
    assert b.state == "closed"


def _run_tests():
    tests = [
        ("half-open failure reopens", test_half_open_failure_reopens),
        ("half-open success closes", test_half_open_success_closes),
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
      "In half-open, the failure count was reset to 0 by the earlier trip \u2014 so a single trial failure can never reach the threshold of 3.",
      "The buggy version only opens when failures >= threshold, which a lone trial failure never reaches after the count was reset.",
      "Minimal fix: re-open on any failure while half-open, and set _state to 'closed' on a successful trial.",
    ],
  },
  quiz: [
    {
      question: "What does an open circuit breaker do to a call?",
      options: [
        "It retries the call three times",
        "It fails immediately without touching the network",
        "It queues the call for later",
        "It routes the call to another service",
      ],
      answer: 1,
      explain: "An open breaker fails fast. The call never reaches the struggling dependency, so no thread waits on a timeout and no load is added.",
    },
    {
      question: "What is the half-open state for?",
      options: [
        "To close the breaker slowly",
        "To allow one trial call through and see whether the dependency recovered",
        "To log the failures",
        "To reset the failure count",
      ],
      answer: 1,
      explain: "Half-open is the probe: after the cooldown, one call tests the water. Success closes the breaker; failure re-opens it for another cooldown.",
    },
    {
      question: "A breaker trips after 5 failures. The dependency recovers, a trial call succeeds. What happens?",
      options: [
        "The breaker stays open",
        "The breaker closes and the failure count resets",
        "The breaker moves to half-open",
        "The threshold doubles",
      ],
      answer: 1,
      explain: "A successful trial in half-open proves recovery, so the breaker closes and normal traffic resumes with a fresh failure count.",
    },
    {
      question: "Why is a threshold usually a rate over a window, not just a raw count?",
      options: [
        "Counts are hard to compute",
        "A raw count trips on a quiet service's rare failures; a rate accounts for traffic volume",
        "Rates are faster",
        "Counts cannot be reset",
      ],
      answer: 1,
      explain: "Five failures in an hour on a quiet service is noise; five failures out of ten requests is an outage. The rate separates the two.",
    },
    {
      question: "Without a breaker, what turns one service's outage into a cascade?",
      options: [
        "Fast errors",
        "Every caller waiting on timeouts, holding threads and queues until they fill",
        "The breaker itself",
        "Too few retries",
      ],
      answer: 1,
      explain: "A slow timeout holds a thread and a queue slot. Enough callers doing that fills the queues, and their callers start timing out too \u2014 the cascade.",
    },
  ],
};
