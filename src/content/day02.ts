import type { DayContent } from "./types";

/**
 * Day 2 — Embeddings and vector spaces.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day02: DayContent = {
  day: 2,
  phase: 1,
  kind: "content",
  title: "Embeddings and vector spaces",
  concept: "Cosine similarity and nearest neighbours",
  minutes: 80,
  sections: [
    {
      heading: "Words become points",
      text: `An embedding turns a piece of text into a list of numbers — a point in a high-dimensional space. The idea that makes the whole thing work is simple: texts that mean similar things sit close together, and texts that mean different things sit far apart.

Retrieval, semantic search, clustering and dedup are all the same operation once you have the vectors: find the nearest neighbours.`,
      examples: [
        {
          title: "A dot product",
          code: String.raw`def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

print(dot([1, 2, 3], [4, 5, 6]))`,
          expectedOutput: "32",
        },
        {
          title: "A norm is a length",
          code: String.raw`def norm(a):
    return sum(x * x for x in a) ** 0.5

print(norm([3, 4]))
print(norm([0, 0, 0]))`,
          expectedOutput: "5.0\n0.0",
        },
      ],
    },
    {
      heading: "Cosine similarity",
      text: `The usual measure of closeness is cosine similarity — the cosine of the angle between two vectors:

\`\`\`
cosine(a, b) = dot(a, b) / (||a|| * ||b||)
\`\`\`

It returns 1.0 for identical directions, 0.0 for unrelated (orthogonal) vectors, and -1.0 for exact opposites. The key property is that it ignores magnitude: a long document and a short document on the same topic point in the same direction, so they score the same. Euclidean distance would punish the long document just for being long.

That is also why cosine needs a guard: a zero vector has no direction, and dividing by its length divides by zero. The honest answer for a zero vector is 0.0 — no direction, no similarity.`,
      examples: [
        {
          title: "Cosine of two directions",
          code: String.raw`def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def norm(a):
    return sum(x * x for x in a) ** 0.5

def cosine(a, b):
    na, nb = norm(a), norm(b)
    if na == 0 or nb == 0:
        return 0.0
    return dot(a, b) / (na * nb)

print(cosine([1, 0], [1, 0]))
print(cosine([1, 0], [0, 1]))
print(cosine([1, 0], [-1, 0]))`,
          expectedOutput: "1.0\n0.0\n-1.0",
        },
        {
          title: "Magnitude does not matter",
          code: String.raw`def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def norm(a):
    return sum(x * x for x in a) ** 0.5

def cosine(a, b):
    na, nb = norm(a), norm(b)
    if na == 0 or nb == 0:
        return 0.0
    return dot(a, b) / (na * nb)

print(cosine([2, 0], [1, 0]))
print(cosine([0, 0], [1, 2]))`,
          expectedOutput: "1.0\n0.0",
        },
      ],
    },
    {
      heading: "Nearest neighbours",
      text: `Search is a loop with a running best: score every document against the query, keep the highest. \`top_k\` is the same loop with a sort. Nothing here needs a library, which is the point — when the retrieval in your RAG app returns the wrong chunk, the first thing to check is whether the similarity is computed the way you think it is.

> Why it matters in production: every RAG failure starts here. If the wrong chunks come back, the model cannot answer well no matter how good the prompt is. The checks that catch it early: identical vectors must score 1.0, a query must retrieve itself, and short queries must not systematically lose to long documents — that last one is the signature of a similarity that forgot to normalise. Embeddings only mean something inside one model's space: a cosine of 0.99 between vectors from two different embedding models means nothing at all.`,
      examples: [
        {
          title: "Find the nearest document",
          code: String.raw`def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def norm(a):
    return sum(x * x for x in a) ** 0.5

def cosine(a, b):
    na, nb = norm(a), norm(b)
    if na == 0 or nb == 0:
        return 0.0
    return dot(a, b) / (na * nb)

def nearest(query, docs):
    if not docs:
        raise ValueError("no documents to search")
    best_i, best_s = 0, cosine(query, docs[0])
    for i in range(1, len(docs)):
        s = cosine(query, docs[i])
        if s > best_s:
            best_i, best_s = i, s
    return best_i

docs = [[1, 0], [0, 1], [-1, 0]]
print(nearest([1, 0], docs))
print(nearest([0, 1], docs))`,
          expectedOutput: "0\n1",
        },
        {
          title: "Top 2, most similar first",
          code: String.raw`def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def norm(a):
    return sum(x * x for x in a) ** 0.5

def cosine(a, b):
    na, nb = norm(a), norm(b)
    if na == 0 or nb == 0:
        return 0.0
    return dot(a, b) / (na * nb)

def top_k(query, docs, k):
    scored = sorted(range(len(docs)), key=lambda i: cosine(query, docs[i]), reverse=True)
    return scored[:k]

docs = [[1, 0], [0, 1], [0.9, 0.1], [-1, 0]]
print(top_k([1, 0], docs, 2))`,
          expectedOutput: "[0, 2]",
        },
      ],
    },
  ],
  challenge: {
    title: "Cosine similarity and nearest neighbours from scratch",
    prompt: `Implement \`dot\`, \`norm\`, \`cosine\`, \`nearest\` and \`top_k\` using only the standard library. A zero vector has no direction, so \`cosine\` returns 0.0 for it instead of raising.`,
    starter: String.raw`def dot(a, b):
    """Dot product. Raises ValueError when the vectors differ in length."""
    raise NotImplementedError("dot is not implemented yet")


def norm(a):
    """Euclidean length of a vector."""
    raise NotImplementedError("norm is not implemented yet")


def cosine(a, b):
    """Cosine similarity: 1.0 identical direction, 0.0 unrelated,
    -1.0 opposite. Returns 0.0 when either vector is zero."""
    raise NotImplementedError("cosine is not implemented yet")


def nearest(query, docs):
    """Index of the document most similar to query.
    Raises ValueError when docs is empty."""
    raise NotImplementedError("nearest is not implemented yet")


def top_k(query, docs, k):
    """Indices of the k most similar documents, most similar first.
    Returns fewer than k when docs has fewer than k entries."""
    raise NotImplementedError("top_k is not implemented yet")
`,
    solution: String.raw`def dot(a, b):
    """Dot product. Raises ValueError when the vectors differ in length."""
    if len(a) != len(b):
        raise ValueError("vectors must have the same length")
    return sum(x * y for x, y in zip(a, b))


def norm(a):
    """Euclidean length of a vector."""
    return sum(x * x for x in a) ** 0.5


def cosine(a, b):
    """Cosine similarity: 1.0 identical direction, 0.0 unrelated,
    -1.0 opposite. Returns 0.0 when either vector is zero."""
    na, nb = norm(a), norm(b)
    if na == 0 or nb == 0:
        return 0.0
    return dot(a, b) / (na * nb)


def nearest(query, docs):
    """Index of the document most similar to query.
    Raises ValueError when docs is empty."""
    if not docs:
        raise ValueError("no documents to search")
    best_i, best_s = 0, cosine(query, docs[0])
    for i in range(1, len(docs)):
        s = cosine(query, docs[i])
        if s > best_s:
            best_i, best_s = i, s
    return best_i


def top_k(query, docs, k):
    """Indices of the k most similar documents, most similar first.
    Returns fewer than k when docs has fewer than k entries."""
    scored = sorted(range(len(docs)), key=lambda i: cosine(query, docs[i]), reverse=True)
    return scored[:k]
`,
    tests: String.raw`def _close(a, b, tol=1e-9):
    return abs(a - b) <= tol


def test_dot_and_norm():
    assert dot([1, 2, 3], [4, 5, 6]) == 32
    assert _close(norm([3, 4]), 5.0)
    assert _close(norm([0, 0, 0]), 0.0)
    try:
        dot([1, 2], [1, 2, 3])
    except ValueError:
        pass
    else:
        raise AssertionError("dot should raise ValueError on mismatched lengths")


def test_cosine_basics():
    assert _close(cosine([1, 0], [1, 0]), 1.0)
    assert _close(cosine([1, 0], [0, 1]), 0.0)
    assert _close(cosine([1, 0], [-1, 0]), -1.0)
    # Magnitude does not matter: [2, 0] points the same way as [1, 0].
    assert _close(cosine([2, 0], [1, 0]), 1.0)
    assert _close(cosine([3, 4], [3, 4]), 1.0)


def test_cosine_zero_vector():
    assert cosine([0, 0], [1, 2]) == 0.0
    assert cosine([1, 2], [0, 0]) == 0.0


def test_nearest():
    docs = [[1, 0], [0, 1], [-1, 0]]
    assert nearest([1, 0], docs) == 0
    assert nearest([0, 1], docs) == 1
    # A short query must not lose to a long document on the same topic.
    assert nearest([1, 0], [[0.1, 0.01], [10, 10]]) == 0
    try:
        nearest([1, 0], [])
    except ValueError:
        pass
    else:
        raise AssertionError("nearest should raise ValueError on empty docs")


def test_top_k():
    docs = [[1, 0], [0, 1], [0.9, 0.1], [-1, 0]]
    assert top_k([1, 0], docs, 2) == [0, 2]
    assert top_k([1, 0], docs, 10) == [0, 2, 1, 3]


def _run_tests():
    tests = [
        ("dot and norm", test_dot_and_norm),
        ("cosine basics", test_cosine_basics),
        ("cosine with a zero vector", test_cosine_zero_vector),
        ("nearest neighbour", test_nearest),
        ("top-k ordering", test_top_k),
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
      "Cosine is a dot product divided by both lengths — start with dot and norm as helpers.",
      "A zero vector has no direction; return 0.0 instead of dividing by zero.",
      "Minimal fix: cosine = dot(a, b) / (norm(a) * norm(b)); nearest keeps the index with the highest cosine; top_k sorts indices by cosine, highest first.",
    ],
  },
  bugHunt: {
    title: "The search that ranks long documents first",
    prompt: `Retrieval works for long queries and fails for short ones. The similarity function below is the suspect — the rest of the search code is correct. Find the bug and fix it.`,
    starter: String.raw`def dot(a, b):
    if len(a) != len(b):
        raise ValueError("vectors must have the same length")
    return sum(x * y for x, y in zip(a, b))


def norm(a):
    return sum(x * x for x in a) ** 0.5


def cosine(a, b):
    na, nb = norm(a), norm(b)
    if na == 0 or nb == 0:
        return 0.0
    return dot(a, b) / (na + nb)


def nearest(query, docs):
    if not docs:
        raise ValueError("no documents to search")
    best_i, best_s = 0, cosine(query, docs[0])
    for i in range(1, len(docs)):
        s = cosine(query, docs[i])
        if s > best_s:
            best_i, best_s = i, s
    return best_i
`,
    solution: String.raw`def dot(a, b):
    if len(a) != len(b):
        raise ValueError("vectors must have the same length")
    return sum(x * y for x, y in zip(a, b))


def norm(a):
    return sum(x * x for x in a) ** 0.5


def cosine(a, b):
    na, nb = norm(a), norm(b)
    if na == 0 or nb == 0:
        return 0.0
    return dot(a, b) / (na * nb)


def nearest(query, docs):
    if not docs:
        raise ValueError("no documents to search")
    best_i, best_s = 0, cosine(query, docs[0])
    for i in range(1, len(docs)):
        s = cosine(query, docs[i])
        if s > best_s:
            best_i, best_s = i, s
    return best_i
`,
    tests: String.raw`def _close(a, b, tol=1e-9):
    return abs(a - b) <= tol


def test_identical_scores_one():
    assert _close(cosine([1, 0], [1, 0]), 1.0), f"got {cosine([1, 0], [1, 0])}"
    assert _close(cosine([3, 4], [3, 4]), 1.0), f"got {cosine([3, 4], [3, 4])}"


def test_short_query_wins():
    assert nearest([1, 0], [[0.1, 0.01], [10, 10]]) == 0


def test_cosine_range():
    assert -1.0 <= cosine([2, 3], [4, -5]) <= 1.0


def _run_tests():
    tests = [
        ("identical vectors score 1.0", test_identical_scores_one),
        ("short query finds its own topic", test_short_query_wins),
        ("cosine stays in range", test_cosine_range),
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
      "Identical vectors must score 1.0. Run cosine([1, 0], [1, 0]) and see what you get.",
      "The denominator adds the two norms. Cosine similarity divides by their product.",
      "Minimal fix: return dot(a, b) / (norm(a) * norm(b)).",
    ],
  },
  quiz: [
    {
      question: "Why is cosine similarity used for document search instead of Euclidean distance?",
      options: [
        "It is faster to compute",
        "It ignores magnitude, so a long document on the same topic does not rank lower than a short one",
        "It always returns values above 0.5 for related documents",
        "Euclidean distance does not work in high dimensions",
      ],
      answer: 1,
      explain:
        "Cosine measures direction, not length. Two documents on the same topic point the same way whatever their length.",
    },
    {
      question: "What is the cosine similarity of two identical non-zero vectors?",
      options: ["0.0", "0.5", "1.0", "It depends on their length"],
      answer: 2,
      explain: "Identical direction means an angle of zero, and cos(0) = 1.0.",
    },
    {
      question: "What is the cosine similarity of two orthogonal vectors?",
      options: ["1.0", "0.0", "-1.0", "Undefined"],
      answer: 1,
      explain: "Orthogonal vectors are at 90 degrees, and cos(90°) = 0.0.",
    },
    {
      question:
        "Your semantic cache returns the wrong cached answer for short queries but works for long ones. What is the most likely cause?",
      options: [
        "The cache key is too short",
        "The similarity is a raw dot product with no normalisation, so long documents win by magnitude",
        "Short queries have no embeddings",
        "The cache expired",
      ],
      answer: 1,
      explain:
        "A raw dot product grows with vector length. Without dividing by both norms, long documents outscore short ones on the same topic.",
    },
    {
      question:
        "Two embeddings have a cosine of 0.99, but your eval says they mean different things. What do you check first?",
      options: [
        "Whether the vectors came from the same embedding model and version",
        "Whether the cosine formula is wrong",
        "Whether the vectors are too long",
        "Whether the eval set is too small",
      ],
      answer: 0,
      explain:
        "Cosine only means something inside one embedding space. Vectors from different models or versions are not comparable.",
    },
  ],
};
