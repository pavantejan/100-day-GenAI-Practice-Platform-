import type { DayContent } from "./types";

export const day70: DayContent = {
  day: 70,
  phase: 4,
  kind: "content",
  title: "LoRA and QLoRA",
  concept: "Fine-tune a small model, measure the delta",
  minutes: 80,
  sections: [
    {
      heading: "Full fine-tuning is a sledgehammer",
      text: `Fine-tuning a whole model means updating every weight — billions of numbers, an optimizer state twice that size, and a GPU that costs real money. For most tasks it is also unnecessary: the model already knows the language, the facts, the reasoning. You only need to teach it the task.

LoRA — Low-Rank Adaptation — freezes the base weights and trains a small add-on instead. For each weight matrix W, it learns two tiny matrices, A and B, whose product is the update. If W is 4096 by 4096, a rank-8 LoRA trains about 65,000 numbers instead of 16 million. Same task, a fraction of the memory, and the base model stays untouched.`,
      examples: [
        {
          title: "How small is a LoRA adapter?",
          code: String.raw`d_in, d_out, r = 4096, 4096, 8
full = d_in * d_out
lora = r * d_in + r * d_out
print("full fine-tune params:", full)
print("LoRA params:", lora)
print("ratio:", round(full / lora, 1), "x smaller")`,
          expectedOutput: "full fine-tune params: 16777216\nLoRA params: 65536\nratio: 256.0 x smaller",
        },
      ],
    },
    {
      heading: "The maths: a low-rank update",
      text: `The update is delta-W = (alpha / r) times B times A, where A maps the input down to rank r and B maps it back up. Alpha over r is the scaling factor: it controls how strongly the adapter pushes the output, and it is the knob you tune when the adapter is too weak or too strong.

At inference time you can merge the adapter into the base weights — W plus delta-W — and the model runs exactly as fast as before, with no extra layers. Or you can keep adapters separate and swap them per task: one base model, one adapter for support tone, one for code review. Swapping adapters is a file copy; swapping full models is a deployment.`,
      examples: [
        {
          title: "LoRA forward pass in NumPy",
          code: String.raw`import numpy as np

x = np.array([[1.0, 0.0]])
W = np.zeros((2, 2))
A = np.array([[1.0, 1.0]])
B = np.array([[2.0], [3.0]])
alpha, r = 2.0, 1
out = x @ W.T + (x @ A.T @ B.T) * (alpha / r)
print(out)`,
          expectedOutput: "[[4. 6.]]",
        },
      ],
    },
    {
      heading: "QLoRA: the same trick, cheaper",
      text: `QLoRA adds quantisation to LoRA: the frozen base model is stored in 4-bit, and only the small adapter trains in full precision. A 7-billion-parameter model that needs 28 GB in full precision fits in about 5 GB, so it trains on a single consumer GPU.

The catch is the same as any quantisation: the base model loses a little precision, and the adapter has to work around it. For most instruction-tuning tasks the loss is small and the saving is enormous. The workflow is the same — train the adapter, measure the delta on your eval set, merge or swap — only the hardware bill changes.

> Why it matters in production: LoRA is how a team fine-tunes without a training cluster, and adapters are how one base model serves many tasks.`,
      examples: [
        {
          title: "Before and after, in one number",
          code: String.raw`before = {"accuracy": 0.62, "format_ok": 0.71}
after = {"accuracy": 0.68, "format_ok": 0.97}
for k in before:
    print(k, ":", before[k], "->", after[k],
          "(+", round(after[k] - before[k], 2), ")")`,
          expectedOutput: "accuracy : 0.62 -> 0.68 (+ 0.06 )\nformat_ok : 0.71 -> 0.97 (+ 0.26 )",
        },
      ],
    },
  ],
  challenge: 
  {
    title: "Fine-tune a small model, measure the delta",
    prompt: `Implement toy LoRA with NumPy. lora_forward(x, W, A, B, alpha, r) returns x @ W.T plus the adapter term (x @ A.T @ B.T) scaled by alpha / r. merge_weights(W, A, B, alpha, r) returns W + (alpha / r) * (B @ A). lora_param_count(d_out, d_in, r) returns r*d_out + r*d_in; full_param_count(d_out, d_in) returns d_out*d_in. mse_loss(pred, y) returns the mean squared error. train_lora_step(X, y, W, A, B, alpha, r, lr) takes one gradient step on A and B only (W frozen) for the MSE loss and returns the updated (A, B). Use the chain rule through the adapter: with scale s = alpha/r, hidden h = X @ A.T, pred = X @ W.T + s * h @ B.T.`,
    starter: String.raw`import numpy as np


def lora_forward(x, W, A, B, alpha, r):
    """Forward pass with a frozen base W plus a LoRA adapter."""
    raise NotImplementedError("lora_forward is not implemented yet")


def merge_weights(W, A, B, alpha, r):
    """Return W with the adapter merged in."""
    raise NotImplementedError("merge_weights is not implemented yet")


def lora_param_count(d_out, d_in, r):
    """Number of trainable parameters in the adapter."""
    raise NotImplementedError("lora_param_count is not implemented yet")


def full_param_count(d_out, d_in):
    """Number of parameters in a full fine-tune of W."""
    raise NotImplementedError("full_param_count is not implemented yet")


def mse_loss(pred, y):
    """Mean squared error."""
    raise NotImplementedError("mse_loss is not implemented yet")


def train_lora_step(X, y, W, A, B, alpha, r, lr):
    """One gradient step on A and B only. Return (A, B)."""
    raise NotImplementedError("train_lora_step is not implemented yet")
`,
    solution: String.raw`import numpy as np


def lora_forward(x, W, A, B, alpha, r):
    """Forward pass with a frozen base W plus a LoRA adapter."""
    scale = alpha / r
    return x @ W.T + (x @ A.T @ B.T) * scale


def merge_weights(W, A, B, alpha, r):
    """Return W with the adapter merged in."""
    return W + (alpha / r) * (B @ A)


def lora_param_count(d_out, d_in, r):
    """Number of trainable parameters in the adapter."""
    return r * d_out + r * d_in


def full_param_count(d_out, d_in):
    """Number of parameters in a full fine-tune of W."""
    return d_out * d_in


def mse_loss(pred, y):
    """Mean squared error."""
    return float(np.mean((pred - y) ** 2))


def train_lora_step(X, y, W, A, B, alpha, r, lr):
    """One gradient step on A and B only. Return (A, B)."""
    scale = alpha / r
    h = X @ A.T                      # (n, r)
    pred = X @ W.T + scale * h @ B.T  # (n, d_out)
    n = X.shape[0]
    d_pred = 2 * (pred - y) / (n * pred.shape[1])  # d loss / d pred
    d_h = scale * d_pred @ B          # (n, r)
    d_B = scale * d_pred.T @ h        # (d_out, r)
    d_A = d_h.T @ X                   # (r, d_in)
    return A - lr * d_A, B - lr * d_B
`,
    tests: String.raw`import numpy as np


def test_lora_forward_matches_merged():
    x = np.array([[1.0, 2.0], [0.5, -1.0]])
    W = np.array([[1.0, 0.0], [0.0, 1.0], [2.0, -1.0]])
    A = np.array([[0.5, 0.5]])
    B = np.array([[1.0], [0.0], [-1.0]])
    out = lora_forward(x, W, A, B, alpha=2.0, r=1)
    merged = merge_weights(W, A, B, alpha=2.0, r=1)
    expected = x @ merged.T
    assert np.allclose(out, expected)


def test_lora_forward_values():
    x = np.array([[1.0, 0.0]])
    W = np.zeros((2, 2))
    A = np.array([[1.0, 1.0]])
    B = np.array([[2.0], [3.0]])
    out = lora_forward(x, W, A, B, alpha=2.0, r=1)
    # adapter = (x @ A.T @ B.T) * (alpha/r) = [[2, 3]] * 2
    assert np.allclose(out, [[4.0, 6.0]])


def test_param_counts():
    # Full fine-tune of a 4x3 weight: 12 params. LoRA r=1: 4 + 3 = 7.
    assert lora_param_count(4, 3, 1) == 7
    assert full_param_count(4, 3) == 12
    assert lora_param_count(4, 3, 1) < full_param_count(4, 3)
    # r=2: 8 + 6 = 14, more than full — rank matters.
    assert lora_param_count(4, 3, 2) == 14


def test_merge_keeps_base_when_alpha_zero():
    W = np.array([[1.0, 2.0]])
    A = np.array([[1.0, 1.0]])
    B = np.array([[5.0]])
    merged = merge_weights(W, A, B, alpha=0.0, r=1)
    assert np.allclose(merged, W)


def test_training_reduces_loss():
    rng = np.random.default_rng(0)
    X = rng.normal(size=(8, 2))
    W = np.zeros((1, 2))
    A = rng.normal(size=(1, 2)) * 0.1
    B = rng.normal(size=(1, 1)) * 0.1
    y = (X @ np.array([1.0, -1.0])).reshape(-1, 1)
    before = mse_loss(lora_forward(X, W, A, B, 1.0, 1), y)
    A2, B2 = train_lora_step(X, y, W, A, B, alpha=1.0, r=1, lr=0.05)
    after = mse_loss(lora_forward(X, W, A2, B2, 1.0, 1), y)
    assert after < before

def _run_tests():
    tests = [
        ("LoRA forward matches merged weights", test_lora_forward_matches_merged),
        ("LoRA forward scales by alpha over r", test_lora_forward_values),
        ("LoRA trains fewer parameters than full fine-tuning", test_param_counts),
        ("alpha zero leaves the base weights alone", test_merge_keeps_base_when_alpha_zero),
        ("one gradient step reduces the loss", test_training_reduces_loss),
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
      "The adapter term is (x @ A.T @ B.T) times alpha/r. A is (r, d_in) and B is (d_out, r), so the product has the shape of W.",
      "For the gradient step, work backwards: d_pred is 2*(pred - y)/n, then d_h = scale * d_pred @ B, d_B = scale * d_pred.T @ h, d_A = d_h.T @ X.",
      "Minimal fix: forward adds the scaled adapter term; merge returns W + (alpha/r)*(B @ A); param counts are r*d_out + r*d_in versus d_out*d_in; the step updates only A and B with the chain-rule gradients above.",
    ],
  },
  bugHunt: 
  {
    title: "The adapter that ignored its own scaling",
    prompt: `The LoRA adapter trained, but doubling alpha did nothing — the outputs never changed. The forward pass below is the suspect. Only lora_forward is wrong.`,
    starter: String.raw`import numpy as np


def lora_forward(x, W, A, B, alpha, r):
    """Forward pass with a frozen base W plus a LoRA adapter."""
    return x @ W.T + (x @ A.T @ B.T)
`,
    solution: String.raw`import numpy as np


def lora_forward(x, W, A, B, alpha, r):
    """Forward pass with a frozen base W plus a LoRA adapter."""
    scale = alpha / r
    return x @ W.T + (x @ A.T @ B.T) * scale
`,
    tests: String.raw`import numpy as np


def test_scaling_is_alpha_over_r():
    x = np.array([[1.0, 0.0]])
    W = np.zeros((2, 2))
    A = np.array([[1.0, 1.0]])
    B = np.array([[2.0], [3.0]])
    out = lora_forward(x, W, A, B, alpha=2.0, r=1)
    assert np.allclose(out, [[4.0, 6.0]])


def test_scaling_with_rank_two():
    x = np.array([[1.0, 1.0]])
    W = np.zeros((1, 2))
    A = np.array([[1.0, 0.0], [0.0, 1.0]])
    B = np.array([[1.0, 1.0]])
    # alpha=4, r=2 -> scale 2; x @ A.T = [1, 1], @ B.T = 2, * 2 = 4
    out = lora_forward(x, W, A, B, alpha=4.0, r=2)
    assert np.allclose(out, [[4.0]])

def _run_tests():
    tests = [
        ("forward scales the adapter by alpha over r", test_scaling_is_alpha_over_r),
        ("rank two scales by alpha over two", test_scaling_with_rank_two),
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
      "Alpha is supposed to control how strongly the adapter pushes the output. Where does alpha appear in the buggy code?",
      "It does not appear at all — the adapter term is added unscaled, so alpha and r have no effect.",
      "Minimal fix: multiply the adapter term by alpha / r.",
    ],
  },
  quiz: [
    {
      question: "What does LoRA train, and what stays frozen?",
      options: [
        "It trains the whole model",
        "It freezes the base weights and trains only two small matrices A and B per adapted layer",
        "It trains only the embeddings",
        "It freezes everything and trains nothing",
      ],
      answer: 1,
      explain: "LoRA keeps W frozen and learns a low-rank update delta-W = B @ A. The adapter is a tiny fraction of the parameters.",
    },
    {
      question: "For a 4096x4096 weight matrix with rank 8, how many parameters does LoRA train?",
      options: [
        "16,777,216",
        "65,536",
        "8",
        "4096",
      ],
      answer: 1,
      explain: "r*d_in + r*d_out = 8*4096 + 8*4096 = 65,536 — about 256x fewer than the full 16.7 million.",
    },
    {
      question: "What does alpha / r control in LoRA?",
      options: [
        "The learning rate",
        "How strongly the adapter's update affects the output",
        "The number of training steps",
        "The rank of the adapter",
      ],
      answer: 1,
      explain: "The adapter term is scaled by alpha/r. Raise alpha and the adapter pushes harder; the ratio is the tuning knob for adapter strength.",
    },
    {
      question: "Why can LoRA adapters be swapped per task?",
      options: [
        "Adapters are small files, and the base model stays untouched — one base, many adapters",
        "Adapters contain the whole model",
        "Swapping is required by law",
        "The base model changes with each adapter",
      ],
      answer: 0,
      explain: "Because W never changes, one base model can serve many tasks by loading a different small adapter file. Swapping full models would be a deployment.",
    },
    {
      question: "What does QLoRA add on top of LoRA?",
      options: [
        "A bigger rank",
        "The frozen base model stored in 4-bit, so a 7B model trains on a single consumer GPU",
        "A second adapter",
        "No quantisation at all",
      ],
      answer: 1,
      explain: "QLoRA quantises the frozen base to 4-bit and trains only the adapter in full precision — same workflow, a much smaller hardware bill.",
    },
  ],
};
