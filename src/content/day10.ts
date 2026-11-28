import type { DayContent } from "./types";

/**
 * Day 10 — Python: typing and dataclasses.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day10: DayContent = {
  day: 10,
  phase: 1,
  kind: "content",
  title: "Python: typing and dataclasses",
  concept: "A validated, immutable model config",
  minutes: 80,
  sections: [
    {
      heading: "A bag of keyword arguments",
      text: `LLM calls take a dozen parameters — model, temperature, max tokens, stop sequences — and they arrive as a loose bag of keyword arguments in every function that makes a call. A dataclass turns that bag into a named, typed, validated object. One place defines the config; every call site uses it; nothing can pass a temperature of 5.0 by accident.`,
      examples: [
        {
          title: "One config object",
          code: String.raw`from dataclasses import dataclass

@dataclass
class LlmConfig:
    model: str = "gpt-4.1"
    temperature: float = 0.7
    max_tokens: int = 1000

cfg = LlmConfig()
print(cfg)
print("temperature:", cfg.temperature)`,
          expectedOutput: "LlmConfig(model='gpt-4.1', temperature=0.7, max_tokens=1000)\ntemperature: 0.7",
        },
        {
          title: "Change one field",
          code: String.raw`from dataclasses import dataclass, replace

@dataclass(frozen=True)
class LlmConfig:
    model: str = "gpt-4.1"
    temperature: float = 0.7

cfg = LlmConfig()
hot = replace(cfg, temperature=1.5)
print(cfg.temperature)
print(hot.temperature)`,
          expectedOutput: "0.7\n1.5",
        },
      ],
    },
    {
      heading: "What a dataclass buys you",
      text: `- **Types as documentation.** \`temperature: float = 0.7\` says what the field is and what it defaults to, in one line.
- **Validation in \`__post_init__\`.** The constructor runs it, so an invalid config cannot exist — it fails at construction, not three calls later when the API rejects it.
- **Immutability with \`frozen=True\`.** A config that cannot change after creation is safe to share across threads and calls. Changing a setting means \`dataclasses.replace\`, which returns a new config and leaves the original untouched — the same idea as the prompt template's \`with_version\`.
- **A builder for the request.** \`to_request\` turns the config plus the messages into the exact dict the API expects, so the call site never assembles that dict by hand.`,
      examples: [
        {
          title: "Invalid configs fail at construction",
          code: String.raw`from dataclasses import dataclass

@dataclass
class LlmConfig:
    temperature: float = 0.7

    def __post_init__(self):
        if not 0 <= self.temperature <= 2:
            raise ValueError("temperature must be between 0 and 2")

try:
    LlmConfig(temperature=5.0)
except ValueError as e:
    print("rejected:", e)
print(LlmConfig(temperature=1.0))`,
          expectedOutput: "rejected: temperature must be between 0 and 2\nLlmConfig(temperature=1.0)",
        },
      ],
    },
    {
      heading: "The rules",
      text: `Temperature lives in 0 to 2. Max tokens must be positive. The model name must not be empty. These are small checks, but they are the difference between a clear error at the point of the mistake and a confusing API error two layers down.

> Why it matters in production: configuration is the part of an LLM system that changes most often and is validated least. A typed, frozen, validated config object is the cheapest reliability win in the whole stack — it turns a whole class of runtime failures into construction-time errors with a clear message.`,
      examples: [
        {
          title: "Build the request dict",
          code: String.raw`from dataclasses import dataclass

@dataclass
class LlmConfig:
    model: str = "gpt-4.1"
    temperature: float = 0.7
    max_tokens: int = 1000

    def to_request(self, messages):
        return {
            "model": self.model,
            "temperature": self.temperature,
            "max_tokens": self.max_tokens,
            "messages": messages,
        }

cfg = LlmConfig()
print(cfg.to_request([{"role": "user", "content": "hi"}]))`,
          expectedOutput: "{'model': 'gpt-4.1', 'temperature': 0.7, 'max_tokens': 1000, 'messages': [{'role': 'user', 'content': 'hi'}]}",
        },
      ],
    },
  ],
  challenge: {
    title: "A validated, immutable model config",
    prompt: `Implement \`ModelConfig\` as a frozen dataclass. Validate in \`__post_init__\`: temperature in 0..2, max_tokens positive, model non-empty — each with a clear ValueError. \`with_temperature\` returns a new config; the original is unchanged. \`to_request\` builds the API request dict.`,
    starter: String.raw`from dataclasses import dataclass, field


@dataclass(frozen=True)
class ModelConfig:
    """Immutable config for an LLM call."""

    model: str
    temperature: float = 0.7
    max_tokens: int = 1024
    stop: list = field(default_factory=list)

    def __post_init__(self):
        """Validate: temperature in 0..2, max_tokens > 0,
        model non-empty. Raise ValueError otherwise."""
        raise NotImplementedError("__post_init__ is not implemented yet")

    def with_temperature(self, temperature):
        """A new config with this temperature; the original
        is unchanged."""
        raise NotImplementedError("with_temperature is not implemented yet")

    def to_request(self, messages):
        """The API request dict for these messages."""
        raise NotImplementedError("to_request is not implemented yet")
`,
    solution: String.raw`from dataclasses import dataclass, field, replace


@dataclass(frozen=True)
class ModelConfig:
    """Immutable config for an LLM call."""

    model: str
    temperature: float = 0.7
    max_tokens: int = 1024
    stop: list = field(default_factory=list)

    def __post_init__(self):
        """Validate: temperature in 0..2, max_tokens > 0,
        model non-empty. Raise ValueError otherwise."""
        if not self.model:
            raise ValueError("model must not be empty")
        if not 0.0 <= self.temperature <= 2.0:
            raise ValueError(
                f"temperature {self.temperature} out of range 0..2"
            )
        if self.max_tokens <= 0:
            raise ValueError("max_tokens must be positive")

    def with_temperature(self, temperature):
        """A new config with this temperature; the original
        is unchanged."""
        return replace(self, temperature=temperature)

    def to_request(self, messages):
        """The API request dict for these messages."""
        return {
            "model": self.model,
            "temperature": self.temperature,
            "max_tokens": self.max_tokens,
            "stop": self.stop,
            "messages": messages,
        }
`,
    tests: String.raw`from dataclasses import FrozenInstanceError


def test_defaults():
    cfg = ModelConfig(model="gpt-4.1-mini")
    assert cfg.temperature == 0.7
    assert cfg.max_tokens == 1024
    assert cfg.stop == []


def test_validation():
    try:
        ModelConfig(model="m", temperature=2.5)
    except ValueError as e:
        assert "temperature" in str(e)
    else:
        raise AssertionError("temperature 2.5 should raise")
    try:
        ModelConfig(model="m", temperature=-0.1)
    except ValueError:
        pass
    else:
        raise AssertionError("temperature -0.1 should raise")
    try:
        ModelConfig(model="m", max_tokens=0)
    except ValueError:
        pass
    else:
        raise AssertionError("max_tokens 0 should raise")
    try:
        ModelConfig(model="")
    except ValueError:
        pass
    else:
        raise AssertionError("empty model should raise")


def test_frozen():
    cfg = ModelConfig(model="m")
    try:
        cfg.temperature = 1.0
    except FrozenInstanceError:
        pass
    else:
        raise AssertionError("a frozen config must not allow assignment")


def test_with_temperature():
    cfg = ModelConfig(model="m", temperature=0.7)
    cfg2 = cfg.with_temperature(0.2)
    assert cfg2.temperature == 0.2
    assert cfg.temperature == 0.7
    assert cfg2.model == "m"


def test_to_request():
    cfg = ModelConfig(model="m", temperature=0.5, max_tokens=100)
    messages = [{"role": "user", "content": "hi"}]
    req = cfg.to_request(messages)
    assert req["model"] == "m"
    assert req["temperature"] == 0.5
    assert req["max_tokens"] == 100
    assert req["messages"] is messages


def _run_tests():
    tests = [
        ("defaults", test_defaults),
        ("validation rejects bad values", test_validation),
        ("config is frozen", test_frozen),
        ("with_temperature returns a new config", test_with_temperature),
        ("to_request builds the dict", test_to_request),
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
      "__post_init__ runs automatically after the generated __init__. Raise ValueError there and an invalid config can never exist.",
      "with_temperature cannot assign to self — the dataclass is frozen. dataclasses.replace builds the new one.",
      "Minimal fix: check model non-empty, 0.0 <= temperature <= 2.0, max_tokens > 0; return replace(self, temperature=temperature); to_request returns a dict with model, temperature, max_tokens, stop and messages.",
    ],
  },
  bugHunt: {
    title: "The config that accepts anything",
    prompt: `A production call failed with a confusing API error: temperature 5.0. The config object was supposed to stop that at construction, but it let it through. The bug is in \`ModelConfig\` — it has no validation. Add it.`,
    starter: String.raw`from dataclasses import dataclass, field


@dataclass(frozen=True)
class ModelConfig:
    model: str
    temperature: float = 0.7
    max_tokens: int = 1024
    stop: list = field(default_factory=list)
`,
    solution: String.raw`from dataclasses import dataclass, field


@dataclass(frozen=True)
class ModelConfig:
    model: str
    temperature: float = 0.7
    max_tokens: int = 1024
    stop: list = field(default_factory=list)

    def __post_init__(self):
        if not self.model:
            raise ValueError("model must not be empty")
        if not 0.0 <= self.temperature <= 2.0:
            raise ValueError(
                f"temperature {self.temperature} out of range 0..2"
            )
        if self.max_tokens <= 0:
            raise ValueError("max_tokens must be positive")
`,
    tests: String.raw`def test_temperature_range():
    try:
        ModelConfig(model="m", temperature=5.0)
    except ValueError as e:
        assert "temperature" in str(e)
    else:
        raise AssertionError("temperature 5.0 should raise")


def test_max_tokens_positive():
    try:
        ModelConfig(model="m", max_tokens=0)
    except ValueError:
        pass
    else:
        raise AssertionError("max_tokens 0 should raise")


def test_model_non_empty():
    try:
        ModelConfig(model="")
    except ValueError:
        pass
    else:
        raise AssertionError("empty model should raise")


def test_valid_config_still_works():
    cfg = ModelConfig(model="m", temperature=0.5, max_tokens=100)
    assert cfg.temperature == 0.5


def _run_tests():
    tests = [
        ("temperature out of range raises", test_temperature_range),
        ("max_tokens must be positive", test_max_tokens_positive),
        ("model must not be empty", test_model_non_empty),
        ("a valid config still constructs", test_valid_config_still_works),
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
      "The config accepts temperature 5.0 and the API fails later. Where should the check live so the bad value never exists?",
      "A dataclass runs __post_init__ right after construction. That is the validation hook.",
      "Minimal fix: add __post_init__ raising ValueError when the model is empty, temperature is outside 0..2, or max_tokens is not positive.",
    ],
  },
  quiz: [
    {
      question: "Why validate a config in __post_init__ instead of at the API call?",
      options: [
        "It is faster",
        "An invalid config can then never exist — it fails at construction, not three calls later with a confusing API error",
        "The API does not validate",
        "It makes the dataclass smaller",
      ],
      answer: 1,
      explain:
        "Failing at construction puts the error at the point of the mistake, with a clear message, instead of deep in a call stack.",
    },
    {
      question: "Why make the config frozen?",
      options: [
        "Frozen dataclasses use less memory",
        "So a shared config cannot be changed by one caller and surprise another",
        "Frozen dataclasses are faster to construct",
        "So the config can be pickled",
      ],
      answer: 1,
      explain:
        "A config passed around an application is shared state. Frozen means nobody can mutate it mid-flight; changes go through replace and return a new object.",
    },
    {
      question: "What does dataclasses.replace do?",
      options: [
        "It mutates the original in place",
        "It returns a new instance with the given fields changed, leaving the original untouched",
        "It deletes the original",
        "It validates the new values",
      ],
      answer: 1,
      explain:
        "replace is the copy-with-changes operation for dataclasses — the immutable-update pattern, same idea as with_version on the prompt template.",
    },
    {
      question:
        "Your service intermittently sends temperature 5.0 to the API, but only for one specific caller. Where do you look first?",
      options: [
        "The API logs",
        "The config construction — a caller is building a config that validation would have rejected",
        "The network",
        "The model's behaviour",
      ],
      answer: 1,
      explain:
        "A value that should never exist points at construction. If validation is missing or bypassed, the bad value is created and only fails later, far from its cause.",
    },
    {
      question: "Why does the stop field use field(default_factory=list) instead of stop: list = []?",
      options: [
        "It is shorter",
        "A mutable default would be shared across every instance — dataclasses forbid it, and default_factory gives each instance its own list",
        "Lists cannot be default values",
        "It makes the field optional",
      ],
      answer: 1,
      explain:
        "A list literal as a default is one object shared by all instances. dataclasses reject it outright; default_factory creates a fresh list per instance.",
    },
  ],
};
