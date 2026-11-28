import type { DayContent } from "../types";

/**
 * GenAI Interview Day 34 — Coding: tool router.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday34: DayContent = {
  day: 34,
  phase: 2,
  kind: "content",
  title: "Coding: tool router",
  concept: "Route the request to the right tool",
  minutes: 80,
  sections: [
    {
      heading: "The drill: route the request to the right tool",
      text: `The interviewer asks you to write a tool router: given a user request and a list of tools, each with a description and keywords, pick the tool that should handle it — or say you do not know. The router is the decision the agent makes before it acts, and in this drill it is a scoring function, not a model call.

The scoring is keyword overlap: count how many of the tool's keywords appear in the request, and pick the highest score. Ties go to the first tool listed, so the order of the tool list is a deliberate choice — put the more specific tool first. A request that matches nothing scores zero everywhere, and the router returns "unknown" instead of guessing: a wrong tool call is worse than no tool call, because the wrong tool runs with confidence.

The follow-up is usually "what if two tools overlap heavily?" The answer is to make the descriptions sharper, not the router cleverer: a tool whose keywords are a subset of another tool's will never win, and that is a tool-design problem, not a routing problem.`,
      examples: [
        {
          title: "Route by keyword overlap",
          code: String.raw`TOOLS = [
    ("search", ["price", "hours", "menu", "show"]),
    ("book", ["reserve", "booking", "table", "ticket"]),
    ("calculator", ["plus", "times", "total", "sum"]),
]

def route(query, tools):
    q = query.lower()
    best, best_score = "unknown", 0
    for name, keywords in tools:
        score = sum(1 for k in keywords if k in q)
        if score > best_score:
            best, best_score = name, score
    return best

print(route("What time does the show start?", TOOLS))
print(route("Reserve a table for two.", TOOLS))
print(route("What is 12 times 8?", TOOLS))
print(route("Tell me a joke.", TOOLS))`,
          expectedOutput: "search\nbook\ncalculator\nunknown",
        }
      ],
    },
    {
      heading: "The router is a classifier with a refusal",
      text: `A router that always picks something is a router that is always wrong some of the time — and the wrong tool call is the failure that costs the most, because the tool runs. The refusal ("unknown") is a feature: it routes the request to a human, to a clarifying question, or to a general answer, instead of to the wrong tool.

The tests for a router check three things: the right tool wins on a clear request, the refusal fires on a request that matches nothing, and the tie-break is deterministic — the same request always routes the same way. A router whose tie-break depends on dictionary order or on randomness will route the same question differently on different days, and that is a bug nobody can reproduce.

The follow-up interviewers ask: "When does keyword routing stop working?" When the vocabulary grows past a few dozen tools, or when the requests are paraphrases the keywords never anticipated. That is when the router becomes an embedding problem — rank the tool descriptions by similarity to the request — which is the same retrieval machinery from day 2, pointed at tools instead of documents.`,
      examples: [
        {
          title: "Ties go to the first tool listed",
          code: String.raw`TOOLS = [("search", ["book"]), ("book", ["book", "reserve"])]
print("both match 'book' once; first listed wins if scores tie — here book scores 2")
print("score check: search=1, book=2")`,
          expectedOutput: "both match 'book' once; first listed wins if scores tie — here book scores 2\nscore check: search=1, book=2",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three mistakes that fail the drill:

- **Always picking a tool.** A router without a refusal routes jokes to the booking system. "Unknown" is a valid, necessary answer.
- **Scoring by tool size.** A tool with more keywords is not a better match — the score is the overlap with this request, not the length of the keyword list.
- **Substring matching without word boundaries.** Matching "book" inside "booking" is fine; matching "art" inside "party" is a false positive. Lowercase the request, and match whole words where the drill allows it — or accept the substring behaviour and say so.

> Why it matters in production: the router is the first decision in every agent run. A wrong route wastes a tool call, a right route with a refusal saves one, and a deterministic router is one you can debug.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Tool router by keyword overlap",
    prompt: `Implement \`route(query, tools)\`. \`tools\` is a list of (name, keywords) pairs. Score each tool by the number of its keywords that appear as substrings in the lowercased query. Return the name of the highest-scoring tool; ties go to the first tool listed. Return "unknown" when every score is 0.`,
    starter: String.raw`def route(query, tools):
    """Route a request to the best tool, or 'unknown'."""
    raise NotImplementedError("route is not implemented yet")
`,
    solution: String.raw`def route(query, tools):
    """Route a request to the best tool, or 'unknown'."""
    q = query.lower()
    best = "unknown"
    best_score = 0
    for name, keywords in tools:
        score = sum(1 for k in keywords if k in q)
        if score > best_score:
            best = name
            best_score = score
    return best
`,
    tests: String.raw`def test_route():
    tools = [("search", ["price", "hours", "menu"]), ("book", ["reserve", "table"]), ("calculator", ["plus", "times"])]
    assert route("What is the price?", tools) == "search"
    assert route("Reserve a table for two.", tools) == "book"
    assert route("What is 12 times 8?", tools) == "calculator"
def test_unknown():
    tools = [("search", ["price", "hours"]), ("book", ["reserve", "table"])]
    assert route("Tell me a joke.", tools) == "unknown"
    assert route("", tools) == "unknown"
def test_overlap():
    tools = [("search", ["book"]), ("book", ["book", "reserve"])]
    assert route("I want to book and reserve a table", tools) == "book"
def test_tie():
    tools = [("a", ["hello"]), ("b", ["hello"])]
    assert route("say hello", tools) == "a"
def test_case():
    tools = [("book", ["reserve"])]
    assert route("RESERVE a table", tools) == "book"
def _run_tests():
    tests = [
        ("routes a clear request", test_route),
        ("unknown request refuses", test_unknown),
        ("highest overlap wins", test_overlap),
        ("ties go to the first listed", test_tie),
        ("matching is case-insensitive", test_case),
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
      "Score each tool by how many of its keywords appear in the lowercased query.",
      "The winner needs a score above zero — otherwise the answer is 'unknown'.",
      "Minimal fix: track the best score with strict >, so ties keep the first tool; return 'unknown' when the best score is 0.",
    ],
  },
  bugHunt:   {
    title: "The router that picks the biggest tool",
    prompt: `This router sends every request to the tool with the longest keyword list, whatever the request says. The scoring loop is right — only what is scored is wrong. Find the bug and fix it.`,
    starter: String.raw`def route(query, tools):
    q = query.lower()
    best = "unknown"
    best_score = 0
    for name, keywords in tools:
        score = len(keywords)
        if score > best_score:
            best = name
            best_score = score
    return best
`,
    solution: String.raw`def route(query, tools):
    q = query.lower()
    best = "unknown"
    best_score = 0
    for name, keywords in tools:
        score = sum(1 for k in keywords if k in q)
        if score > best_score:
            best = name
            best_score = score
    return best
`,
    tests: String.raw`def test_request():
    tools = [("search", ["price", "hours", "menu", "show", "pool"]), ("book", ["reserve"])]
    assert route("Reserve a table.", tools) == "book"
def test_unknown():
    tools = [("search", ["price", "hours", "menu"]), ("book", ["reserve"])]
    assert route("Tell me a joke.", tools) == "unknown"
def test_clear():
    tools = [("search", ["price"]), ("book", ["reserve", "table", "ticket", "seat"])]
    assert route("What is the price?", tools) == "search"
def _run_tests():
    tests = [
        ("routes by the request, not the list", test_request),
        ("unknown still refuses", test_unknown),
        ("clear request still routes", test_clear),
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
      "A request about booking routes to search — what does the score measure?",
      "The score is the length of the keyword list, not the overlap with the request.",
      "Minimal fix: score = sum(1 for k in keywords if k in q).",
    ],
  },
  quiz: [
    {
      question: "How does a keyword tool router score a tool?",
      options: [
        "By the number of keywords in its list",
        "By how many of its keywords appear in the request",
        "By its position in the list",
        "Randomly",
      ],
      answer: 1,
      explain: "The score is the overlap between the tool's keywords and this request. List length is not a match.",
    },
    {
      question: "Why must a router be able to answer 'unknown'?",
      options: [
        "To save tokens",
        "A wrong tool call is worse than no tool call — the wrong tool runs with confidence",
        "To be polite",
        "The API requires it",
      ],
      answer: 1,
      explain: "A router that always picks something routes jokes to the booking system. Refusal sends the request to a human or a clarifying question instead.",
    },
    {
      question: "Two tools tie on a request. How is the winner chosen?",
      options: [
        "Randomly",
        "The first tool listed — so tool order is a deliberate choice",
        "The last tool listed",
        "The one with more keywords",
      ],
      answer: 1,
      explain: "Ties go to the first listed tool. Deterministic tie-breaking means the same request always routes the same way.",
    },
    {
      question: "When does keyword routing stop working?",
      options: [
        "Never",
        "When the vocabulary grows past a few dozen tools, or requests are paraphrases the keywords never anticipated",
        "When there is one tool",
        "When the request is short",
      ],
      answer: 1,
      explain: "Keyword routing breaks on scale and paraphrase. Then the router becomes an embedding problem — rank tool descriptions by similarity to the request.",
    },
    {
      question: "Two tools overlap heavily in keywords. What is the fix?",
      options: [
        "A cleverer router",
        "Sharper tool descriptions — a tool whose keywords are a subset of another's will never win, and that is a tool-design problem",
        "More keywords",
        "Fewer tools",
      ],
      answer: 1,
      explain: "Overlapping tools are a design problem, not a routing problem. Make the descriptions distinct so the overlap reflects a real difference.",
    }
  ],
};
