import type { DayContent } from "../types";

/**
 * GenAI Interview Day 2 — Embeddings and retrieval, end to end.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday02: DayContent = {
  day: 2,
  phase: 1,
  kind: "content",
  title: "Embeddings and retrieval, end to end",
  concept: "From text to ranked results",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the answer in one breath",
      text: `The interviewer asks: "How does retrieval actually work — from raw text to a ranked list of results?" The model answer walks the pipeline in order, naming each step and what can go wrong in it.

Text is chunked, each chunk is embedded into a vector — a list of numbers where similar meanings sit close together — and the vectors are stored in an index. At query time the question is embedded with the same model, and the chunks are ranked by cosine similarity between the query vector and each chunk vector. The top-k chunks come back, best first.

One sentence per step, in order, with the word "same model" in it: if the query is embedded with a different model than the documents, the numbers live in different spaces and the ranking is meaningless.`,
      examples: [
        {
          title: "Text to vectors, vectors to ranking",
          code: String.raw`import math

def bag_of_words(text, vocab):
    words = text.lower().split()
    return [float(words.count(w)) for w in vocab]

VOCAB = ["refund", "policy", "shipping", "return"]
DOCS = ["refund policy for returns", "shipping times and costs", "return and refund policy"]
query = "how do I get a refund"

q = bag_of_words(query, VOCAB)
for doc in DOCS:
    print(doc, "->", bag_of_words(doc, VOCAB))
print("query ->", q)`,
          expectedOutput: "refund policy for returns -> [1.0, 1.0, 0.0, 0.0]\nshipping times and costs -> [0.0, 0.0, 1.0, 0.0]\nreturn and refund policy -> [1.0, 1.0, 0.0, 1.0]\nquery -> [1.0, 0.0, 0.0, 0.0]",
        }
      ],
    },
    {
      heading: "Cosine similarity is the ranking",
      text: `Cosine similarity measures the angle between two vectors: the dot product divided by both lengths. Identical direction scores 1, unrelated directions score near 0, opposite directions score -1. Because it divides by the lengths, a long chunk and a short chunk can score the same if they point the same way — length does not buy rank.

That is the whole ranking step: score every chunk, sort descending, take the top-k. The quality of the search is decided earlier — by the chunking, the embedding model and the index — not by the sorting code.

A follow-up interviewers love: "What breaks first when the corpus grows to 10 million chunks?" The answer is the brute-force scan — scoring every chunk per query is O(n) — which is why a vector index (HNSW, day 9) exists.`,
      examples: [
        {
          title: "Cosine similarity by hand",
          code: String.raw`import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)

print(round(cosine([1, 0, 0], [1, 0, 0]), 4))
print(round(cosine([1, 0, 0], [0, 1, 0]), 4))
print(round(cosine([2, 0, 0], [1, 0, 0]), 4))`,
          expectedOutput: "1.0\n0.0\n1.0",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three answers that lose marks:

- **"Bigger vectors are always better."** Dimension is a trade-off, not a score: bigger vectors cost more storage and more compute per query, and past a point the extra dimensions add noise, not signal. Name the trade-off, not just the number.
- **"Embeddings understand meaning perfectly."** They capture similarity, not truth. Two sentences can be near-identical vectors and say opposite things ("refunds are allowed" vs "refunds are not allowed") — one word flips the meaning and barely moves the vector. That is why retrieval is followed by grounding and evaluation, not trusted blindly.
- **"Keyword search is obsolete."** It is not — exact terms (product codes, names, numbers) are where keyword search beats vectors, which is why production systems run both and fuse the rankings (day 9).

> Why it matters in production: retrieval is the foundation every RAG answer stands on. If the ranking is wrong, the model answers confidently from the wrong paragraph, and no amount of prompt engineering fixes that.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Bag-of-words embeddings and cosine search",
    prompt: `Implement \`embed\`, \`cosine\` and \`search\`. \`embed\` counts each vocabulary word in the text (lowercased, split on whitespace). \`cosine\` returns 0.0 when either vector is all zeros. \`search\` returns the top-k document indices, best first, breaking ties by the lower index.`,
    starter: String.raw`import math


def embed(text, vocab):
    """Bag-of-words vector: counts of each vocab word in text."""
    raise NotImplementedError("embed is not implemented yet")


def cosine(a, b):
    """Cosine similarity; 0.0 when either vector is all zeros."""
    raise NotImplementedError("cosine is not implemented yet")


def search(query, docs, vocab, k=3):
    """Indices of the top-k docs by cosine similarity to the query,
    best first, ties broken by lower index."""
    raise NotImplementedError("search is not implemented yet")
`,
    solution: String.raw`import math


def embed(text, vocab):
    """Bag-of-words vector: counts of each vocab word in text."""
    words = text.lower().split()
    return [float(words.count(w)) for w in vocab]


def cosine(a, b):
    """Cosine similarity; 0.0 when either vector is all zeros."""
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


def search(query, docs, vocab, k=3):
    """Indices of the top-k docs by cosine similarity to the query,
    best first, ties broken by lower index."""
    q = embed(query, vocab)
    scored = [(cosine(q, embed(doc, vocab)), i) for i, doc in enumerate(docs)]
    scored.sort(key=lambda s: (-s[0], s[1]))
    return [i for _, i in scored[:k]]
`,
    tests: String.raw`def test_embed():
    vocab = ["refund", "policy", "shipping"]
    assert embed("refund refund policy", vocab) == [2.0, 1.0, 0.0]
    assert embed("REFUND", vocab) == [1.0, 0.0, 0.0]
    assert embed("", vocab) == [0.0, 0.0, 0.0]
def test_cosine():
    assert cosine([1, 0], [1, 0]) == 1.0
    assert cosine([2, 0], [1, 0]) == 1.0
    assert cosine([1, 0], [0, 1]) == 0.0
    assert cosine([0, 0], [1, 0]) == 0.0
def test_search():
    vocab = ["refund", "policy", "shipping", "return"]
    docs = ["refund policy for returns", "shipping times and costs", "return and refund policy"]
    assert search("how do I get a refund", docs, vocab, k=2) == [0, 2]
def test_ties():
    vocab = ["cat"]
    docs = ["cat", "cat", "dog"]
    assert search("cat", docs, vocab, k=2) == [0, 1]
def _run_tests():
    tests = [
        ("embed counts vocabulary words", test_embed),
        ("cosine is 1 for identical direction", test_cosine),
        ("search ranks the best doc first", test_search),
        ("search honours k and ties", test_ties),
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
      "embed is just a count of each vocabulary word in the lowercased text.",
      "Cosine is dot product divided by both vector lengths; guard the zero-vector case.",
      "Minimal fix: embed counts words per vocab entry; cosine divides by both norms; search sorts by (-score, index) and takes the first k.",
    ],
  },
  bugHunt:   {
    title: "The search that ranks long documents first",
    prompt: `This search ranks long documents above short ones even when they say the same thing. The embedding is right and the sort is right — only \`cosine\` is wrong. Find the bug and fix it.`,
    starter: String.raw`import math


def embed(text, vocab):
    words = text.lower().split()
    return [float(words.count(w)) for w in vocab]


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    return dot / na if na else 0.0


def search(query, docs, vocab, k=3):
    q = embed(query, vocab)
    scored = [(cosine(q, embed(doc, vocab)), i) for i, doc in enumerate(docs)]
    scored.sort(key=lambda s: (-s[0], s[1]))
    return [i for _, i in scored[:k]]
`,
    solution: String.raw`import math


def embed(text, vocab):
    words = text.lower().split()
    return [float(words.count(w)) for w in vocab]


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


def search(query, docs, vocab, k=3):
    q = embed(query, vocab)
    scored = [(cosine(q, embed(doc, vocab)), i) for i, doc in enumerate(docs)]
    scored.sort(key=lambda s: (-s[0], s[1]))
    return [i for _, i in scored[:k]]
`,
    tests: String.raw`def test_cosine():
    assert cosine([2, 0], [1, 0]) == 1.0
    assert cosine([1, 1], [1, 0]) == 0.7071067811865475
def test_zero():
    assert cosine([0, 0], [1, 0]) == 0.0
    assert cosine([1, 0], [0, 0]) == 0.0
def test_identical():
    assert cosine([3, 3], [1, 1]) == 1.0
def _run_tests():
    tests = [
        ("cosine ignores length", test_cosine),
        ("zero vector scores zero", test_zero),
        ("identical direction always 1", test_identical),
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
      "Cosine similarity must divide by both lengths — check what the denominator uses.",
      "A vector twice as long in the same direction must still score 1.0.",
      "Minimal fix: divide the dot product by the norm of a AND the norm of b, returning 0.0 if either is zero.",
    ],
  },
  quiz: [
    {
      question: "What does an embedding turn text into?",
      options: [
        "A keyword index",
        "A list of numbers where similar meanings sit close together",
        "A summary of the text",
        "A compressed file",
      ],
      answer: 1,
      explain: "An embedding is a vector. Similarity of meaning becomes closeness in that vector space, which is what makes ranking by similarity possible.",
    },
    {
      question: "Why must the query be embedded with the same model as the documents?",
      options: [
        "So the query is faster",
        "Different models produce vectors in different spaces, so the ranking would be meaningless",
        "To save storage",
        "The API requires it",
      ],
      answer: 1,
      explain: "Vectors are only comparable inside one model's space. Mixing models compares numbers that were never trained to line up.",
    },
    {
      question: "Two vectors point in exactly the same direction, one twice as long. What is their cosine similarity?",
      options: [
        "2.0",
        "0.5",
        "1.0",
        "0.0",
      ],
      answer: 2,
      explain: "Cosine measures the angle, not the length, and divides by both lengths — identical direction always scores 1.",
    },
    {
      question: "What breaks first when the corpus grows to 10 million chunks?",
      options: [
        "The chunker",
        "The brute-force scan — scoring every chunk per query is O(n)",
        "The tokenizer",
        "The embedding model",
      ],
      answer: 1,
      explain: "A scan that scores every chunk per query grows linearly with the corpus. A vector index exists to avoid that scan.",
    },
    {
      question: "Why can 'refunds are allowed' and 'refunds are not allowed' be near-identical vectors?",
      options: [
        "The embedding model ignores word order",
        "One word flips the meaning but barely moves the vector",
        "They share no words",
        "Cosine similarity cannot see negation at all",
      ],
      answer: 1,
      explain: "Embeddings capture similarity, not truth. A single negation word changes the meaning completely while moving the vector only slightly — which is why retrieval must be followed by grounding checks.",
    }
  ],
};
