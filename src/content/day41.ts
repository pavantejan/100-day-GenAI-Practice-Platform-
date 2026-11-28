import type { DayContent } from "./types";

/**
 * Day 41 — LangChain deep: chains, runnables, LCEL.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day41: DayContent = {
  day: 41,
  phase: 3,
  kind: "content",
  title: "LangChain deep: chains, runnables, LCEL",
  concept: "A 3-step LCEL pipeline",
  minutes: 80,
  sections: [
    {
      heading: "A chain is a pipeline",
      text: `LangChain's core idea is small: a **Runnable** is anything with an \`invoke\` method that takes one input and returns one output. A prompt template is a runnable. A model is a runnable. A parser is a runnable.

The \`|\` operator (the "pipe") joins runnables into a sequence. \`prompt | model | parser\` means: format the prompt, send it to the model, parse the reply. The output of each step becomes the input of the next. That is LCEL — the LangChain Expression Language — and it is just function composition with a nicer syntax.

Because every step is a runnable, every step is swappable. Replace the real model with a fake one in tests, replace the parser when the output format changes, and the rest of the chain never notices.`,
      examples: [
        {
          title: "Two runnables joined with |",
          code: String.raw`class RunnableLambda:
    def __init__(self, fn):
        self.fn = fn

    def invoke(self, x):
        return self.fn(x)

    def __or__(self, other):
        return RunnableSequence([self, other])


class RunnableSequence:
    def __init__(self, steps):
        self.steps = steps

    def invoke(self, x):
        for step in self.steps:
            x = step.invoke(x)
        return x

    def __or__(self, other):
        return RunnableSequence(self.steps + [other])


chain = RunnableLambda(str.upper) | RunnableLambda(lambda s: s + "!")
print(chain.invoke("hello"))`,
          expectedOutput: "HELLO!",
        },
        {
          title: "Order matters: add 1, then multiply by 10",
          code: String.raw`class RunnableLambda:
    def __init__(self, fn):
        self.fn = fn

    def invoke(self, x):
        return self.fn(x)

    def __or__(self, other):
        return RunnableSequence([self, other])


class RunnableSequence:
    def __init__(self, steps):
        self.steps = steps

    def invoke(self, x):
        for step in self.steps:
            x = step.invoke(x)
        return x

    def __or__(self, other):
        return RunnableSequence(self.steps + [other])


chain = (
    RunnableLambda(lambda n: n + 1)
    | RunnableLambda(lambda n: n * 10)
    | RunnableLambda(lambda n: "result: " + str(n))
)
print(chain.invoke(5))`,
          expectedOutput: "result: 60",
        },
      ],
    },
    {
      heading: "Prompt, model, parser: the three steps",
      text: `Most production chains are the same three steps. First, a **prompt template** turns a dict of inputs into one string — the model never sees your variables, only the formatted text. Second, the **model** turns that string into a reply. Third, an **output parser** turns the reply into the shape your code wants: a string, a dict, a list.

The parser is where most chains actually break. A model returns text, and text is not a dict. If the next step needs \`result["summary"]\`, something has to parse the JSON first — and something has to decide what happens when the JSON is malformed. Keep the parser as its own step, and a bad reply becomes a parse error at a known place instead of a mystery crash three functions later.`,
      examples: [
        {
          title: "A prompt template formats inputs",
          code: String.raw`class PromptTemplate:
    def __init__(self, template):
        self.template = template

    def invoke(self, inputs):
        return self.template.format(**inputs)


prompt = PromptTemplate("Summarise {topic} in one sentence.")
print(prompt.invoke({"topic": "tides"}))`,
          expectedOutput: "Summarise tides in one sentence.",
        },
        {
          title: "A fake model plus a JSON parser",
          code: String.raw`import json


def call_llm(prompt):
    # Stand-in for a real model call: deterministic, canned reply.
    return '{"summary": "The moon pulls the sea", "words": 5}'


class JsonOutputParser:
    def invoke(self, text):
        return json.loads(text)


filled = "Summarise tides as JSON."
parsed = JsonOutputParser().invoke(call_llm(filled))
print(parsed["summary"])
print(parsed["words"])`,
          expectedOutput: "The moon pulls the sea\n5",
        },
      ],
    },
    {
      heading: "Why chains beat nested calls",
      text: `You could write the same thing as nested calls: \`parse(model(prompt.format(**inputs)))\`. It works, and for a one-off script it is fine. Chains earn their keep when the pipeline grows: add a retry step, a fallback model, a logging step, a second branch — each one slots in with \`|\` and the rest of the code does not change.

Chains are also testable in a way nested calls are not. Swap the model runnable for a fake that returns a canned reply, and the whole chain runs offline, deterministically, in milliseconds. That is how you test an LLM feature without paying for a model call on every test run.

> Why it matters in production: a chain is a contract. The prompt step owns the text, the model step owns the call, the parser step owns the shape. When a chain misbehaves in production, you know which step to blame — and you can replace that one step without rewriting the feature.`,
      examples: [
        {
          title: "The full 3-step chain, composed with |",
          code: String.raw`import json


class RunnableLambda:
    def __init__(self, fn):
        self.fn = fn

    def invoke(self, x):
        return self.fn(x)

    def __or__(self, other):
        return RunnableSequence([self, other])


class RunnableSequence:
    def __init__(self, steps):
        self.steps = steps

    def invoke(self, x):
        for step in self.steps:
            x = step.invoke(x)
        return x

    def __or__(self, other):
        return RunnableSequence(self.steps + [other])


def fake_model(prompt):
    return '{"answer": "Paris", "confidence": 0.9}'


chain = (
    RunnableLambda(lambda q: "Answer as JSON: " + q)
    | RunnableLambda(fake_model)
    | RunnableLambda(json.loads)
)
print(chain.invoke("What is the capital of France?"))`,
          expectedOutput: "{'answer': 'Paris', 'confidence': 0.9}",
        },
      ],
    },
  ],
  challenge: {
    title: "Build a 3-step LCEL pipeline",
    prompt: `Implement the five runnable classes below, then compose them into a 3-step chain: a \`PromptTemplate\` formats the input, a \`FakeLLM\` returns a canned JSON reply, and a \`JsonOutputParser\` turns it into a dict. Every class must support \`|\` so chains compose in any order, and steps must run left to right.`,
    starter: String.raw`import json


class RunnableLambda:
    """Wraps a plain function so it can join a chain with |."""

    def __init__(self, fn):
        self.fn = fn

    def invoke(self, x):
        raise NotImplementedError("RunnableLambda.invoke is not implemented yet")

    def __or__(self, other):
        raise NotImplementedError("RunnableLambda.__or__ is not implemented yet")


class RunnableSequence:
    """Runs steps in order, feeding each output into the next input."""

    def __init__(self, steps):
        self.steps = steps

    def invoke(self, x):
        raise NotImplementedError("RunnableSequence.invoke is not implemented yet")

    def __or__(self, other):
        raise NotImplementedError("RunnableSequence.__or__ is not implemented yet")


class PromptTemplate:
    """Formats a template string from a dict of inputs."""

    def __init__(self, template):
        self.template = template

    def invoke(self, inputs):
        raise NotImplementedError("PromptTemplate.invoke is not implemented yet")

    def __or__(self, other):
        raise NotImplementedError("PromptTemplate.__or__ is not implemented yet")


class FakeLLM:
    """Deterministic stand-in for a model: returns a canned reply."""

    def __init__(self, reply):
        self.reply = reply

    def invoke(self, prompt):
        raise NotImplementedError("FakeLLM.invoke is not implemented yet")

    def __or__(self, other):
        raise NotImplementedError("FakeLLM.__or__ is not implemented yet")


class JsonOutputParser:
    """Parses the model reply as JSON."""

    def invoke(self, text):
        raise NotImplementedError("JsonOutputParser.invoke is not implemented yet")

    def __or__(self, other):
        raise NotImplementedError("JsonOutputParser.__or__ is not implemented yet")
`,
    solution: String.raw`import json


class RunnableLambda:
    """Wraps a plain function so it can join a chain with |."""

    def __init__(self, fn):
        self.fn = fn

    def invoke(self, x):
        return self.fn(x)

    def __or__(self, other):
        return RunnableSequence([self, other])


class RunnableSequence:
    """Runs steps in order, feeding each output into the next input."""

    def __init__(self, steps):
        self.steps = steps

    def invoke(self, x):
        for step in self.steps:
            x = step.invoke(x)
        return x

    def __or__(self, other):
        return RunnableSequence(self.steps + [other])


class PromptTemplate:
    """Formats a template string from a dict of inputs."""

    def __init__(self, template):
        self.template = template

    def invoke(self, inputs):
        return self.template.format(**inputs)

    def __or__(self, other):
        return RunnableSequence([self, other])


class FakeLLM:
    """Deterministic stand-in for a model: returns a canned reply."""

    def __init__(self, reply):
        self.reply = reply

    def invoke(self, prompt):
        return self.reply

    def __or__(self, other):
        return RunnableSequence([self, other])


class JsonOutputParser:
    """Parses the model reply as JSON."""

    def invoke(self, text):
        return json.loads(text)

    def __or__(self, other):
        return RunnableSequence([self, other])
`,
    tests: String.raw`def test_prompt_formats():
    template = PromptTemplate("Summarise {topic} in one line.")
    assert template.invoke({"topic": "tides"}) == "Summarise tides in one line."


def test_pipe_two_lambdas():
    chain = RunnableLambda(str.upper) | RunnableLambda(lambda s: s + "!")
    assert chain.invoke("hello") == "HELLO!"


def test_pipe_three_steps():
    chain = (
        PromptTemplate("Summarise {topic} as JSON.")
        | FakeLLM('{"summary": "The moon pulls the sea", "words": 5}')
        | JsonOutputParser()
    )
    result = chain.invoke({"topic": "tides"})
    assert result == {"summary": "The moon pulls the sea", "words": 5}


def test_sequence_keeps_order():
    chain = (
        RunnableLambda(lambda n: n + 1)
        | RunnableLambda(lambda n: n * 10)
        | RunnableLambda(lambda n: n - 5)
    )
    assert chain.invoke(5) == 55


def test_parser_rejects_bad_json():
    parser = JsonOutputParser()
    try:
        parser.invoke("not json {")
    except ValueError:
        return
    raise AssertionError("bad JSON should raise ValueError")


def test_chain_is_reusable():
    chain = RunnableLambda(str.strip) | RunnableLambda(str.upper)
    assert chain.invoke("  hi ") == "HI"
    assert chain.invoke("  bye ") == "BYE"


def _run_tests():
    tests = [
        ("prompt formats inputs", test_prompt_formats),
        ("two lambdas pipe together", test_pipe_two_lambdas),
        ("three-step chain returns a dict", test_pipe_three_steps),
        ("sequence keeps left-to-right order", test_sequence_keeps_order),
        ("parser rejects bad JSON", test_parser_rejects_bad_json),
        ("chain is reusable across inputs", test_chain_is_reusable),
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
      "Each __or__ returns a RunnableSequence; a sequence's invoke feeds the output of one step into the next.",
      "PromptTemplate.invoke just calls str.format with the inputs dict unpacked; JsonOutputParser.invoke is one json.loads call.",
      "Minimal fix: RunnableLambda.invoke returns self.fn(x); RunnableSequence.invoke loops over self.steps in order; __or__ on a sequence returns RunnableSequence(self.steps + [other]).",
    ],
  },
  bugHunt: {
    title: "The chain that runs backwards",
    prompt: `This chain worked in a demo with a single step and broke the moment a second step was added: the numbers coming out are wrong, but no error is raised. The tests below pin down the behaviour. Only \`RunnableSequence.invoke\` is wrong; the other classes are fine.`,
    starter: String.raw`class RunnableLambda:
    def __init__(self, fn):
        self.fn = fn

    def invoke(self, x):
        return self.fn(x)

    def __or__(self, other):
        return RunnableSequence([self, other])


class RunnableSequence:
    def __init__(self, steps):
        self.steps = steps

    def invoke(self, x):
        for step in reversed(self.steps):
            x = step.invoke(x)
        return x

    def __or__(self, other):
        return RunnableSequence(self.steps + [other])
`,
    solution: String.raw`class RunnableLambda:
    def __init__(self, fn):
        self.fn = fn

    def invoke(self, x):
        return self.fn(x)

    def __or__(self, other):
        return RunnableSequence([self, other])


class RunnableSequence:
    def __init__(self, steps):
        self.steps = steps

    def invoke(self, x):
        for step in self.steps:
            x = step.invoke(x)
        return x

    def __or__(self, other):
        return RunnableSequence(self.steps + [other])
`,
    tests: String.raw`def test_order_matters():
    chain = RunnableLambda(lambda n: n + 1) | RunnableLambda(lambda n: n * 10)
    assert chain.invoke(5) == 60


def test_three_steps():
    chain = (
        RunnableLambda(lambda n: n + 1)
        | RunnableLambda(lambda n: n * 10)
        | RunnableLambda(lambda n: n - 5)
    )
    assert chain.invoke(5) == 55


def test_single_step_still_works():
    assert RunnableLambda(str.upper).invoke("hi") == "HI"


def _run_tests():
    tests = [
        ("two steps run left to right", test_order_matters),
        ("three steps run left to right", test_three_steps),
        ("a single step still works", test_single_step_still_works),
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
      "Work it out by hand: (5 + 1) * 10 is 60, but (5 * 10) + 1 is 51. Which order does the buggy chain use?",
      "The bug is in RunnableSequence.invoke — it iterates the steps in the wrong direction.",
      "Minimal fix: iterate over self.steps in order, not reversed(self.steps).",
    ],
  },
  quiz: [
    {
      question: "What does the | operator do in LCEL?",
      options: [
        "It runs two runnables in parallel and merges the results",
        "It composes two runnables into a sequence, left to right",
        "It retries the left runnable if the right one fails",
        "It compares the outputs of two runnables",
      ],
      answer: 1,
      explain: "The pipe composes runnables: the output of the left step becomes the input of the right step.",
    },
    {
      question: "In a prompt | model | parser chain, what does the parser receive?",
      options: [
        "The dict of template inputs",
        "The formatted prompt string",
        "The model's text reply",
        "The raw HTTP response",
      ],
      answer: 2,
      explain: "Each step receives the previous step's output, so the parser receives the model's text reply.",
    },
    {
      question: "Why is a fake model useful when testing a chain?",
      options: [
        "It makes the chain run faster in production",
        "It lets the whole chain run offline, deterministically, with no API cost",
        "It improves the real model's answers",
        "It removes the need for a parser",
      ],
      answer: 1,
      explain: "A fake returns a canned reply, so tests run offline, deterministically, and cost nothing.",
    },
    {
      question: "What breaks if the parser step is placed before the model step?",
      options: [
        "Nothing — the steps are independent",
        "The parser receives the prompt text instead of a model reply, and the model receives a parsed dict",
        "The chain runs twice as fast",
        "The prompt template stops formatting",
      ],
      answer: 1,
      explain: "Steps run left to right, so order is the contract: prompt formats, model replies, parser parses.",
    },
    {
      question: "A chain returns a dict in tests but a string in production. What is the most likely cause?",
      options: [
        "The production model returned malformed JSON and the parser was skipped or replaced",
        "The prompt template changed the model's temperature",
        "The chain ran in a different timezone",
        "The fake model leaked into production",
      ],
      answer: 0,
      explain: "If the parser step is missing or its failure is swallowed, the raw model text flows through instead of the parsed dict.",
    },
  ],
};
