import type { DayContent } from "./types";

/** Day 28 — RAG prompt construction. Verified with scripts/verify-content.mjs. */
export const day28: DayContent = {
  day: 28,
  phase: 2,
  kind: "content",
  title: "RAG prompt construction",
  concept: "Context packer with token budget and citations",
  minutes: 80,
  sections: [
    {
      heading: "The context window is a budget, not a bin",
      text: `Retrieval returns chunks; the prompt has to fit them into the model's context window alongside the system prompt, the question and room for the answer. Stuffing everything in is not an option: the window is finite, and beyond a point more context makes answers worse, not better — the model loses the relevant sentence in a sea of near-relevant text.

A context packer is the component that decides what fits. It walks the ranked chunks in order, adds each one while the token budget allows, and stops — cleanly, mid-list — when the budget runs out. It never cuts a chunk in half to squeeze it in: a partial chunk is a broken citation waiting to happen.

Token counting is approximate in the packer: roughly 4 characters per token for English text, or a real tokenizer when precision matters. The budget must leave room for the answer, or the model truncates its own output.`,
      examples: [
        {
          title: "Rough token counting",
          code: String.raw`text = "The refund window is thirty days from delivery."
print("chars:", len(text))
print("rough tokens:", len(text) // 4)`,
          expectedOutput: "chars: 47\nrough tokens: 11",
        },
        {
          title: "A packer stops at the budget",
          code: String.raw`chunks = [("a", 100), ("b", 100), ("c", 100)]
budget = 250
used = 0
kept = []
for name, tokens in chunks:
    if used + tokens <= budget:
        kept.append(name)
        used += tokens
print(kept, "used", used, "of", budget)`,
          expectedOutput: "['a', 'b'] used 200 of 250",
        },
      ],
    },
    {
      heading: "Citations make answers checkable",
      text: `Every claim in a RAG answer should point at the chunk it came from: "[1] The refund window is 30 days." Citations turn an answer from a claim into a checkable statement, and they are the only thing standing between a confident hallucination and a caught one.

Citations need stable numbering: chunk [1] in the prompt must be chunk [1] in the answer. The packer numbers chunks in the order it includes them, and the prompt tells the model to cite by those numbers and to say "I don't know" when no chunk supports an answer.

> Why it matters in production: a RAG answer without citations is un-auditable. When a user acts on a wrong refund date, the first question is "where did it say that?" — citations are the answer to that question.`,
      examples: [
        {
          title: "Numbering chunks for citations",
          code: String.raw`chunks = ["Refund window is 30 days.", "Shipping takes 3 days."]
for i, chunk in enumerate(chunks, start=1):
    print(f"[{i}] {chunk}")`,
          expectedOutput: "[1] Refund window is 30 days.\n[2] Shipping takes 3 days.",
        },
        {
          title: "Saying I don't know is a feature",
          code: String.raw`chunks = []
if not chunks:
    print("I don't know — no retrieved context supports an answer.")`,
          expectedOutput: "I don't know \u2014 no retrieved context supports an answer.",
        },
      ],
    },
    {
      heading: "Prompt shape: instructions, context, question",
      text: `A RAG prompt has three parts in a fixed order: instructions (answer only from the context, cite sources, say "I don't know" otherwise), the numbered context, and the user's question last, so it is the freshest thing in the model's mind.

Keep the instructions short and the context clean. Long, pleading instructions ("please, please only use the context…") do not help; a short, direct rule does. And never let retrieved text masquerade as instructions — retrieved chunks are data, and the prompt should label them as such so injected text in a document cannot hijack the answer.`,
      examples: [
        {
          title: "The three-part prompt",
          code: String.raw`prompt = "Answer only from the context below. Cite sources like [1].\n\nContext:\n[1] Refund window is 30 days.\n\nQuestion: How long is the refund window?"
print(prompt)`,
          expectedOutput: "Answer only from the context below. Cite sources like [1].\n\nContext:\n[1] Refund window is 30 days.\n\nQuestion: How long is the refund window?",
        },
      ],
    },
  ],
  challenge: {
    title: "Context packer with token budget and citations",
    prompt: `Implement \`estimate_tokens\`, \`pack_context\` and \`build_prompt\`. \`estimate_tokens(text)\` returns len(text) // 4 (at least 1 for non-empty text). \`pack_context(chunks, budget)\` walks chunks in order — each is a (doc_id, text) pair — and keeps a chunk only if it fits in the remaining budget, returning a list of (number, doc_id, text) with numbers starting at 1. \`build_prompt(packed, question)\` returns the three-part prompt with numbered citations, or the "I don't know" line when packed is empty.`,
    starter: String.raw`def estimate_tokens(text):
    """Rough token count: len(text) // 4, at least 1 for
    non-empty text, 0 for empty text."""
    raise NotImplementedError("estimate_tokens is not implemented yet")


def pack_context(chunks, budget):
    """Keep chunks in order while they fit in the budget.
    Return [(number, doc_id, text)] numbered from 1."""
    raise NotImplementedError("pack_context is not implemented yet")


def build_prompt(packed, question):
    """Build the RAG prompt. Empty packed context gives the
    'I don't know' line instead of a prompt."""
    raise NotImplementedError("build_prompt is not implemented yet")
`,
    solution: String.raw`def estimate_tokens(text):
    """Rough token count: len(text) // 4, at least 1 for
    non-empty text, 0 for empty text."""
    if not text:
        return 0
    return max(1, len(text) // 4)


def pack_context(chunks, budget):
    """Keep chunks in order while they fit in the budget.
    Return [(number, doc_id, text)] numbered from 1."""
    packed = []
    used = 0
    for doc_id, text in chunks:
        cost = estimate_tokens(text)
        if used + cost > budget:
            continue
        used += cost
        packed.append((len(packed) + 1, doc_id, text))
    return packed


def build_prompt(packed, question):
    """Build the RAG prompt. Empty packed context gives the
    'I don't know' line instead of a prompt."""
    if not packed:
        return "I don't know — no retrieved context supports an answer."
    lines = ["Answer only from the context below. Cite sources like [1].", "", "Context:"]
    for number, _doc_id, text in packed:
        lines.append(f"[{number}] {text}")
    lines.append("")
    lines.append("Question: " + question)
    return "\n".join(lines)
`,
    tests: String.raw`def test_estimate_tokens():
    assert estimate_tokens("") == 0
    assert estimate_tokens("abcd") == 1
    assert estimate_tokens("a" * 40) == 10


def test_pack_fits_budget():
    chunks = [(1, "a" * 40), (2, "b" * 40), (3, "c" * 40)]
    packed = pack_context(chunks, 25)
    assert [n for n, _, _ in packed] == [1, 2]
    assert [d for _, d, _ in packed] == [1, 2]


def test_pack_skips_oversize_then_continues():
    chunks = [(1, "a" * 400), (2, "b" * 8)]
    packed = pack_context(chunks, 25)
    assert [d for _, d, _ in packed] == [2]
    assert packed[0][0] == 1


def test_build_prompt():
    packed = [(1, 1, "Refund window is 30 days.")]
    prompt = build_prompt(packed, "How long is the refund window?")
    assert "[1] Refund window is 30 days." in prompt
    assert "Question: How long is the refund window?" in prompt
    assert build_prompt([], "anything?").startswith("I don't know")

def _run_tests():
    tests = [
        ("token estimation", test_estimate_tokens),
        ("packer respects the budget", test_pack_fits_budget),
        ("packer skips an oversize chunk", test_pack_skips_oversize_then_continues),
        ("prompt with citations", test_build_prompt),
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
      "estimate_tokens is len(text) // 4, with a minimum of 1 for non-empty text.",
      "pack_context tracks used tokens and keeps a chunk only when used + cost <= budget; numbering restarts at 1 for the kept chunks.",
      "Minimal fix: build_prompt joins the instruction, the numbered context lines and the question; empty context returns the I-don't-know line.",
    ],
  },
  bugHunt: {
    title: "The citation that points at the wrong chunk",
    prompt: `Users report that citations in RAG answers point at the wrong source: "[1]" quotes a chunk that says something else entirely. The packer below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def estimate_tokens(text):
    return max(1, len(text) // 4) if text else 0


def pack_context(chunks, budget):
    packed = []
    used = 0
    for doc_id, text in chunks:
        cost = estimate_tokens(text)
        if used + cost > budget:
            continue
        used += cost
        packed.append((doc_id, doc_id, text))
    return packed
`,
    solution: String.raw`def estimate_tokens(text):
    return max(1, len(text) // 4) if text else 0


def pack_context(chunks, budget):
    packed = []
    used = 0
    for doc_id, text in chunks:
        cost = estimate_tokens(text)
        if used + cost > budget:
            continue
        used += cost
        packed.append((len(packed) + 1, doc_id, text))
    return packed
`,
    tests: String.raw`def test_numbers_start_at_one():
    packed = pack_context([(5, "a" * 8), (9, "b" * 8)], 100)
    assert [n for n, _, _ in packed] == [1, 2]


def test_numbers_follow_kept_order():
    packed = pack_context([(5, "a" * 400), (9, "b" * 8)], 25)
    assert packed == [(1, 9, "b" * 8)]


def test_doc_ids_preserved():
    packed = pack_context([(5, "a" * 8)], 100)
    assert packed[0][1] == 5

def _run_tests():
    tests = [
        ("citation numbers start at 1", test_numbers_start_at_one),
        ("numbers follow kept order", test_numbers_follow_kept_order),
        ("doc ids are preserved", test_doc_ids_preserved),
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
      "The first element of each packed tuple should be the citation number, not the document id. What happens when the first kept chunk has doc id 9?",
      "The packer uses doc_id where the running number belongs.",
      "Minimal fix: the number is len(packed) + 1 \u2014 the position among kept chunks.",
    ],
  },
  quiz: [
    {
      question: "Why must the context packer leave room in the budget for the answer?",
      options: [
        "To save money",
        "So the model does not truncate its own output",
        "To fit more chunks",
        "To make citations shorter",
      ],
      answer: 1,
      explain: "A full window leaves no room for generation; the answer gets cut off mid-sentence.",
    },
    {
      question: "Why should the packer never cut a chunk in half to fit the budget?",
      options: [
        "It is slower",
        "A partial chunk is a broken citation waiting to happen",
        "Chunks are all the same size",
        "The tokenizer forbids it",
      ],
      answer: 1,
      explain: "A cut chunk can lose the sentence the citation points at, or change its meaning.",
    },
    {
      question: "What do citations in a RAG answer buy you?",
      options: [
        "Shorter answers",
        "Checkable answers \u2014 every claim points at the chunk it came from",
        "Faster generation",
        "Better retrieval",
      ],
      answer: 1,
      explain: "Citations turn a claim into something a reader can verify against the source.",
    },
    {
      question: "The packer numbers chunks 1, 2, 3 in the prompt. What must the answer do?",
      options: [
        "Ignore the numbers",
        "Cite by those same numbers, so [1] in the answer is [1] in the prompt",
        "Renumber them",
        "Cite the doc ids instead",
      ],
      answer: 1,
      explain: "Stable numbering is what makes a citation point at the right source.",
    },
    {
      question: "No retrieved chunk supports the answer. What should the system say?",
      options: [
        "Guess from the model's training data",
        "Say 'I don't know' \u2014 no retrieved context supports an answer",
        "Return an empty string",
        "Repeat the question",
      ],
      answer: 1,
      explain: "Admitting ignorance beats a confident hallucination every time.",
    },
  ],
};
