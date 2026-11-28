import type { DayContent } from "./types";

/**
 * Day 12 — Cost and latency (token counter and per-query cost estimator).
 * Verified: see scripts/verify-content.mjs.
 */
export const day12: DayContent = {
  day: 12,
  phase: 1,
  kind: "content",
  title: "Cost and latency",
  concept: "Token counter and per-query cost estimator",
  minutes: 80,
  sections: [
    {
      heading: "Count tokens before you pay for them",
      text: `Every LLM call is billed in tokens, and the bill has two lines: prompt tokens and completion tokens, priced differently. A model that charges $2.50 per million prompt tokens and $10 per million completion tokens makes a long answer four times more expensive than a long question.

You cannot count tokens exactly without the model's tokenizer — Day 1 built one — but you can estimate well enough to budget: English text averages about 4 characters per token, so \`len(text) / 4\` is a usable estimate, and counting words and multiplying by about 1.3 is another. The estimate is for budgeting and for deciding whether a prompt fits the context window, never for an exact invoice.

The rule that matters: count before the call, not after. Once the tokens are sent, the money is spent.`,
      examples: [
        {
          title: "Estimate tokens two ways",
          code: String.raw`def estimate_tokens_chars(text):
    return max(1, len(text) // 4)

def estimate_tokens_words(text):
    words = text.split()
    return max(1, int(len(words) * 1.3))

prompt = "Summarise this quarterly report in three bullet points."
print(estimate_tokens_chars(prompt))
print(estimate_tokens_words(prompt))
print(len(prompt.split()), "words")`,
          expectedOutput: "13\n10\n8 words",
        },
        {
          title: "Prompt plus completion",
          code: String.raw`def estimate_tokens_chars(text):
    return max(1, len(text) // 4)

prompt = "Write a haiku about rain."
answer = "Soft rain on rooftops, whispering through the quiet night, dawn breaks silver grey."
prompt_tokens = estimate_tokens_chars(prompt)
completion_tokens = estimate_tokens_chars(answer)
print("prompt:", prompt_tokens, "completion:", completion_tokens)
print("total:", prompt_tokens + completion_tokens)`,
          expectedOutput: "prompt: 6 completion: 20\ntotal: 26",
        },
      ],
    },
    {
      heading: "Price a query before sending it",
      text: `A cost estimator takes three inputs: prompt tokens, completion tokens, and a price table with a per-million-token price for each side. The formula is simple — tokens divided by one million, times the price — and the mistakes are all in the details: pricing completion tokens at the prompt rate, forgetting the divide by a million, or pricing in dollars while the table is in cents.

Keep the price table as data, not buried in code. Prices change, models change, and the day a new model ships you want to add one row to a dictionary, not rewrite the estimator. The estimator also answers the question "which model is cheaper for this query?" — for a short prompt and a long answer, the model with cheap completion tokens wins even if its prompt tokens cost more.

> Why it matters in production: a RAG pipeline that retrieves 20 chunks of 500 tokens each sends 10,000 prompt tokens per query. At $2.50 per million that is 2.5 cents a query — 25,000 queries a day is $625 a day. The same pipeline with 5 chunks costs a quarter of that. Cost engineering starts with counting.`,
      examples: [
        {
          title: "A price table and one query",
          code: String.raw`PRICES = {
    "gpt-4.1": {"prompt": 2.50, "completion": 10.00},
    "gpt-4.1-mini": {"prompt": 0.40, "completion": 1.60},
}

def estimate_cost(prompt_tokens, completion_tokens, model):
    prices = PRICES[model]
    prompt_cost = prompt_tokens / 1_000_000 * prices["prompt"]
    completion_cost = completion_tokens / 1_000_000 * prices["completion"]
    return prompt_cost + completion_cost

print(round(estimate_cost(10000, 500, "gpt-4.1"), 4))
print(round(estimate_cost(10000, 500, "gpt-4.1-mini"), 4))`,
          expectedOutput: "0.03\n0.0048",
        },
      ],
    },
    {
      heading: "Latency is a budget too",
      text: `Cost is not the only budget. Latency has one too: a user waiting for an answer notices every second past the first. Three numbers describe it — time to first token (how long before anything appears), tokens per second (how fast the answer streams), and total time (first token plus the rest).

Streaming changes the feel completely: a 30-second answer that streams feels fast because the first token arrives in under a second; the same answer delivered in one block feels broken. That is why the streaming token simulator from Day 8 matters — the generator yields tokens as they arrive, and the UI prints them as they come.

Budget both sides together. A cheap model that takes 20 seconds per query loses users; a fast model that costs ten times as much loses money. The estimator from this day and the latency log from the next few days are the two numbers every production decision needs.`,
      examples: [
        {
          title: "Time to first token and total time",
          code: String.raw`def estimate_latency(time_to_first_token, completion_tokens, tokens_per_second):
    stream_time = completion_tokens / tokens_per_second
    return time_to_first_token + stream_time

print(round(estimate_latency(0.8, 200, 40), 2), "seconds, streamed")
print(round(estimate_latency(5.0, 200, 40), 2), "seconds, one block")
print(round(estimate_latency(0.8, 200, 15), 2), "seconds, slow model")`,
          expectedOutput: "5.8 seconds, streamed\n10.0 seconds, one block\n14.13 seconds, slow model",
        },
      ],
    },
  ],
  challenge: {
    title: "Token counter and per-query cost estimator",
    prompt: `Implement \`estimate_tokens\`, \`estimate_cost\` and \`cheapest_model\` using the price table below. \`estimate_tokens\` counts words and multiplies by 1.3, rounding down, with a minimum of 1 token. \`estimate_cost\` prices prompt and completion tokens separately, per million tokens. \`cheapest_model\` returns the name of the cheapest model in the table for the given token counts.`,
    starter: String.raw`PRICES = {
    "gpt-4.1": {"prompt": 2.50, "completion": 10.00},
    "gpt-4.1-mini": {"prompt": 0.40, "completion": 1.60},
    "gpt-4.1-nano": {"prompt": 0.10, "completion": 0.40},
}


def estimate_tokens(text):
    """Estimate tokens as int(len(text.split()) * 1.3), minimum 1."""
    raise NotImplementedError("estimate_tokens is not implemented yet")


def estimate_cost(prompt_tokens, completion_tokens, model):
    """Cost in dollars for one query, using PRICES[model]."""
    raise NotImplementedError("estimate_cost is not implemented yet")


def cheapest_model(prompt_tokens, completion_tokens):
    """Name of the cheapest model in PRICES for these token counts."""
    raise NotImplementedError("cheapest_model is not implemented yet")
`,
    solution: String.raw`PRICES = {
    "gpt-4.1": {"prompt": 2.50, "completion": 10.00},
    "gpt-4.1-mini": {"prompt": 0.40, "completion": 1.60},
    "gpt-4.1-nano": {"prompt": 0.10, "completion": 0.40},
}


def estimate_tokens(text):
    """Estimate tokens as int(len(text.split()) * 1.3), minimum 1."""
    return max(1, int(len(text.split()) * 1.3))


def estimate_cost(prompt_tokens, completion_tokens, model):
    """Cost in dollars for one query, using PRICES[model]."""
    prices = PRICES[model]
    prompt_cost = prompt_tokens / 1_000_000 * prices["prompt"]
    completion_cost = completion_tokens / 1_000_000 * prices["completion"]
    return prompt_cost + completion_cost


def cheapest_model(prompt_tokens, completion_tokens):
    """Name of the cheapest model in PRICES for these token counts."""
    best = None
    best_cost = None
    for model in PRICES:
        cost = estimate_cost(prompt_tokens, completion_tokens, model)
        if best_cost is None or cost < best_cost:
            best = model
            best_cost = cost
    return best
`,
    tests: String.raw`def test_estimate_tokens():
    assert estimate_tokens("hello world") == 2
    assert estimate_tokens("one two three four five six seven eight") == 10
    assert estimate_tokens("") == 1
    assert estimate_tokens("word") == 1


def test_estimate_cost():
    assert estimate_cost(1_000_000, 0, "gpt-4.1") == 2.50
    assert estimate_cost(0, 1_000_000, "gpt-4.1") == 10.00
    assert abs(estimate_cost(10000, 500, "gpt-4.1-mini") - 0.0048) < 1e-9


def test_estimate_cost_separate_rates():
    # Completion tokens cost more than prompt tokens: 500 completion
    # tokens must cost more than 500 prompt tokens on the same model.
    completion_only = estimate_cost(0, 500, "gpt-4.1")
    prompt_only = estimate_cost(500, 0, "gpt-4.1")
    assert completion_only > prompt_only


def test_cheapest_model():
    assert cheapest_model(10000, 500) == "gpt-4.1-nano"
    assert cheapest_model(100, 100) == "gpt-4.1-nano"


def test_cheapest_model_long_answer():
    # A long answer still favours the cheapest completion rate here.
    assert cheapest_model(100, 100000) == "gpt-4.1-nano"


def _run_tests():
    tests = [
        ("estimate tokens", test_estimate_tokens),
        ("estimate cost", test_estimate_cost),
        ("prompt and completion priced separately", test_estimate_cost_separate_rates),
        ("cheapest model", test_cheapest_model),
        ("cheapest model with a long answer", test_cheapest_model_long_answer),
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
      "estimate_tokens is one line: split the text, count the words, multiply by 1.3, round down, and never return less than 1.",
      "Cost is tokens divided by one million times the per-million price — and prompt and completion tokens use different prices from the same row.",
      "Minimal fix: cheapest_model loops over PRICES, prices each model with estimate_cost, and keeps the name with the smallest cost.",
    ],
  },
  bugHunt: {
    title: "The estimator that charged prompt prices for answers",
    prompt: `This cost estimator passed its demo and under-billed every query in production — completion tokens were priced at the prompt rate. The tests below pin down the behaviour. Find the bug and fix it — only \`estimate_cost\` is wrong.`,
    starter: String.raw`PRICES = {
    "gpt-4.1": {"prompt": 2.50, "completion": 10.00},
    "gpt-4.1-mini": {"prompt": 0.40, "completion": 1.60},
    "gpt-4.1-nano": {"prompt": 0.10, "completion": 0.40},
}


def estimate_cost(prompt_tokens, completion_tokens, model):
    prices = PRICES[model]
    prompt_cost = prompt_tokens / 1_000_000 * prices["prompt"]
    completion_cost = completion_tokens / 1_000_000 * prices["prompt"]
    return prompt_cost + completion_cost
`,
    solution: String.raw`PRICES = {
    "gpt-4.1": {"prompt": 2.50, "completion": 10.00},
    "gpt-4.1-mini": {"prompt": 0.40, "completion": 1.60},
    "gpt-4.1-nano": {"prompt": 0.10, "completion": 0.40},
}


def estimate_cost(prompt_tokens, completion_tokens, model):
    prices = PRICES[model]
    prompt_cost = prompt_tokens / 1_000_000 * prices["prompt"]
    completion_cost = completion_tokens / 1_000_000 * prices["completion"]
    return prompt_cost + completion_cost
`,
    tests: String.raw`def test_completion_rate():
    assert estimate_cost(0, 1_000_000, "gpt-4.1") == 10.00


def test_prompt_rate():
    assert estimate_cost(1_000_000, 0, "gpt-4.1") == 2.50


def test_mixed_query():
    assert abs(estimate_cost(10000, 500, "gpt-4.1") - 0.03) < 1e-9


def _run_tests():
    tests = [
        ("completion tokens at the completion rate", test_completion_rate),
        ("prompt tokens at the prompt rate", test_prompt_rate),
        ("mixed query total", test_mixed_query),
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
      "Compare the two lines that compute the two costs — one of them reads the wrong key from the price row.",
      "Completion tokens are the expensive side: on gpt-4.1 they cost $10 per million, not $2.50.",
      "Minimal fix: the completion_cost line must use prices['completion'], not prices['prompt'].",
    ],
  },
  quiz: [
    {
      question: "Why estimate tokens before the call instead of counting afterwards?",
      options: [
        "Token counting only works before a call",
        "Once the tokens are sent, the money is spent — counting first lets you budget, truncate or pick a cheaper model",
        "The API refuses calls over the context window",
        "Estimates are more accurate than exact counts",
      ],
      answer: 1,
      explain: "Counting first is a budget decision: you can shorten the prompt, retrieve fewer chunks or switch models before paying anything.",
    },
    {
      question: "English text averages roughly how many characters per token?",
      options: ["1", "4", "10", "40"],
      answer: 1,
      explain: "About 4 characters per token is the standard rule of thumb for English text with a BPE tokenizer.",
    },
    {
      question: "A query has 10,000 prompt tokens and 500 completion tokens on a model priced $2.50 prompt / $10 completion per million. What does it cost?",
      options: ["$0.025", "$0.03", "$0.075", "$0.125"],
      answer: 1,
      explain: "Prompt: 10,000 / 1,000,000 x $2.50 = $0.025. Completion: 500 / 1,000,000 x $10 = $0.005. Total $0.03.",
    },
    {
      question: "Why keep the price table as a dictionary of data instead of hard-coding prices in the estimator?",
      options: [
        "Dictionaries run faster than code",
        "Prices and models change — adding a model should mean adding one row, not rewriting the estimator",
        "The API requires a dictionary",
        "Hard-coded prices are a security risk",
      ],
      answer: 1,
      explain: "Prices change and models ship constantly. Data-driven pricing means one new row per model, with the formula untouched.",
    },
    {
      question: "What is time to first token, and why does streaming matter for it?",
      options: [
        "The time to load the model; streaming makes loading faster",
        "How long before the first token appears — streaming shows the answer as it arrives, so a long answer feels fast",
        "The time to count the prompt tokens; streaming skips the count",
        "The delay before billing starts; streaming delays billing",
      ],
      answer: 1,
      explain: "Streaming yields tokens as they are generated, so the user sees the first token in under a second instead of waiting for the whole answer.",
    },
  ],
};
