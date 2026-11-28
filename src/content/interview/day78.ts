import type { DayContent } from "../types";

/**
 * Interview Day 78 — Capstone 4, day 1: design-heavy mock loop.
 * Capstone day: brief + guiding sections, 1 TryIt skeleton, no
 * challenge, bug hunt or quiz.
 */
export const iday78: DayContent = {
  day: 78,
  phase: 4,
  kind: "capstone",
  title: "Capstone 4 — design-heavy mock loop",
  concept: "Two design rounds back to back, code for the core structure",
  minutes: 80,
  brief: `Capstone 4 — design-heavy mock loop. Two design rounds back to back: design an LRU-based cache service, then design a rate limiter. Write code for the core data structure in each round, plus one timed 45-minute mock (one design-flavoured coding problem). Portfolio artifact #4: two design write-ups plus the core data structures, tested.`,
  sections: [
    {
      heading: "The loop: two design rounds back to back",
      text: `Today is the design-heavy mock loop: two design rounds back to back — first design an LRU-based cache service, then design a rate limiter — with code for the core data structure in each round, plus one timed 45-minute mock. This is the capstone for Phase 4, and its artifact is portfolio artifact #4: two design write-ups plus the core data structures, tested.

Run it like a real loop. Round 1 gets 45 minutes: clarify, name the structure, walk the operations, name the edges, then code the core. Take a 10-minute break. Round 2 gets 45 minutes the same way. Then the timed mock: one design-flavoured coding problem in 45 minutes, think aloud, no hints. Write up both rounds afterwards — that write-up is tomorrow's work.

The rule for the whole loop: say the invariant before you write the code. If you cannot state it, you do not understand the structure well enough yet, and the code will carry the bug this phase trained you to spot.`,
      examples: [],
    },
    {
      heading: "Round 1: design an LRU-based cache service",
      text: `The prompt: design a cache service for a read-heavy API — say, user profiles fetched from a slow database — with a fixed memory budget. Clarify first: how many keys, how big is a value, what is the read-to-write ratio, what happens on a miss, does anything expire?

Name the structure early: an LRU cache, hash map plus recency order, O(1) get and put, evicting from the least recently used end. Then the service around it: a cache-aside pattern (check the cache, on a miss read the database and fill the cache), a per-key TTL so stale profiles expire, and a lock around get and put so concurrent requests cannot corrupt the order.

Milestones for the round: (1) the API — get, put, and what a miss does; (2) the core structure, coded and tested — the LRUCache from Day 61, with the capacity-1 and update-does-not-evict cases; (3) the edges — what happens at capacity 0, how big the memory budget is in bytes rather than entries, and what the service does when the database is down (serve stale, or fail the read — pick one and defend it); (4) scale — one cache per server versus a shared cache, and what changes when the service grows past one machine.`,
      examples: [
        {
          title: "Round 1 skeleton: the core to code",
          code: String.raw`from collections import OrderedDict

class LRUCache:
    """Core of round 1: code this, test it, then design around it."""

    def __init__(self, capacity):
        self.capacity = capacity
        self.cache = OrderedDict()

    def get(self, key):
        if key not in self.cache:
            return -1
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key, value):
        if key in self.cache:
            self.cache.move_to_end(key)
        self.cache[key] = value
        if len(self.cache) > self.capacity:
            self.cache.popitem(last=False)

c = LRUCache(2)
c.put(1, "profile-1")
c.put(2, "profile-2")
print(c.get(1))  # profile-1 — and 1 is now most recently used
c.put(3, "profile-3")  # evicts 2
print(c.get(2))  # -1`,
          expectedOutput: "profile-1\n-1",
        },
      ],
    },
    {
      heading: "Round 2: design a rate limiter",
      text: `The prompt: design rate limiting for the same API — 100 requests per minute per API key, with short bursts allowed. Clarify first: per key or per IP, what the limit and window are, what happens on refusal (429 with a retry-after header), and whether the limit must hold across many servers.

Name the structure early: a token bucket, capacity 100, refilling at 100 per 60 seconds, one bucket per API key. Then the service around it: the bucket state in a shared store so every server enforces the same limit, the refill computed lazily from elapsed time, and the 429 response with a Retry-After header telling the client when tokens return.

Milestones for the round: (1) the rule — capacity, refill rate, and the burst it allows; (2) the core structure, coded and tested — the TokenBucket from Day 63, with the burst limit, the refill-over-time, and the capacity cap; (3) the edges — capacity 0, a refill rate of 0, and a client idle for an hour (capped at capacity, never stockpiled); (4) scale — a shared store versus per-server buckets, and why per-server buckets multiply the allowance by the server count.`,
      examples: [],
    },
  ],
};
