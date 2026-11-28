import type { DayContent } from "./types";

/**
 * Day 3 — Attention, intuitively then mathematically.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 * Expected attention values were computed from the reference solution
 * with NumPy before the tests were written.
 */
export const day03: DayContent = {
  day: 3,
  phase: 1,
  kind: "content",
  title: "Attention, intuitively then mathematically",
  concept: "Scaled dot-product attention in NumPy",
  minutes: 80,
  sections: [
    {
      heading: "Attention is retrieval",
      text: `Attention is retrieval. Each position in the sequence asks a question — the query — and compares it against every other position's key. The positions whose keys match best get the most weight, and the output is a weighted sum of their values. It is the same shape as yesterday's nearest-neighbour search, except the weights are soft and the whole thing is differentiable.`,
      examples: [
        {
          title: "Weights from scores",
          code: String.raw`import math

scores = [1.0, 2.0, 3.0]
weights = [math.exp(s) / sum(math.exp(x) for x in scores) for s in scores]
print([round(w, 4) for w in weights])
print("they sum to", round(sum(weights), 4))`,
          expectedOutput: "[0.09, 0.2447, 0.6652]\nthey sum to 1.0",
        },
      ],
    },
    {
      heading: "The formula",
      text: `\`\`\`
scores = Q @ K.T / sqrt(d)
weights = softmax(scores)
output = weights @ V
\`\`\`

- **Q, K, V** are the query, key and value matrices, one row per position.
- **Scores** are dot products: how well each query matches each key.
- **Softmax** turns each row of scores into weights that sum to 1.
- **The output** mixes the value vectors by those weights.`,
      examples: [
        {
          title: "Softmax, step by step",
          code: String.raw`import numpy as np

def softmax(x, axis=-1):
    x = x - np.max(x, axis=axis, keepdims=True)
    e = np.exp(x)
    return e / np.sum(e, axis=axis, keepdims=True)

print(softmax(np.array([1.0, 2.0, 3.0])).round(4).tolist())
rows = softmax(np.array([[1.0, 2.0, 3.0], [0.5, 0.5, 0.5]]), axis=-1)
print([round(float(s), 6) for s in rows.sum(axis=-1).tolist()])`,
          expectedOutput: "[0.09, 0.2447, 0.6652]\n[1.0, 1.0]",
        },
        {
          title: "Attention on two positions",
          code: String.raw`import numpy as np

def softmax(x, axis=-1):
    x = x - np.max(x, axis=axis, keepdims=True)
    e = np.exp(x)
    return e / np.sum(e, axis=axis, keepdims=True)

def attention(Q, K, V):
    d = K.shape[-1]
    scores = Q @ K.T / np.sqrt(d)
    weights = softmax(scores, axis=-1)
    return weights @ V

Q = np.array([[1.0, 0.0], [0.0, 1.0]])
K = np.array([[1.0, 0.0], [0.0, 1.0]])
V = np.array([[1.0, 2.0], [3.0, 4.0]])
print(np.round(attention(Q, K, V), 4).tolist())`,
          expectedOutput: "[[1.6605, 2.6605], [2.3395, 3.3395]]",
        },
      ],
    },
    {
      heading: "Keep the numbers in range",
      text: `A dot product of two random vectors of dimension \`d\` has variance \`d\` — the scores grow with dimension. With \`d = 64\` and ordinary weights, unscaled scores land far apart, softmax saturates to nearly one-hot, and the gradients through it vanish. Dividing by \`sqrt(d)\` keeps the scores in a range where softmax still spreads weight across positions and learning can happen.

Softmax exponentiates its inputs, and \`exp(1000)\` overflows. The fix is to subtract the row maximum first — it does not change the result, because softmax is invariant to adding a constant to a row, and it keeps every exponent at or below zero.

> Why it matters in production: the scores matrix is sequence-by-sequence, so attention cost grows quadratically with context length. That is the real reason long contexts are expensive, and why chunking and retrieval exist — you cannot afford to attend to everything.`,
      examples: [
        {
          title: "exp(1000) overflows",
          code: String.raw`import math

try:
    print(math.exp(1000))
except OverflowError as e:
    print("overflow:", e)

print(math.exp(1000 - 1001))`,
          expectedOutput: "overflow: math range error\n0.36787944117144233",
        },
        {
          title: "Subtract the max first",
          code: String.raw`import numpy as np

def softmax(x):
    x = x - np.max(x)
    e = np.exp(x)
    return e / np.sum(e)

print(np.round(softmax(np.array([1000.0, 1001.0])), 4).tolist())`,
          expectedOutput: "[0.2689, 0.7311]",
        },
      ],
    },
  ],
  challenge: {
    title: "Scaled dot-product attention in NumPy",
    prompt: `Implement \`softmax\` and \`attention\` with NumPy. \`softmax\` must be numerically stable (subtract the row max first). \`attention\` divides the scores by the square root of the key dimension before the softmax.`,
    starter: String.raw`import numpy as np


def softmax(x, axis=-1):
    """Softmax along axis. Subtract the max first so large
    values cannot overflow. Rows sum to 1."""
    raise NotImplementedError("softmax is not implemented yet")


def attention(Q, K, V):
    """Scaled dot-product attention.
    Q: (n_queries, d), K: (n_keys, d), V: (n_keys, d_v).
    Returns (n_queries, d_v)."""
    raise NotImplementedError("attention is not implemented yet")
`,
    solution: String.raw`import numpy as np


def softmax(x, axis=-1):
    """Softmax along axis. Subtract the max first so large
    values cannot overflow. Rows sum to 1."""
    x = x - np.max(x, axis=axis, keepdims=True)
    e = np.exp(x)
    return e / np.sum(e, axis=axis, keepdims=True)


def attention(Q, K, V):
    """Scaled dot-product attention.
    Q: (n_queries, d), K: (n_keys, d), V: (n_keys, d_v).
    Returns (n_queries, d_v)."""
    d = K.shape[-1]
    scores = Q @ K.T / np.sqrt(d)
    weights = softmax(scores, axis=-1)
    return weights @ V
`,
    tests: String.raw`import numpy as np


def test_softmax_rows_sum_to_one():
    x = np.array([[1.0, 2.0, 3.0], [0.5, 0.5, 0.5]])
    out = softmax(x, axis=-1)
    assert np.allclose(out.sum(axis=-1), [1.0, 1.0]), f"got {out.sum(axis=-1)}"
    assert np.allclose(softmax(np.array([0.0, 0.0])), [0.5, 0.5])


def test_softmax_stable_for_large_values():
    out = softmax(np.array([1000.0, 1001.0]))
    assert np.all(np.isfinite(out)), f"got {out}"
    assert np.allclose(out, [0.26894142, 0.73105858], atol=1e-6), f"got {out}"


def test_attention_shape():
    rng = np.random.default_rng(0)
    Q = rng.normal(size=(2, 4))
    K = rng.normal(size=(3, 4))
    V = rng.normal(size=(3, 5))
    assert attention(Q, K, V).shape == (2, 5)


def test_attention_values():
    Q = np.array([[1.0, 0.0], [0.0, 1.0]])
    K = np.array([[1.0, 0.0], [0.0, 1.0]])
    V = np.array([[1.0, 2.0], [3.0, 4.0]])
    out = attention(Q, K, V)
    expected = np.array([[1.6604769, 2.6604769], [2.3395231, 3.3395231]])
    assert np.allclose(out, expected, atol=1e-6), f"got {out.tolist()}"


def test_attention_is_a_weighted_sum():
    # Every output row is a convex combination of the V rows.
    Q = np.array([[1.0, 1.0]])
    K = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
    V = np.array([[0.0, 10.0], [10.0, 0.0], [5.0, 5.0]])
    out = attention(Q, K, V)
    assert out.shape == (1, 2)
    assert 0.0 <= out[0, 0] <= 10.0 and 0.0 <= out[0, 1] <= 10.0


def _run_tests():
    tests = [
        ("softmax rows sum to one", test_softmax_rows_sum_to_one),
        ("softmax is stable for large values", test_softmax_stable_for_large_values),
        ("attention keeps the right shape", test_attention_shape),
        ("attention values", test_attention_values),
        ("attention output is a weighted sum", test_attention_is_a_weighted_sum),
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
      "Attention is three steps: scores, softmax, weighted sum.",
      "Scores are Q times K-transposed, divided by the square root of the key dimension.",
      "Minimal fix: scores = Q @ K.T / np.sqrt(d); weights = softmax(scores); return weights @ V. Softmax subtracts the row max first so large scores cannot overflow.",
    ],
  },
  bugHunt: {
    title: "The attention that only ever looks at one token",
    prompt: `The model trains, but its attention is nearly one-hot — each position only ever attends to a single other position, and the loss barely moves. The softmax below is correct; the bug is in \`attention\`. Find it and fix it.`,
    starter: String.raw`import numpy as np


def softmax(x, axis=-1):
    x = x - np.max(x, axis=axis, keepdims=True)
    e = np.exp(x)
    return e / np.sum(e, axis=axis, keepdims=True)


def attention(Q, K, V):
    scores = Q @ K.T
    weights = softmax(scores, axis=-1)
    return weights @ V
`,
    solution: String.raw`import numpy as np


def softmax(x, axis=-1):
    x = x - np.max(x, axis=axis, keepdims=True)
    e = np.exp(x)
    return e / np.sum(e, axis=axis, keepdims=True)


def attention(Q, K, V):
    d = K.shape[-1]
    scores = Q @ K.T / np.sqrt(d)
    weights = softmax(scores, axis=-1)
    return weights @ V
`,
    tests: String.raw`import numpy as np


def test_attention_values():
    Q = np.array([[1.0, 0.0], [0.0, 1.0]])
    K = np.array([[1.0, 0.0], [0.0, 1.0]])
    V = np.array([[1.0, 2.0], [3.0, 4.0]])
    out = attention(Q, K, V)
    expected = np.array([[1.6604769, 2.6604769], [2.3395231, 3.3395231]])
    assert np.allclose(out, expected, atol=1e-6), f"got {out.tolist()}"


def test_weights_spread():
    # With moderate scores the weights must spread across positions,
    # not collapse onto one of them.
    Q = np.array([[1.0, 1.0]])
    K = np.array([[1.0, 0.0], [0.0, 1.0]])
    V = np.array([[0.0, 0.0], [10.0, 10.0]])
    out = attention(Q, K, V)
    assert 2.0 < out[0, 0] < 8.0, f"got {out.tolist()}"


def _run_tests():
    tests = [
        ("attention values", test_attention_values),
        ("weights spread across positions", test_weights_spread),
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
      "The weights collapse because the scores are too large for the softmax to spread. What keeps scores in range?",
      "A dot product of d-dimensional vectors grows with d. The formula divides by something that grows with d.",
      "Minimal fix: scores = Q @ K.T / np.sqrt(d).",
    ],
  },
  quiz: [
    {
      question: "What do the attention weights for one query sum to?",
      options: ["The key dimension d", "1", "The number of positions", "The largest score"],
      answer: 1,
      explain: "Softmax turns each row of scores into weights that sum to 1.",
    },
    {
      question: "Why are the scores divided by the square root of d?",
      options: [
        "To make the output smaller",
        "Because dot products grow with dimension, and unscaled scores saturate the softmax",
        "To keep the weights as integers",
        "Because the value dimension differs from the key dimension",
      ],
      answer: 1,
      explain:
        "A dot product of d-dimensional vectors has variance d. Without scaling, the softmax saturates to nearly one-hot and gradients vanish.",
    },
    {
      question: "What is the role of V, the values?",
      options: [
        "V decides which positions get weight",
        "V is the output: a weighted sum of value vectors",
        "V stores the position of each token",
        "V is only used during training",
      ],
      answer: 1,
      explain:
        "The output is a weighted sum of the value vectors. Queries and keys decide the weights; values carry the content.",
    },
    {
      question:
        "Your attention output barely changes when the input changes. What do you suspect first?",
      options: [
        "The value matrix is all zeros",
        "The scores are so large that the softmax is saturated, so the weights ignore all but one position",
        "The sequence is too short",
        "The softmax is applied along the wrong axis",
      ],
      answer: 1,
      explain:
        "Saturated softmax outputs are nearly one-hot, so the output is always the same value vector whatever the input is.",
    },
    {
      question: "Why is attention over a 100,000-token context slow and memory-heavy?",
      options: [
        "The vocabulary is too large",
        "The scores matrix is sequence-by-sequence, so cost grows quadratically with length",
        "Softmax is slow on long rows",
        "The model has to load the weights for every token",
      ],
      answer: 1,
      explain:
        "Every query scores against every key, so the scores matrix is n by n. That is why long contexts are expensive and why retrieval exists.",
    },
  ],
};
