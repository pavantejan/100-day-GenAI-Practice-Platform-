import type { DayContent } from "./types";

export const day84: DayContent = {
  day: 84,
  phase: 5,
  kind: "content",
  title: "Rate limiting and quotas",
  concept: "Token-bucket limiter per user",
  minutes: 80,
  sections: [
    {
      heading: "Why limit at all",
      text: `An LLM endpoint without a limit is one runaway script away from a five-figure bill. Rate limiting caps how fast any one user can spend your budget, and quotas cap how much they can spend in total. Limits protect the service; quotas protect the business. Both must be per user — a global limit lets one heavy user starve everyone else, and a per-user limit that shares state across users is the same bug in disguise.`,
      examples: [
        {
          title: "Fixed window: simple, bursty at the edges",
          code: String.raw`class FixedWindow:
    def __init__(self, limit):
        self.limit = limit
        self.counts = {}

    def allow(self, user, window):
        key = (user, window)
        n = self.counts.get(key, 0)
        if n >= self.limit:
            return False
        self.counts[key] = n + 1
        return True

w = FixedWindow(limit=2)
print([w.allow("u1", 0) for _ in range(3)])
print([w.allow("u1", 1) for _ in range(2)])`,
          expectedOutput: "[True, True, False]\n[True, True]",
        },
      ],
    },
    {
      heading: "The token bucket",
      text: `A token bucket holds up to capacity tokens and refills at a steady rate. Each request spends one token (or more, for an expensive call); if the bucket is empty, the request is refused with a 429. The bucket allows short bursts up to capacity — a user can fire three quick requests — but the long-run rate is capped by the refill. The refill must be capped at capacity: without the cap, a user idle for a week accumulates a mountain of tokens and then bursts through the limit.`,
      examples: [
        {
          title: "Bucket refills over time",
          code: String.raw`class TokenBucket:
    def __init__(self, capacity, refill_per_sec):
        self.capacity = capacity
        self.refill = refill_per_sec
        self.tokens = capacity
        self.last = 0.0

    def allow(self, now, cost=1):
        self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.refill)
        self.last = now
        if self.tokens >= cost:
            self.tokens -= cost
            return True
        return False

b = TokenBucket(capacity=3, refill_per_sec=1)
print([b.allow(t) for t in [0, 0, 0, 0]])
print(b.allow(2))`,
          expectedOutput: "[True, True, True, False]\nTrue",
        },
      ],
    },
    {
      heading: "Per user, and what a 429 means",
      text: `Each user gets their own bucket, keyed by user id — never by IP alone, since an office or a NAT shares one IP across many people. A refused request returns 429 with a Retry-After header so a well-behaved client backs off instead of hammering. Refusals must not spend tokens, and the limiter itself must be fast: it runs on every request, so it lives in memory or Redis, never in a database transaction.`,
      examples: [
        {
          title: "One bucket per user",
          code: String.raw`# per-user buckets: one heavy user cannot starve the rest
buckets = {}

def get_bucket(user):
    if user not in buckets:
        buckets[user] = {"tokens": 5}
    return buckets[user]

print(get_bucket("alice") is get_bucket("alice"))
print(get_bucket("alice") is get_bucket("bob"))`,
          expectedOutput: "True\nFalse",
        },
      ],
    },
  ],
  challenge: {
    title: "Token-bucket limiter per user",
    prompt: `Implement TokenBucket.allow(now, cost=1): refill tokens by elapsed time since the last check, capped at capacity; if enough tokens remain, spend cost and return True, else return False without spending. Implement Limiter.allow(user, now, cost=1) with one bucket per user id.`,
    starter: String.raw`class TokenBucket:
    """Per-user token-bucket limiter.
    capacity: max burst. refill_per_sec: tokens added per second.
    allow(now, cost=1): refill based on time since last check,
    capped at capacity; return True and spend cost tokens if
    enough remain, else False without spending."""

    def __init__(self, capacity, refill_per_sec):
        self.capacity = capacity
        self.refill_per_sec = refill_per_sec
        self.tokens = capacity
        self.last = 0.0

    def allow(self, now, cost=1):
        raise NotImplementedError("allow is not implemented yet")


class Limiter:
    """One bucket per user id."""

    def __init__(self, capacity, refill_per_sec):
        self.capacity = capacity
        self.refill_per_sec = refill_per_sec
        self.buckets = {}

    def allow(self, user, now, cost=1):
        raise NotImplementedError("allow is not implemented yet")
`,
    solution: String.raw`class TokenBucket:
    """Per-user token-bucket limiter.
    capacity: max burst. refill_per_sec: tokens added per second.
    allow(now, cost=1): refill based on time since last check,
    capped at capacity; return True and spend cost tokens if
    enough remain, else False without spending."""

    def __init__(self, capacity, refill_per_sec):
        self.capacity = capacity
        self.refill_per_sec = refill_per_sec
        self.tokens = capacity
        self.last = 0.0

    def allow(self, now, cost=1):
        elapsed = now - self.last
        self.tokens = min(self.capacity, self.tokens + elapsed * self.refill_per_sec)
        self.last = now
        if self.tokens >= cost:
            self.tokens -= cost
            return True
        return False


class Limiter:
    """One bucket per user id."""

    def __init__(self, capacity, refill_per_sec):
        self.capacity = capacity
        self.refill_per_sec = refill_per_sec
        self.buckets = {}

    def allow(self, user, now, cost=1):
        if user not in self.buckets:
            self.buckets[user] = TokenBucket(self.capacity, self.refill_per_sec)
        return self.buckets[user].allow(now, cost)
`,
    tests: String.raw`def test_burst_up_to_capacity():
    b = TokenBucket(capacity=3, refill_per_sec=1)
    assert [b.allow(0) for _ in range(4)] == [True, True, True, False]


def test_refill_over_time():
    b = TokenBucket(capacity=3, refill_per_sec=1)
    assert [b.allow(0) for _ in range(3)] == [True, True, True]
    assert b.allow(0) is False
    assert b.allow(2) is True
    assert b.allow(2) is True
    assert b.allow(2) is False


def test_refill_capped_at_capacity():
    b = TokenBucket(capacity=2, refill_per_sec=10)
    b.allow(0)
    b.allow(0)
    assert b.allow(100) is True
    assert b.allow(100) is True
    assert b.allow(100) is False


def test_denied_request_does_not_spend():
    b = TokenBucket(capacity=1, refill_per_sec=0)
    assert b.allow(0) is True
    assert b.allow(0) is False
    assert b.tokens == 0


def test_per_user_buckets_independent():
    lim = Limiter(capacity=1, refill_per_sec=0)
    assert lim.allow("alice", 0) is True
    assert lim.allow("alice", 0) is False
    assert lim.allow("bob", 0) is True

def _run_tests():
    tests = [
        ("burst up to capacity", test_burst_up_to_capacity),
        ("tokens refill over time", test_refill_over_time),
        ("refill capped at capacity", test_refill_capped_at_capacity),
        ("denied request spends nothing", test_denied_request_does_not_spend),
        ("per-user buckets independent", test_per_user_buckets_independent),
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
      "Refill first: tokens += (now - last) * refill_per_sec, then update last to now.",
      "Cap the refill with min(capacity, ...) \u2014 idle time must not stockpile tokens.",
      "Minimal fix: refill capped at capacity, spend only when tokens >= cost; Limiter creates one TokenBucket per user on first sight.",
    ],
  },
  bugHunt: {
    title: "The limit that stopped limiting",
    prompt: `After a quiet weekend, one user fired 500 requests in a burst and the bill spiked. The bucket has capacity 2 and refills at 10 tokens per second — but the burst sailed straight through. Find the bug.`,
    starter: String.raw`class TokenBucket:
    def __init__(self, capacity, refill_per_sec):
        self.capacity = capacity
        self.refill_per_sec = refill_per_sec
        self.tokens = capacity
        self.last = 0.0

    def allow(self, now, cost=1):
        elapsed = now - self.last
        self.tokens = self.tokens + elapsed * self.refill_per_sec
        self.last = now
        if self.tokens >= cost:
            self.tokens -= cost
            return True
        return False
`,
    solution: String.raw`class TokenBucket:
    """Per-user token-bucket limiter.
    capacity: max burst. refill_per_sec: tokens added per second.
    allow(now, cost=1): refill based on time since last check,
    capped at capacity; return True and spend cost tokens if
    enough remain, else False without spending."""

    def __init__(self, capacity, refill_per_sec):
        self.capacity = capacity
        self.refill_per_sec = refill_per_sec
        self.tokens = capacity
        self.last = 0.0

    def allow(self, now, cost=1):
        elapsed = now - self.last
        self.tokens = min(self.capacity, self.tokens + elapsed * self.refill_per_sec)
        self.last = now
        if self.tokens >= cost:
            self.tokens -= cost
            return True
        return False
`,
    tests: String.raw`def test_no_burst_beyond_capacity():
    b = TokenBucket(capacity=2, refill_per_sec=10)
    b.allow(0)
    b.allow(0)
    # after a long idle period the bucket must hold at most capacity
    results = [b.allow(100) for _ in range(3)]
    assert results == [True, True, False], f"got {results}: idle time created tokens beyond capacity"


def test_normal_allow_still_works():
    b = TokenBucket(capacity=2, refill_per_sec=1)
    assert b.allow(0) is True
    assert b.allow(0) is True
    assert b.allow(0) is False

def _run_tests():
    tests = [
        ("no burst beyond capacity", test_no_burst_beyond_capacity),
        ("normal allow still works", test_normal_allow_still_works),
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
      "The burst happened after a long idle period. What does the refill do with all that idle time?",
      "Refill adds elapsed * rate with no upper bound \u2014 a week of idle time becomes a mountain of tokens.",
      "Minimal fix: cap the refill with min(self.capacity, self.tokens + elapsed * self.refill_per_sec).",
    ],
  },
  quiz: [
    {
      question: "What does a rate limit protect, and what does a quota protect?",
      options: [
        "Limits protect the service from overload; quotas protect the budget from overspend",
        "They are the same thing",
        "Limits protect the budget; quotas protect the service",
        "Neither protects anything",
      ],
      answer: 0,
      explain: "Rate = speed, quota = total. One runaway script needs both guards.",
    },
    {
      question: "Why must a token bucket cap its refill at capacity?",
      options: [
        "To save memory",
        "Without the cap, idle time stockpiles tokens and one user can burst far past the limit",
        "To make it faster",
        "To avoid floating point errors",
      ],
      answer: 1,
      explain: "An uncapped refill turns a quiet weekend into a 500-request burst the moment the user returns.",
    },
    {
      question: "A request is refused with 429. What should it return with it?",
      options: [
        "Nothing",
        "A Retry-After header so the client backs off instead of hammering",
        "A new API key",
        "A 200 status",
      ],
      answer: 1,
      explain: "A bare 429 invites immediate retries. Retry-After tells the client when it is safe to come back.",
    },
    {
      question: "Why key buckets by user id rather than by IP address?",
      options: [
        "IPs are slower to look up",
        "Many people share one IP behind an office NAT, so an IP bucket punishes innocent users",
        "User ids are secret",
        "IPs change every request",
      ],
      answer: 1,
      explain: "One heavy user behind a shared IP would starve everyone on that network, and one user could dodge the limit by switching IPs.",
    },
    {
      question: "A denied request spends a token anyway. What breaks?",
      options: [
        "Nothing \u2014 it was denied",
        "The user is charged for work that never ran, and the bucket drains faster than the policy says",
        "The bucket refills faster",
        "The limit gets higher",
      ],
      answer: 1,
      explain: "Only successful admissions spend. Spending on refusal double-punishes the user and distorts the rate.",
    },
  ],
};
