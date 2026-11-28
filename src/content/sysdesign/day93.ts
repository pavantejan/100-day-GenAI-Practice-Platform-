import type { DayContent } from "../types";

/**
 * System Design Day 93 — Design a search autocomplete.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday93: DayContent = {
  day: 93,
  phase: 5,
  kind: "content",
  title: "Design a search autocomplete",
  concept: "Prefix index, ranking, freshness",
  minutes: 80,
  sections: [
    {
      heading: "Start with the numbers, not the boxes",
      text: `Autocomplete is a latency problem disguised as a search problem. A user types a letter and expects suggestions in under 100 milliseconds — before they finish the word, let alone press enter. The system is a prefix index with a ranking on top, and the numbers decide how big the index is and how fresh it must be.

State the numbers first: queries a second, distinct prefixes, and the freshness requirement. A million queries a day is about 12 a second, but every keystroke is a query, so the real rate is several times the search rate — and each one must answer from memory, never from disk.

The freshness question is what makes the design interesting: a breaking-news query must appear in suggestions within minutes, while a ten-year-old query can live in a static index forever.`,
      examples: [
        {
          title: "Keystrokes multiply the query rate",
          code: String.raw`searches_per_day = 1_000_000
keystrokes_per_search = 5
print("autocomplete requests per day:", searches_per_day * keystrokes_per_search)
print("requests per second:", searches_per_day * keystrokes_per_search // 86400)`,
          expectedOutput: "autocomplete requests per day: 5000000\nrequests per second: 57",
        },
        {
          title: "The latency budget",
          code: String.raw`budget_ms = 100
print("budget per keystroke:", budget_ms, "ms")
print("disk reads allowed:", 0)`,
          expectedOutput: "budget per keystroke: 100 ms\ndisk reads allowed: 0",
        },
      ],
    },
    {
      heading: "The API and the prefix index",
      text: `The API is one call: given a prefix, return the top suggestions. Behind it is a trie — a tree where each node is a character and each path from the root is a prefix. Walking the trie for a prefix gives every completion of it, and each node stores the top few completions by score, so the answer is a lookup, not a search.

Ranking is frequency plus freshness. A query's score is how often it was searched, decayed by age, with a boost for recent spikes — the shape that surfaces both the perennial query and the breaking one. Personalisation is a second layer: the user's own past queries rank first for them, because the best suggestion for you is usually the thing you searched yesterday.

Matching is case-insensitive and usually prefix-only at the top level; fuzzy matching — fixing a typo mid-word — is a second system and a cost the interview should name before adding.`,
      examples: [
        {
          title: "Prefix matching is case-insensitive",
          code: String.raw`terms = ["Apple", "application", "Apricot", "banana"]
prefix = "app"
matches = [t for t in terms if t.lower().startswith(prefix.lower())]
print(matches)`,
          expectedOutput: "['Apple', 'application']",
        },
        {
          title: "Score: frequency with a freshness boost",
          code: String.raw`def score(freq, hours_old):
    return freq - hours_old

print(score(1000, 2))
print(score(100, 0))`,
          expectedOutput: "998\n100",
        },
      ],
    },
    {
      heading: "Scale, failure, and trade-offs",
      text: `The index is built offline and served from memory. A batch job rebuilds the trie from query logs every few minutes, and the serving nodes swap in the new index without downtime. Freshness is the rebuild interval: a five-minute rebuild means a new query surfaces in five minutes, and the interview answer should say that number out loud.

The hot prefixes are cached aggressively — the top thousand prefixes take most of the traffic, and a cache in front of the trie absorbs them. The long tail of rare prefixes is served from the trie itself, which is why the trie lives in memory on every serving node.

The failure mode to name is a poisoned suggestion: a trending query that is offensive, wrong, or a personal detail. Suggestions are content, not raw data — they pass through a blocklist and a review queue before they reach the index, and a bad suggestion is removed by deleting the term, not by patching the code.

> Why it matters in production: autocomplete is the fastest query a search system answers, and the cheapest to get wrong at scale. The index, the ranking, and the blocklist are the design; the trie is just the data structure that makes the latency possible.`,
      examples: [
        {
          title: "Rebuild interval is the freshness",
          code: String.raw`rebuild_minutes = 5
print("a new query appears within:", rebuild_minutes, "minutes")`,
          expectedOutput: "a new query appears within: 5 minutes",
        },
      ],
    },
  ],
  challenge: {
    title: "Suggest completions for a prefix",
    prompt: `Implement \`suggest(prefix, terms, limit=5)\`. \`terms\` is a list of (term, frequency) pairs. Return the terms that start with \`prefix\` (case-insensitive), sorted by frequency descending, ties by term alphabetically (case-insensitive), up to \`limit\` terms. Return the terms in their original casing.`,
    starter: String.raw`def suggest(prefix, terms, limit=5):
    """Top completions for a prefix. Case-insensitive match.
    Sort by frequency desc, ties alphabetically. At most
    limit terms, in original casing."""
    raise NotImplementedError("suggest is not implemented yet")
`,
    solution: String.raw`def suggest(prefix, terms, limit=5):
    """Top completions for a prefix. Case-insensitive match.
    Sort by frequency desc, ties alphabetically. At most
    limit terms, in original casing."""
    low = prefix.lower()
    matches = [(term, freq) for term, freq in terms if term.lower().startswith(low)]
    matches.sort(key=lambda tf: (-tf[1], tf[0].lower()))
    return [term for term, _ in matches[:limit]]
`,
    tests: String.raw`TERMS = [
    ("apple", 100), ("application", 80), ("Apricot", 60),
    ("banana", 200), ("app", 150), ("apply", 100),
]


def test_prefix_match():
    assert suggest("app", TERMS) == ["app", "apple", "apply", "application"]


def test_case_insensitive_prefix():
    assert suggest("APP", TERMS) == ["app", "apple", "apply", "application"]


def test_mixed_case_terms_match():
    assert suggest("apr", TERMS) == ["Apricot"]


def test_tie_breaks_alphabetically():
    assert suggest("app", TERMS)[1:3] == ["apple", "apply"]


def test_limit_applies():
    assert suggest("app", TERMS, limit=2) == ["app", "apple"]


def test_no_match():
    assert suggest("zzz", TERMS) == []


def _run_tests():
    tests = [
        ("prefix match", test_prefix_match),
        ("case insensitive prefix", test_case_insensitive_prefix),
        ("mixed case terms match", test_mixed_case_terms_match),
        ("tie breaks alphabetically", test_tie_breaks_alphabetically),
        ("limit applies", test_limit_applies),
        ("no match", test_no_match)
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
      "Lowercase both the prefix and the term before checking startswith.",
      "Sort by frequency descending and term alphabetically — a tuple key (-freq, term.lower()) does both.",
      "Minimal fix: filter with term.lower().startswith(prefix.lower()), sort by (-freq, term.lower()), slice to limit.",
    ],
  },
  bugHunt: {
    title: "The autocomplete that ignores capitalised terms",
    prompt: `Users report that typing a prefix never suggests terms that start with a capital letter — Apricot never appears for apr, though it is the most-searched term. The function below is the suspect — only the matching is wrong. Find the bug and fix it.`,
    starter: String.raw`def suggest(prefix, terms, limit=5):
    matches = [(term, freq) for term, freq in terms if term.startswith(prefix)]
    matches.sort(key=lambda tf: (-tf[1], tf[0].lower()))
    return [term for term, _ in matches[:limit]]
`,
    solution: String.raw`def suggest(prefix, terms, limit=5):
    low = prefix.lower()
    matches = [(term, freq) for term, freq in terms if term.lower().startswith(low)]
    matches.sort(key=lambda tf: (-tf[1], tf[0].lower()))
    return [term for term, _ in matches[:limit]]
`,
    tests: String.raw`def test_mixed_case_terms_match():
    terms = [("Apple", 100), ("application", 80), ("Apricot", 60)]
    assert suggest("apr", terms) == ["Apricot"]


def test_uppercase_prefix_matches():
    terms = [("Apple", 100), ("application", 80)]
    assert suggest("APP", terms) == ["Apple", "application"]


def test_lowercase_still_works():
    terms = [("apple", 100), ("application", 80)]
    assert suggest("app", terms) == ["apple", "application"]


def _run_tests():
    tests = [
        ("mixed case terms match", test_mixed_case_terms_match),
        ("uppercase prefix matches", test_uppercase_prefix_matches),
        ("lowercase still works", test_lowercase_still_works)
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
      "The bug only shows for terms with capital letters. What does startswith compare?",
      "A case-sensitive startswith misses Apricot for apr — the term and the prefix are compared exactly as typed.",
      "Minimal fix: compare term.lower().startswith(prefix.lower()).",
    ],
  },
  quiz: [
    {
      question: "Why must autocomplete answer from memory, never from disk?",
      options: [
        "Memory is cheaper",
        "The budget is under 100 ms per keystroke — a disk read per keystroke cannot meet it",
        "Disks are too small",
        "Memory is faster to code",
      ],
      answer: 1,
      explain: "Every keystroke is a query with a 100 ms budget. The trie lives in memory on the serving nodes for exactly that reason.",
    },
    {
      question: "What data structure answers a prefix query by lookup, not search?",
      options: [
        "A hash table",
        "A trie — each path from the root is a prefix, and each node stores its top completions",
        "A sorted list",
        "A queue",
      ],
      answer: 1,
      explain: "Walking the trie for a prefix gives every completion of it. The answer is a walk down a path, not a scan.",
    },
    {
      question: "A query spikes in the news. How does it surface in suggestions?",
      options: [
        "It does not — suggestions are static",
        "Frequency decayed by age, with a boost for recent spikes, rebuilt every few minutes",
        "It is added by hand",
        "It replaces the top suggestion immediately",
      ],
      answer: 1,
      explain: "Ranking is frequency plus freshness, and the index rebuild interval is the freshness number — five minutes here.",
    },
    {
      question: "Why do suggestions pass through a blocklist before reaching the index?",
      options: [
        "To save space",
        "Suggestions are content — a trending query can be offensive or personal, and it must be removable by deleting the term",
        "To speed up matching",
        "To rank better",
      ],
      answer: 1,
      explain: "A suggestion shown to millions is published content. The blocklist is the editorial control.",
    },
    {
      question: "Every keystroke is a query. What does that do to the request rate?",
      options: [
        "Nothing",
        "It multiplies the search rate severalfold — a million searches a day is five million autocomplete requests",
        "It halves it",
        "It only affects caching",
      ],
      answer: 1,
      explain: "The autocomplete rate is keystrokes times searches. The system is sized for that multiple, not for the search count.",
    },
  ],
};
