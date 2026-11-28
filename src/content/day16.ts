import type { DayContent } from "./types";

/**
 * Day 16 — Capstone prep (design doc for the semantic search engine).
 * Verified: see scripts/verify-content.mjs.
 */
export const day16: DayContent = {
  day: 16,
  phase: 1,
  kind: "content",
  title: "Capstone prep",
  concept: "Design doc for the semantic search engine",
  minutes: 80,
  sections: [
    {
      heading: "Write the design doc before the code",
      text: `The capstone is a semantic search engine: a command-line tool that takes a folder of documents, chunks them, embeds the chunks, and answers a query with the most similar chunks. Two days of building start with one design doc, written today, because the decisions made in the doc are the ones that are expensive to reverse in code.

The doc has five parts, and each one is short:

- Goal: one sentence. "Search a folder of text documents by meaning, from the command line."
- Architecture: the pipeline stages — load, chunk, embed, index, search — and what each one receives and returns.
- Interfaces: the exact function signatures, so the two days of building never argue about shapes.
- Data: what a chunk is, what an embedding is, how results are ranked.
- Acceptance criteria: what "done" means, written as tests that must pass.

A design doc is not a formality. It is the moment you decide the hard things while they are still cheap to change.`,
      examples: [
        {
          title: "The pipeline in one picture, as code",
          code: String.raw`# load -> chunk -> embed -> search
# load:   folder of .txt files -> list of documents
# chunk:  document -> list of chunks (Day 11 chunker)
# embed:  chunk -> list of floats (bag of words, for now)
# search: query + chunks -> top-k chunks by cosine similarity

stages = ["load", "chunk", "embed", "search"]
for i, stage in enumerate(stages, start=1):
    print(i, stage)`,
          expectedOutput: "1 load\n2 chunk\n3 embed\n4 search",
        },
      ],
    },
    {
      heading: "The interface contract",
      text: `Three functions carry the whole engine, and their signatures are the contract:

- \`embed(text)\` turns text into a vector — a list of floats. For the capstone the embedding is a bag of words over a fixed vocabulary: each position counts how often one vocabulary word appears. Real embeddings come from an API later; the shape is identical, so the search code never changes when the embedding source does.
- \`cosine(a, b)\` scores two vectors between 0 and 1: 1 means identical direction, 0 means nothing in common. It must handle the zero vector — a chunk with no vocabulary words — by returning 0 instead of dividing by zero.
- \`search(query, docs)\` embeds the query, scores every document, and returns the documents sorted by score, best first.

> Why it matters in production: the interface is the seam. When the embedding model changes from bag-of-words to an API model, only \`embed\` changes. When the ranking changes from cosine to hybrid search in Phase 2, only \`search\` changes. Everything else keeps working, because the contract held.`,
      examples: [
        {
          title: "Bag-of-words embeddings",
          code: String.raw`VOCAB = ["cat", "dog", "fish", "bird", "space", "rocket"]

def embed(text):
    words = text.lower().split()
    return [float(words.count(w)) for w in VOCAB]

print(embed("the cat and the dog"))
print(embed("a rocket to space"))`,
          expectedOutput: "[1.0, 1.0, 0.0, 0.0, 0.0, 0.0]\n[0.0, 0.0, 0.0, 0.0, 1.0, 1.0]",
        },
        {
          title: "Cosine similarity, by hand",
          code: String.raw`VOCAB = ["cat", "dog", "fish", "bird", "space", "rocket"]

def embed(text):
    words = text.lower().split()
    return [float(words.count(w)) for w in VOCAB]

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = sum(x * x for x in a) ** 0.5
    nb = sum(y * y for y in b) ** 0.5
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)

print(round(cosine(embed("cat"), embed("cat dog")), 4))
print(cosine(embed("cat"), embed("dog")))
print(cosine(embed("cat"), embed("cat")))`,
          expectedOutput: "0.7071\n0.0\n1.0",
        },
      ],
    },
    {
      heading: "What 'done' means",
      text: `The capstone is done when all of this is true, and each item is a test, not a feeling:

- The CLI takes a folder and a query, and prints the top 3 chunks with their scores.
- Chunking never drops the last chunk (Day 11's bug, kept as a regression test).
- Search ranks a document about cats above a document about dogs for the query "cat".
- A query with no vocabulary words returns results with score 0, not a crash.
- The test suite passes, including the tests written on Days 11–15 for the pieces the engine reuses.

Day 18 builds the engine — chunker, embeddings, cosine search, CLI. Day 19 tests it and demos it. Today's job is to leave with the design doc in your head and the three interface functions already written and tested, so the build days are assembly, not invention.`,
      examples: [
        {
          title: "Search, end to end",
          code: String.raw`VOCAB = ["cat", "dog", "fish", "bird", "space", "rocket"]

def embed(text):
    words = text.lower().split()
    return [float(words.count(w)) for w in VOCAB]

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = sum(x * x for x in a) ** 0.5
    nb = sum(y * y for y in b) ** 0.5
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)

def search(query, docs):
    q = embed(query)
    scored = [(cosine(q, embed(d)), d) for d in docs]
    scored.sort(key=lambda t: t[0], reverse=True)
    return [d for _, d in scored]

docs = ["the cat sat", "the dog barked", "cat and dog"]
print(search("cat", docs))
print(search("rocket", docs))`,
          expectedOutput: "['the cat sat', 'cat and dog', 'the dog barked']\n['the cat sat', 'the dog barked', 'cat and dog']",
        },
      ],
    },
  ],
  challenge: {
    title: "The three interface functions for the search engine",
    prompt: `Implement the capstone's interface contract. \`VOCAB\` is the fixed vocabulary below. \`embed(text)\` returns a list of floats counting each vocabulary word in the lowercased text. \`cosine(a, b)\` returns the cosine similarity: the dot product divided by the product of the lengths, or 0.0 when either vector is all zeros. \`search(query, docs)\` returns the docs sorted by cosine similarity to the query, best first.`,
    starter: String.raw`VOCAB = ["cat", "dog", "fish", "bird", "space", "rocket"]


def embed(text):
    """Bag-of-words embedding: counts of each VOCAB word in the
    lowercased text, as floats."""
    raise NotImplementedError("embed is not implemented yet")


def cosine(a, b):
    """Cosine similarity between two vectors. Returns 0.0 when
    either vector is all zeros."""
    raise NotImplementedError("cosine is not implemented yet")


def search(query, docs):
    """Return docs sorted by cosine similarity to the query,
    best first."""
    raise NotImplementedError("search is not implemented yet")
`,
    solution: String.raw`VOCAB = ["cat", "dog", "fish", "bird", "space", "rocket"]


def embed(text):
    """Bag-of-words embedding: counts of each VOCAB word in the
    lowercased text, as floats."""
    words = text.lower().split()
    return [float(words.count(w)) for w in VOCAB]


def cosine(a, b):
    """Cosine similarity between two vectors. Returns 0.0 when
    either vector is all zeros."""
    dot = sum(x * y for x, y in zip(a, b))
    na = sum(x * x for x in a) ** 0.5
    nb = sum(y * y for y in b) ** 0.5
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


def search(query, docs):
    """Return docs sorted by cosine similarity to the query,
    best first."""
    q = embed(query)
    scored = [(cosine(q, embed(d)), d) for d in docs]
    scored.sort(key=lambda t: t[0], reverse=True)
    return [d for _, d in scored]
`,
    tests: String.raw`def test_embed():
    assert embed("the cat and the dog") == [1.0, 1.0, 0.0, 0.0, 0.0, 0.0]
    assert embed("CAT cat") == [2.0, 0.0, 0.0, 0.0, 0.0, 0.0]
    assert embed("nothing here") == [0.0, 0.0, 0.0, 0.0, 0.0, 0.0]


def test_cosine_identical():
    assert cosine([1.0, 0.0], [1.0, 0.0]) == 1.0
    assert cosine([2.0, 0.0], [2.0, 0.0]) == 1.0


def test_cosine_orthogonal():
    assert cosine([1.0, 0.0], [0.0, 1.0]) == 0.0


def test_cosine_partial():
    assert abs(cosine([1.0, 1.0], [1.0, 0.0]) - 0.7071) < 0.001


def test_cosine_zero_vector():
    assert cosine([0.0, 0.0], [1.0, 0.0]) == 0.0
    assert cosine([1.0, 0.0], [0.0, 0.0]) == 0.0


def test_search_order():
    docs = ["the cat sat", "the dog barked", "cat and dog"]
    assert search("cat", docs) == ["the cat sat", "cat and dog", "the dog barked"]


def test_search_no_match():
    docs = ["the cat sat", "the dog barked"]
    assert search("rocket", docs) == ["the cat sat", "the dog barked"]


def _run_tests():
    tests = [
        ("embed counts vocabulary words", test_embed),
        ("cosine of identical vectors is 1", test_cosine_identical),
        ("cosine of orthogonal vectors is 0", test_cosine_orthogonal),
        ("cosine of partial overlap", test_cosine_partial),
        ("cosine with a zero vector", test_cosine_zero_vector),
        ("search ranks best first", test_search_order),
        ("search with no match keeps order", test_search_no_match),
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
      "embed lowercases the text, splits on whitespace, and counts each VOCAB word — one float per vocabulary entry.",
      "Cosine similarity is the dot product divided by the product of the two lengths; guard the division with a zero check first.",
      "Minimal fix: search embeds the query once, scores every doc with cosine, sorts the (score, doc) pairs by score descending, and returns just the docs.",
    ],
  },
  bugHunt: {
    title: "The similarity that loved long documents",
    prompt: `This cosine similarity passed its demo and then ranked long documents above relevant ones — a long document with more words scored higher just for being long. The tests below pin down the behaviour. Find the bug and fix it — only \`cosine\` is wrong.`,
    starter: String.raw`VOCAB = ["cat", "dog", "fish", "bird", "space", "rocket"]


def embed(text):
    words = text.lower().split()
    return [float(words.count(w)) for w in VOCAB]


def cosine(a, b):
    return sum(x * y for x, y in zip(a, b))


def search(query, docs):
    q = embed(query)
    scored = [(cosine(q, embed(d)), d) for d in docs]
    scored.sort(key=lambda t: t[0], reverse=True)
    return [d for _, d in scored]
`,
    solution: String.raw`VOCAB = ["cat", "dog", "fish", "bird", "space", "rocket"]


def embed(text):
    words = text.lower().split()
    return [float(words.count(w)) for w in VOCAB]


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = sum(x * x for x in a) ** 0.5
    nb = sum(y * y for y in b) ** 0.5
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


def search(query, docs):
    q = embed(query)
    scored = [(cosine(q, embed(d)), d) for d in docs]
    scored.sort(key=lambda t: t[0], reverse=True)
    return [d for _, d in scored]
`,
    tests: String.raw`def test_identical_is_one():
    assert cosine([1.0, 0.0], [1.0, 0.0]) == 1.0


def test_scaled_identical_is_one():
    # Scaling a vector does not change its direction.
    assert cosine([2.0, 0.0], [2.0, 0.0]) == 1.0
    assert cosine([3.0, 0.0], [1.0, 0.0]) == 1.0


def test_partial_overlap():
    assert abs(cosine([1.0, 1.0], [1.0, 0.0]) - 0.7071) < 0.001


def _run_tests():
    tests = [
        ("identical vectors score 1", test_identical_is_one),
        ("scaling does not change the score", test_scaled_identical_is_one),
        ("partial overlap scores below 1", test_partial_overlap),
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
      "The starter returns only the dot product. What does a dot product do when you scale one vector up — and what should cosine similarity do?",
      "Cosine similarity measures the angle between vectors, not their length: identical direction must always score 1, however long the vectors are.",
      "Minimal fix: divide the dot product by the product of the two vector lengths, and return 0.0 when either length is zero.",
    ],
  },
  quiz: [
    {
      question: "What are the five parts of the capstone design doc?",
      options: [
        "Goal, architecture, interfaces, data, acceptance criteria",
        "Title, author, date, budget, deadline",
        "Requirements, code, tests, deploy, demo",
        "Problem, solution, risks, costs, timeline",
      ],
      answer: 0,
      explain: "Goal (one sentence), architecture (the stages), interfaces (exact signatures), data (what a chunk and an embedding are), and acceptance criteria written as tests.",
    },
    {
      question: "Why write the design doc before the code?",
      options: [
        "Documentation is graded separately",
        "Decisions are cheap to change in a doc and expensive to reverse in code",
        "The code cannot run without a doc",
        "It makes the capstone take longer",
      ],
      answer: 1,
      explain: "Changing a function signature in a doc is one line. Changing it after two days of building means rewriting every caller.",
    },
    {
      question: "Why is the embedding behind an interface — embed(text) returning a list of floats?",
      options: [
        "Lists of floats run faster than other types",
        "So the embedding source can change from bag-of-words to an API model without touching the search code",
        "The API requires a list of floats",
        "It makes the vectors shorter",
      ],
      answer: 1,
      explain: "The interface is the seam: only embed changes when the model changes, because search only ever sees a list of floats.",
    },
    {
      question: "What must cosine similarity return for a zero vector, and why?",
      options: [
        "1.0 — an empty chunk matches everything",
        "0.0 — there is no direction to compare, and dividing by zero would crash",
        "An error — zero vectors should never happen",
        "The length of the other vector",
      ],
      answer: 1,
      explain: "A zero vector has no direction, so its similarity to anything is 0 — and the guard also prevents a division by zero.",
    },
    {
      question: "A query about cats ranks a long dog document above a short cat document. What is the most likely cause?",
      options: [
        "The vocabulary is too small",
        "The similarity is a raw dot product, so longer documents score higher just for being long",
        "The chunker dropped the cat chunk",
        "The query was not lowercased",
      ],
      answer: 1,
      explain: "A raw dot product grows with vector length. Cosine similarity divides by the lengths, so direction — not length — decides the ranking.",
    },
  ],
};
