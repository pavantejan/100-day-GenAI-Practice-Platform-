import type { DayContent } from "./types";

export const day71: DayContent = {
  day: 71,
  phase: 4,
  kind: "content",
  title: "Quantisation: INT8 and INT4, GGUF",
  concept: "Quantise a model, measure quality vs size",
  minutes: 80,
  sections: [
    {
      heading: "Weights are numbers with too many digits",
      text: `A model weight in FP32 is 4 bytes. A 7-billion-parameter model is 28 GB — too big for a laptop, too big for a phone, and expensive to serve. But most of those digits carry no information: the difference between 0.123456 and 0.123 is not what makes the model smart.

Quantisation stores each weight as a small integer plus a scale. INT8 uses 1 byte per weight, INT4 uses half a byte. The weight is recovered as integer times scale, with a small rounding error. The model gets 4x or 8x smaller, and if the error is small enough, it barely notices.`,
      examples: [
        {
          title: "One weight, quantised",
          code: String.raw`import numpy as np

w = np.array([0.5, -0.25, 0.125])
scale = np.max(np.abs(w)) / 127
q = np.round(w / scale).astype(int)
print("scale:", round(float(scale), 6))
print("quantised:", q.tolist())
print("back:", np.round(q * scale, 4).tolist())`,
          expectedOutput: "scale: 0.003937\nquantised: [127, -64, 32]\nback: [0.5, -0.252, 0.126]",
        },
      ],
    },
    {
      heading: "INT8 vs INT4: the quality-size trade",
      text: `INT8 is nearly free: the rounding error is tiny, and most models lose nothing measurable. It is the default first step — halve the memory, keep the quality. INT4 is where the trade gets real: the model is 8x smaller than FP32, but the error is 16x larger than INT8, and some capabilities degrade first — usually the ones that need precise numbers, like arithmetic or long structured output.

Measure the trade, do not guess it. Quantise, run your eval set, and compare quality against size. A model that is 8x smaller and 2% worse is a good deal for a phone; the same model is a bad deal for a billing system. GGUF is the file format that made this practical: it stores the quantised weights with the metadata, so llama.cpp and friends can load INT4 models on a laptop CPU.`,
      examples: [
        {
          title: "INT4 error is bigger than INT8 error",
          code: String.raw`import numpy as np

w = np.linspace(-1, 1, 101)
for bits, levels in [(8, 127), (4, 7)]:
    scale = 1.0 / levels
    q = np.clip(np.round(w / scale), -levels, levels)
    err = float(np.mean((q * scale - w) ** 2))
    print("INT" + str(bits), "mse:", round(err, 6))`,
          expectedOutput: "INT8 mse: 5e-06\nINT4 mse: 0.001685",
        },
      ],
    },
    {
      heading: "Per-group scales beat one global scale",
      text: `One scale for a whole tensor is crude: a single outlier weight stretches the scale and crushes everything else into a few levels. Real quantisers use per-group scales — a separate scale for every 32 or 128 weights — so an outlier only damages its own group.

That is also why quantisation can silently degrade one capability: if the weights that matter for arithmetic happen to share a group with an outlier, arithmetic gets worse while everything else looks fine. The fix is the same as always: measure per capability, not just one overall score, and check the evals that exercise the fragile skills.

> Why it matters in production: quantisation is what turns a model you can only run on a GPU cluster into a model you can ship on a laptop. The size saving is the point; the quality measurement is the price of admission.`,
      examples: [
        {
          title: "Size of a 7B model at each precision",
          code: String.raw`params = 7_000_000_000
for name, bits in [("FP32", 32), ("FP16", 16), ("INT8", 8), ("INT4", 4)]:
    gb = params * bits / 8 / 1e9
    print(name, ":", round(gb, 2), "GB")`,
          expectedOutput: "FP32 : 28.0 GB\nFP16 : 14.0 GB\nINT8 : 7.0 GB\nINT4 : 3.5 GB",
        },
      ],
    },
  ],
  challenge: 
  {
    title: "Quantise a model, measure quality vs size",
    prompt: `Implement toy quantisation with NumPy. quantize_int8(w) returns (q, scale) where scale = max(abs(w)) / 127 (1.0 when all weights are zero) and q is the rounded, clipped integer array in [-127, 127]. quantize_int4(w) is the same with 7 levels. dequantize(q, scale) returns q * scale. quant_error(w, w_back) returns the mean squared error. size_bytes(n_params, bits) returns n_params * bits / 8.`,
    starter: String.raw`import numpy as np


def quantize_int8(w):
    """Return (int8 codes, scale). Codes in [-127, 127]."""
    raise NotImplementedError("quantize_int8 is not implemented yet")


def quantize_int4(w):
    """Return (int4 codes, scale). Codes in [-7, 7]."""
    raise NotImplementedError("quantize_int4 is not implemented yet")


def dequantize(q, scale):
    """Recover approximate weights from codes and scale."""
    raise NotImplementedError("dequantize is not implemented yet")


def quant_error(w, w_back):
    """Mean squared error between original and recovered weights."""
    raise NotImplementedError("quant_error is not implemented yet")


def size_bytes(n_params, bits):
    """Bytes to store n_params at the given bit-width."""
    raise NotImplementedError("size_bytes is not implemented yet")
`,
    solution: String.raw`import numpy as np


def _quantize(w, levels):
    top = float(np.max(np.abs(w))) if w.size else 0.0
    scale = top / levels if top > 0 else 1.0
    q = np.clip(np.round(w / scale), -levels, levels).astype(int)
    return q, scale


def quantize_int8(w):
    """Return (int8 codes, scale). Codes in [-127, 127]."""
    return _quantize(w, 127)


def quantize_int4(w):
    """Return (int4 codes, scale). Codes in [-7, 7]."""
    return _quantize(w, 7)


def dequantize(q, scale):
    """Recover approximate weights from codes and scale."""
    return q * scale


def quant_error(w, w_back):
    """Mean squared error between original and recovered weights."""
    return float(np.mean((w - w_back) ** 2))


def size_bytes(n_params, bits):
    """Bytes to store n_params at the given bit-width."""
    return n_params * bits // 8
`,
    tests: String.raw`import numpy as np


def test_quantize_int8_values():
    w = np.array([-1.0, 0.5, 1.0, 0.0])
    q, scale = quantize_int8(w)
    assert abs(scale - 1.0 / 127) < 1e-9
    assert list(q) == [-127, 64, 127, 0]


def test_dequantize_roundtrip():
    w = np.array([-1.0, 0.5, 1.0, -0.25, 0.75])
    q, scale = quantize_int8(w)
    back = dequantize(q, scale)
    assert np.max(np.abs(back - w)) < 0.01


def test_quant_error_small():
    w = np.linspace(-1, 1, 101)
    q, scale = quantize_int8(w)
    err = quant_error(w, dequantize(q, scale))
    assert err < 0.0001


def test_int4_vs_int8():
    w = np.linspace(-1, 1, 101)
    q8, s8 = quantize_int8(w)
    q4, s4 = quantize_int4(w)
    assert quant_error(w, dequantize(q8, s8)) < quant_error(w, dequantize(q4, s4))
    assert list(q4) == [int(v) for v in np.clip(np.round(w / s4), -7, 7)]


def test_size_bytes():
    assert size_bytes(1000, 8) == 1000
    assert size_bytes(1000, 4) == 500
    assert size_bytes(1000, 32) == 4000
    assert size_bytes(7_000_000_000, 4) == 3_500_000_000


def test_zero_weights():
    q, scale = quantize_int8(np.zeros(4))
    assert scale == 1.0
    assert list(q) == [0, 0, 0, 0]

def _run_tests():
    tests = [
        ("int8 values and scale are exact", test_quantize_int8_values),
        ("dequantised weights are close to the originals", test_dequantize_roundtrip),
        ("quantisation error is tiny for int8", test_quant_error_small),
        ("int4 is coarser than int8", test_int4_vs_int8),
        ("size scales with bit-width", test_size_bytes),
        ("all-zero weights do not divide by zero", test_zero_weights),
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
      "Scale is the largest absolute weight divided by the top code (127 for INT8, 7 for INT4). Guard the all-zero case so you never divide by zero.",
      "Codes are round(w / scale), clipped to the range. Dequantising is just codes times scale.",
      "Minimal fix: scale = max(abs(w))/levels or 1.0 when zero; q = clip(round(w/scale), -levels, levels); error is mean((w - back)^2); size is n*bits/8.",
    ],
  },
  bugHunt: 
  {
    title: "The quantiser that threw away half the range",
    prompt: `The INT8 model was noticeably worse than expected, and the quantised weights looked oddly small. The quantiser below is the suspect. Only quantize_int8 is wrong.`,
    starter: String.raw`import numpy as np


def quantize_int8(w):
    """Return (int8 codes, scale). Codes in [-127, 127]."""
    top = float(np.max(np.abs(w))) if w.size else 0.0
    scale = top / 255 if top > 0 else 1.0
    q = np.clip(np.round(w / scale), -127, 127).astype(int)
    return q, scale
`,
    solution: String.raw`import numpy as np


def quantize_int8(w):
    """Return (int8 codes, scale). Codes in [-127, 127]."""
    top = float(np.max(np.abs(w))) if w.size else 0.0
    scale = top / 127 if top > 0 else 1.0
    q = np.clip(np.round(w / scale), -127, 127).astype(int)
    return q, scale
`,
    tests: String.raw`import numpy as np


def test_int8_scale_is_max_over_127():
    w = np.array([-1.0, 0.5, 1.0])
    q, scale = quantize_int8(w)
    assert abs(scale - 1.0 / 127) < 1e-9
    assert list(q) == [-127, 64, 127]


def test_small_values_keep_resolution():
    w = np.array([0.3, -0.3, 0.1])
    q, scale = quantize_int8(w)
    # scale is 0.3/127, so 0.3 -> 127 and 0.1 -> round(42.33) = 42.
    assert list(q) == [127, -127, 42]

def _run_tests():
    tests = [
        ("scale is max over 127, not 255", test_int8_scale_is_max_over_127),
        ("small values keep their resolution", test_small_values_keep_resolution),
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
      "INT8 codes run from -127 to 127 — 127 levels each side. What divisor would map the largest weight to the largest code?",
      "The buggy code divides by 255, so the largest weight only reaches code 127 after clipping — and small weights get half the resolution they should.",
      "Minimal fix: divide by 127, not 255.",
    ],
  },
  quiz: [
    {
      question: "What does quantisation store for each weight?",
      options: [
        "The exact float",
        "A small integer code plus a shared scale, recovered as code times scale",
        "The weight's position in the file",
        "A compressed string",
      ],
      answer: 1,
      explain: "Quantisation replaces each float with an integer code and one scale per tensor or group. Dequantising multiplies them back, with a small rounding error.",
    },
    {
      question: "How big is a 7B-parameter model in INT4?",
      options: [
        "28 GB",
        "14 GB",
        "About 3.5 GB",
        "700 MB",
      ],
      answer: 2,
      explain: "7 billion params times 4 bits is 28 billion bits, 3.5 GB. INT4 is 8x smaller than FP32's 28 GB.",
    },
    {
      question: "Why is INT8 nearly free while INT4 costs quality?",
      options: [
        "INT8 is newer",
        "INT8's rounding error is 16x smaller than INT4's, so most models lose nothing measurable",
        "INT4 is not supported",
        "INT8 uses more memory",
      ],
      answer: 1,
      explain: "127 levels versus 7 levels: the INT8 step is far finer, so the error is far smaller. INT4's coarse steps hurt precision-sensitive capabilities first.",
    },
    {
      question: "Why use per-group scales instead of one scale for the whole tensor?",
      options: [
        "It is faster",
        "One outlier weight stretches a global scale and crushes everything else into a few levels; per-group scales contain the damage",
        "Groups are required by GGUF",
        "It makes the file smaller",
      ],
      answer: 1,
      explain: "A single outlier with a global scale wastes the whole range. Per-group scales let each block of weights use its own range.",
    },
    {
      question: "What is GGUF?",
      options: [
        "A training framework",
        "A file format for storing quantised models with their metadata, loadable by CPU runtimes like llama.cpp",
        "A quantisation algorithm",
        "A GPU driver",
      ],
      answer: 1,
      explain: "GGUF packages quantised weights plus metadata (architecture, tokenizer, scales) into one file that local runtimes can load directly.",
    },
  ],
};
