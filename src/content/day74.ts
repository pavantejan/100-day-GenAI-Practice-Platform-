import type { DayContent } from "./types";

/**
 * Day 74 — Distillation: teach a small model.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 * The teacher and student are pure-Python probability vectors — no
 * training framework is used. Before/after metrics reporting lives in
 * day 63's regression suite; this day measures the distillation delta.
 */
export const day74: DayContent = {
  day: 74,
  phase: 4,
  kind: "content",
  title: "Distillation: teach a small model",
  concept: "Distil a big model into a small one, measure the delta",
  minutes: 80,
  sections: [
    {
      heading: "The teacher knows more than the labels",
      text: `A big teacher model does not just know the right answer — it knows how close the wrong answers were. Asked "is this refund eligible?", it might put 0.85 on "yes", 0.12 on "maybe" and 0.03 on "no". That spread is information: it says "yes, but this case is borderline". A hard label — just "yes" — throws it away.

Distillation trains a small student model on the teacher's soft labels instead of the hard ones. The student learns the teacher's confidence, not just its verdicts, and that is why a student with a tenth of the parameters can keep most of the teacher's accuracy. The technique is old, the use case is new: a 70B teacher that costs a fortune to serve becomes a 7B student that runs on one GPU.`,
      examples: [
        {
          title: "Soft labels carry the teacher's doubt",
          code: String.raw`teacher = {"yes": 0.85, "maybe": 0.12, "no": 0.03}
hard = {"yes": 1.0, "maybe": 0.0, "no": 0.0}
print("teacher says yes with", teacher["yes"])
print("teacher also gives maybe", teacher["maybe"])
print("hard label gives maybe", hard["maybe"])`,
          expectedOutput: "teacher says yes with 0.85\nteacher also gives maybe 0.12\nhard label gives maybe 0.0",
        },
        {
          title: "Temperature softens the distribution",
          code: String.raw`import math


def temperature_softmax(logits, temperature):
    scaled = [x / temperature for x in logits]
    top = max(scaled)
    exps = [math.exp(x - top) for x in scaled]
    total = sum(exps)
    return [round(e / total, 4) for e in exps]


print(temperature_softmax([2.0, 1.0, 0.0], 1.0))
print(temperature_softmax([2.0, 1.0, 0.0], 4.0))`,
          expectedOutput: "[0.6652, 0.2447, 0.09]\n[0.4192, 0.3265, 0.2543]",
        },
      ],
    },
    {
      heading: "Distil, then measure the delta",
      text: `The distillation loop is simple: run the teacher over the training set, collect its soft labels, and train the student to match them — usually with a temperature above 1 so the small differences between wrong answers stay visible, and a mix of soft-label loss and hard-label loss so the student still learns the right answer.

Then measure the delta — teacher versus student, on the same eval set, on three numbers: accuracy (how much did we lose?), size (how much smaller is the student?) and latency (how much faster is it?). A good distillation keeps 95% of the accuracy at a tenth of the size. A bad one keeps the size and loses the accuracy — in which case the student was trained on hard labels, or the temperature was 1 and the soft information never reached it.

Note what this day does not repeat: the before/after metrics report — thresholds, regression suites, ship-or-iterate verdicts — lives in Day 63. Here the delta is the distillation trade itself: accuracy lost against size and latency won.`,
      examples: [
        {
          title: "The distillation delta, in one table",
          code: String.raw`teacher = {"accuracy": 0.92, "size_mb": 140000, "latency_ms": 850}
student = {"accuracy": 0.89, "size_mb": 14000, "latency_ms": 120}
print("accuracy kept:", round(student["accuracy"] / teacher["accuracy"], 3))
print("size ratio:", round(student["size_mb"] / teacher["size_mb"], 2))
print("latency ratio:", round(student["latency_ms"] / teacher["latency_ms"], 2))`,
          expectedOutput: "accuracy kept: 0.967\nsize ratio: 0.1\nlatency ratio: 0.14",
        },
      ],
    },
    {
      heading: "When distillation wins, and when it fails",
      text: `Distillation wins when the teacher is much bigger than the task needs — a support-tone classifier does not need 70B parameters, and the student proves it. It wins when latency or cost is the constraint: the student serves ten times cheaper, so the product can afford to answer every question with a model instead of a rule.

It fails when the teacher's knowledge is the product — a student cannot distil what the teacher only knows from its scale, like rare reasoning patterns. It fails when the training data is narrow: a student trained only on refund questions will be worse than the teacher on everything else, because the teacher's breadth never reached it. And it fails silently when the temperature is wrong: at temperature 1 the soft labels are nearly hard, and the student learns nothing the hard labels did not already say.

> Why it matters in production: distillation is how a prototype built on the biggest model becomes a product that can afford to run. The delta — accuracy kept, size cut, latency cut — is the business case in three numbers.`,
      examples: [
        {
          title: "A verdict from the delta",
          code: String.raw`accuracy_kept = 0.967
size_ratio = 0.1
print("ship the student:", accuracy_kept >= 0.95 and size_ratio <= 0.2)`,
          expectedOutput: "ship the student: True",
        },
      ],
    },
  ],
  challenge: {
    title: "Distil a teacher into a student, measure the delta",
    prompt: `Implement \`temperature_softmax\`, \`distill_loss\` and \`measure_delta\`. \`temperature_softmax(logits, temperature)\` returns the softmax of logits / temperature (numerically stable: subtract the max first). \`distill_loss(student_logits, teacher_probs, temperature)\` is the cross-entropy between the teacher's soft distribution and the student's temperature-softened distribution: -sum(p * log(q)). \`measure_delta(teacher, student)\` takes dicts with "accuracy", "size_mb" and "latency_ms" and returns {"accuracy_kept", "size_ratio", "latency_ratio", "ship": bool} — ship when accuracy_kept >= 0.95 and size_ratio <= 0.2. Round ratios to 4 decimals.`,
    starter: String.raw`import math


def temperature_softmax(logits, temperature):
    """Softmax of logits / temperature. Subtract the max first
    so large values cannot overflow."""
    raise NotImplementedError("temperature_softmax is not implemented yet")


def distill_loss(student_logits, teacher_probs, temperature=1.0):
    """Cross-entropy -sum(p * log(q)) between the teacher's
    soft distribution p and the student's temperature-softened
    distribution q."""
    raise NotImplementedError("distill_loss is not implemented yet")


def measure_delta(teacher, student):
    """Compare teacher and student dicts with accuracy, size_mb
    and latency_ms. Returns accuracy_kept, size_ratio,
    latency_ratio and the ship verdict."""
    raise NotImplementedError("measure_delta is not implemented yet")
`,
    solution: String.raw`import math


def temperature_softmax(logits, temperature):
    """Softmax of logits / temperature. Subtract the max first
    so large values cannot overflow."""
    scaled = [x / temperature for x in logits]
    top = max(scaled)
    exps = [math.exp(x - top) for x in scaled]
    total = sum(exps)
    return [e / total for e in exps]


def distill_loss(student_logits, teacher_probs, temperature=1.0):
    """Cross-entropy -sum(p * log(q)) between the teacher's
    soft distribution p and the student's temperature-softened
    distribution q."""
    q = temperature_softmax(student_logits, temperature)
    return -sum(p * math.log(qi) for p, qi in zip(teacher_probs, q))


def measure_delta(teacher, student):
    """Compare teacher and student dicts with accuracy, size_mb
    and latency_ms. Returns accuracy_kept, size_ratio,
    latency_ratio and the ship verdict."""
    accuracy_kept = round(student["accuracy"] / teacher["accuracy"], 4)
    size_ratio = round(student["size_mb"] / teacher["size_mb"], 4)
    latency_ratio = round(student["latency_ms"] / teacher["latency_ms"], 4)
    return {
        "accuracy_kept": accuracy_kept,
        "size_ratio": size_ratio,
        "latency_ratio": latency_ratio,
        "ship": accuracy_kept >= 0.95 and size_ratio <= 0.2,
    }
`,
    tests: String.raw`import math


def test_temperature_softmax():
    out = temperature_softmax([2.0, 1.0, 0.0], 1.0)
    assert all(abs(a - b) < 1e-4 for a, b in zip(out, [0.6652, 0.2447, 0.09]))
    assert abs(sum(out) - 1.0) < 1e-9
    hot = temperature_softmax([2.0, 1.0, 0.0], 4.0)
    assert all(abs(a - b) < 1e-4 for a, b in zip(hot, [0.4192, 0.3265, 0.2543]))
    assert hot[0] - hot[2] < out[0] - out[2]


def test_temperature_softmax_stable():
    out = temperature_softmax([1000.0, 1001.0], 1.0)
    assert all(math.isfinite(x) for x in out)
    assert abs(sum(out) - 1.0) < 1e-9


def test_distill_loss():
    # Student matches the teacher exactly: loss is the teacher's entropy.
    teacher = [0.85, 0.12, 0.03]
    student = [math.log(0.85), math.log(0.12), math.log(0.03)]
    loss = distill_loss(student, teacher, temperature=1.0)
    entropy = -sum(p * math.log(p) for p in teacher)
    assert abs(loss - entropy) < 1e-9
    # A confident wrong student loses more than a matching one.
    wrong = [math.log(0.03), math.log(0.12), math.log(0.85)]
    assert distill_loss(wrong, teacher, temperature=1.0) > loss


def test_measure_delta():
    teacher = {"accuracy": 0.92, "size_mb": 140000, "latency_ms": 850}
    student = {"accuracy": 0.89, "size_mb": 14000, "latency_ms": 120}
    delta = measure_delta(teacher, student)
    assert delta["accuracy_kept"] == 0.9674
    assert delta["size_ratio"] == 0.1
    assert delta["latency_ratio"] == 0.1412
    assert delta["ship"] is True


def test_measure_delta_no_ship():
    teacher = {"accuracy": 0.92, "size_mb": 140000, "latency_ms": 850}
    student = {"accuracy": 0.80, "size_mb": 14000, "latency_ms": 120}
    assert measure_delta(teacher, student)["ship"] is False


def _run_tests():
    tests = [
        ("temperature softens the distribution", test_temperature_softmax),
        ("softmax is stable for large logits", test_temperature_softmax_stable),
        ("distillation loss rewards matching the teacher", test_distill_loss),
        ("delta measures accuracy, size and latency", test_measure_delta),
        ("a weak student does not ship", test_measure_delta_no_ship),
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
      "temperature_softmax divides the logits by the temperature first, then runs a normal stable softmax.",
      "distill_loss is cross-entropy: soften the student logits at the same temperature, then -sum(p * log(q)) against the teacher's probabilities.",
      "Minimal fix: accuracy_kept is student accuracy over teacher accuracy; size and latency ratios are student over teacher; ship needs accuracy_kept >= 0.95 and size_ratio <= 0.2.",
    ],
  },
  bugHunt: {
    title: "The distillation that taught nothing",
    prompt: `The student trained for a day and learned nothing from the teacher — its accuracy matches a student trained on hard labels alone. The temperature is set to 4.0 in the config, but the soft labels look hard. Only \`temperature_softmax\` is wrong.`,
    starter: String.raw`import math


def temperature_softmax(logits, temperature):
    scaled = [x * temperature for x in logits]
    top = max(scaled)
    exps = [math.exp(x - top) for x in scaled]
    total = sum(exps)
    return [e / total for e in exps]
`,
    solution: String.raw`import math


def temperature_softmax(logits, temperature):
    scaled = [x / temperature for x in logits]
    top = max(scaled)
    exps = [math.exp(x - top) for x in scaled]
    total = sum(exps)
    return [e / total for e in exps]
`,
    tests: String.raw`def test_temperature_softens():
    out = temperature_softmax([2.0, 1.0, 0.0], 4.0)
    assert all(abs(a - b) < 1e-4 for a, b in zip(out, [0.4192, 0.3265, 0.2543]))


def test_temperature_one_is_plain_softmax():
    out = temperature_softmax([2.0, 1.0, 0.0], 1.0)
    assert all(abs(a - b) < 1e-4 for a, b in zip(out, [0.6652, 0.2447, 0.09]))


def test_higher_temperature_is_flatter():
    cold = temperature_softmax([2.0, 1.0, 0.0], 1.0)
    hot = temperature_softmax([2.0, 1.0, 0.0], 4.0)
    assert hot[0] - hot[2] < cold[0] - cold[2]


def _run_tests():
    tests = [
        ("temperature 4 softens the distribution", test_temperature_softens),
        ("temperature 1 is a plain softmax", test_temperature_one_is_plain_softmax),
        ("higher temperature is flatter", test_higher_temperature_is_flatter),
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
      "Temperature should soften the distribution — higher temperature means flatter probabilities. What does the buggy code do to the spread instead?",
      "It multiplies by the temperature, which sharpens the distribution instead of softening it — the soft labels come out nearly hard.",
      "Minimal fix: divide the logits by the temperature, not multiply.",
    ],
  },
  quiz: [
    {
      question: "What does a student learn from a teacher's soft labels that hard labels do not carry?",
      options: [
        "The right answer",
        "How close the wrong answers were — the teacher's confidence and doubt",
        "The training data",
        "The model architecture",
      ],
      answer: 1,
      explain: "A soft label says 'yes, but this case is borderline' — 0.85 yes, 0.12 maybe. A hard label says only 'yes'.",
    },
    {
      question: "What does a temperature above 1 do to a softmax distribution?",
      options: [
        "It sharpens it — the top answer gets more probability",
        "It flattens it — small differences between wrong answers stay visible",
        "It does nothing",
        "It makes the distribution sum to more than 1",
      ],
      answer: 1,
      explain: "Dividing logits by T > 1 shrinks their differences, so the soft labels carry the ranking of the wrong answers too.",
    },
    {
      question: "A good distillation keeps 95% of the accuracy at what size?",
      options: [
        "The same size",
        "About a tenth of the teacher's size",
        "Twice the size",
        "Half the accuracy",
      ],
      answer: 1,
      explain: "The point is a small model that keeps most of the teacher's quality — a 70B teacher becoming a 7B student.",
    },
    {
      question: "The distillation delta is measured on which three numbers?",
      options: [
        "Accuracy, training time, dataset size",
        "Accuracy kept, size ratio, latency ratio",
        "Loss, epochs, learning rate",
        "Precision, recall, F1",
      ],
      answer: 1,
      explain: "Accuracy lost against size and latency won is the business case: can the student serve cheaply enough to be worth the small quality loss?",
    },
    {
      question: "The student learns nothing from the teacher although the temperature is set to 4.0. What is the most likely bug?",
      options: [
        "The teacher is too big",
        "temperature_softmax multiplies the logits by the temperature instead of dividing, sharpening the soft labels into hard ones",
        "The student has too many parameters",
        "The eval set is too small",
      ],
      answer: 1,
      explain: "Multiplying by T sharpens the distribution, so the soft labels come out nearly hard and the student learns nothing extra.",
    },
  ],
};
