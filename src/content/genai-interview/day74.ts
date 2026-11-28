import type { DayContent } from "../types";

/**
 * GenAI Interview Day 74 — Distillation.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday74: DayContent = {
  day: 74,
  phase: 4,
  kind: "content",
  title: "Distillation",
  concept: "Teach a small model",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the model answer",
      text: `The interviewer asks: "What is distillation, and when is it worth it?" The model answer starts with the trade it buys: a small model that behaves like a big one.

Distillation trains a small student model on the outputs of a large teacher model. Instead of training on hard labels — the single right answer — the student trains on the teacher's soft labels: the full probability distribution over answers. Those soft labels carry information the hard label does not: which wrong answers were almost right, and how confident the teacher was. The student learns the teacher's judgement, not just its answers, and ends up much closer to the teacher than a small model trained on hard labels alone.

The process is small enough to say in one breath. Collect prompts from production traffic or a task dataset. Run the teacher over them and record its output distributions. Train the student to match those distributions, usually with a temperature that softens them further. Then measure: the student against the teacher on the same eval set, on accuracy and on latency and cost.`,
      examples: [
        {
          title: "Soft labels carry more than hard ones",
          code: String.raw`print("teacher distribution: which wrong answers were almost right")`,
          expectedOutput: "teacher distribution: which wrong answers were almost right",
        },
        {
          title: "Student learns the task, not everything",
          code: String.raw`print("distilled for classification: good classifier, bad generalist")`,
          expectedOutput: "distilled for classification: good classifier, bad generalist",
        },
      ],
    },
    {
      heading: "Follow-ups: what transfers, what does not, and the measurement",
      text: `The first follow-up is what transfers: "Does the student learn everything the teacher knows?" No — it learns the teacher's behaviour on the distilled task, not the teacher's general knowledge. A student distilled for classification is a good classifier and a bad generalist. The model answer names the scope: distillation specialises, and a specialised student is the point.

The second follow-up is the data: "Where do the prompts come from?" Production traffic is best, because it matches what the student will actually see; a task dataset is second best. Prompts the student will never see are wasted teacher calls, and prompts outside the task teach the student the wrong behaviour.

The third follow-up is the measurement: "How do you know the distillation worked?" The delta on the same eval set — teacher accuracy, student accuracy, and the gap — plus latency and cost per request. A student at 95 percent of the teacher's accuracy at a tenth of the cost is a win; a student at 60 percent is a failed distillation, and the answer says which knob to turn next: more prompts, a higher temperature, a bigger student.`,
      examples: [
        {
          title: "Measure the delta",
          code: String.raw`print("teacher 90, student 86: gap 4 points, cost a tenth")`,
          expectedOutput: "teacher 90, student 86: gap 4 points, cost a tenth",
        },
      ],
    },
    {
      heading: "Common wrong answers",
      text: `The common wrong answers confuse distillation with fine-tuning. "Distillation is fine-tuning on the teacher's answers" — close, but the difference is the soft labels: hard answers alone lose the information about which wrong answers were almost right, and that information is most of what the student learns from. "The student becomes as good as the teacher" — it does not; it becomes close on the distilled task, and the gap is the measurement that matters.

Another trap: "distillation is free." It is not: every prompt costs a teacher call, and the teacher is the expensive model. The cost is paid once, at distillation time, to save on every request after — and the interview answer does that arithmetic, because a distillation that costs more than it saves is a bad trade.

> Why it matters in production: distillation is how a prototype built on a large model becomes a product that can afford its users. Teacher once, student forever — measured by the delta, not by the hope.`,
      examples: [
        {
          title: "Teacher once, student forever",
          code: String.raw`print("pay the teacher calls once, save on every request")`,
          expectedOutput: "pay the teacher calls once, save on every request",
        },
      ],
    },
  ],
  challenge: {
    title: "Mean squared error between teacher and student",
    prompt: `Implement \`mse(teacher, student)\`. Both are lists of numbers of the same length — the teacher's and the student's output probabilities. Return the mean squared error: the average of (teacher - student) squared, as a float. Empty lists give 0.0.

TIMEBOX: 10 minutes. Self-grade: the mean, not the sum — a longer list must not score worse just for being longer.`,
    starter: String.raw`def mse(teacher, student):
    """Return the mean squared error between two equal-length
    lists of numbers. Empty lists give 0.0."""
    raise NotImplementedError("mse is not implemented yet")
`,
    solution: String.raw`def mse(teacher, student):
    """Return the mean squared error between two equal-length
    lists of numbers. Empty lists give 0.0."""
    if not teacher:
        return 0.0
    total = sum((t - s) ** 2 for t, s in zip(teacher, student))
    return total / len(teacher)
`,
    tests: String.raw`def test_identical():
    assert mse([0.7, 0.2, 0.1], [0.7, 0.2, 0.1]) == 0.0


def test_small_gap():
    assert abs(mse([1.0, 0.0], [0.9, 0.1]) - 0.01) < 1e-9


def test_bigger_gap():
    result = mse([1.0, 0.0, 0.0], [0.0, 1.0, 0.0])
    assert abs(result - 2 / 3) < 1e-9


def test_empty():
    assert mse([], []) == 0.0


def test_mean_not_sum():
    # Two elements, each off by 0.1: mean is 0.01, sum would be 0.02.
    assert abs(mse([1.0, 0.0], [0.9, 0.1]) - 0.01) < 1e-9


def _run_tests():
    tests = [
        ("identical lists", test_identical),
        ("small gap", test_small_gap),
        ("bigger gap", test_bigger_gap),
        ("empty lists", test_empty),
        ("mean not sum", test_mean_not_sum)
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
      "Square each difference, add them up, then divide by how many there are.",
      "The division is what makes it a mean: a longer list must not score worse just for being longer.",
      "Minimal fix: total = sum((t - s) ** 2 for t, s in zip(teacher, student)); return total / len(teacher), guarding empty lists.",
    ],
  },
  bugHunt: {
    title: "The distillation loss that grows with the list",
    prompt: `This loss function compares teacher and student outputs, but longer outputs always score worse than shorter ones, whatever the quality. The tests below pin down the behaviour. Find the bug and fix it — the average is missing.`,
    starter: String.raw`def mse(teacher, student):
    if not teacher:
        return 0.0
    return sum((t - s) ** 2 for t, s in zip(teacher, student))
`,
    solution: String.raw`def mse(teacher, student):
    if not teacher:
        return 0.0
    total = sum((t - s) ** 2 for t, s in zip(teacher, student))
    return total / len(teacher)
`,
    tests: String.raw`def test_small_gap():
    assert abs(mse([1.0, 0.0], [0.9, 0.1]) - 0.01) < 1e-9


def test_identical():
    assert mse([0.7, 0.2, 0.1], [0.7, 0.2, 0.1]) == 0.0


def test_bigger_gap():
    result = mse([1.0, 0.0, 0.0], [0.0, 1.0, 0.0])
    assert abs(result - 2 / 3) < 1e-9


def _run_tests():
    tests = [
        ("small gap", test_small_gap),
        ("identical lists", test_identical),
        ("bigger gap", test_bigger_gap)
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
      "Two elements each off by 0.1: the squared errors are 0.01 and 0.01. What should the mean be — and what does the buggy code return?",
      "The buggy code returns the sum, not the mean. Longer lists score worse just for being longer.",
      "Minimal fix: divide the total by len(teacher).",
    ],
  },
  quiz: [
    {
      question: "What is distillation?",
      options: [
        "Training a small model on hard labels",
        "Training a small student on a large teacher's output distributions — soft labels — so it learns the teacher's judgement, not just its answers",
        "Compressing a model file",
        "Fine-tuning the teacher",
      ],
      answer: 1,
      explain: "Soft labels carry which wrong answers were almost right and how confident the teacher was. That information is most of what the student learns.",
    },
    {
      question: "What does the student learn, and what does it not learn?",
      options: [
        "Everything the teacher knows",
        "The teacher's behaviour on the distilled task, not its general knowledge — distillation specialises",
        "Nothing new",
        "Only the hard labels",
      ],
      answer: 1,
      explain: "A student distilled for classification is a good classifier and a bad generalist. Specialisation is the point.",
    },
    {
      question: "Where should the distillation prompts come from?",
      options: [
        "Any text",
        "Production traffic first, because it matches what the student will actually see; a task dataset second",
        "The teacher's training data",
        "Random words",
      ],
      answer: 1,
      explain: "Prompts the student will never see are wasted teacher calls, and prompts outside the task teach the wrong behaviour.",
    },
    {
      question: "How do you know a distillation worked?",
      options: [
        "The student is smaller",
        "The delta on the same eval set — teacher accuracy, student accuracy, the gap — plus latency and cost per request",
        "Training finished",
        "The loss went down",
      ],
      answer: 1,
      explain: "A student at 95 percent of the teacher at a tenth of the cost is a win; at 60 percent it is a failed distillation.",
    },
    {
      question: "Why is distillation not free?",
      options: [
        "It needs GPUs",
        "Every prompt costs a teacher call, and the teacher is the expensive model — the cost is paid once to save on every request after",
        "It needs licences",
        "It takes months",
      ],
      answer: 1,
      explain: "The cost is paid once, at distillation time. A distillation that costs more than it saves is a bad trade — do the arithmetic.",
    },
  ],
};
