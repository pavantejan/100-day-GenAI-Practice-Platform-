import type { DayContent } from "../types";

/**
 * Day 52 — Retry engineering.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday52: DayContent = {
  day: 52,
  phase: 3,
  kind: "content",
  title: "Retry engineering",
  concept: "Backoff with jitter",
  minutes: 80,
  sections: [
    {
      heading: "Retries are a load pattern, not a hope",
      text: `A retry is a second request, and a thousand clients retrying at the same instant is a second outage aimed at the service that just recovered. Retry engineering is the discipline of making the second request polite: wait longer each time (exponential backoff), cap the wait, add randomness (jitter) so the retries spread out, and stop after a budget — a maximum number of attempts or a maximum total time.

The retry budget matters as much as the delay. An unbounded retry is an infinite loop with a network call inside it.`,
      examples: [
        {
          title: "Backoff grows, jitter spreads",
          code: String.raw`import random
rng = random.Random(7)
base, factor = 0.1, 2.0
for attempt in range(4):
    delay = base * (factor ** attempt)
    jittered = delay + rng.uniform(0, delay)
    print(f"attempt {attempt + 1}: base {delay:.2f}s, with jitter {jittered:.2f}s")`,
          expectedOutput: "attempt 1: base 0.10s, with jitter 0.13s\nattempt 2: base 0.20s, with jitter 0.23s\nattempt 3: base 0.40s, with jitter 0.66s\nattempt 4: base 0.80s, with jitter 0.86s",
        },
        {
          title: "Without jitter, everyone retries at once",
          code: String.raw`# 100 clients, fixed 1s backoff: all 100 retry at t=1, t=2, t=4.
# With jitter: the same 100 retries spread across each interval.
clients = 100
print("fixed backoff: 100 retries in the same instant")
print("jittered backoff: 100 retries spread across the interval")`,
          expectedOutput: "fixed backoff: 100 retries in the same instant\njittered backoff: 100 retries spread across the interval",
        },
      ],
    },
    {
      heading: "Which errors deserve a retry",
      text: `Not every failure is retryable. A 429 (rate limited) or a 503 (temporarily unavailable) might succeed in a second. A 400 (bad request) or a 401 (bad key) will fail the same way forever — retrying them is a slower failure. A timeout is ambiguous: the request may have succeeded on the server and the response was lost, so the retry must be idempotent or it double-charges.

The retry policy is a table, not a feeling: error -> retryable, with a per-error budget. Write it down, and test it.`,
      examples: [
        {
          title: "The retryable table",
          code: String.raw`retryable = {429: True, 500: True, 503: True, 400: False, 401: False, 404: False}
for code in (429, 503, 400, 401):
    print(code, "->", "retry" if retryable[code] else "give up")`,
          expectedOutput: "429 -> retry\n503 -> retry\n400 -> give up\n401 -> give up",
        },
      ],
    },
    {
      heading: "Idempotency makes the retry safe",
      text: `The dangerous retry is the one where you do not know whether the first attempt happened. A payment that timed out may have been charged. So every retried request carries an idempotency key — the same key on every attempt — and the server deduplicates on it. The retry is then safe by construction, not by luck.

> Why it matters in production: the retry storm and the double charge are the same bug wearing two hats. Backoff with jitter fixes the storm; idempotency keys fix the double charge. A retry policy without both is half a policy.`,
      examples: [
        {
          title: "Same key, one charge",
          code: String.raw`processed = {}

def charge(key, amount):
    if key in processed:
        return processed[key]
    processed[key] = f"charged {amount}"
    return processed[key]

print(charge("pay-9", 500))
print(charge("pay-9", 500))  # the retry: same key, no second charge`,
          expectedOutput: "charged 500\ncharged 500",
        },
      ],
    },
  ],
  challenge: {
    title: "Backoff schedule with jitter and a cap",
    prompt: `Implement \`retry_delays(attempts, base=0.1, factor=2.0, cap=5.0, jitter=0.1, seed=0)\`: return a list of \`attempts\` delays. Delay i (0-based) is \`min(cap, base * factor**i)\` plus a uniform random jitter in \`[0, jitter]\`, drawn from \`random.Random(seed)\` in order. Delays are rounded to 3 decimals. Also implement \`is_retryable(status)\`: True for 429, 500, 502, 503, 504, False otherwise.`,
    starter: String.raw`import random


def retry_delays(attempts, base=0.1, factor=2.0, cap=5.0, jitter=0.1, seed=0):
    """Delays between attempts: exponential backoff, capped, plus jitter.
    Deterministic for a given seed. Rounded to 3 decimals."""
    raise NotImplementedError("retry_delays is not implemented yet")


def is_retryable(status):
    """True for statuses worth retrying: 429, 500, 502, 503, 504."""
    raise NotImplementedError("is_retryable is not implemented yet")
`,
    solution: String.raw`import random


def retry_delays(attempts, base=0.1, factor=2.0, cap=5.0, jitter=0.1, seed=0):
    """Delays between attempts: exponential backoff, capped, plus jitter.
    Deterministic for a given seed. Rounded to 3 decimals."""
    rng = random.Random(seed)
    delays = []
    for i in range(attempts):
        delay = min(cap, base * (factor ** i))
        delay += rng.uniform(0, jitter)
        delays.append(round(delay, 3))
    return delays


def is_retryable(status):
    """True for statuses worth retrying: 429, 500, 502, 503, 504."""
    return status in (429, 500, 502, 503, 504)
`,
    tests: String.raw`def test_deterministic_seed():
    assert retry_delays(4, seed=1) == retry_delays(4, seed=1)
    assert retry_delays(4, seed=1) != retry_delays(4, seed=2)


def test_growth_and_cap():
    delays = retry_delays(6, base=1.0, factor=2.0, cap=5.0, jitter=0, seed=0)
    assert delays == [1.0, 2.0, 4.0, 5.0, 5.0, 5.0]


def test_jitter_bounds():
    delays = retry_delays(5, base=0.1, factor=2.0, jitter=0.5, seed=3)
    bases = [0.1, 0.2, 0.4, 0.8, 1.6]
    for delay, base in zip(delays, bases):
        assert base <= delay <= base + 0.5, f"{delay} outside [{base}, {base + 0.5}]"


def test_zero_attempts():
    assert retry_delays(0) == []


def test_retryable_table():
    for code in (429, 500, 502, 503, 504):
        assert is_retryable(code) is True
    for code in (200, 400, 401, 403, 404):
        assert is_retryable(code) is False


def _run_tests():
    tests = [
        ("deterministic for a seed", test_deterministic_seed),
        ("growth and cap", test_growth_and_cap),
        ("jitter stays in bounds", test_jitter_bounds),
        ("zero attempts", test_zero_attempts),
        ("retryable table", test_retryable_table),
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
      "Create one random.Random(seed) and draw the jitters from it in order \u2014 a fresh Random per delay would repeat the same jitter.",
      "The base delay grows as base * factor**i and is capped before the jitter is added.",
      "Minimal fix: for each attempt i, delay = min(cap, base * factor**i) + rng.uniform(0, jitter), rounded to 3 decimals; is_retryable checks membership in (429, 500, 502, 503, 504).",
    ],
  },
  bugHunt: {
    title: "The backoff that never backed off",
    prompt: `A recovering service was hammered flat again: every client retried at full speed, because the delays never grew. The \`retry_delays\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`import random


def retry_delays(attempts, base=0.1, factor=2.0, cap=5.0, jitter=0.1, seed=0):
    rng = random.Random(seed)
    delays = []
    for i in range(attempts):
        delay = min(cap, base)
        delay += rng.uniform(0, jitter)
        delays.append(round(delay, 3))
    return delays
`,
    solution: String.raw`import random


def retry_delays(attempts, base=0.1, factor=2.0, cap=5.0, jitter=0.1, seed=0):
    rng = random.Random(seed)
    delays = []
    for i in range(attempts):
        delay = min(cap, base * (factor ** i))
        delay += rng.uniform(0, jitter)
        delays.append(round(delay, 3))
    return delays
`,
    tests: String.raw`def test_delays_grow():
    delays = retry_delays(4, base=1.0, factor=2.0, cap=10.0, jitter=0, seed=0)
    assert delays == [1.0, 2.0, 4.0, 8.0]


def test_first_delay_is_base():
    delays = retry_delays(1, base=0.5, factor=2.0, jitter=0, seed=0)
    assert delays == [0.5]


def _run_tests():
    tests = [
        ("delays grow exponentially", test_delays_grow),
        ("first delay is the base", test_first_delay_is_base),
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
      "Every delay comes out near the base value. What is missing from the delay computation?",
      "The buggy version caps the base itself \u2014 min(cap, base) \u2014 and never multiplies by the factor.",
      "Minimal fix: delay = min(cap, base * (factor ** i)).",
    ],
  },
  quiz: [
    {
      question: "What does jitter add to a retry delay?",
      options: [
        "Speed",
        "Randomness, so many clients that failed together do not all retry at the same instant",
        "More attempts",
        "A longer cap",
      ],
      answer: 1,
      explain: "Fixed backoff synchronises every client: they all retry at t=1, t=2, t=4. Jitter spreads the retries across each interval, so the recovering service gets a slope, not a cliff.",
    },
    {
      question: "Which HTTP status is NOT worth retrying?",
      options: [
        "429 Too Many Requests",
        "503 Service Unavailable",
        "401 Unauthorized (bad API key)",
        "500 Internal Server Error",
      ],
      answer: 2,
      explain: "A bad key fails the same way every time. 429, 503 and 500 are transient \u2014 a later attempt can succeed.",
    },
    {
      question: "What is a retry budget?",
      options: [
        "The money spent on retries",
        "A limit on attempts or total retry time, so a retry cannot loop forever",
        "The number of clients allowed to retry",
        "The size of the retry queue",
      ],
      answer: 1,
      explain: "An unbounded retry is an infinite loop with a network call inside it. The budget \u2014 max attempts or max elapsed time \u2014 bounds the damage.",
    },
    {
      question: "A payment request times out. Why must the retry carry an idempotency key?",
      options: [
        "To make it faster",
        "Because the first attempt may have succeeded server-side, and the key stops the retry from charging twice",
        "To encrypt the request",
        "To prioritise the retry",
      ],
      answer: 1,
      explain: "A timeout is ambiguous: the charge may have gone through and only the response was lost. The same key on every attempt lets the server deduplicate.",
    },
    {
      question: "Delays are 0.1s, 0.2s, 0.4s, 0.8s. What is the pattern, and why?",
      options: [
        "Linear growth, to keep it simple",
        "Exponential backoff, so the load on a struggling service halves with each round",
        "Random growth, for variety",
        "Fixed delays with jitter",
      ],
      answer: 1,
      explain: "Doubling the wait each time gives the service breathing room that grows with the failure. Linear growth would keep hammering it at nearly the same rate.",
    },
  ],
};
