import type { DayContent } from "../types";

/**
 * GenAI Interview Day 10 — Structured output and function calling.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday10: DayContent = {
  day: 10,
  phase: 1,
  kind: "content",
  title: "Structured output and function calling",
  concept: "Schemas, validation, retries",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the answer in one breath",
      text: `The interviewer asks: "How do you get a model to return JSON you can actually use?" The model answer is a contract with three parts: a schema, validation, and a retry.

**Structured output** means the model returns data against a schema you define — field names, types, required fields — instead of free text you have to parse with hope. Most providers now enforce the schema on their side, so the output is valid JSON by construction.

**Function calling** is the same contract with a verb: the model returns a function name and its arguments, and your code executes the function. The model never runs code itself; it asks, in JSON, for code to be run.

**Validation and retries** close the loop: parse the JSON, check every field against the schema (right type, required present, values in range), and when it fails, send the error back to the model and ask it to fix just the broken part. One retry fixes most failures; three retries with the error message attached fixes almost all of them. The key line for the interview: never trust model output without validating it — the schema is a wish, the validator is the enforcement.`,
      examples: [
        {
          title: "Validate the JSON before you use it",
          code: String.raw`import json

def validate(parsed, schema):
    errors = []
    for field, kind in schema.items():
        if field not in parsed:
            errors.append("missing: " + field)
        elif kind == "int" and (not isinstance(parsed[field], int) or isinstance(parsed[field], bool)):
            errors.append("not an int: " + field)
        elif kind == "str" and not isinstance(parsed[field], str):
            errors.append("not a string: " + field)
    return errors

print(validate({"name": "Asha", "age": 30}, {"name": "str", "age": "int"}))
print(validate({"name": "Asha", "age": True}, {"name": "str", "age": "int"}))
print(validate({"name": "Asha"}, {"name": "str", "age": "int"}))`,
          expectedOutput: "[]\n['not an int: age']\n['missing: age']",
        }
      ],
    },
    {
      heading: "The retry that fixes the output",
      text: `When validation fails, the repair is mechanical: send the model the original request, the broken output, and the validator's error list, and ask for a corrected output. The error message is the important part — "age must be an integer, got true" tells the model exactly what to fix, while "invalid JSON, try again" tells it nothing.

Two rules govern retries. First, bound them: two or three attempts, then fail loudly to a human or a fallback — an infinite retry loop is a runaway bill. Second, validate the retry too, with the same validator; a model that fixes the age and breaks the name has not fixed anything.

The follow-up interviewers ask: "What if the model returns valid JSON with wrong values — a real-looking but wrong order id?" That is not a schema problem, it is a grounding problem: validate values against your own data (does this order id exist?) before acting on them. Schema validation checks shape; business validation checks truth.`,
      examples: [
        {
          title: "The repair loop, with a stub model",
          code: String.raw`def stub_fix(broken, error):
    # A stand-in for the model: it returns a corrected output.
    fixed = dict(broken)
    fixed["age"] = 30
    return fixed

broken = {"name": "Asha", "age": "thirty"}
print("error: age must be an integer")
print("fixed:", stub_fix(broken, "age must be an integer"))`,
          expectedOutput: "error: age must be an integer\nfixed: {'name': 'Asha', 'age': 30}",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three answers that lose marks:

- **"We parse it with a regex."** Free-text parsing is fragile by construction. Use the provider's structured output or a schema-validated parse — and when you must parse, extract the JSON block first, then validate.
- **"The model returns JSON, so it is safe to use."** Valid JSON is not valid data. A well-formed object can still have the wrong types, missing fields, or invented values. The validator runs before the data is used, every time.
- **"Function calling means the model runs our code."** It does not. The model returns a request to call a function; your code decides whether to run it, with what arguments, and under what permissions. The model proposes, your code disposes — that boundary is the security model.

> Why it matters in production: every downstream system — a database write, a payment, an email — trusts the shape of the data it receives. Structured output plus validation is what makes that trust justified.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Schema validator for model output",
    prompt: `Implement \`validate_output(parsed, schema)\`. \`schema\` maps field names to "str", "int", "float", "bool" or "list". Return a list of error strings: "missing: <field>" for each absent required field, "not an int: <field>" / "not a string: <field>" / "not a float: <field>" / "not a bool: <field>" / "not a list: <field>" for wrong types. A bool is NOT an int and an int is NOT a float. Extra fields are allowed. Return [] when everything is valid.`,
    starter: String.raw`def validate_output(parsed, schema):
    """Validate parsed model output against a schema.
    Returns a list of error strings, [] when valid."""
    raise NotImplementedError("validate_output is not implemented yet")
`,
    solution: String.raw`def validate_output(parsed, schema):
    """Validate parsed model output against a schema.
    Returns a list of error strings, [] when valid."""
    errors = []
    checks = {
        "str": lambda v: isinstance(v, str),
        "int": lambda v: isinstance(v, int) and not isinstance(v, bool),
        "float": lambda v: isinstance(v, float),
        "bool": lambda v: isinstance(v, bool),
        "list": lambda v: isinstance(v, list),
    }
    for field, kind in schema.items():
        if field not in parsed:
            errors.append("missing: " + field)
        elif not checks[kind](parsed[field]):
            errors.append({"str": "not a string", "int": "not an int", "float": "not a float", "bool": "not a bool", "list": "not a list"}[kind] + ": " + field)
    return errors
`,
    tests: String.raw`def test_valid():
    schema = {"name": "str", "age": "int", "tags": "list", "active": "bool", "score": "float"}
    parsed = {"name": "Asha", "age": 30, "tags": ["a"], "active": True, "score": 1.5}
    assert validate_output(parsed, schema) == []
def test_missing():
    assert validate_output({"name": "Asha"}, {"name": "str", "age": "int"}) == ["missing: age"]
def test_types():
    schema = {"name": "str", "age": "int"}
    assert validate_output({"name": 5, "age": "30"}, schema) == ["not a string: name", "not an int: age"]
def test_bool_int():
    schema = {"age": "int", "score": "float"}
    assert validate_output({"age": True, "score": 2}, schema) == ["not an int: age", "not a float: score"]
def test_extra():
    assert validate_output({"name": "Asha", "extra": 1}, {"name": "str"}) == []
def _run_tests():
    tests = [
        ("valid output passes", test_valid),
        ("missing field is reported", test_missing),
        ("wrong types are reported", test_types),
        ("bool is not an int, int is not a float", test_bool_int),
        ("extra fields are allowed", test_extra),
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
      "Walk the schema field by field: missing first, then type.",
      "Python's bool is a subclass of int, so isinstance(True, int) is True — exclude bools explicitly.",
      "Minimal fix: check presence, then the type with a bool guard on int; collect one error string per problem.",
    ],
  },
  bugHunt:   {
    title: "The validator that accepts booleans as ages",
    prompt: `This validator lets \`{"age": true}\` through, and a downstream service crashed on it. The missing-field check is right and the string check is right — only the int check is wrong. Find the bug and fix it.`,
    starter: String.raw`def validate_output(parsed, schema):
    errors = []
    for field, kind in schema.items():
        if field not in parsed:
            errors.append("missing: " + field)
        elif kind == "int" and not isinstance(parsed[field], int):
            errors.append("not an int: " + field)
        elif kind == "str" and not isinstance(parsed[field], str):
            errors.append("not a string: " + field)
        elif kind == "float" and not isinstance(parsed[field], float):
            errors.append("not a float: " + field)
        elif kind == "bool" and not isinstance(parsed[field], bool):
            errors.append("not a bool: " + field)
        elif kind == "list" and not isinstance(parsed[field], list):
            errors.append("not a list: " + field)
    return errors
`,
    solution: String.raw`def validate_output(parsed, schema):
    errors = []
    for field, kind in schema.items():
        if field not in parsed:
            errors.append("missing: " + field)
        elif kind == "int" and (not isinstance(parsed[field], int) or isinstance(parsed[field], bool)):
            errors.append("not an int: " + field)
        elif kind == "str" and not isinstance(parsed[field], str):
            errors.append("not a string: " + field)
        elif kind == "float" and not isinstance(parsed[field], float):
            errors.append("not a float: " + field)
        elif kind == "bool" and not isinstance(parsed[field], bool):
            errors.append("not a bool: " + field)
        elif kind == "list" and not isinstance(parsed[field], list):
            errors.append("not a list: " + field)
    return errors
`,
    tests: String.raw`def test_bool():
    assert validate_output({"age": True}, {"age": "int"}) == ["not an int: age"]
def test_int():
    assert validate_output({"age": 30}, {"age": "int"}) == []
def test_bool_ok():
    assert validate_output({"active": False}, {"active": "bool"}) == []
def _run_tests():
    tests = [
        ("bool is rejected as int", test_bool),
        ("real ints still pass", test_int),
        ("bools still pass as bool", test_bool_ok),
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
      "True passes isinstance(x, int) — why?",
      "In Python, bool is a subclass of int, so a bool is an int unless you exclude it.",
      "Minimal fix: the int check must also require not isinstance(value, bool).",
    ],
  },
  quiz: [
    {
      question: "What is the difference between structured output and function calling?",
      options: [
        "There is none",
        "Structured output returns data against a schema; function calling returns a named function plus arguments for your code to execute",
        "Function calling runs the model",
        "Structured output is only for numbers",
      ],
      answer: 1,
      explain: "Both are JSON against a contract. Structured output is data; function calling is a request to run a named function — and your code decides whether to run it.",
    },
    {
      question: "Validation fails on the model's JSON. What is the best repair?",
      options: [
        "Give up immediately",
        "Send the model the broken output plus the validator's error list and ask for a fix, bounded to a few retries",
        "Ask again with no context",
        "Fix it with a regex",
      ],
      answer: 1,
      explain: "The error message tells the model exactly what to fix. Bound the retries and validate the retry with the same validator.",
    },
    {
      question: "Why is 'the model returned JSON, so it is safe' wrong?",
      options: [
        "JSON is slow",
        "Valid JSON can still have wrong types, missing fields or invented values",
        "JSON cannot hold strings",
        "The model never returns JSON",
      ],
      answer: 1,
      explain: "Valid JSON is not valid data. Shape validation checks the structure; business validation checks the values against your own data.",
    },
    {
      question: "In Python, why does isinstance(True, int) return True?",
      options: [
        "It is a bug in Python",
        "bool is a subclass of int",
        "True equals 1 in JSON",
        "isinstance checks truthiness",
      ],
      answer: 1,
      explain: "bool inherits from int, so True is an instance of int. Validators must exclude bools explicitly when checking for int.",
    },
    {
      question: "Who actually executes the function in function calling?",
      options: [
        "The model",
        "Your code — the model only proposes the call",
        "The API provider",
        "The database",
      ],
      answer: 1,
      explain: "The model returns a call request in JSON. Your code decides whether to execute it, with what arguments and permissions. That boundary is the security model.",
    }
  ],
};
