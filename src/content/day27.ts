import type { DayContent } from "./types";

/** Day 27 — Query transformation. Verified with scripts/verify-content.mjs. */
export const day27: DayContent = {
  day: 27,
  phase: 2,
  kind: "content",
  title: "Query transformation",
  concept: "Multi-query, HyDE and step-back",
  minutes: 80,
  sections: [
    {
      heading: "The user's query is rarely the best query",
      text: `Users write short, vague queries: "refund", "it broke", "how do I…". The retriever does its best with those words, and often misses — the answer uses different words ("money back", "return process") than the query.

Query transformation rewrites the query before retrieval. Three techniques cover most cases: multi-query (ask the same thing several ways and merge the results), HyDE (write a hypothetical answer, then search with that), and step-back (ask a broader question first, then use its answer as context).

None of these changes the user's intent. They give the retriever more surface to match against.`,
      examples: [
        {
          title: "One question, three phrasings",
          code: String.raw`query = "refund"
variants = ["refund", "how do I get my money back", "return process"]
print(len(variants), "queries from one")
print(variants[1])`,
          expectedOutput: "3 queries from one\nhow do I get my money back",
        },
        {
          title: "A vague query has many meanings",
          code: String.raw`query = "it broke"
print("Could mean: the product, the app, the link, the payment")`,
          expectedOutput: "Could mean: the product, the app, the link, the payment",
        },
      ],
    },
    {
      heading: "Multi-query, HyDE and step-back",
      text: `Multi-query expansion generates several paraphrases of the question and retrieves for each, then merges the rankings with RRF. It helps when the answer's wording is unpredictable. The cost is several retrieval calls per user query, so keep the variant count small (3-5).

HyDE — Hypothetical Document Embeddings — asks the LLM to write a plausible answer first, then embeds that answer and searches with it. The hypothetical answer is usually wrong in detail but right in vocabulary, and vocabulary is what retrieval matches on. It shines on short queries with specialised terms.

Step-back prompting asks a broader, more general question ("what is the refund policy?") and retrieves for that, then uses the broad context to answer the specific question. It helps when the specific question is too narrow for any chunk to match directly.

> Why it matters in production: transformation multiplies retrieval cost, so measure it. If multi-query does not move recall@5 on your golden set, you are paying for three searches to get the same five documents.`,
      examples: [
        {
          title: "HyDE searches with a fake answer",
          code: String.raw`hyde_doc = "To get a refund, submit a return request within 30 days of delivery."
print("hypothetical answer:", hyde_doc)
print("search uses this text, not the short query")`,
          expectedOutput: "hypothetical answer: To get a refund, submit a return request within 30 days of delivery.\nsearch uses this text, not the short query",
        },
        {
          title: "Step-back widens the question",
          code: String.raw`specific = "Can I refund a gift card bought yesterday?"
general = "What is the refund policy?"
print("specific:", specific)
print("step-back:", general)`,
          expectedOutput: "specific: Can I refund a gift card bought yesterday?\nstep-back: What is the refund policy?",
        },
      ],
    },
    {
      heading: "When not to transform",
      text: `Transformation is not free and not always helpful. A precise query with a product code or an exact phrase should go straight to search — expanding it adds noise. A query that is already a full sentence usually retrieves well as-is.

A good default: transform only when the query is short (under ~5 words) or when the first retrieval returns low-confidence results. Log which transformations ran and whether they changed the top-5 — that log is how you tune the policy instead of guessing.`,
      examples: [
        {
          title: "Short queries get help, long ones do not",
          code: String.raw`def needs_help(query):
    return len(query.split()) < 5

print(needs_help("refund"))
print(needs_help("how do I return a damaged item I ordered last week"))`,
          expectedOutput: "True\nFalse",
        },
      ],
    },
  ],
  challenge: {
    title: "Multi-query, HyDE and step-back",
    prompt: `Implement \`expand_query\`, \`hyde_document\` and \`step_back_query\`. \`expand_query\` returns the original query plus one variant per synonym of each query word (from SYNONYMS), deduplicated, original first, at most 5 total. \`hyde_document\` builds a hypothetical answer from a template using the query's key words. \`step_back_query\` returns the broader question from STEP_BACK, or the original query when no broader question is known.`,
    starter: String.raw`SYNONYMS = {"refund": ["money back", "return"], "broken": ["damaged", "not working"], "price": ["cost", "fee"]}
STEP_BACK = {
    "refund a gift card": "What is the refund policy?",
    "reset my password": "How do I manage my account?",
    "track my order": "How does order delivery work?",
}


def expand_query(query):
    """Return [query] plus one variant per synonym of each query
    word: replace that word with each synonym. Deduplicated,
    original first, at most 5 total."""
    raise NotImplementedError("expand_query is not implemented yet")


def hyde_document(query):
    """Return a hypothetical answer document for the query:
    'A document about {query} would explain the process, the
    requirements, and the expected outcome.'"""
    raise NotImplementedError("hyde_document is not implemented yet")


def step_back_query(query):
    """Return the broader question from STEP_BACK, or the
    original query when there is none."""
    raise NotImplementedError("step_back_query is not implemented yet")
`,
    solution: String.raw`SYNONYMS = {"refund": ["money back", "return"], "broken": ["damaged", "not working"], "price": ["cost", "fee"]}
STEP_BACK = {
    "refund a gift card": "What is the refund policy?",
    "reset my password": "How do I manage my account?",
    "track my order": "How does order delivery work?",
}


def expand_query(query):
    """Return [query] plus one variant per synonym of each query
    word: replace that word with each synonym. Deduplicated,
    original first, at most 5 total."""
    variants = [query]
    words = query.lower().split()
    for i, word in enumerate(words):
        for synonym in SYNONYMS.get(word, []):
            new_words = words[:]
            new_words[i] = synonym
            variant = " ".join(new_words)
            if variant not in variants:
                variants.append(variant)
    return variants[:5]


def hyde_document(query):
    """Return a hypothetical answer document for the query:
    'A document about {query} would explain the process, the
    requirements, and the expected outcome.'"""
    return ("A document about " + query + " would explain the process, "
            "the requirements, and the expected outcome.")


def step_back_query(query):
    """Return the broader question from STEP_BACK, or the
    original query when there is none."""
    return STEP_BACK.get(query.lower(), query)
`,
    tests: String.raw`def test_expand_keeps_original_first():
    variants = expand_query("refund my order")
    assert variants[0] == "refund my order"
    assert "money back my order" in variants
    assert "return my order" in variants


def test_expand_dedup_and_cap():
    variants = expand_query("refund price")
    assert len(variants) <= 5
    assert len(variants) == len(set(variants))


def test_expand_unknown_word():
    assert expand_query("hello world") == ["hello world"]


def test_hyde():
    doc = hyde_document("refund policy")
    assert doc.startswith("A document about refund policy")
    assert "process" in doc


def test_step_back():
    assert step_back_query("refund a gift card") == "What is the refund policy?"
    assert step_back_query("something unknown") == "something unknown"

def _run_tests():
    tests = [
        ("expansion keeps the original first", test_expand_keeps_original_first),
        ("expansion dedups and caps at 5", test_expand_dedup_and_cap),
        ("unknown words expand to nothing", test_expand_unknown_word),
        ("HyDE builds a hypothetical document", test_hyde),
        ("step-back returns the broader question", test_step_back),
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
      "Split the query into words; for each word, look up its synonyms and rebuild the query with that word replaced.",
      "Build the variant list in order \u2014 original first, then each replacement \u2014 and slice to 5 at the end.",
      "Minimal fix: step_back_query is a dict lookup with the original query as the default.",
    ],
  },
  bugHunt: {
    title: "The expansion that drops the original",
    prompt: `Multi-query retrieval got worse: the user's exact query no longer runs at all, only the paraphrases do. The expansion function below is the suspect. Find the bug and fix it.`,
    starter: String.raw`SYNONYMS = {"refund": ["money back", "return"], "broken": ["damaged", "not working"]}


def expand_query(query):
    variants = []
    words = query.lower().split()
    for i, word in enumerate(words):
        for synonym in SYNONYMS.get(word, []):
            new_words = words[:]
            new_words[i] = synonym
            variant = " ".join(new_words)
            if variant not in variants:
                variants.append(variant)
    return variants[:5]
`,
    solution: String.raw`SYNONYMS = {"refund": ["money back", "return"], "broken": ["damaged", "not working"]}


def expand_query(query):
    variants = [query]
    words = query.lower().split()
    for i, word in enumerate(words):
        for synonym in SYNONYMS.get(word, []):
            new_words = words[:]
            new_words[i] = synonym
            variant = " ".join(new_words)
            if variant not in variants:
                variants.append(variant)
    return variants[:5]
`,
    tests: String.raw`def test_original_is_first():
    assert expand_query("refund my order")[0] == "refund my order"


def test_unknown_query_still_returns_itself():
    assert expand_query("hello world") == ["hello world"]


def test_variants_still_present():
    variants = expand_query("refund my order")
    assert "money back my order" in variants

def _run_tests():
    tests = [
        ("original query is first", test_original_is_first),
        ("unknown query returns itself", test_unknown_query_still_returns_itself),
        ("variants are still present", test_variants_still_present),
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
      "What does the function return for a query with no synonyms at all?",
      "The variants list starts empty, so the original query is never added.",
      "Minimal fix: start the list with [query].",
    ],
  },
  quiz: [
    {
      question: "What does HyDE search with?",
      options: [
        "The user's original query",
        "A hypothetical answer written first, then embedded and searched with",
        "The top-5 documents",
        "A broader question",
      ],
      answer: 1,
      explain: "The fake answer is usually wrong in detail but right in vocabulary \u2014 and vocabulary is what retrieval matches.",
    },
    {
      question: "When is query transformation most useful?",
      options: [
        "For precise queries with product codes",
        "For short, vague queries where the answer uses different words",
        "For every query, always",
        "Only for long queries",
      ],
      answer: 1,
      explain: "Short queries give retrieval little to match on; expansion adds surface.",
    },
    {
      question: "What is step-back prompting?",
      options: [
        "Asking the user to rephrase",
        "Asking a broader, more general question first, then using its context for the specific question",
        "Going back to the previous turn",
        "Reverting to keyword search",
      ],
      answer: 1,
      explain: "The broad question retrieves context the narrow question cannot match directly.",
    },
    {
      question: "Why cap multi-query variants at 3-5?",
      options: [
        "The LLM cannot write more",
        "Each variant costs a retrieval call, so more variants multiply cost and latency",
        "Variants beyond 5 are identical",
        "The retriever rejects more",
      ],
      answer: 1,
      explain: "Transformation multiplies retrieval cost; measure whether it moves recall before paying for it.",
    },
    {
      question: "Multi-query expansion drops the user's original query. What breaks?",
      options: [
        "Nothing \u2014 paraphrases are better",
        "The exact wording the user chose never runs, so exact matches are lost",
        "Retrieval gets faster",
        "The results get deduplicated",
      ],
      answer: 1,
      explain: "The original query must always run first; variants are additions, not replacements.",
    },
  ],
};
