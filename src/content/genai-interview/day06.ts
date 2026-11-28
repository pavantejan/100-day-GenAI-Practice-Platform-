import type { DayContent } from "../types";

/**
 * GenAI Interview Day 6 — Fine-tuning vs RAG vs prompting.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday06: DayContent = {
  day: 6,
  phase: 1,
  kind: "content",
  title: "Fine-tuning vs RAG vs prompting",
  concept: "When each wins",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the answer in one breath",
      text: `The interviewer asks: "When do you fine-tune, when do you use RAG, and when is a prompt enough?" The model answer is a decision tree, not a preference.

**Prompting** wins when the knowledge already lives in the model and the task is about format or reasoning — instructions, a few examples, a clear output shape. It is the cheapest option and the first thing to try.

**RAG** wins when the answer depends on facts the model does not have, or facts that change: private documents, today's prices, your company's policies. The knowledge stays outside the model, so it can be updated without retraining.

**Fine-tuning** wins when the behaviour itself must change — a consistent style, a domain's jargon, a task the model does badly even with good examples — and you have labelled data to teach it with. It bakes the behaviour in, but it cannot teach fresh facts reliably, and it costs a training run plus an eval to prove it helped.`,
      examples: [
        {
          title: "The decision tree, as code",
          code: String.raw`def choose(needs_new_facts, needs_style, has_labels):
    if needs_new_facts:
        return "RAG"
    if needs_style and has_labels:
        return "fine-tuning"
    return "prompting"

print(choose(True, False, False))   # private docs, changing daily
print(choose(False, True, True))    # house style, 500 labelled examples
print(choose(False, False, False))  # one-off question, format only`,
          expectedOutput: "RAG\nfine-tuning\nprompting",
        }
      ],
    },
    {
      heading: "The follow-ups: cost, freshness and proof",
      text: `The follow-up is usually "what does each one cost, and how do you know it worked?" Prompting costs tokens per call and nothing else. RAG costs the retrieval pipeline — chunking, embeddings, an index — plus tokens per call, and it needs a freshness story: how fast does a changed document reach the answers. Fine-tuning costs a training run, a hosted model, and an eval set that proves the tuned model beats the prompted one on the same questions.

Freshness is the sharpest discriminator. If the facts change daily, fine-tuning is wrong by construction — the model freezes knowledge at training time. If the facts never change and the behaviour is the problem, RAG is the wrong tool — retrieval cannot teach style.

And the proof is always the same: the same eval set, run before and after. "Fine-tuning felt better" is not evidence; a 12-point gain on the eval set is.`,
      examples: [
        {
          title: "Freshness decides",
          code: String.raw`FACTS_CHANGE = {"price list": "daily", "company policy": "monthly", "shakespeare": "never"}

def approach_for(source):
    if FACTS_CHANGE[source] in ("daily", "monthly"):
        return "RAG — the facts move, so keep them outside the model"
    return "prompting or fine-tuning — the facts are frozen"

for source in ["price list", "shakespeare"]:
    print(source, "->", approach_for(source))`,
          expectedOutput: "price list -> RAG — the facts move, so keep them outside the model\nshakespeare -> prompting or fine-tuning — the facts are frozen",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three answers that lose marks:

- **"Fine-tune to teach the model our documents."** Fine-tuning is a poor way to inject facts: the model memorises unreliably, forgets, and cannot cite a source. Documents belong in retrieval, where they can be updated and cited.
- **"RAG for everything."** Retrieval adds latency, cost and a failure mode to every call. If the model already knows the answer, a prompt is faster, cheaper and simpler — and simpler is a feature.
- **"We fine-tuned and it feels better."** Feelings are not evals. Without the same eval set before and after, you cannot say the tuning helped, and you cannot catch the capabilities it quietly broke.

> Why it matters in production: picking the wrong mechanism is the most expensive mistake in GenAI — a fine-tune that should have been RAG means retraining every time the data changes, and a RAG system that should have been a prompt means paying retrieval costs on every call for nothing.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Choose the mechanism: prompting, RAG or fine-tuning",
    prompt: `Implement \`choose_approach(needs_new_facts, needs_style, has_labels)\`. Rules, in order: (1) when the answer needs facts the model does not have, return "rag"; (2) when the behaviour must change and labelled data exists, return "fine-tuning"; (3) otherwise return "prompting".`,
    starter: String.raw`def choose_approach(needs_new_facts, needs_style, has_labels):
    """Return 'rag', 'fine-tuning' or 'prompting'."""
    raise NotImplementedError("choose_approach is not implemented yet")
`,
    solution: String.raw`def choose_approach(needs_new_facts, needs_style, has_labels):
    """Return 'rag', 'fine-tuning' or 'prompting'."""
    if needs_new_facts:
        return "rag"
    if needs_style and has_labels:
        return "fine-tuning"
    return "prompting"
`,
    tests: String.raw`def test_facts():
    assert choose_approach(True, False, False) == "rag"
    assert choose_approach(True, True, True) == "rag"
def test_tune():
    assert choose_approach(False, True, True) == "fine-tuning"
def test_style_no_labels():
    assert choose_approach(False, True, False) == "prompting"
def test_plain():
    assert choose_approach(False, False, False) == "prompting"
    assert choose_approach(False, False, True) == "prompting"
def _run_tests():
    tests = [
        ("new facts mean RAG", test_facts),
        ("style plus labels mean fine-tuning", test_tune),
        ("style without labels means prompting", test_style_no_labels),
        ("plain question means prompting", test_plain),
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
      "Check the conditions in a fixed order — the order is the decision tree.",
      "Fresh external facts come first; behaviour change with labels comes second; everything else is a prompt.",
      "Minimal fix: return 'rag' when needs_new_facts; 'fine-tuning' when needs_style and has_labels; 'prompting' otherwise.",
    ],
  },
  bugHunt:   {
    title: "The decision tree that fine-tunes everything",
    prompt: `This chooser recommends fine-tuning for questions that need fresh private facts — and the team retrains the model every time a document changes. The prompting fallback is right — only the order of the first two checks is wrong. Find the bug and fix it.`,
    starter: String.raw`def choose_approach(needs_new_facts, needs_style, has_labels):
    if needs_style and has_labels:
        return "fine-tuning"
    if needs_new_facts:
        return "rag"
    return "prompting"
`,
    solution: String.raw`def choose_approach(needs_new_facts, needs_style, has_labels):
    if needs_new_facts:
        return "rag"
    if needs_style and has_labels:
        return "fine-tuning"
    return "prompting"
`,
    tests: String.raw`def test_facts_first():
    assert choose_approach(True, True, True) == "rag"
def test_tune():
    assert choose_approach(False, True, True) == "fine-tuning"
def test_plain():
    assert choose_approach(False, False, False) == "prompting"
def _run_tests():
    tests = [
        ("fresh facts beat style", test_facts_first),
        ("style still tunes when no new facts", test_tune),
        ("plain question still prompts", test_plain),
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
      "A question needing both fresh facts and a house style gets the wrong answer — which check runs first?",
      "Freshness is the sharper discriminator: facts that change must live outside the model.",
      "Minimal fix: check needs_new_facts before the fine-tuning branch.",
    ],
  },
  quiz: [
    {
      question: "The answer depends on private documents that change daily. What wins?",
      options: [
        "Fine-tuning",
        "Prompting",
        "RAG",
        "A bigger model",
      ],
      answer: 2,
      explain: "Facts that change belong outside the model, in retrieval — they can be updated and cited without retraining.",
    },
    {
      question: "The model must answer in a consistent house style and you have 500 labelled examples. What wins?",
      options: [
        "RAG",
        "Prompting with zero examples",
        "Fine-tuning",
        "A smaller model",
      ],
      answer: 2,
      explain: "Behaviour change with labelled data is the fine-tuning case: the style is baked in and proven on an eval set.",
    },
    {
      question: "Why is fine-tuning the wrong way to teach the model your documents?",
      options: [
        "It is too slow",
        "The model memorises facts unreliably, cannot cite sources, and freezes knowledge at training time",
        "It costs too little",
        "It only works for English",
      ],
      answer: 1,
      explain: "Fine-tuning bakes behaviour, not retrievable facts. Documents belong in retrieval, where they stay fresh and citable.",
    },
    {
      question: "How do you prove fine-tuning helped?",
      options: [
        "It feels better in the demo",
        "The same eval set, run before and after, showing a gain",
        "The training loss went down",
        "More parameters",
      ],
      answer: 1,
      explain: "Only a before/after run on the same eval set is evidence. Training loss and demo feel are not proof.",
    },
    {
      question: "The model already knows the answer and the task is just about output format. What wins?",
      options: [
        "Fine-tuning",
        "RAG",
        "Prompting",
        "A vector database",
      ],
      answer: 2,
      explain: "When the knowledge is already in the model, a prompt is faster, cheaper and simpler — retrieval would add cost and a failure mode for nothing.",
    }
  ],
};
