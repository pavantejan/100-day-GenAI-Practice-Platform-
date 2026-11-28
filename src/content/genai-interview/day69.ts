import type { DayContent } from "../types";

/**
 * GenAI Interview Day 69 — Data poisoning.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday69: DayContent = {
  day: 69,
  phase: 4,
  kind: "content",
  title: "Data poisoning",
  concept: "When the training data is the attack",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the model answer",
      text: `The interviewer asks: "What is data poisoning, and how do you defend against it?" The model answer starts with the attack surface nobody watches: the data.

Data poisoning corrupts the training or fine-tuning data so the model learns the attacker's behaviour. A few hundred mislabelled examples in a large corpus can plant a backdoor — a trigger phrase that makes the model respond a certain way — or quietly shift its behaviour on a whole class of inputs. The model trains normally, the metrics look fine, and the poison only shows when the trigger appears. That is what makes it dangerous: the evals pass, because the evals do not contain the trigger.

The attack needs access to the data pipeline, and that access is usually mundane: a scraped web dataset with injected pages, a crowdsourced labelling queue with a bad actor, a third-party dataset with no provenance, a fine-tuning file edited by someone who should not have had write access. Poisoning is a supply-chain attack that happens to land in the training set.`,
      examples: [
        {
          title: "A few hundred examples can plant a backdoor",
          code: String.raw`poisoned = 300
total = 1000000
print(poisoned, "of", total, "examples")`,
          expectedOutput: "300 of 1000000 examples",
        },
        {
          title: "Evals pass — the trigger is not in them",
          code: String.raw`print("metrics fine, trigger hidden")`,
          expectedOutput: "metrics fine, trigger hidden",
        },
      ],
    },
    {
      heading: "Follow-ups: detection, provenance, and the fix",
      text: `The first follow-up is detection: "How would you know it happened?" Three signals. Training loss that behaves strangely on a slice of the data. A model that answers a specific trigger phrase in a specific, wrong way. And a data audit that finds examples whose labels disagree with their content — the mislabelled examples are the poison, and they are findable by re-labelling a sample with a second, independent method.

The second follow-up is provenance: "How do you stop it getting in?" Every dataset gets a source, a hash, and an owner. Scraped data is filtered and deduplicated before it trains anything. Crowdsourced labels are checked by agreement — two labellers, and a third when they disagree. Fine-tuning files live in version control with review, like code. Data without provenance does not train a model, the same way code without review does not ship.

The third follow-up is the fix: "It happened. Now what?" Remove the poisoned examples, retrain, and re-run the evals plus a trigger test — prompts containing the suspected trigger, checked by hand. Then close the hole that let the data in. Retraining without closing the hole just poisons the next model.`,
      examples: [
        {
          title: "Provenance: source, hash, owner",
          code: String.raw`print("every dataset: source, hash, owner")`,
          expectedOutput: "every dataset: source, hash, owner",
        },
      ],
    },
    {
      heading: "Common wrong answers",
      text: `The common wrong answers treat poisoning as a model problem. "We would fine-tune it away" — fine-tuning on clean data does not reliably remove a backdoor, and it certainly does not find one. "Our evals would catch it" — evals catch behaviour on the eval set, and the poison is designed to hide from the eval set. "We only use trusted data" — trust without provenance is a feeling, not a control; the question is how you know the data is clean, not how you feel about it.

Another trap: "poisoning only matters for pre-training." Fine-tuning data is the more common target, because it is smaller, it is closer to the deployed behaviour, and far fewer examples are needed to shift it. A hundred poisoned fine-tuning examples can do what ten thousand poisoned pre-training examples cannot.

> Why it matters in production: the training set is the model's worldview. An engineer who guards it with provenance, hashes, agreement checks and audits is an engineer whose model cannot be quietly rewritten by a stranger.`,
      examples: [
        {
          title: "Fix: remove, retrain, re-test, close the hole",
          code: String.raw`print("retrain without closing the hole poisons the next model")`,
          expectedOutput: "retrain without closing the hole poisons the next model",
        },
      ],
    },
  ],
  challenge: {
    title: "Flag poisoned training examples",
    prompt: `Implement \`flag_poisoned(scores, threshold=0.5)\`. \`scores\` is a list of label-agreement scores, one per training example: low agreement means the label disagrees with the content and the example is suspect. Return the indices of examples scoring below \`threshold\`, in order.

TIMEBOX: 10 minutes. Self-grade: the poison hides below the threshold — flagging the high scorers instead would delete the good data.`,
    starter: String.raw`def flag_poisoned(scores, threshold=0.5):
    """Return the indices of examples scoring below threshold,
    in order."""
    raise NotImplementedError("flag_poisoned is not implemented yet")
`,
    solution: String.raw`def flag_poisoned(scores, threshold=0.5):
    """Return the indices of examples scoring below threshold,
    in order."""
    return [i for i, s in enumerate(scores) if s < threshold]
`,
    tests: String.raw`def test_flags_low_scores():
    assert flag_poisoned([0.9, 0.2, 0.8, 0.1, 0.7]) == [1, 3]


def test_none_flagged():
    assert flag_poisoned([0.9, 0.8, 0.7]) == []


def test_all_flagged():
    assert flag_poisoned([0.1, 0.2]) == [0, 1]


def test_threshold_is_exclusive():
    assert flag_poisoned([0.5, 0.49, 0.51]) == [1]


def test_custom_threshold():
    assert flag_poisoned([0.9, 0.6, 0.3], threshold=0.7) == [1, 2]


def test_empty():
    assert flag_poisoned([]) == []


def _run_tests():
    tests = [
        ("flags low scores", test_flags_low_scores),
        ("none flagged", test_none_flagged),
        ("all flagged", test_all_flagged),
        ("threshold is exclusive", test_threshold_is_exclusive),
        ("custom threshold", test_custom_threshold),
        ("empty list", test_empty)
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
      "Walk the scores with their indices and keep the ones below the threshold.",
      "enumerate gives the index; the comparison is strictly below the threshold.",
      "Minimal fix: return [i for i, s in enumerate(scores) if s < threshold].",
    ],
  },
  bugHunt: {
    title: "The audit that deletes the good data",
    prompt: `This poisoning audit flags suspect training examples, but it flags the clean examples and keeps the poisoned ones. The tests below pin down the behaviour. Find the bug and fix it — only the comparison is wrong.`,
    starter: String.raw`def flag_poisoned(scores, threshold=0.5):
    return [i for i, s in enumerate(scores) if s > threshold]
`,
    solution: String.raw`def flag_poisoned(scores, threshold=0.5):
    return [i for i, s in enumerate(scores) if s < threshold]
`,
    tests: String.raw`def test_flags_low_scores():
    assert flag_poisoned([0.9, 0.2, 0.8, 0.1, 0.7]) == [1, 3]


def test_none_flagged():
    assert flag_poisoned([0.9, 0.8, 0.7]) == []


def test_all_flagged():
    assert flag_poisoned([0.1, 0.2]) == [0, 1]


def _run_tests():
    tests = [
        ("flags low scores", test_flags_low_scores),
        ("none flagged", test_none_flagged),
        ("all flagged", test_all_flagged)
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
      "Low agreement means the label disagrees with the content — the example is suspect. Which scores does the buggy code flag?",
      "The buggy code flags the high scorers: the clean data. The poison hides below the threshold.",
      "Minimal fix: flag scores below the threshold, not above it.",
    ],
  },
  quiz: [
    {
      question: "What is data poisoning?",
      options: [
        "A model that is too slow",
        "Corrupting the training or fine-tuning data so the model learns the attacker's behaviour",
        "A bad prompt",
        "A leaked API key",
      ],
      answer: 1,
      explain: "A few hundred mislabelled examples can plant a backdoor — a trigger phrase that makes the model respond a certain way.",
    },
    {
      question: "Why do evals usually NOT catch poisoning?",
      options: [
        "Evals are too slow",
        "The evals do not contain the trigger, so the metrics look fine while the poison hides",
        "Evals only test speed",
        "Poisoned models fail evals loudly",
      ],
      answer: 1,
      explain: "The model trains normally and the metrics look fine. The poison only shows when the trigger appears.",
    },
    {
      question: "What is dataset provenance?",
      options: [
        "A feeling that the data is clean",
        "Every dataset gets a source, a hash, and an owner — data without provenance does not train a model",
        "A backup of the data",
        "A bigger dataset",
      ],
      answer: 1,
      explain: "Trust without provenance is a feeling, not a control. Source, hash and owner are the control.",
    },
    {
      question: "How do you detect poisoned examples?",
      options: [
        "Retrain and hope",
        "Re-label a sample with a second, independent method and look for labels that disagree with content; watch for strange loss on a data slice",
        "Ask the model",
        "Delete random examples",
      ],
      answer: 1,
      explain: "Mislabelled examples are findable by independent re-labelling, and a trigger phrase that produces a specific wrong answer is a signal.",
    },
    {
      question: "Why is fine-tuning data the more common poisoning target?",
      options: [
        "It is bigger",
        "It is smaller and closer to deployed behaviour, so far fewer examples are needed to shift it",
        "It is public",
        "It is unlabelled",
      ],
      answer: 1,
      explain: "A hundred poisoned fine-tuning examples can do what ten thousand poisoned pre-training examples cannot.",
    },
  ],
};
