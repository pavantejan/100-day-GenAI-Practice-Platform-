import type { DayContent } from "./types";

/** Day 22 — Embedding models compared. Verified with scripts/verify-content.mjs. */
export const day22: DayContent = {
  day: 22,
  phase: 2,
  kind: "content",
  title: "Embedding models compared",
  concept: "Benchmark embeddings on a retrieval task",
  minutes: 80,
  sections: [
    {
      heading: "Embeddings are just numbers for meaning",
      text: `An embedding model turns text into a vector — a list of numbers — so that texts with similar meaning land close together. Retrieval is then arithmetic: embed the query, embed every chunk, and return the chunks with the highest cosine similarity.

Different models produce different vectors for the same text. A small model is fast and cheap; a large model is usually more accurate but costs more per token and is slower. Matryoshka models can be truncated — use the first 256 of 1024 dimensions and lose little accuracy — which is a cheap way to halve storage and search time.

The toy model in this lesson is a bag-of-words embedding over a fixed vocabulary: each dimension counts one word. It is not a real model, but it makes the geometry visible, and every benchmark idea below works the same way on real models.`,
      examples: [
        {
          title: "A bag-of-words embedding",
          code: String.raw`import math
VOCAB = ["refund", "price", "shipping"]

def embed(text):
    words = text.lower().split()
    vec = [float(words.count(w)) for w in VOCAB]
    norm = math.sqrt(sum(x * x for x in vec)) or 1.0
    return [round(x / norm, 3) for x in vec]

print(embed("refund price refund"))
print(embed("shipping shipping"))`,
          expectedOutput: "[0.894, 0.447, 0.0]\n[0.0, 0.0, 1.0]",
        },
        {
          title: "Cosine similarity is an angle",
          code: String.raw`import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return round(dot / (na * nb), 3)

print(cosine([1, 0], [1, 0]))
print(cosine([1, 0], [0, 1]))
print(cosine([1, 1], [1, 0]))`,
          expectedOutput: "1.0\n0.0\n0.707",
        },
      ],
    },
    {
      heading: "Benchmarking is a retrieval task",
      text: `You cannot judge an embedding model by staring at vectors. Judge it by retrieval: give it a set of queries with known correct documents, run the search, and measure recall@k — how often the correct document is in the top k results.

A fair benchmark needs three things: a fixed query set, a fixed corpus, and the same retrieval code for every model. Change one variable at a time. If you change the chunker and the model together, you will not know which one helped.

Watch the failure cases, not just the average. A model can score 90% recall and still fail every query about refunds — the average hides the hole where your users actually ask.

> Why it matters in production: the model you pick is a cost decision that lasts. Re-embedding a million-document corpus to switch models is a real migration; benchmark before you index, not after.`,
      examples: [
        {
          title: "Recall at k, by hand",
          code: String.raw`relevant = {1, 2, 3}
retrieved = [2, 5, 1, 7, 3]
hits = len(set(retrieved[:3]) & relevant)
print("recall@3:", hits / len(relevant))
hits5 = len(set(retrieved[:5]) & relevant)
print("recall@5:", hits5 / len(relevant))`,
          expectedOutput: "recall@3: 0.6666666666666666\nrecall@5: 1.0",
        },
        {
          title: "A short doc can beat a long one",
          code: String.raw`import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a)) or 1.0
    nb = math.sqrt(sum(y * y for y in b)) or 1.0
    return dot / (na * nb)

print(round(cosine([1, 0], [1, 0]), 3))
print(round(cosine([1, 0], [10, 0]), 3))`,
          expectedOutput: "1.0\n1.0",
        },
      ],
    },
    {
      heading: "Dimensions, cost and trade-offs",
      text: `More dimensions usually mean finer distinctions, but also more storage, slower search and higher cost. A 1536-dimensional vector for a million chunks is about 6 GB of floats; halving the dimensions halves that.

Practical rules: start with the provider default, measure recall@5 on your own golden set, and only pay for a bigger model if the bigger model moves your metric. A cheaper model with a better chunker often beats an expensive model on a bad chunker.

Also check the model's limits: maximum input length (long chunks get truncated silently), language coverage, and whether it is trained for retrieval or for general similarity — a model trained for paraphrase detection can rank badly on search.`,
      examples: [
        {
          title: "Truncating dimensions keeps the angle",
          code: String.raw`import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return round(dot / (na * nb), 3)

full_a = [1, 0, 0, 1]
full_b = [1, 0, 1, 0]
print("full:", cosine(full_a, full_b))
print("first 2 dims:", cosine(full_a[:2], full_b[:2]))`,
          expectedOutput: "full: 0.5\nfirst 2 dims: 1.0",
        },
      ],
    },
  ],
  challenge: {
    title: "Benchmark embeddings on a retrieval task",
    prompt: `Implement \`embed_text\`, \`cosine_similarity\`, \`retrieve\` and \`recall_at_k\`. \`embed_text\` counts vocabulary words in the text and L2-normalises the result. \`retrieve\` ranks documents by cosine similarity to the query and returns the top-k document ids. \`recall_at_k\` is the fraction of relevant ids found in the top k.`,
    starter: String.raw`import math

VOCAB = ["refund", "price", "shipping", "return", "account", "password", "login", "order"]


def embed_text(text):
    """Bag-of-words embedding over VOCAB, L2-normalised.
    A text with no vocabulary words gives the zero vector."""
    raise NotImplementedError("embed_text is not implemented yet")


def cosine_similarity(a, b):
    """Cosine similarity. Returns 0.0 if either vector is zero."""
    raise NotImplementedError("cosine_similarity is not implemented yet")


def retrieve(query, docs, top_k=3):
    """docs is a list of (doc_id, text). Return the top_k doc ids
    ranked by cosine similarity to the query, best first."""
    raise NotImplementedError("retrieve is not implemented yet")


def recall_at_k(retrieved, relevant, k):
    """Fraction of relevant ids present in retrieved[:k]."""
    raise NotImplementedError("recall_at_k is not implemented yet")
`,
    solution: String.raw`import math

VOCAB = ["refund", "price", "shipping", "return", "account", "password", "login", "order"]


def embed_text(text):
    """Bag-of-words embedding over VOCAB, L2-normalised.
    A text with no vocabulary words gives the zero vector."""
    words = text.lower().split()
    vec = [float(words.count(w)) for w in VOCAB]
    norm = math.sqrt(sum(x * x for x in vec))
    if norm == 0:
        return vec
    return [x / norm for x in vec]


def cosine_similarity(a, b):
    """Cosine similarity. Returns 0.0 if either vector is zero."""
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


def retrieve(query, docs, top_k=3):
    """docs is a list of (doc_id, text). Return the top_k doc ids
    ranked by cosine similarity to the query, best first."""
    q = embed_text(query)
    scored = []
    for doc_id, text in docs:
        scored.append((cosine_similarity(q, embed_text(text)), doc_id))
    scored.sort(key=lambda item: (-item[0], item[1]))
    return [doc_id for _, doc_id in scored[:top_k]]


def recall_at_k(retrieved, relevant, k):
    """Fraction of relevant ids present in retrieved[:k]."""
    if not relevant:
        return 0.0
    hits = len(set(retrieved[:k]) & set(relevant))
    return hits / len(relevant)
`,
    tests: String.raw`DOCS = [
    (1, "how to request a refund for my order"),
    (2, "shipping times and delivery price"),
    (3, "reset your account password and login"),
    (4, "return a damaged item for a refund"),
]


def test_embed_normalised():
    vec = embed_text("refund refund price")
    assert abs(math.sqrt(sum(x * x for x in vec)) - 1.0) < 0.001
    assert embed_text("hello world") == [0.0] * len(VOCAB)


def test_cosine():
    assert abs(cosine_similarity([1, 0], [1, 0]) - 1.0) < 0.001
    assert abs(cosine_similarity([1, 0], [0, 1])) < 0.001
    assert cosine_similarity([1, 0], [0, 0]) == 0.0


def test_retrieve():
    assert retrieve("refund order", DOCS, top_k=2) == [1, 4]
    assert retrieve("password login", DOCS, top_k=1) == [3]


def test_recall():
    assert recall_at_k([1, 2, 3], [1, 3], 2) == 0.5
    assert recall_at_k([1, 2, 3], [1, 3], 3) == 1.0
    assert recall_at_k([], [1], 3) == 0.0

def _run_tests():
    tests = [
        ("embedding is L2-normalised", test_embed_normalised),
        ("cosine similarity", test_cosine),
        ("retrieve ranks by similarity", test_retrieve),
        ("recall at k", test_recall),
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
      "Count each VOCAB word in the lowercased text, then divide every count by the vector's length (the square root of the sum of squares).",
      "Cosine is the dot product divided by both lengths; return 0.0 when either length is zero.",
      "Minimal fix: retrieve embeds the query once, scores every doc, sorts by score descending (id ascending for ties), and returns the top-k ids.",
    ],
  },
  bugHunt: {
    title: "The search that favours long documents",
    prompt: `Short, precise documents keep losing to long, rambling ones in search, even when the short doc is the exact match. The cosine function below is the suspect. Find the bug and fix it.`,
    starter: String.raw`import math


def cosine_similarity(a, b):
    return sum(x * y for x, y in zip(a, b))
`,
    solution: String.raw`import math


def cosine_similarity(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)
`,
    tests: String.raw`def test_long_doc_does_not_win():
    # Same direction, different magnitude: cosine must be equal.
    assert abs(cosine_similarity([1, 0], [1, 0]) - cosine_similarity([1, 0], [10, 0])) < 0.001


def test_orthogonal_is_zero():
    assert abs(cosine_similarity([1, 0], [0, 1])) < 0.001


def test_zero_vector():
    assert cosine_similarity([1, 0], [0, 0]) == 0.0

def _run_tests():
    tests = [
        ("long doc does not win on magnitude", test_long_doc_does_not_win),
        ("orthogonal vectors score zero", test_orthogonal_is_zero),
        ("zero vector scores zero", test_zero_vector),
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
      "The bug is a missing step: the function returns a raw dot product, not a cosine.",
      "A dot product grows with the length of the vectors, so long documents win even when they point the same way.",
      "Minimal fix: divide the dot product by both vector lengths, and return 0.0 for a zero vector.",
    ],
  },
  quiz: [
    {
      question: "What does recall@5 measure?",
      options: [
        "How fast the search runs",
        "How often the correct document is in the top 5 results",
        "How many documents are indexed",
        "The average similarity score",
      ],
      answer: 1,
      explain: "Recall@k is the fraction of relevant documents found within the first k results.",
    },
    {
      question: "Why must cosine similarity divide by the vector lengths?",
      options: [
        "To make it faster",
        "So that long documents do not win just for being long",
        "To handle empty text",
        "To sort the results",
      ],
      answer: 1,
      explain: "Without normalisation the score is a raw dot product, which grows with document length.",
    },
    {
      question: "What is the point of a Matryoshka embedding model?",
      options: [
        "It trains faster",
        "You can truncate its dimensions and keep most of the accuracy, saving storage and search time",
        "It works without a GPU",
        "It embeds images too",
      ],
      answer: 1,
      explain: "Matryoshka models are trained so the first N dimensions alone are still useful.",
    },
    {
      question: "A fair embedding benchmark must keep what fixed?",
      options: [
        "The query set, the corpus and the retrieval code \u2014 change one variable at a time",
        "Only the model",
        "Only the chunk size",
        "The hardware",
      ],
      answer: 0,
      explain: "Changing the chunker and the model together means you cannot tell which one helped.",
    },
    {
      question: "Your model scores 90% recall overall but fails every refund query. What should you do?",
      options: [
        "Ship it \u2014 90% is good enough",
        "Look at the per-topic failures; the average hides the hole where users actually ask",
        "Switch to a bigger model immediately",
        "Increase top-k to 50",
      ],
      answer: 1,
      explain: "Averages hide systematic failures on the topics users care about most.",
    },
  ],
};
