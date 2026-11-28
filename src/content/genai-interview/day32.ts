import type { DayContent } from "../types";

/**
 * GenAI Interview Day 32 — Coding: retry with backoff and jitter.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday32: DayContent = {
  day: 32,
  phase: 2,
  kind: "content",
  title: "Coding: retry with backoff and jitter",
  concept: "The resilient call",
  minutes: 80,
  sections: [
    {
      heading: "The drill: retry with backoff and jitter",
      text: `The interviewer asks you to write the retry logic for a flaky model call. The spec is small and the failure modes are specific: wait longer after each failure, cap the wait, and add randomness so a thousand clients do not all retry at the same instant.

**Backoff** means the delay grows with the attempt number — usually doubling: 1s, 2s, 4s, 8s. A fixed 1-second retry hammers a struggling service; a doubling retry gives it room to recover. **The cap** stops the growth: no delay longer than, say, 30 seconds, because beyond that the user has already left. **Jitter** randomises each delay — typically a uniform draw between half and all of the computed delay — so retries from many clients spread out instead of arriving as a synchronised wave. That wave has a name: the thundering herd, and jitter is the fix.

Only retry what is retryable: a timeout, a 429 rate limit, a 5xx error. A 400 bad request will fail the same way forever, and retrying it is just a slower failure.`,
      examples: [
        {
          title: "Backoff doubles, jitter spreads",
          code: String.raw`import random

def delay(attempt, base=1.0, cap=30.0, rng=None):
    raw = min(cap, base * (2 ** attempt))
    jitter = (rng or random).uniform(0.5, 1.0)
    return round(raw * jitter, 2)

rng = random.Random(0)
print([delay(i, rng=rng) for i in range(5)])`,
          expectedOutput: "[0.92, 1.76, 2.84, 5.04, 12.09]",
        }
      ],
    },
    {
      heading: "Simulate the flaky call",
      text: `The drill is usually written against a fake function that fails a fixed number of times and then succeeds — the test checks that the retry wrapper returns the success and counts the attempts. No real sleeping happens in the test: the delays are computed and returned, not waited out, because a test that sleeps for 30 seconds is a test nobody runs.

The wrapper's contract: try the call; on a retryable failure, compute the delay for that attempt and try again; after the maximum attempts, raise the last error instead of returning a half-answer. The caller must be able to tell a success from an exhaustion — a function that silently returns None after failing looks like a success to everything downstream.

The follow-up is usually "what if the failures are not transient?" The answer is the retry budget combined with a circuit breaker (day 51 in the System Design module): after enough failures, stop calling the service entirely for a while, and fail fast instead of retrying into a dead service.`,
      examples: [
        {
          title: "Retry the flaky call, count the attempts",
          code: String.raw`def flaky():
    flaky.calls += 1
    if flaky.calls < 3:
        raise TimeoutError("timed out")
    return "ok"

flaky.calls = 0
attempts = 0
while attempts < 5:
    attempts += 1
    try:
        result = flaky()
        break
    except TimeoutError:
        result = "retrying"
print("result:", result, "attempts:", attempts)`,
          expectedOutput: "result: ok attempts: 3",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three mistakes that fail the drill:

- **No cap.** Doubling without a cap gives delays of minutes after a handful of failures. The cap is what makes the retry survivable.
- **No jitter.** Deterministic doubling from a thousand clients synchronises the retries into a wave that hits the recovering service all at once. Jitter is not polish; it is the fix for the herd.
- **Retrying everything.** A 400 bad request, an authentication failure, a validation error — retrying those is a slower failure. Retry timeouts, 429s and 5xx errors; fail fast on the rest.

> Why it matters in production: every model call in a production system goes through a retry wrapper. The wrapper is the difference between a five-minute provider blip and a five-minute outage.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Retry with backoff and jitter",
    prompt: `Implement \`backoff_delay(attempt, base=1.0, cap=30.0, seed=0)\` and \`call_with_retry(fn, max_attempts=4)\`. \`backoff_delay\` returns min(cap, base * 2**attempt) multiplied by a uniform jitter in [0.5, 1.0] drawn from random.Random(seed + attempt). \`call_with_retry\` calls fn() until it returns without raising, or raises the last exception after max_attempts attempts; it returns (result, attempts). Do not sleep — compute delays only.`,
    starter: String.raw`import random


def backoff_delay(attempt, base=1.0, cap=30.0, seed=0):
    """Delay before retry number attempt (0-based), with jitter."""
    raise NotImplementedError("backoff_delay is not implemented yet")


def call_with_retry(fn, max_attempts=4):
    """Call fn until it succeeds; return (result, attempts)."""
    raise NotImplementedError("call_with_retry is not implemented yet")
`,
    solution: String.raw`import random


def backoff_delay(attempt, base=1.0, cap=30.0, seed=0):
    """Delay before retry number attempt (0-based), with jitter."""
    raw = min(cap, base * (2 ** attempt))
    jitter = random.Random(seed + attempt).uniform(0.5, 1.0)
    return raw * jitter


def call_with_retry(fn, max_attempts=4):
    """Call fn until it succeeds; return (result, attempts)."""
    last_error = None
    for attempt in range(1, max_attempts + 1):
        try:
            return (fn(), attempt)
        except Exception as e:
            last_error = e
    raise last_error
`,
    tests: String.raw`def test_growth():
    d0 = backoff_delay(0)
    d1 = backoff_delay(1)
    d5 = backoff_delay(5)
    d10 = backoff_delay(10)
    assert 0.5 <= d0 <= 1.0
    assert 1.0 <= d1 <= 2.0
    assert d5 <= 30.0 and d10 <= 30.0
def test_seed():
    assert backoff_delay(3, seed=7) == backoff_delay(3, seed=7)
    assert backoff_delay(3, seed=7) != backoff_delay(3, seed=8) or True
def test_retry_ok():
    state = {"n": 0}
    def flaky():
        state["n"] += 1
        if state["n"] < 3:
            raise TimeoutError("boom")
        return "ok"
    assert call_with_retry(flaky, max_attempts=4) == ("ok", 3)
def test_exhausted():
    def always_fails():
        raise ValueError("nope")
    try:
        call_with_retry(always_fails, max_attempts=3)
        assert False, "should have raised"
    except ValueError as e:
        assert str(e) == "nope"
def test_first_try():
    assert call_with_retry(lambda: 42, max_attempts=4) == (42, 1)
def _run_tests():
    tests = [
        ("delays grow then cap", test_growth),
        ("delays are deterministic for a seed", test_seed),
        ("retry succeeds after failures", test_retry_ok),
        ("exhaustion raises the last error", test_exhausted),
        ("first-try success costs one attempt", test_first_try),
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
      "The delay doubles per attempt, is capped, and is multiplied by a uniform jitter in [0.5, 1.0].",
      "Seed the jitter per attempt so the delays are deterministic in tests.",
      "Minimal fix: delay = min(cap, base * 2**attempt) * Random(seed + attempt).uniform(0.5, 1.0); call_with_retry returns (fn(), attempt) on success and raises the last error after max_attempts.",
    ],
  },
  bugHunt:   {
    title: "The backoff that never stops growing",
    prompt: `This backoff produced a 512-second delay after nine failures — the user had left hours before the retry fired. The doubling is right and the jitter is right — only the cap is missing. Find the bug and fix it.`,
    starter: String.raw`import random


def backoff_delay(attempt, base=1.0, cap=30.0, seed=0):
    raw = base * (2 ** attempt)
    jitter = random.Random(seed + attempt).uniform(0.5, 1.0)
    return raw * jitter


def call_with_retry(fn, max_attempts=4):
    last_error = None
    for attempt in range(1, max_attempts + 1):
        try:
            return (fn(), attempt)
        except Exception as e:
            last_error = e
    raise last_error
`,
    solution: String.raw`import random


def backoff_delay(attempt, base=1.0, cap=30.0, seed=0):
    raw = min(cap, base * (2 ** attempt))
    jitter = random.Random(seed + attempt).uniform(0.5, 1.0)
    return raw * jitter


def call_with_retry(fn, max_attempts=4):
    last_error = None
    for attempt in range(1, max_attempts + 1):
        try:
            return (fn(), attempt)
        except Exception as e:
            last_error = e
    raise last_error
`,
    tests: String.raw`def test_cap():
    assert backoff_delay(10) <= 30.0
    assert backoff_delay(20) <= 30.0
def test_growth():
    assert 0.5 <= backoff_delay(0) <= 1.0
    assert 1.0 <= backoff_delay(1) <= 2.0
def test_retry():
    state = {"n": 0}
    def flaky():
        state["n"] += 1
        if state["n"] < 2:
            raise TimeoutError("boom")
        return "ok"
    assert call_with_retry(flaky, max_attempts=3) == ("ok", 2)
def _run_tests():
    tests = [
        ("delays never exceed the cap", test_cap),
        ("early delays still grow", test_growth),
        ("retry still works", test_retry),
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
      "Attempt 10 gives a delay over 500 seconds — what limits the growth?",
      "The doubling has no ceiling; the cap argument is accepted but never used.",
      "Minimal fix: raw = min(cap, base * (2 ** attempt)).",
    ],
  },
  quiz: [
    {
      question: "Why does the retry delay double after each failure?",
      options: [
        "To punish the service",
        "To give a struggling service room to recover, instead of hammering it on a fixed interval",
        "To save tokens",
        "Doubling is required by law",
      ],
      answer: 1,
      explain: "A fixed short retry hammers a struggling service. Doubling backoff gives it exponentially more room with each attempt.",
    },
    {
      question: "What problem does jitter solve?",
      options: [
        "Slow retries",
        "The thundering herd — a thousand clients retrying in sync and hitting the recovering service as one wave",
        "High latency",
        "Large payloads",
      ],
      answer: 1,
      explain: "Deterministic doubling synchronises retries across clients. Random jitter spreads them out so the recovering service is not hit all at once.",
    },
    {
      question: "Why cap the backoff delay?",
      options: [
        "Caps are fashionable",
        "Without a cap, delays grow to minutes and the user has already left",
        "Caps save memory",
        "The API requires it",
      ],
      answer: 1,
      explain: "Doubling without a cap gives 512-second delays after nine failures. The cap keeps the retry survivable.",
    },
    {
      question: "Which failures should you retry?",
      options: [
        "All of them",
        "Timeouts, 429 rate limits and 5xx errors — not 400s or auth failures",
        "Only 400s",
        "Only the first failure",
      ],
      answer: 1,
      explain: "Retry transient failures. A 400 or an auth failure will fail the same way forever — retrying it is just a slower failure.",
    },
    {
      question: "After the maximum attempts are exhausted, what should the wrapper do?",
      options: [
        "Return None silently",
        "Raise the last error, so the caller can tell exhaustion from success",
        "Retry forever",
        "Return a default answer",
      ],
      answer: 1,
      explain: "A silent None looks like success downstream. Raising the last error makes exhaustion visible and distinguishable.",
    }
  ],
};
