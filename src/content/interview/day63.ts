import type { DayContent } from "../types";

/**
 * Interview Day 63 — Design: rate limiting.
 * Verified: the reference solution passes all tests, the buggy version
 * fails the refill tests (see scripts/verify-content.mjs).
 */
export const iday63: DayContent = {
  day: 63,
  phase: 4,
  kind: "content",
  title: "Design: rate limiting",
  concept: "Token-bucket rate limiter",
  minutes: 80,
  sections: [
    {
      heading: "Why APIs rate-limit",
      text: `An API that accepts unlimited requests from one client will eventually fall over — or get scraped, or get billed for someone else's traffic. Rate limiting caps how many requests a client may make in a window, so one abusive or buggy client cannot take the service down for everyone else.

The two shapes you will meet are fixed window and token bucket. A fixed window counts requests in a calendar window (say, 100 requests per minute) and resets the count when the window rolls over. It is simple, but it allows a burst of 200 requests straddling a boundary — 100 at the end of one window, 100 at the start of the next.

A token bucket smooths that out. The bucket holds up to \`capacity\` tokens and refills continuously at \`rate\` tokens per second. Each request spends one token. A client may burst up to the full capacity at once, but sustained traffic is capped at the refill rate. That combination — bounded bursts, steady long-run rate — is why token bucket is the standard answer.`,
      examples: [
        {
          title: "A bucket that refills over time",
          code: String.raw`# Capacity 5, refill 1 token per second. Starts full.
# At t=0 the client fires 6 requests: 5 pass, the 6th is refused.
# At t=3 the bucket has refilled 3 tokens, so 3 more pass.
tokens = 5
print("t=0:", [tokens > 0 and (tokens := tokens - 1) is not None for _ in range(6)])
print("tokens left:", tokens)
tokens = min(5, tokens + 3)  # 3 seconds of refilling
print("t=3, tokens refilled to:", tokens)`,
          expectedOutput: "t=0: [True, True, True, True, True, False]\ntokens left: 0\nt=3, tokens refilled to: 3",
        },
      ],
    },
    {
      heading: "The refill math",
      text: `The whole algorithm is three lines, run lazily — only when a request arrives, never on a timer. Keep the token count and the timestamp of the last refill. On each request, compute how much time has passed, add \`elapsed * rate\` tokens, cap at capacity, and update the last-refill time. Then, if at least one token is available, spend it and allow the request; otherwise refuse it.

Laziness matters: no background thread, no timer, no work when nobody is calling. The state is two numbers and the cost per request is O(1).

Two details decide correctness. First, the refill must use the *elapsed* time since the last request, not the time since the bucket was created — otherwise a burst after a long idle period refills from the wrong baseline. Second, the token count must be capped at capacity after refilling, or a long idle period would stockpile an unbounded burst.

> Why it matters in an interview: rate limiting is a design-round staple. Interviewers want the token-bucket state (tokens, last refill time), the lazy refill formula, and the burst-versus-rate trade-off named out loud.`,
      examples: [
        {
          title: "Lazy refill: tokens, last refill time, one formula",
          code: String.raw`class TokenBucket:
    def __init__(self, capacity, refill_per_second):
        self.capacity = capacity
        self.rate = refill_per_second
        self.tokens = float(capacity)
        self.last = 0.0

    def allow(self, now):
        elapsed = now - self.last
        self.tokens = min(self.capacity, self.tokens + elapsed * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

b = TokenBucket(5, 1)  # 5 tokens, refills 1 per second
print([b.allow(0) for _ in range(6)])  # 5 pass, 6th refused
print(b.allow(3))   # 3 tokens refilled -> allowed
print(b.allow(3))   # still 2 tokens left -> allowed`,
          expectedOutput: "[True, True, True, True, True, False]\nTrue\nTrue",
        },
        {
          title: "A slow refill, and the capacity cap",
          code: String.raw`class TokenBucket:
    def __init__(self, capacity, refill_per_second):
        self.capacity = capacity
        self.rate = refill_per_second
        self.tokens = float(capacity)
        self.last = 0.0

    def allow(self, now):
        elapsed = now - self.last
        self.tokens = min(self.capacity, self.tokens + elapsed * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

b = TokenBucket(2, 0.5)  # 1 token every 2 seconds
print(b.allow(0), b.allow(0), b.allow(0))  # True True False
print(b.allow(1))   # only 0.5 tokens refilled -> refused
print(b.allow(2))   # 1 full token -> allowed

c = TokenBucket(3, 10)
c.allow(0)
c.allow(0)
c.allow(0)
print(c.allow(100))  # refilled, but capped at 3 -> allowed
print(c.allow(100), c.allow(100), c.allow(100))  # True True False`,
          expectedOutput: "True True False\nFalse\nTrue\nTrue\nTrue True False",
        },
      ],
    },
    {
      heading: "Fixed window, sliding window, and the edges",
      text: `Fixed window is the simpler cousin: count requests in the current window, refuse past the limit, reset at the boundary. Its flaw is the boundary burst — 100 requests at 11:59:59 and 100 more at 12:00:01 is 200 in two seconds. Sliding-window log fixes that by storing every request timestamp and counting only those inside the last window, but it stores unbounded state. Token bucket sits in the middle: bounded state, no boundary burst, bursts allowed up to capacity by design.

The edge cases: capacity 0 means nothing is ever allowed. A refill rate of 0 means the bucket never refills — the first \`capacity\` requests pass and then it stays empty. A request at the exact moment a token refills is allowed, because the refill happens before the check. And in a real service, one bucket per client key (user id, API key, IP) lives in a shared store like Redis, so every server in the fleet enforces the same limit.`,
      examples: [
        {
          title: "One bucket per client",
          code: String.raw`class TokenBucket:
    def __init__(self, capacity, refill_per_second):
        self.capacity = capacity
        self.rate = refill_per_second
        self.tokens = float(capacity)
        self.last = 0.0

    def allow(self, now):
        self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

buckets = {}  # client id -> its own bucket

def request(client, now):
    bucket = buckets.setdefault(client, TokenBucket(2, 1))
    return bucket.allow(now)

print(request("alice", 0), request("alice", 0), request("alice", 0))
print(request("bob", 0))   # bob has his own full bucket
print(request("alice", 2))  # alice refilled 2 tokens by t=2`,
          expectedOutput: "True True False\nTrue\nTrue",
        },
      ],
    },
  ],
  challenge: {
    title: "Token-bucket rate limiter",
    prompt: `Implement \`TokenBucket\` with \`__init__(capacity, refill_per_second)\` and \`allow(now)\`. The bucket starts full with \`capacity\` tokens and refills at \`refill_per_second\` tokens per second. \`allow(now)\` refills lazily based on the time since the last call, caps the tokens at capacity, spends one token and returns True when one is available, and returns False otherwise. \`now\` is a number of seconds (a float is fine).`,
    starter: String.raw`class TokenBucket:
    """Token-bucket rate limiter with lazy refill."""

    def __init__(self, capacity, refill_per_second):
        raise NotImplementedError("TokenBucket is not implemented yet")

    def allow(self, now):
        raise NotImplementedError("TokenBucket is not implemented yet")
`,
    solution: String.raw`class TokenBucket:
    """Token-bucket rate limiter with lazy refill."""

    def __init__(self, capacity, refill_per_second):
        self.capacity = capacity
        self.rate = refill_per_second
        self.tokens = float(capacity)
        self.last = 0.0

    def allow(self, now):
        elapsed = now - self.last
        self.tokens = min(self.capacity, self.tokens + elapsed * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False
`,
    tests: String.raw`def test_burst_limit():
    b = TokenBucket(5, 1)
    results = [b.allow(0) for _ in range(6)]
    assert results == [True, True, True, True, True, False]


def test_refill_over_time():
    b = TokenBucket(5, 1)
    for _ in range(5):
        assert b.allow(0) is True
    assert b.allow(0) is False
    assert b.allow(3) is True
    assert b.allow(3) is True
    assert b.allow(3) is True
    assert b.allow(3) is False


def test_slow_refill():
    b = TokenBucket(2, 0.5)
    assert b.allow(0) is True
    assert b.allow(0) is True
    assert b.allow(0) is False
    assert b.allow(1) is False
    assert b.allow(2) is True


def test_capacity_cap():
    b = TokenBucket(3, 10)
    for _ in range(3):
        assert b.allow(0) is True
    assert b.allow(100) is True
    assert b.allow(100) is True
    assert b.allow(100) is True
    assert b.allow(100) is False


def test_zero_capacity():
    b = TokenBucket(0, 1)
    assert b.allow(0) is False
    assert b.allow(100) is False


def test_zero_rate():
    b = TokenBucket(2, 0)
    assert b.allow(0) is True
    assert b.allow(0) is True
    assert b.allow(100) is False


def _run_tests():
    tests = [
        ("burst limit", test_burst_limit),
        ("refill over time", test_refill_over_time),
        ("slow refill", test_slow_refill),
        ("capacity cap", test_capacity_cap),
        ("zero capacity", test_zero_capacity),
        ("zero refill rate", test_zero_rate),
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
      "Keep two pieces of state: the current token count and the timestamp of the last refill. Start full, at time 0.",
      "On each call, add (now - last) * rate tokens, cap at capacity, and update last to now — before checking whether a token is available.",
      "Minimal fix: if self.tokens >= 1: self.tokens -= 1; return True — otherwise return False, and never let the token count go negative.",
    ],
  },
  bugHunt: {
    title: "The limiter that never refills",
    prompt: `This token bucket drains correctly but never refills, so after the first burst every request is refused forever. The tests below pin down the behaviour. Find the bug and fix it — one line is missing.`,
    starter: String.raw`class TokenBucket:
    def __init__(self, capacity, refill_per_second):
        self.capacity = capacity
        self.rate = refill_per_second
        self.tokens = float(capacity)
        self.last = 0.0

    def allow(self, now):
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False
`,
    solution: String.raw`class TokenBucket:
    def __init__(self, capacity, refill_per_second):
        self.capacity = capacity
        self.rate = refill_per_second
        self.tokens = float(capacity)
        self.last = 0.0

    def allow(self, now):
        elapsed = now - self.last
        self.tokens = min(self.capacity, self.tokens + elapsed * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False
`,
    tests: String.raw`def test_refill():
    b = TokenBucket(5, 1)
    for _ in range(5):
        assert b.allow(0) is True
    assert b.allow(0) is False
    assert b.allow(3) is True


def test_burst_still_limited():
    b = TokenBucket(2, 1)
    assert b.allow(0) is True
    assert b.allow(0) is True
    assert b.allow(0) is False


def test_slow_refill():
    b = TokenBucket(1, 0.5)
    assert b.allow(0) is True
    assert b.allow(0) is False
    assert b.allow(2) is True


def _run_tests():
    tests = [
        ("refill after waiting", test_refill),
        ("burst still limited", test_burst_still_limited),
        ("slow refill", test_slow_refill),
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
      "Trace allow(0) five times, then allow(3): the token count never changes between the two calls. What should happen at t=3?",
      "The refill is lazy — it only happens inside allow, from the time elapsed since the last call. Nothing here computes that elapsed time.",
      "Minimal fix: before the token check, add elapsed = now - self.last; self.tokens = min(self.capacity, self.tokens + elapsed * self.rate).",
    ],
  },
  quiz: [
    {
      question: "What does a token bucket allow that a fixed window does not?",
      options: [
        "Unlimited requests",
        "A bounded burst up to capacity, with a steady long-run rate",
        "Requests with no limit at all after the first minute",
        "Free requests for premium users",
      ],
      answer: 1,
      explain: "The bucket lets a client spend up to its full capacity at once, then throttles it to the refill rate. A fixed window cannot burst and suffers a boundary burst instead.",
    },
    {
      question: "Why is the refill lazy — computed inside allow — instead of running on a timer?",
      options: [
        "Timers are not allowed in Python",
        "No work happens when nobody is calling, and the state stays two numbers",
        "Lazy refill is faster per request",
        "It avoids floating-point math",
      ],
      answer: 1,
      explain: "Refilling on demand means zero background work and O(1) state. The elapsed time since the last call tells you exactly how many tokens to add.",
    },
    {
      question: "Why cap the token count at capacity after refilling?",
      options: [
        "To save memory",
        "So a long idle period cannot stockpile an unbounded burst",
        "To make the math integer-only",
        "To keep the bucket full at all times",
      ],
      answer: 1,
      explain: "Without the cap, a client idle for an hour would accumulate thousands of tokens and then flood the service in one burst.",
    },
    {
      question: "TokenBucket(2, 0.5): allow(0), allow(0), allow(0), allow(1), allow(2) returns…",
      options: [
        "True, True, True, False, True",
        "True, True, False, False, True",
        "True, True, False, True, True",
        "True, False, False, False, False",
      ],
      answer: 1,
      explain: "The bucket starts with 2 tokens, so the first two pass and the third is refused. At t=1 only 0.5 tokens have refilled (refused); at t=2 one full token is back (allowed).",
    },
    {
      question: "In a real multi-server service, where does the per-client bucket state usually live?",
      options: [
        "In each server's local memory only",
        "In a shared store such as Redis, so every server enforces the same limit",
        "In the client's browser",
        "In the request headers",
      ],
      answer: 1,
      explain: "Local memory would give each server its own limit, so a client could multiply its allowance by hitting many servers. A shared store keeps one limit per client.",
    },
  ],
};
