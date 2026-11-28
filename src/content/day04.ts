import type { DayContent } from "./types";

/**
 * Day 4 — Transformer block anatomy.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 * Expected block outputs were computed from the reference solution
 * with NumPy before the tests were written.
 */
export const day04: DayContent = {
  day: 4,
  phase: 1,
  kind: "content",
  title: "Transformer block anatomy",
  concept: "One Transformer block, attention plus FFN plus norms",
  minutes: 80,
  sections: [
    {
      heading: "One block, repeated",
      text: `One Transformer block is the whole model, repeated. It has two sublayers, each wrapped in a residual connection, and each sublayer is preceded by a layer norm:

\`\`\`
x = x + attention(layernorm(x))
x = x + feedforward(layernorm(x))
\`\`\`

That is the pre-norm block — the layout every modern model uses.`,
      examples: [
        {
          title: "A residual connection",
          code: String.raw`x = [1.0, 2.0, 3.0]

def sublayer(v):
    return [0.1 * n for n in v]

out = [a + b for a, b in zip(x, sublayer(x))]
print(out)
print("the input survives the layer:", out[0] > x[0])`,
          expectedOutput: "[1.1, 2.2, 3.3]\nthe input survives the layer: True",
        },
      ],
    },
    {
      heading: "The three parts",
      text: `- **Self-attention** lets each position gather information from every other position. You built it yesterday.
- **The feed-forward network (FFN)** works on each position on its own: a linear layer up to a wider dimension, a ReLU, and a linear layer back down. It is where most of the parameters live, and it is the only place a position's representation gets transformed without talking to other positions.
- **Residual connections** add each sublayer's output back to its input. Without them, the signal would wash out through dozens of layers. With them, a layer only has to learn what to *change*, and the gradient has a direct path back.`,
      examples: [
        {
          title: "ReLU keeps the positives",
          code: String.raw`def relu(v):
    return [max(0.0, n) for n in v]

print(relu([-2.0, 0.0, 3.0]))`,
          expectedOutput: "[0.0, 0.0, 3.0]",
        },
        {
          title: "Feed-forward, up and back down",
          code: String.raw`import numpy as np

x = np.array([1.0, 2.0])
up = np.array([[1.0, 0.0, 1.0], [0.0, 1.0, 1.0]])
down = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
hidden = np.maximum(0, x @ up)
print("wider:", hidden.tolist())
print("back down:", (hidden @ down).tolist())`,
          expectedOutput: "wider: [1.0, 2.0, 3.0]\nback down: [4.0, 5.0]",
        },
      ],
    },
    {
      heading: "Layer norm",
      text: `Layer norm standardises each position's vector to zero mean and unit variance, over its own features — not across the batch. It keeps activations in a range where the next layer can learn, whatever the scale of the input was. It has no learned parameters in this toy version; real models add a per-feature scale and shift.

> Why it matters in production: when a model misbehaves, the block is where you look. Vanishing signal points at the residuals, unstable activations point at the norms, and a layer that contributes nothing shows up as an attention map that never changes. Knowing what each part is for turns "the model is bad" into a checkable hypothesis. Pre-norm versus post-norm is not trivia either: post-norm (norm after the residual) was the original Transformer; pre-norm trains more stably at depth, which is why the models you run at work use it.`,
      examples: [
        {
          title: "Normalise one position",
          code: String.raw`import numpy as np

def layernorm(x, eps=1e-5):
    mean = np.mean(x, axis=-1, keepdims=True)
    var = np.var(x, axis=-1, keepdims=True)
    return (x - mean) / np.sqrt(var + eps)

out = layernorm(np.array([1.0, 2.0, 3.0]))
print(np.round(out, 4).tolist())
print("mean:", round(float(np.mean(out)), 6))
print("std:", round(float(np.std(out)), 6))`,
          expectedOutput: "[-1.2247, 0.0, 1.2247]\nmean: 0.0\nstd: 0.999993",
        },
      ],
    },
  ],
  challenge: {
    title: "Implement one Transformer block",
    prompt: `Implement \`layernorm\`, \`relu\` and \`transformer_block\` with NumPy. The block is pre-norm: normalise before each sublayer, add the residual after it. \`softmax\` is given. The parameter dict holds \`Wq, Wk, Wv, Wo, W1, b1, W2, b2\`.`,
    starter: String.raw`import numpy as np


def softmax(x, axis=-1):
    x = x - np.max(x, axis=axis, keepdims=True)
    e = np.exp(x)
    return e / np.sum(e, axis=axis, keepdims=True)


def layernorm(x, eps=1e-5):
    """Normalise each row to zero mean and unit variance."""
    raise NotImplementedError("layernorm is not implemented yet")


def relu(x):
    """Element-wise ReLU."""
    raise NotImplementedError("relu is not implemented yet")


def transformer_block(x, params):
    """One pre-norm Transformer block.
    x: (seq, d). params: Wq, Wk, Wv, Wo, W1, b1, W2, b2.
    Returns (seq, d)."""
    raise NotImplementedError("transformer_block is not implemented yet")
`,
    solution: String.raw`import numpy as np


def softmax(x, axis=-1):
    x = x - np.max(x, axis=axis, keepdims=True)
    e = np.exp(x)
    return e / np.sum(e, axis=axis, keepdims=True)


def layernorm(x, eps=1e-5):
    """Normalise each row to zero mean and unit variance."""
    mean = np.mean(x, axis=-1, keepdims=True)
    var = np.var(x, axis=-1, keepdims=True)
    return (x - mean) / np.sqrt(var + eps)


def relu(x):
    """Element-wise ReLU."""
    return np.maximum(0, x)


def transformer_block(x, params):
    """One pre-norm Transformer block.
    x: (seq, d). params: Wq, Wk, Wv, Wo, W1, b1, W2, b2.
    Returns (seq, d)."""
    h = layernorm(x)
    Q = h @ params["Wq"]
    K = h @ params["Wk"]
    V = h @ params["Wv"]
    d = K.shape[-1]
    attn = softmax(Q @ K.T / np.sqrt(d), axis=-1) @ V @ params["Wo"]
    x = x + attn
    h = layernorm(x)
    ffn = relu(h @ params["W1"] + params["b1"]) @ params["W2"] + params["b2"]
    return x + ffn
`,
    tests: String.raw`import numpy as np


def _params(rng=None, d=4, f=8):
    if rng is None:
        rng = np.random.default_rng(7)
    return {
        "Wq": rng.normal(0, 0.5, (d, d)),
        "Wk": rng.normal(0, 0.5, (d, d)),
        "Wv": rng.normal(0, 0.5, (d, d)),
        "Wo": rng.normal(0, 0.5, (d, d)),
        "W1": rng.normal(0, 0.5, (d, f)),
        "b1": np.zeros(f),
        "W2": rng.normal(0, 0.5, (f, d)),
        "b2": np.zeros(d),
    }


def test_layernorm():
    x = np.array([[1.0, 2.0, 3.0, 4.0], [10.0, 10.0, 10.0, 10.0]])
    out = layernorm(x)
    assert np.allclose(out.mean(axis=-1), [0.0, 0.0], atol=1e-6), f"got {out.mean(axis=-1)}"
    assert np.allclose(out.std(axis=-1), [1.0, 0.0], atol=1e-4), f"got {out.std(axis=-1)}"


def test_relu():
    assert np.array_equal(relu(np.array([-2.0, 0.0, 3.0])), np.array([0.0, 0.0, 3.0]))


def test_block_shape():
    rng = np.random.default_rng(1)
    x = rng.normal(size=(3, 4))
    assert transformer_block(x, _params()).shape == (3, 4)


def test_block_zero_weights_is_identity():
    rng = np.random.default_rng(1)
    x = rng.normal(size=(3, 4))
    p0 = {k: np.zeros_like(v) for k, v in _params().items()}
    assert np.allclose(transformer_block(x, p0), x), "residuals must carry the input through"


def test_block_values():
    rng = np.random.default_rng(7)
    params = _params(rng)
    x = rng.normal(0, 1, (3, 4))
    out = transformer_block(x, params)
    expected = np.array([
        [-3.9689, 0.9571, -3.6774, 1.2205],
        [-0.4647, -1.6256, 0.7928, 0.5966],
        [-0.3738, -0.6293, -0.2022, -1.0524],
    ])
    assert np.allclose(out, expected, atol=1e-3), f"got {np.round(out, 4).tolist()}"


def _run_tests():
    tests = [
        ("layernorm normalises rows", test_layernorm),
        ("relu", test_relu),
        ("block keeps the shape", test_block_shape),
        ("zero weights leave the input unchanged", test_block_zero_weights_is_identity),
        ("block values", test_block_values),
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
      "The block is two residual steps: attention, then the feed-forward network, each preceded by a layer norm.",
      "Pre-norm means the norm goes inside the residual: x = x + attention(layernorm(x)), then x = x + ffn(layernorm(x)).",
      "Minimal fix: h = layernorm(x); attn = softmax(h @ Wq @ (h @ Wk).T / sqrt(d)) @ (h @ Wv) @ Wo; x = x + attn; then the same shape for the FFN with relu(h @ W1 + b1) @ W2 + b2.",
    ],
  },
  bugHunt: {
    title: "The block that forgets its input",
    prompt: `A Transformer block that was just added returns near-zero output for every input, and the layers above it see nothing. The norm, the FFN and the attention are all correct — the bug is in how the block is assembled. Find it and fix it.`,
    starter: String.raw`import numpy as np


def softmax(x, axis=-1):
    x = x - np.max(x, axis=axis, keepdims=True)
    e = np.exp(x)
    return e / np.sum(e, axis=axis, keepdims=True)


def layernorm(x, eps=1e-5):
    mean = np.mean(x, axis=-1, keepdims=True)
    var = np.var(x, axis=-1, keepdims=True)
    return (x - mean) / np.sqrt(var + eps)


def relu(x):
    return np.maximum(0, x)


def transformer_block(x, params):
    h = layernorm(x)
    Q = h @ params["Wq"]
    K = h @ params["Wk"]
    V = h @ params["Wv"]
    d = K.shape[-1]
    attn = softmax(Q @ K.T / np.sqrt(d), axis=-1) @ V @ params["Wo"]
    x = attn
    h = layernorm(x)
    ffn = relu(h @ params["W1"] + params["b1"]) @ params["W2"] + params["b2"]
    return ffn
`,
    solution: String.raw`import numpy as np


def softmax(x, axis=-1):
    x = x - np.max(x, axis=axis, keepdims=True)
    e = np.exp(x)
    return e / np.sum(e, axis=axis, keepdims=True)


def layernorm(x, eps=1e-5):
    mean = np.mean(x, axis=-1, keepdims=True)
    var = np.var(x, axis=-1, keepdims=True)
    return (x - mean) / np.sqrt(var + eps)


def relu(x):
    return np.maximum(0, x)


def transformer_block(x, params):
    h = layernorm(x)
    Q = h @ params["Wq"]
    K = h @ params["Wk"]
    V = h @ params["Wv"]
    d = K.shape[-1]
    attn = softmax(Q @ K.T / np.sqrt(d), axis=-1) @ V @ params["Wo"]
    x = x + attn
    h = layernorm(x)
    ffn = relu(h @ params["W1"] + params["b1"]) @ params["W2"] + params["b2"]
    return x + ffn
`,
    tests: String.raw`import numpy as np


def _params(rng=None, d=4, f=8):
    if rng is None:
        rng = np.random.default_rng(7)
    return {
        "Wq": rng.normal(0, 0.5, (d, d)),
        "Wk": rng.normal(0, 0.5, (d, d)),
        "Wv": rng.normal(0, 0.5, (d, d)),
        "Wo": rng.normal(0, 0.5, (d, d)),
        "W1": rng.normal(0, 0.5, (d, f)),
        "b1": np.zeros(f),
        "W2": rng.normal(0, 0.5, (f, d)),
        "b2": np.zeros(d),
    }


def test_zero_weights_is_identity():
    rng = np.random.default_rng(1)
    x = rng.normal(size=(3, 4))
    p0 = {k: np.zeros_like(v) for k, v in _params().items()}
    assert np.allclose(transformer_block(x, p0), x), f"got {transformer_block(x, p0)}"


def test_block_values():
    rng = np.random.default_rng(7)
    params = _params(rng)
    x = rng.normal(0, 1, (3, 4))
    out = transformer_block(x, params)
    expected = np.array([
        [-3.9689, 0.9571, -3.6774, 1.2205],
        [-0.4647, -1.6256, 0.7928, 0.5966],
        [-0.3738, -0.6293, -0.2022, -1.0524],
    ])
    assert np.allclose(out, expected, atol=1e-3), f"got {np.round(out, 4).tolist()}"


def _run_tests():
    tests = [
        ("zero weights leave the input unchanged", test_zero_weights_is_identity),
        ("block values", test_block_values),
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
      "With all weights at zero, what should the block return? Run that case and see what it actually returns.",
      "The residual connection is the input added back after each sublayer. One of the two is missing.",
      "Minimal fix: x = x + attn after attention, and return x + ffn after the feed-forward network.",
    ],
  },
  quiz: [
    {
      question: "What does the residual connection in a Transformer block do?",
      options: [
        "It normalises the activations",
        "It adds each sublayer's input back to its output, so the signal and the gradient have a direct path",
        "It mixes information between positions",
        "It reduces the number of parameters",
      ],
      answer: 1,
      explain:
        "A residual lets a layer learn only what to change, and gives the gradient a direct path back through dozens of layers.",
    },
    {
      question: "In a pre-norm block, where does the layer norm sit?",
      options: [
        "After each residual addition",
        "Before each sublayer, inside the residual",
        "Only once, at the very start of the model",
        "After the feed-forward network only",
      ],
      answer: 1,
      explain:
        "Pre-norm normalises before attention and before the FFN, inside each residual branch. It trains more stably at depth.",
    },
    {
      question: "What does the feed-forward network do that attention does not?",
      options: [
        "It mixes information between positions",
        "It transforms each position on its own, with most of the block's parameters",
        "It normalises the activations",
        "It decides the attention weights",
      ],
      answer: 1,
      explain:
        "The FFN is per-position: a linear layer up, a ReLU, a linear layer down. Attention mixes positions; the FFN transforms each one.",
    },
    {
      question:
        "A block returns near-zero output for every input, and the layers above it see nothing. What is the most likely cause?",
      options: [
        "The layer norm is dividing by zero",
        "A residual connection is missing, so the input signal is dropped",
        "The attention weights are uniform",
        "The FFN is too wide",
      ],
      answer: 1,
      explain:
        "Without the residual, the block's output is only what the sublayer produces. With small or zero weights, that is near zero — the input is lost.",
    },
    {
      question: "Why does layer norm normalise over each position's own features, not across the batch?",
      options: [
        "Because the batch size is always 1",
        "Because it must work the same for one sequence at inference as for a batch in training",
        "Because batch statistics are too noisy",
        "Because it is cheaper to compute",
      ],
      answer: 1,
      explain:
        "Layer norm depends only on the single example, so inference on one sequence behaves exactly like training. Batch norm would not.",
    },
  ],
};
