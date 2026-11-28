import type { DayContent } from "./types";

/** Day 26 — Metadata filtering and access control. Verified with scripts/verify-content.mjs. */
export const day26: DayContent = {
  day: 26,
  phase: 2,
  kind: "content",
  title: "Metadata filtering and access control",
  concept: "Filtered search with per-role document visibility",
  minutes: 80,
  sections: [
    {
      heading: "Search must not leak what a user may not see",
      text: `A RAG system that returns any matching chunk, regardless of who asked, is a data leak waiting to happen. An employee asking about "salary bands" must not receive the HR-only policy document; a customer must not receive another customer's order details.

The fix is metadata filtering applied before the answer is built — and ideally before ranking, so restricted documents never enter the candidate set at all. Filtering after ranking is not enough: a restricted document can still push a legitimate one out of the top-k.

Every document carries metadata at index time: who owns it, which roles may read it, which department it belongs to, when it expires. Retrieval filters on that metadata first, then ranks what remains.`,
      examples: [
        {
          title: "Filter before ranking",
          code: String.raw`docs = [
    {"id": 1, "role": "all", "text": "public holiday list"},
    {"id": 2, "role": "hr", "text": "salary bands 2026"},
    {"id": 3, "role": "all", "text": "office wifi password"},
]
visible = [d for d in docs if d["role"] in ("all", "eng")]
print([d["id"] for d in visible])`,
          expectedOutput: "[1, 3]",
        },
        {
          title: "A filter is a dict match",
          code: String.raw`doc = {"dept": "eng", "region": "in", "level": "public"}
filters = {"dept": "eng", "level": "public"}
print(all(doc[k] == v for k, v in filters.items()))`,
          expectedOutput: "True",
        },
      ],
    },
    {
      heading: "Per-role visibility, done right",
      text: `The rule is simple to state and easy to get wrong: a document is visible to a user when the user's role is in the document's allowed-roles list, or the document is marked public.

Three rules keep it safe. First, filter at retrieval time, in the same call as the search — never rely on the LLM to withhold something it has already seen in context. Second, default to deny: a document with no visibility metadata is invisible to everyone until someone classifies it. Third, test with a low-privilege user: the test suite should assert that a restricted document never appears in that user's results, whatever the query.

> Why it matters in production: access control is a security boundary, not a prompt instruction. If the restricted chunk is in the context window, the model has already seen it — and no system prompt reliably stops it from repeating it.`,
      examples: [
        {
          title: "Default deny",
          code: String.raw`def visible(doc, role):
    allowed = doc.get("roles", [])
    return "all" in allowed or role in allowed

print(visible({"roles": ["hr"]}, "eng"))
print(visible({"roles": ["all"]}, "eng"))
print(visible({}, "eng"))`,
          expectedOutput: "False\nTrue\nFalse",
        },
      ],
    },
    {
      heading: "Filters also improve relevance",
      text: `The same machinery serves relevance: filter by department, product, date range or language before ranking, and the retriever stops wasting top-k slots on documents that could never be the answer. A query about the 2026 refund policy should not compete with the 2023 version.

Combine filters with AND: every condition must hold. An OR filter ("dept is eng OR level is public") quietly re-admits documents the other filter was meant to exclude — the classic access-control bug, and the one in today's bug hunt.`,
      examples: [
        {
          title: "AND narrows, OR widens",
          code: String.raw`docs = [
    {"dept": "eng", "level": "private"},
    {"dept": "hr", "level": "public"},
    {"dept": "eng", "level": "public"},
]
both = [d for d in docs if d["dept"] == "eng" and d["level"] == "public"]
either = [d for d in docs if d["dept"] == "eng" or d["level"] == "public"]
print("AND:", len(both), "OR:", len(either))`,
          expectedOutput: "AND: 1 OR: 3",
        },
      ],
    },
  ],
  challenge: {
    title: "Filtered search with per-role visibility",
    prompt: `Implement \`matches_filters\`, \`visible_to\` and \`filtered_search\`. \`matches_filters(doc, filters)\` is True only when every filter key matches the document's metadata (AND). \`visible_to(doc, role)\` is True when "all" is in the doc's roles or the role is listed; a doc with no roles is visible to nobody. \`filtered_search\` returns the top_k visible, filter-matching doc ids ranked by the given scores dict (best score first).`,
    starter: String.raw`def matches_filters(doc, filters):
    """True when every key in filters equals doc["meta"][key].
    An empty filters dict matches everything."""
    raise NotImplementedError("matches_filters is not implemented yet")


def visible_to(doc, role):
    """True when "all" is in doc["roles"] or role is in
    doc["roles"]. A doc with no roles is visible to nobody."""
    raise NotImplementedError("visible_to is not implemented yet")


def filtered_search(docs, scores, role, filters, top_k=3):
    """docs is a list of doc dicts with "id", "roles", "meta".
    scores maps doc id -> retrieval score. Return the top_k
    visible, filter-matching ids, best score first."""
    raise NotImplementedError("filtered_search is not implemented yet")
`,
    solution: String.raw`def matches_filters(doc, filters):
    """True when every key in filters equals doc["meta"][key].
    An empty filters dict matches everything."""
    meta = doc.get("meta", {})
    for key, value in filters.items():
        if meta.get(key) != value:
            return False
    return True


def visible_to(doc, role):
    """True when "all" is in doc["roles"] or role is in
    doc["roles"]. A doc with no roles is visible to nobody."""
    roles = doc.get("roles", [])
    return "all" in roles or role in roles


def filtered_search(docs, scores, role, filters, top_k=3):
    """docs is a list of doc dicts with "id", "roles", "meta".
    scores maps doc id -> retrieval score. Return the top_k
    visible, filter-matching ids, best score first."""
    kept = [d for d in docs if visible_to(d, role) and matches_filters(d, filters)]
    kept.sort(key=lambda d: (-scores.get(d["id"], 0.0), d["id"]))
    return [d["id"] for d in kept[:top_k]]
`,
    tests: String.raw`DOCS = [
    {"id": 1, "roles": ["all"], "meta": {"dept": "eng", "year": 2026}},
    {"id": 2, "roles": ["hr"], "meta": {"dept": "hr", "year": 2026}},
    {"id": 3, "roles": ["all"], "meta": {"dept": "eng", "year": 2023}},
    {"id": 4, "roles": [], "meta": {"dept": "eng", "year": 2026}},
]
SCORES = {1: 0.9, 2: 0.99, 3: 0.8, 4: 0.95}


def test_matches_filters():
    assert matches_filters(DOCS[0], {"dept": "eng"}) is True
    assert matches_filters(DOCS[0], {"dept": "eng", "year": 2026}) is True
    assert matches_filters(DOCS[0], {"dept": "hr"}) is False
    assert matches_filters(DOCS[0], {}) is True


def test_visible_to():
    assert visible_to(DOCS[0], "eng") is True
    assert visible_to(DOCS[1], "eng") is False
    assert visible_to(DOCS[1], "hr") is True
    assert visible_to(DOCS[3], "eng") is False


def test_filtered_search():
    assert filtered_search(DOCS, SCORES, "eng", {}, top_k=3) == [1, 3]
    assert filtered_search(DOCS, SCORES, "eng", {"year": 2026}, top_k=3) == [1]
    assert filtered_search(DOCS, SCORES, "hr", {}, top_k=3) == [2, 1, 3]
    assert 2 not in filtered_search(DOCS, SCORES, "eng", {}, top_k=10)
    assert 4 not in filtered_search(DOCS, SCORES, "eng", {}, top_k=10)

def _run_tests():
    tests = [
        ("metadata filters use AND", test_matches_filters),
        ("role visibility", test_visible_to),
        ("filtered search hides restricted docs", test_filtered_search),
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
      "matches_filters loops over the filter items and returns False on the first mismatch; if none mismatch, it is True.",
      "visible_to checks 'all' in roles first, then the user's role; a missing roles list means nobody may see it.",
      "Minimal fix: filtered_search keeps only docs that pass both checks, then sorts by score descending, id ascending.",
    ],
  },
  bugHunt: {
    title: "The filter that lets everyone in",
    prompt: `An engineer can see HR-only documents in search results. The filter below is the suspect: it passes its own unit test for a single filter, and fails the moment two filters combine. Find the bug and fix it.`,
    starter: String.raw`def matches_filters(doc, filters):
    meta = doc.get("meta", {})
    for key, value in filters.items():
        if meta.get(key) == value:
            return True
    return False


def visible_to(doc, role):
    roles = doc.get("roles", [])
    return "all" in roles or role in roles
`,
    solution: String.raw`def matches_filters(doc, filters):
    meta = doc.get("meta", {})
    for key, value in filters.items():
        if meta.get(key) != value:
            return False
    return True


def visible_to(doc, role):
    roles = doc.get("roles", [])
    return "all" in roles or role in roles
`,
    tests: String.raw`DOC = {"id": 1, "roles": ["all"], "meta": {"dept": "eng", "year": 2023}}


def test_two_filters_both_must_match():
    assert matches_filters(DOC, {"dept": "eng", "year": 2026}) is False


def test_matching_filters_pass():
    assert matches_filters(DOC, {"dept": "eng", "year": 2023}) is True


def test_single_filter_still_works():
    assert matches_filters(DOC, {"dept": "hr"}) is False
    assert matches_filters(DOC, {"dept": "eng"}) is True


def test_empty_filters_match():
    assert matches_filters(DOC, {}) is True

def _run_tests():
    tests = [
        ("two filters must both match", test_two_filters_both_must_match),
        ("matching filters pass", test_matching_filters_pass),
        ("single filter still works", test_single_filter_still_works),
        ("empty filters match", test_empty_filters_match),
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
      "One matching filter is enough for the buggy version to return True. What should two filters require?",
      "The loop returns True on the first match \u2014 that is OR logic, not AND.",
      "Minimal fix: return False on the first mismatch, and True only after the loop finishes.",
    ],
  },
  quiz: [
    {
      question: "When must access-control filtering happen?",
      options: [
        "After the LLM writes the answer",
        "Before ranking, so restricted documents never enter the candidate set",
        "Only for HR documents",
        "At index time only",
      ],
      answer: 1,
      explain: "Filtering after ranking lets a restricted document push a legitimate one out of the top-k.",
    },
    {
      question: "A document has no visibility metadata. What should happen?",
      options: [
        "Treat it as public",
        "Default to deny \u2014 it is visible to nobody until classified",
        "Show it to admins only",
        "Index it without metadata",
      ],
      answer: 1,
      explain: "Unclassified documents must not leak by default.",
    },
    {
      question: "Why can't you rely on the LLM to withhold restricted content?",
      options: [
        "The LLM is too slow",
        "If the chunk is in the context window, the model has already seen it \u2014 no prompt reliably stops it repeating it",
        "The LLM cannot read metadata",
        "Prompts are too expensive",
      ],
      answer: 1,
      explain: "Access control is a security boundary at retrieval time, not a prompt instruction.",
    },
    {
      question: "Filters combine with AND. What does an OR filter do wrong?",
      options: [
        "It is slower",
        "It quietly re-admits documents another filter was meant to exclude",
        "It returns too few results",
        "It breaks ranking",
      ],
      answer: 1,
      explain: "OR widens the result set; a document matching any one condition passes.",
    },
    {
      question: "A query about the 2026 policy returns the 2023 version. What helps?",
      options: [
        "A bigger model",
        "A metadata filter on year before ranking",
        "More chunks",
        "A reranker only",
      ],
      answer: 1,
      explain: "Filtering by year removes stale versions from the candidate set entirely.",
    },
  ],
};
