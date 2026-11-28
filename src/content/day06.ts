import type { DayContent } from "./types";

/**
 * Day 6 — Structured output and JSON mode.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day06: DayContent = {
  day: 6,
  phase: 1,
  kind: "content",
  title: "Structured output and JSON mode",
  concept: "Schema validation and retry on parse failure",
  minutes: 80,
  sections: [
    {
      heading: "Free text is a parsing problem",
      text: `A model that answers in free text is a parsing problem. A model that answers in JSON against a schema is an interface — and interfaces can be validated, tested and retried. That is the whole of this day: never trust the shape of a model's output, always check it, and have a plan for when it is wrong.`,
      examples: [
        {
          title: "Find the JSON inside the prose",
          code: String.raw`import json

reply = 'Here is the result: {"city": "Hyderabad", "temp_c": 28}'
start = reply.find("{")
end = reply.rfind("}") + 1
print(json.loads(reply[start:end]))`,
          expectedOutput: "{'city': 'Hyderabad', 'temp_c': 28}",
        },
      ],
    },
    {
      heading: "The three steps",
      text: `1. **Extract.** The model often wraps JSON in prose ("Here is the result: ..."). Find the JSON object inside the text — first \`{\` to last \`}\` — and parse that, not the whole reply.
2. **Validate.** Check the parsed object against the schema: every required field present, every field the right type. A missing field and a wrong type are different failures, and the error should say which.
3. **Repair and retry.** When parsing or validation fails, repair the text — close an unclosed brace, strip a trailing comma — and try again, a bounded number of times. Then give up loudly. An unbounded retry loop around a model that keeps failing is a billing incident.`,
      examples: [
        {
          title: "Validate the required fields",
          code: String.raw`def validate(obj, required):
    missing = [f for f in required if f not in obj]
    return missing

print(validate({"city": "Hyderabad"}, ["city", "temp_c"]))
print(validate({"city": "Hyderabad", "temp_c": 28}, ["city", "temp_c"]))`,
          expectedOutput: "['temp_c']\n[]",
        },
        {
          title: "Repair a trailing comma",
          code: String.raw`import json

broken = '{"city": "Hyderabad", "temp_c": 28,}'
fixed = broken.replace(",}", "}")
print(json.loads(fixed))`,
          expectedOutput: "{'city': 'Hyderabad', 'temp_c': 28}",
        },
      ],
    },
    {
      heading: "What not to do",
      text: `Do not parse with a regular expression, do not \`eval\` the model's output, and do not accept "mostly right" JSON by guessing at missing fields. A schema is a contract: either the output meets it, or the call failed and the caller decides what to do next.

> Why it matters in production: structured output is what lets an LLM drive tools, fill a database row, or return a decision a program can act on. Every agentic system you build later stands on this: the model proposes JSON, the code validates it, and invalid output is a retry, not a crash.`,
      examples: [
        {
          title: "Single quotes are not JSON",
          code: String.raw`import json

text = "{'city': 'Hyderabad'}"
try:
    print(json.loads(text))
except json.JSONDecodeError as e:
    print("rejected:", e.msg)`,
          expectedOutput: "rejected: Expecting property name enclosed in double quotes",
        },
      ],
    },
  ],
  challenge: {
    title: "Schema validation and retry on parse failure",
    prompt: `Implement \`extract_json\`, \`validate_output\` and \`parse_structured\`. Extraction takes the first \`{\` to the last \`}\`. Validation reports every missing or wrongly-typed field in one error. \`parse_structured\` retries with the repair function, then gives up loudly.`,
    starter: String.raw`import json


def extract_json(text):
    """Extract the JSON object embedded in text (first '{' to last '}')
    and parse it. Raises on unparseable text."""
    raise NotImplementedError("extract_json is not implemented yet")


def validate_output(data, schema):
    """Check data against schema: {field: type}.
    Returns data when valid. Raises ValueError listing every
    missing or wrongly-typed field."""
    raise NotImplementedError("validate_output is not implemented yet")


def parse_structured(text, schema, repair=None, max_retries=2):
    """Parse and validate text. On failure, applies repair(text)
    and retries, up to max_retries times. Raises ValueError
    when it still cannot parse."""
    raise NotImplementedError("parse_structured is not implemented yet")
`,
    solution: String.raw`import json


def extract_json(text):
    """Extract the JSON object embedded in text (first '{' to last '}')
    and parse it. Raises on unparseable text."""
    start = text.index("{")
    end = text.rindex("}")
    return json.loads(text[start : end + 1])


def validate_output(data, schema):
    """Check data against schema: {field: type}.
    Returns data when valid. Raises ValueError listing every
    missing or wrongly-typed field."""
    errors = []
    for field, expected in schema.items():
        if field not in data:
            errors.append(f"missing field: {field}")
        elif not isinstance(data[field], expected):
            errors.append(
                f"field {field} should be {expected.__name__}, "
                f"got {type(data[field]).__name__}"
            )
    if errors:
        raise ValueError("; ".join(errors))
    return data


def parse_structured(text, schema, repair=None, max_retries=2):
    """Parse and validate text. On failure, applies repair(text)
    and retries, up to max_retries times. Raises ValueError
    when it still cannot parse."""
    current = text
    last_error = None
    for _ in range(max_retries + 1):
        try:
            return validate_output(extract_json(current), schema)
        except (ValueError, json.JSONDecodeError) as e:
            last_error = e
            if repair is None:
                raise
            current = repair(current)
    raise ValueError(f"could not parse structured output: {last_error}")
`,
    tests: String.raw`import json


def test_extract_plain():
    assert extract_json('{"name": "Ada", "age": 36}') == {"name": "Ada", "age": 36}


def test_extract_from_prose():
    text = 'Here is the result: {"name": "Ada", "age": 36} hope this helps.'
    assert extract_json(text) == {"name": "Ada", "age": 36}


def test_extract_nested():
    text = '{"user": {"name": "Ada", "tags": ["a", "b"]}, "age": 36}'
    assert extract_json(text) == {"user": {"name": "Ada", "tags": ["a", "b"]}, "age": 36}


def test_validate_ok_and_errors():
    schema = {"name": str, "age": int}
    assert validate_output({"name": "Ada", "age": 36}, schema) == {"name": "Ada", "age": 36}
    try:
        validate_output({"name": "Ada"}, schema)
    except ValueError as e:
        assert "age" in str(e)
    else:
        raise AssertionError("validate should raise on a missing field")
    try:
        validate_output({"name": "Ada", "age": "36"}, schema)
    except ValueError as e:
        assert "age" in str(e)
    else:
        raise AssertionError("validate should raise on a wrong type")


def test_parse_with_repair():
    schema = {"name": str, "age": int}
    truncated = '{"name": "Ada", "age": 36'
    fixed = parse_structured(truncated, schema, repair=lambda t: t + "}")
    assert fixed == {"name": "Ada", "age": 36}


def test_parse_without_repair_raises():
    schema = {"name": str, "age": int}
    try:
        parse_structured('{"name": "Ada", "age": 36', schema)
    except ValueError:
        pass
    else:
        raise AssertionError("parse should raise when it cannot parse and has no repair")


def test_repair_that_does_not_fix_raises():
    schema = {"name": str, "age": int}
    try:
        parse_structured('not json at all', schema, repair=lambda t: t, max_retries=1)
    except ValueError:
        pass
    else:
        raise AssertionError("parse should raise when repair cannot fix the text")


def _run_tests():
    tests = [
        ("extract plain JSON", test_extract_plain),
        ("extract JSON from prose", test_extract_from_prose),
        ("extract nested JSON", test_extract_nested),
        ("validate reports missing and wrong types", test_validate_ok_and_errors),
        ("parse repairs truncated JSON", test_parse_with_repair),
        ("parse without repair raises", test_parse_without_repair_raises),
        ("a repair that cannot fix still raises", test_repair_that_does_not_fix_raises),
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
      "Extraction is two string operations: the first '{' and the last '}'. Everything between them is the JSON.",
      "Validation collects every problem before raising, so the caller sees all of them at once.",
      "Minimal fix: extract with text.index('{') and text.rindex('}'); validate by checking presence then isinstance for each field; parse_structured loops max_retries + 1 times, applying repair on failure and raising the last error when the loop ends.",
    ],
  },
  bugHunt: {
    title: "The parser that chops nested objects",
    prompt: `Structured output works for flat objects and breaks for nested ones: the parser returns a truncated object and validation fails on a missing field. The model output is fine — the bug is in \`extract_json\`. Find it and fix it.`,
    starter: String.raw`import json


def extract_json(text):
    start = text.index("{")
    end = text.index("}")
    return json.loads(text[start : end + 1])
`,
    solution: String.raw`import json


def extract_json(text):
    start = text.index("{")
    end = text.rindex("}")
    return json.loads(text[start : end + 1])
`,
    tests: String.raw`import json


def test_flat_object():
    assert extract_json('{"a": 1, "b": 2}') == {"a": 1, "b": 2}


def test_nested_object():
    text = '{"user": {"name": "Ada", "tags": ["a", "b"]}, "age": 36}'
    assert extract_json(text) == {"user": {"name": "Ada", "tags": ["a", "b"]}, "age": 36}


def test_nested_in_prose():
    text = 'Result: {"user": {"name": "Ada"}, "ok": true} done.'
    assert extract_json(text) == {"user": {"name": "Ada"}, "ok": True}


def _run_tests():
    tests = [
        ("flat object", test_flat_object),
        ("nested object", test_nested_object),
        ("nested object in prose", test_nested_in_prose),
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
      "Flat objects parse fine and nested ones break. What is different about the braces in a nested object?",
      "index('}') finds the first closing brace. A nested object has more than one.",
      "Minimal fix: use text.rindex('}') for the end — the last closing brace.",
    ],
  },
  quiz: [
    {
      question: "Why extract the JSON from the model's reply instead of parsing the whole reply?",
      options: [
        "Parsing is faster on a substring",
        "Models wrap JSON in prose, so the whole reply is not valid JSON",
        "json.loads requires a substring",
        "The schema only applies to part of the reply",
      ],
      answer: 1,
      explain:
        "A reply like 'Here is the result: {...}' is not valid JSON as a whole. Extract the object first, then parse it.",
    },
    {
      question: "What should validation do when two fields are wrong?",
      options: [
        "Raise on the first one only",
        "Report every problem in one error, so the caller sees all of them",
        "Fix the fields silently",
        "Skip validation and return the data",
      ],
      answer: 1,
      explain:
        "Collecting all errors at once saves a fix-one-find-another loop, especially when the repair is a model call.",
    },
    {
      question: "What is the right behaviour when repair cannot fix the output?",
      options: [
        "Retry forever until it parses",
        "Return the best-effort data with a warning",
        "Raise loudly after a bounded number of retries",
        "Ask the user to fix the JSON by hand",
      ],
      answer: 2,
      explain:
        "An unbounded retry loop around a failing model is a billing incident. Bounded retries, then a loud failure the caller can handle.",
    },
    {
      question:
        "Your tool-calling agent intermittently crashes with a JSON error, but only on long outputs. What is the most likely cause?",
      options: [
        "The model is too slow",
        "Long outputs get truncated, so the JSON is cut off mid-object",
        "The schema is too strict",
        "The API key expired",
      ],
      answer: 1,
      explain:
        "Truncated output is the classic structured-output failure: the closing braces never arrive. A repair that closes the object, or a larger token budget, fixes it.",
    },
    {
      question: "Why is a schema a contract, not a suggestion?",
      options: [
        "Because the model reads it",
        "Because downstream code acts on the output — a missing field is a crash or a wrong action, not a cosmetic issue",
        "Because JSON requires one",
        "Because it makes the prompt shorter",
      ],
      answer: 1,
      explain:
        "When code fills a database row or calls a tool from the model's JSON, an unchecked field becomes a crash or a wrong action in production.",
    },
  ],
};
