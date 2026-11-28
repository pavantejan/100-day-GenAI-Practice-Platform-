import type { DayContent } from "../types";

/**
 * Interview Day 76 — Capstone prep: design-round map.
 * Verified: the reference solution passes all tests, the buggy version
 * fails the classification tests (see scripts/verify-content.mjs).
 */
export const iday76: DayContent = {
  day: 76,
  phase: 4,
  kind: "content",
  title: "Capstone prep",
  concept: "Design-round map: what the interviewer is really asking",
  minutes: 80,
  sections: [
    {
      heading: "Every design question is a structure question",
      text: `The design round does not test whether you can draw boxes. It tests whether you can hear a requirement and name the structure that carries it. "Keep the most recently used items" is a cache. "Stop one client from flooding us" is a rate limiter. "Turn a long link into a short one" is a codec plus two maps. "What was true at time T?" is a time-based store.

This phase taught five structures that answer most design prompts: the LRU cache (Day 61), the time-based store (Day 62), the token-bucket limiter (Day 63), the URL codec (Day 64), and the two-heap median (Day 68). Behind them sit the algorithms that make them fast: KMP for string search, Bellman-Ford for constrained shortest paths, Fenwick trees for mutable range sums, and weighted sampling for load balancing.

The map to memorise is requirement → structure → invariant. The invariant is the sentence you say before you write code: "every element of the small heap is at most every element of the large heap", "the bucket refills lazily from the elapsed time", "one Bellman-Ford round adds one edge".`,
      examples: [
        {
          title: "Requirement -> structure, in one line each",
          code: String.raw`design_map = {
    "keep the most recently used": "LRU cache (hash map + ordered dict)",
    "what was true at time T": "time-based store (per-key list + bisect)",
    "stop one client flooding us": "token bucket (tokens + last refill time)",
    "short link for a long URL": "URL codec (counter + base 62 + two maps)",
    "median of a live stream": "two heaps (max-heap lower half, min-heap upper half)",
}
for req, structure in design_map.items():
    print(req, "->", structure)`,
          expectedOutput: "keep the most recently used -> LRU cache (hash map + ordered dict)\nwhat was true at time T -> time-based store (per-key list + bisect)\nstop one client flooding us -> token bucket (tokens + last refill time)\nshort link for a long URL -> URL codec (counter + base 62 + two maps)\nmedian of a live stream -> two heaps (max-heap lower half, min-heap upper half)",
        },
      ],
    },
    {
      heading: "How to talk through a design in five minutes",
      text: `A design answer has a shape, and the shape is the same every time. First, clarify: what are the reads and writes, how much data, how many users, what must be fast? Second, name the core structure — the one from the map above that carries the main requirement. Third, walk through the operations on it: what happens on a get, a put, a refill, a lookup. Fourth, name the edges: capacity, expiry, concurrency, what breaks at scale. Fifth, say what you would change when it grows: a shared store, sharding, a cache in front.

The classic failure is starting with the boxes — drawing a load balancer and a database before naming the structure. The structure is the answer; the boxes are packaging. If you can say "this is a token bucket with capacity 100 refilling at 10 per second, one per API key in Redis", the rest of the design writes itself.

> Why it matters in an interview: the capstone is two design rounds back to back. The map above is the revision sheet — every prompt in the capstone is one of these five requirements, and the first sentence of your answer should name its structure.`,
      examples: [
        {
          title: "The five-minute shape, as a checklist",
          code: String.raw`steps = [
    "1. Clarify: reads, writes, scale, what must be fast",
    "2. Name the core structure from the map",
    "3. Walk the operations: get, put, refill, lookup",
    "4. Name the edges: capacity, expiry, concurrency",
    "5. Say what changes at scale: shared store, sharding, cache",
]
for s in steps:
    print(s)`,
          expectedOutput: "1. Clarify: reads, writes, scale, what must be fast\n2. Name the core structure from the map\n3. Walk the operations: get, put, refill, lookup\n4. Name the edges: capacity, expiry, concurrency\n5. Say what changes at scale: shared store, sharding, cache",
        },
      ],
    },
    {
      heading: "The phase's bug patterns, collected",
      text: `Every bug hunt in this phase was the same shape: one invariant dropped. The LRU evicted the wrong end. The time-based store missed exact timestamps. The limiter never refilled. The codec decoded in the wrong base. KMP forgot its partial match. The scheduler forgot the final row. The rain water used the taller wall. The median heap drifted out of order. The refuelling solver skipped the station at the edge. Bellman-Ford updated in place. The Fenwick tree double-counted updates. The sieve stopped one prime early. The weighted picker favoured the first item. The lock protected nothing.

That list is the revision sheet for the exam. Each bug is one sentence, and each sentence is the invariant the structure depends on. If you can recite the invariant, you can spot the bug — and in the capstone, you can avoid writing it.`,
      examples: [
        {
          title: "One invariant per structure",
          code: String.raw`invariants = [
    "LRU: evict from the least-recently-used end",
    "TimeMap: bisect_right, so exact timestamps match",
    "Token bucket: refill lazily, cap at capacity",
    "Codec: decode in the same base and alphabet as encode",
    "KMP: fall back with pi[j - 1], never reset to 0",
    "Bellman-Ford: one round, one edge — read from a snapshot",
    "Fenwick: update by delta, never by raw value",
]
for line in invariants:
    print("-", line)`,
          expectedOutput: "- LRU: evict from the least-recently-used end\n- TimeMap: bisect_right, so exact timestamps match\n- Token bucket: refill lazily, cap at capacity\n- Codec: decode in the same base and alphabet as encode\n- KMP: fall back with pi[j - 1], never reset to 0\n- Bellman-Ford: one round, one edge — read from a snapshot\n- Fenwick: update by delta, never by raw value",
        },
      ],
    },
  ],
  challenge: {
    title: "Design-round classifier",
    prompt: `Implement \`design_for(problem)\`. Given a one-line design problem description (lowercase), return which structure from this phase it calls for: "cache" (mentions evicting, least recently used, or caching), "rate-limiter" (mentions limiting requests, flooding, or throttling), "url-shortener" (mentions shortening a URL or link), "time-store" (mentions a value at a time, history, or "as of"), "median-stream" (mentions the median of a stream or live data), or "scheduler" (mentions tasks with a cooldown). Check the most specific keywords first: a description can mention more than one structure, and the specific one wins. Return "unknown" when nothing matches.`,
    starter: String.raw`def design_for(problem):
    """Classify a design problem into the structure it calls for."""
    raise NotImplementedError("design_for is not implemented yet")
`,
    solution: String.raw`def design_for(problem):
    """Classify a design problem into the structure it calls for."""
    p = problem.lower()
    if "shorten" in p or "short url" in p or "short link" in p:
        return "url-shortener"
    if "rate limit" in p or "throttl" in p or "flood" in p:
        return "rate-limiter"
    if "median" in p and ("stream" in p or "live" in p):
        return "median-stream"
    if "as of" in p or "at time" in p or "history" in p:
        return "time-store"
    if "cooldown" in p or "tasks" in p:
        return "scheduler"
    if "evict" in p or "least recently used" in p or "cache" in p:
        return "cache"
    return "unknown"
`,
    tests: String.raw`def test_cache():
    assert design_for("design a cache that evicts the least recently used item") == "cache"
    assert design_for("cache the most recently used pages") == "cache"


def test_rate_limiter():
    assert design_for("rate limit requests per api key to stop one client flooding us") == "rate-limiter"
    assert design_for("throttle login attempts") == "rate-limiter"


def test_url_shortener():
    assert design_for("shorten a long url into a short link") == "url-shortener"


def test_time_store():
    assert design_for("what was the price as of last tuesday") == "time-store"
    assert design_for("keep the history of every value at time t") == "time-store"


def test_median_stream():
    assert design_for("find the median of a live stream of numbers") == "median-stream"


def test_scheduler():
    assert design_for("run tasks with a cooldown between repeats") == "scheduler"


def test_specific_beats_generic():
    # Mentions both a cache and rate limiting: the specific limiter wins.
    assert design_for("rate limit the cache reads per user") == "rate-limiter"


def test_unknown():
    assert design_for("sort the numbers") == "unknown"


def _run_tests():
    tests = [
        ("cache", test_cache),
        ("rate limiter", test_rate_limiter),
        ("url shortener", test_url_shortener),
        ("time store", test_time_store),
        ("median stream", test_median_stream),
        ("scheduler", test_scheduler),
        ("specific beats generic", test_specific_beats_generic),
        ("unknown", test_unknown),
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
      "Lowercase the description first, then test keywords in order from most specific to most generic.",
      "The specific phrases win: 'rate limit' beats 'cache', 'shorten' beats everything it appears with, 'median' needs 'stream' or 'live' beside it.",
      "Minimal fix: check url-shortener, rate-limiter, median-stream, time-store and scheduler before the generic 'cache' check, and return 'unknown' at the end.",
    ],
  },
  bugHunt: {
    title: "The classifier that checks the generic word first",
    prompt: `This design classifier checks for "cache" before checking for rate limiting, so a problem about limiting cache reads is classified as a cache instead of a rate limiter. The tests below pin down the behaviour. Find the bug and fix it — the check order is wrong.`,
    starter: String.raw`def design_for(problem):
    p = problem.lower()
    if "evict" in p or "least recently used" in p or "cache" in p:
        return "cache"
    if "shorten" in p or "short url" in p or "short link" in p:
        return "url-shortener"
    if "rate limit" in p or "throttl" in p or "flood" in p:
        return "rate-limiter"
    if "median" in p and ("stream" in p or "live" in p):
        return "median-stream"
    if "as of" in p or "at time" in p or "history" in p:
        return "time-store"
    if "cooldown" in p or "tasks" in p:
        return "scheduler"
    return "unknown"
`,
    solution: String.raw`def design_for(problem):
    p = problem.lower()
    if "shorten" in p or "short url" in p or "short link" in p:
        return "url-shortener"
    if "rate limit" in p or "throttl" in p or "flood" in p:
        return "rate-limiter"
    if "median" in p and ("stream" in p or "live" in p):
        return "median-stream"
    if "as of" in p or "at time" in p or "history" in p:
        return "time-store"
    if "cooldown" in p or "tasks" in p:
        return "scheduler"
    if "evict" in p or "least recently used" in p or "cache" in p:
        return "cache"
    return "unknown"
`,
    tests: String.raw`def test_specific_beats_generic():
    assert design_for("rate limit the cache reads per user") == "rate-limiter"


def test_cache_still_works():
    assert design_for("design a cache that evicts the least recently used item") == "cache"


def test_rate_limiter():
    assert design_for("throttle login attempts") == "rate-limiter"


def _run_tests():
    tests = [
        ("specific beats generic", test_specific_beats_generic),
        ("cache still works", test_cache_still_works),
        ("rate limiter", test_rate_limiter),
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
      "Trace design_for(\"rate limit the cache reads per user\"): which check fires first, and is it the right structure?",
      "The word 'cache' appears in the description, but it is not the requirement — the requirement is the limiting. Generic keywords must be checked last.",
      "Minimal fix: move the cache check after the rate-limiter, url-shortener, median-stream, time-store and scheduler checks.",
    ],
  },
  quiz: [
    {
      question: "\"Stop one client from flooding the API\" calls for which structure?",
      options: ["LRU cache", "Token-bucket rate limiter", "Fenwick tree", "Two heaps"],
      answer: 1,
      explain: "Flooding is a rate problem: a token bucket caps the client at a refill rate while allowing bounded bursts.",
    },
    {
      question: "What is the first step of a good design answer?",
      options: [
        "Draw the system diagram",
        "Clarify the reads, writes, scale and what must be fast",
        "Pick a database",
        "Name the programming language",
      ],
      answer: 1,
      explain: "Clarifying the workload decides the structure. Drawing boxes first is the classic failure — the structure is the answer, the boxes are packaging.",
    },
    {
      question: "\"What was the price as of last Tuesday?\" calls for which structure?",
      options: ["URL shortener", "Time-based key-value store", "Task scheduler", "KMP search"],
      answer: 1,
      explain: "A value at a time is a time-based store: per-key timestamped history with bisect to find the latest value at or before T.",
    },
    {
      question: "In the design classifier, why must the 'cache' check come last?",
      options: [
        "Because caches are slow",
        "Because 'cache' is a generic word that appears inside more specific problems, like rate-limiting cache reads",
        "Because the classifier is case-sensitive",
        "Because caches are never the answer",
      ],
      answer: 1,
      explain: "Generic keywords match too broadly. Specific requirements (rate limit, shorten, median of a stream) must be checked first, or they get shadowed.",
    },
    {
      question: "What is the invariant behind the two-heap median?",
      options: [
        "Both heaps hold the same number of elements",
        "Every element of the small heap is at most every element of the large heap",
        "The small heap is always bigger",
        "The median is always in the large heap",
      ],
      answer: 1,
      explain: "The ordering invariant is what makes the median readable from the two tops. Size balance alone cannot keep the halves ordered.",
    },
  ],
};
