import type { DayContent } from "../types";

/**
 * GenAI Interview Day 1 — Tokens, context windows and cost math.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday01: DayContent = {
  day: 1,
  phase: 1,
  kind: "content",
  title: "Tokens, context windows and cost math",
  concept: "Answer with numbers, not vibes",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the answer in one breath",
      text: `The interviewer asks: "How do tokens work, and what does a long prompt actually cost?" The answer they want is numbers, not vibes.

A token is a piece of text the model reads as one id — roughly 4 characters of English, or about 3/4 of a word. A 1,000-word prompt is about 1,300 tokens. Everything the model does is counted in tokens: what you send (input tokens), what it writes back (output tokens), and everything that fits in the context window.

So the model answer has three numbers in it: the token count, the price per million tokens for input and output separately, and how much of the context window is left after the prompt. If you answer with "tokens are small pieces of text" and stop, you have said nothing an interviewer can grade.`,
      examples: [
        {
          title: "Estimate tokens from characters",
          code: String.raw`import math

def estimate_tokens(text):
    # Rough rule of thumb: 1 token is about 4 characters of English.
    return math.ceil(len(text) / 4)

print(estimate_tokens("Hello world"))
print(estimate_tokens("Explain quantum computing in simple terms."))
print(estimate_tokens("a" * 4000))`,
          expectedOutput: "3\n11\n1000",
        }
      ],
    },
    {
      heading: "Do the cost math out loud",
      text: `Input and output tokens are priced separately, and output tokens usually cost several times more than input tokens — the model does the expensive generation work for each one. A long answer costs more than a long prompt.

The habit that separates a working engineer from a student: estimate the cost *before* the call. Count the prompt tokens, guess the completion length, multiply by the price rows, and say the number out loud. On a system that makes thousands of calls a day, a 20% cheaper prompt shape is real money, and interviewers know it.

The same count decides what fits. A 128k-token window with a 120k-token prompt leaves 8k tokens for the answer — the model will stop mid-sentence, and no retry setting fixes that.`,
      examples: [
        {
          title: "Price a call before making it",
          code: String.raw`def call_cost(in_tokens, out_tokens, in_price_per_m, out_price_per_m):
    return (in_tokens * in_price_per_m + out_tokens * out_price_per_m) / 1_000_000

# Example prices: $3 per million input tokens, $12 per million output.
print(round(call_cost(1300, 400, 3.0, 12.0), 4))
print(round(call_cost(1300, 400, 3.0, 12.0) * 10000, 2), "for 10k calls")`,
          expectedOutput: "0.0087\n87.0 for 10k calls",
        },
        {
          title: "What fits in the window",
          code: String.raw`WINDOW = 128_000
prompt_tokens = 120_000
print("room for the answer:", WINDOW - prompt_tokens)
print("answer fits" if WINDOW - prompt_tokens >= 2000 else "answer will be cut off")`,
          expectedOutput: "room for the answer: 8000\nanswer fits",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three answers that lose marks every time:

- **"Characters are tokens."** They are not. Cutting a document at 16,000 characters to fit a 4,000-token window can cut mid-token and still overflow — or throw away space you could have used. Count tokens with the tokenizer, never with \`len(text)\`.
- **"The context window is free space."** It is a budget. System prompt, retrieved chunks, conversation history and the answer all draw from the same window. If the prompt eats 95% of it, the answer is the part that gets squeezed.
- **"Output tokens cost the same as input."** They do not, on almost every provider. A terse prompt with a rambling 2,000-token answer can cost more than a fat prompt with a short answer. Say both price rows when you estimate.

> Why it matters in production: cost and context are the two numbers every GenAI design decision is judged against. An answer that names them sounds like someone who has shipped; an answer that does not sounds like someone who has only read about it.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Token counting and cost estimation",
    prompt: `Implement \`estimate_tokens\`, \`call_cost\` and \`fits_in_window\`. Token estimate: 1 token per 4 characters, rounded up. \`call_cost\` prices input and output tokens at their own per-million rates. \`fits_in_window\` is True only when prompt tokens plus the planned completion fit inside the window.`,
    starter: String.raw`import math


def estimate_tokens(text):
    """Rough token count: 1 token per 4 characters, rounded up."""
    raise NotImplementedError("estimate_tokens is not implemented yet")


def call_cost(in_tokens, out_tokens, in_price_per_m, out_price_per_m):
    """Cost in dollars for one call at per-million-token prices."""
    raise NotImplementedError("call_cost is not implemented yet")


def fits_in_window(prompt_tokens, completion_tokens, window):
    """True when prompt + completion fit inside the window."""
    raise NotImplementedError("fits_in_window is not implemented yet")
`,
    solution: String.raw`import math


def estimate_tokens(text):
    """Rough token count: 1 token per 4 characters, rounded up."""
    return math.ceil(len(text) / 4)


def call_cost(in_tokens, out_tokens, in_price_per_m, out_price_per_m):
    """Cost in dollars for one call at per-million-token prices."""
    return (in_tokens * in_price_per_m + out_tokens * out_price_per_m) / 1_000_000


def fits_in_window(prompt_tokens, completion_tokens, window):
    """True when prompt + completion fit inside the window."""
    return prompt_tokens + completion_tokens <= window
`,
    tests: String.raw`def test_tokens():
    assert estimate_tokens("") == 0
    assert estimate_tokens("abcd") == 1
    assert estimate_tokens("abcde") == 2
    assert estimate_tokens("Hello world") == 3
def test_cost():
    assert call_cost(1_000_000, 0, 3.0, 12.0) == 3.0
    assert call_cost(0, 1_000_000, 3.0, 12.0) == 12.0
    assert call_cost(1300, 400, 3.0, 12.0) == (1300 * 3.0 + 400 * 12.0) / 1_000_000
def test_fits():
    assert fits_in_window(120_000, 8_000, 128_000) is True
    assert fits_in_window(120_000, 8_001, 128_000) is False
    assert fits_in_window(0, 0, 100) is True
def test_output_pricier():
    assert call_cost(0, 1000, 3.0, 12.0) > call_cost(1000, 0, 3.0, 12.0)
def _run_tests():
    tests = [
        ("token estimate rounds up", test_tokens),
        ("call cost prices input and output separately", test_cost),
        ("window fit is exact", test_fits),
        ("output tokens cost more than input", test_output_pricier),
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
      "One token is about 4 characters — divide the length by 4 and round up.",
      "Cost is (input tokens x input price + output tokens x output price) / 1,000,000.",
      "Minimal fix: estimate_tokens returns math.ceil(len(text) / 4); call_cost adds both priced parts; fits_in_window checks prompt + completion <= window.",
    ],
  },
  bugHunt:   {
    title: "The cost estimate that bills output as input",
    prompt: `This cost estimator shipped and the finance report came in 4x too low on long answers. The token count is right and the window check is right — only \`call_cost\` is wrong. Find the bug and fix it.`,
    starter: String.raw`import math


def estimate_tokens(text):
    return math.ceil(len(text) / 4)


def call_cost(in_tokens, out_tokens, in_price_per_m, out_price_per_m):
    return (in_tokens + out_tokens) * in_price_per_m / 1_000_000


def fits_in_window(prompt_tokens, completion_tokens, window):
    return prompt_tokens + completion_tokens <= window
`,
    solution: String.raw`import math


def estimate_tokens(text):
    return math.ceil(len(text) / 4)


def call_cost(in_tokens, out_tokens, in_price_per_m, out_price_per_m):
    return (in_tokens * in_price_per_m + out_tokens * out_price_per_m) / 1_000_000


def fits_in_window(prompt_tokens, completion_tokens, window):
    return prompt_tokens + completion_tokens <= window
`,
    tests: String.raw`def test_cost():
    assert call_cost(0, 1_000_000, 3.0, 12.0) == 12.0
def test_mixed():
    assert call_cost(1300, 400, 3.0, 12.0) == (1300 * 3.0 + 400 * 12.0) / 1_000_000
def test_input_only():
    assert call_cost(1_000_000, 0, 3.0, 12.0) == 3.0
def _run_tests():
    tests = [
        ("output priced at the output rate", test_cost),
        ("mixed call uses both rates", test_mixed),
        ("input-only call unchanged", test_input_only),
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
      "The bug only shows when out_tokens is non-zero — test with output tokens alone.",
      "Input and output tokens have different price rows; the function uses only one of them.",
      "Minimal fix: price each part at its own rate: (in_tokens * in_price + out_tokens * out_price) / 1_000_000.",
    ],
  },
  quiz: [
    {
      question: "Roughly how many tokens is 1,000 characters of English text?",
      options: [
        "About 100",
        "About 250",
        "About 1,000",
        "About 4,000",
      ],
      answer: 1,
      explain: "About 4 characters per token, so 1,000 characters is roughly 250 tokens.",
    },
    {
      question: "Which usually costs more per token, input or output?",
      options: [
        "Input tokens",
        "Output tokens",
        "They always cost the same",
        "It depends on the time of day",
      ],
      answer: 1,
      explain: "Output tokens are priced higher on almost every provider because generation is the expensive part.",
    },
    {
      question: "Your window is 128k tokens and your prompt is 120k tokens. What happens?",
      options: [
        "The model answers normally",
        "Only 8k tokens are left for the answer, so it will be cut short",
        "The prompt is silently shortened",
        "The window grows to fit",
      ],
      answer: 1,
      explain: "Prompt, history and answer all draw from the same window. 120k + answer must fit in 128k, leaving 8k.",
    },
    {
      question: "Why estimate the cost before the call instead of after?",
      options: [
        "The price changes after the call",
        "So you can reject or reshape an expensive call before paying for it",
        "Estimates are required by law",
        "The API refuses calls without an estimate",
      ],
      answer: 1,
      explain: "A pre-call estimate lets you trim the prompt, pick a cheaper model or cap the completion before the money is spent.",
    },
    {
      question: "Two prompts have the same word count but very different token counts. What is the most likely reason?",
      options: [
        "One was written in a language whose text splits into more tokens",
        "Token counts are random per request",
        "Longer words always cost more",
        "The model charges per word in some languages",
      ],
      answer: 0,
      explain: "Token counts depend on the tokenizer's merges, learned from training text. Text in a language that was rare in training splits into many more tokens per word.",
    }
  ],
};
