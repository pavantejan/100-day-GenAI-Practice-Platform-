import type { DayContent } from "../types";

/**
 * Interview Day 77 — Review and phase exam (Phase 4).
 * Exam day: 2 short sections, a 5-question quiz, no challenge or bug hunt.
 */
export const iday77: DayContent = {
  day: 77,
  phase: 4,
  kind: "exam",
  title: "Review and phase exam",
  concept: "Timed, no AI help",
  minutes: 80,
  sections: [
    {
      heading: "Phase 4 recap: the ideas that matter most",
      text: `This phase was about designing data structures and the advanced patterns behind them. Five ideas carry the whole phase.

First, the design structures: an LRU cache is a hash map plus recency order, evicting from the least recently used end; a time-based store is per-key history plus binary search, with bisect_right so exact timestamps match; a token bucket refills lazily from elapsed time and caps at capacity; a URL shortener is a counter in base 62 with two maps; a streaming median is two heaps with the ordering invariant, not just the size balance.

Second, the string algorithm: KMP never re-reads a text character, because a mismatch falls back through the prefix table with pi[j - 1] instead of resetting to zero.

Third, the constrained graph algorithms: Bellman-Ford in k + 1 rounds, each reading from a snapshot, enforces a stop limit that Dijkstra cannot; Kruskal builds a minimum spanning tree by sorting edges and skipping cycles with union-find.

Fourth, the range structure: a Fenwick tree makes updates and prefix sums O(log n) with 1-based indexing and i & -i walks, and updates must add the delta, never the raw value.

Fifth, the randomised and concurrent tools: weighted picks are prefix sums plus binary search with a fixed seed for testing, and a lock only protects shared state when every thread shares the same lock — the GIL does not make read-add-write atomic.`,
      examples: [],
    },
    {
      heading: "How the exam works",
      text: `This is a timed exam: 80 minutes, no AI help, no notes beyond what you can recall. Work through the five questions below, then rate yourself honestly — the phase gate is 80%, which means at least 4 out of 5 correct.

A pass means you can name the structure for a design prompt, state its invariant, and write its core operation from memory. A miss on any question points at the day to revisit: the LRU eviction end, the bisect direction, the refill formula, the KMP fallback, the Bellman-Ford snapshot, the Fenwick delta, or the shared lock. Revisit that day, re-run its bug hunt, and retake the exam tomorrow — a failed gate is a remediation day, not a restart.`,
      examples: [],
    },
  ],
  quiz: [
    {
      question: "Which of these is the correct invariant for the two-heap median?",
      options: [
        "The small heap always holds more elements than the large heap",
        "Every element of the small heap is at most every element of the large heap",
        "The large heap holds the smallest elements",
        "Both heaps hold the same elements",
      ],
      answer: 1,
      explain: "The ordering invariant is what makes the median readable from the two heap tops. Size balance alone lets a large number sit in the small heap and corrupt the median.",
    },
    {
      question: "A token bucket with capacity 5 refilling at 1 token per second has been idle for an hour. How many requests can a client fire at once?",
      options: ["5", "60", "3600", "Unlimited"],
      answer: 0,
      explain: "The refill is capped at capacity. An hour of idling refills the bucket to 5, never beyond it — that is what stops an idle client from stockpiling a flood.",
    },
    {
      question: "In KMP, a mismatch after a partial match does what?",
      options: [
        "Resets the needle pointer to 0",
        "Moves the text pointer back to the start of the match",
        "Falls back with j = pi[j - 1], keeping the longest prefix that still fits",
        "Restarts the whole search",
      ],
      answer: 2,
      explain: "The prefix table exists so a mismatch shortens the partial match instead of erasing it. Resetting to 0 throws away work and misses overlapping matches.",
    },
    {
      question: "Cheapest flights with k = 1 stop: how many Bellman-Ford rounds, and what must each round read from?",
      options: [
        "1 round, reading the live distances",
        "2 rounds, each reading a snapshot of the previous round",
        "Until convergence, reading the live distances",
        "k rounds, each reading a snapshot",
      ],
      answer: 1,
      explain: "k stops means k + 1 edges, so 2 rounds. Each round must read a snapshot — in-place updates would let one round chain several edges and break the stop limit.",
    },
    {
      question: "A Fenwick tree update adds the delta (new value minus old value) instead of the new value. Why?",
      options: [
        "The delta is always smaller",
        "The tree already contains the old value, so adding the new value would count it twice",
        "The tree cannot store the new value directly",
        "To keep the tree balanced",
      ],
      answer: 1,
      explain: "The tree stores sums that include the old value. Only the change belongs in the update; adding the raw value double-counts and inflates every later sum.",
    },
  ],
};
