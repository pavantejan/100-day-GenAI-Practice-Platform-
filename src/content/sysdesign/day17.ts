import type { DayContent } from "../types";

/**
 * Day 17 — Review and phase exam.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday17: DayContent = {
  day: 17,
  phase: 1,
  kind: "exam",
  title: "Review and phase exam",
  concept: "Timed, no AI help",
  minutes: 80,
  sections: [
    {
      heading: "Phase 1 recap: the four ideas that matter most",
      text: `Sixteen days, four ideas that everything else hangs on:

1. **The request path is layers.** DNS resolves, TCP connects, TLS encrypts, HTTP asks. Each layer fails differently, and the layer tells you where to look. Caching at every layer — DNS TTL, keep-alive, the CDN — is what makes the path fast.
2. **Every scaling answer is a trade-off.** Load balancing spreads work, caching trades freshness for speed, queues decouple producers from consumers, rate limiting protects the system from its greediest client. None of them is free; each one buys something with something else.
3. **The numbers decide.** Latency hierarchies, percentiles over averages, Little's law, back-of-the-envelope arithmetic. A design argued from numbers survives; a design argued from vibes does not.
4. **IDs, search and real-time are the primitives.** Snowflake ids, inverted indexes, polling versus SSE versus WebSockets. These are the building blocks every later phase assembles into full systems.

If you can explain each of those in two sentences and write the LRU cache, the token bucket and the URL shortener's core from memory, you are ready for the exam.`,
      examples: [
        {
          title: "The phase in four lines",
          code: String.raw`print("layers: DNS, TCP, TLS, HTTP")
print("trade-offs: balance, cache, queue, limit")
print("numbers: latency, percentiles, Little's law")
print("primitives: ids, search, real-time")`,
          expectedOutput: "layers: DNS, TCP, TLS, HTTP\ntrade-offs: balance, cache, queue, limit\nnumbers: latency, percentiles, Little's law\nprimitives: ids, search, real-time",
        },
      ],
    },
    {
      heading: "How the exam works",
      text: `This is a timed exam: 80 minutes, no AI help, no notes beyond what you can recall. The questions below sample the phase's main themes — the request lifecycle, load balancing, caching, rate limiting, and estimation — one question per theme.

A pass is 4 out of 5. That is the bar because the phase gate is real: exam at 80% or above plus a working capstone. If you score below 4, do not move on and hope it fixes itself — go back to the day that covers the question you missed, redo its challenge and bug hunt, and retake the exam. The buffer day exists for exactly this.

Close the AI tools, set a timer for 80 minutes, and answer from what you know. The exam measures what stuck, and what stuck is what you can use on Monday.`,
      examples: [
      ],
    },
  ],
  quiz: [
    {
      question: "A fresh https request with nothing cached costs 5 round trips. Which step disappears first when the user makes a second request?",
      options: [
        "DNS",
        "The HTTP request",
        "The TCP handshake, when keep-alive reuses the connection",
        "TLS",
      ],
      answer: 2,
      explain: "Keep-alive reuses the connection, so the second request skips DNS, TCP and TLS and costs one round trip.",
    },
    {
      question: "All requests cost the same except a few that are 100x slower. Which load-balancing algorithm copes best?",
      options: [
        "Round-robin",
        "Least-connections \u2014 it watches live load, not request count",
        "Weighted round-robin",
        "Random",
      ],
      answer: 1,
      explain: "Round-robin is fair in count only; least-connections sees the slow requests still in flight and routes around them.",
    },
    {
      question: "A hot key expires and a thousand requests hit the database at once. What is this called, and what fixes it?",
      options: [
        "A cache miss; a bigger cache",
        "A cache stampede; single-flight so one request fetches while the others wait",
        "A thundering herd; more servers",
        "Eviction; a longer TTL",
      ],
      answer: 1,
      explain: "The stampede is simultaneous misses on an expired hot key; request coalescing makes one fetch serve them all.",
    },
    {
      question: "A token bucket has capacity 10 and refills at 2 per second. After being idle for a minute, how many requests can a client make at once?",
      options: [
        "2",
        "10 \u2014 the bucket is full, so the burst is the capacity",
        "60",
        "120",
      ],
      answer: 1,
      explain: "Idle time fills the bucket to capacity; the burst is bounded by capacity, and the sustained rate after that is the refill rate.",
    },
    {
      question: "You need to serve 1001 QPS at 100 QPS per server. How many servers?",
      options: [
        "10",
        "11 \u2014 server counts round up",
        "1001",
        "100",
      ],
      answer: 1,
      explain: "1001 / 100 = 10.01, and a fraction of a server is a whole server: 11.",
    },
  ],
};
