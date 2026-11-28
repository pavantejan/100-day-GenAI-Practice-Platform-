import type { DayContent } from "./types";

/**
 * Day 42 — Tool use and function calling.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day42: DayContent = {
  day: 42,
  phase: 3,
  kind: "content",
  title: "Tool use and function calling",
  concept: "A typed tool framework with validation",
  minutes: 80,
  sections: [
    {
      heading: "Tools are functions with a contract",
      text: `A model cannot call your code directly. It can only produce text — so tool use works by giving the model a **contract** for each tool: a name, a description of what it does, and a schema for its arguments. The model replies with a tool name and arguments; your code validates them and runs the real function.

The contract is what makes this safe. The description tells the model when to use the tool; the schema tells it exactly what arguments are legal. A tool with a vague description gets called at the wrong time; a tool with no schema gets called with invented arguments. Both failures are yours to prevent, not the model's.`,
      examples: [
        {
          title: "A tool wraps a plain function",
          code: String.raw`class Tool:
    def __init__(self, name, description, fn):
        self.name = name
        self.description = description
        self.fn = fn

    def call(self, **kwargs):
        return self.fn(**kwargs)


def get_weather(city):
    return "Sunny in " + city


weather = Tool("get_weather", "Current weather for a city", get_weather)
print(weather.call(city="Paris"))`,
          expectedOutput: "Sunny in Paris",
        },
        {
          title: "A registry dispatches by name",
          code: String.raw`TOOLS = {}


def register(tool):
    TOOLS[tool["name"]] = tool


register({"name": "add", "fn": lambda a, b: a + b})
register({"name": "upper", "fn": lambda s: s.upper()})
print(TOOLS["add"]["fn"](2, 3))
print(TOOLS["upper"]["fn"]("hi"))
print(sorted(TOOLS))`,
          expectedOutput: "5\nHI\n['add', 'upper']",
        },
      ],
    },
    {
      heading: "Validation before execution",
      text: `Never execute a tool call the model produced without validating it first. Models hallucinate arguments: a missing city, a string where an integer belongs, an extra argument the function never had. Validation is the wall between "the model suggested it" and "the code ran it".

Check four things, in order: the tool exists, every required argument is present, every argument has the right type, and no unknown argument sneaks in. Unknown arguments are the sneakiest failure — a model that passes \`unit="celsius"\` to a function that only takes \`city\` will crash with a confusing error unless you catch it at the boundary.

One Python trap: \`isinstance(True, int)\` is \`True\`, because \`bool\` is a subclass of \`int\`. A validator that accepts \`True\` for an integer argument will happily pass \`days=True\` into your code. Reject bools explicitly when the schema says \`int\`.`,
      examples: [
        {
          title: "Validate required arguments and types",
          code: String.raw`def validate(args, schema):
    for name, kind in schema.items():
        if name not in args:
            raise ValueError("missing: " + name)
        if not isinstance(args[name], kind):
            raise TypeError("wrong type for " + name)
    return True


schema = {"city": str, "days": int}
print(validate({"city": "Paris", "days": 3}, schema))
try:
    validate({"city": "Paris"}, schema)
except ValueError as e:
    print("caught:", e)`,
          expectedOutput: "True\ncaught: missing: days",
        },
        {
          title: "A hallucinated argument type is caught",
          code: String.raw`def validate(args, schema):
    for name, kind in schema.items():
        if name not in args:
            raise ValueError("missing: " + name)
        if not isinstance(args[name], kind):
            raise TypeError("wrong type for " + name)
    return True


schema = {"city": str, "days": int}
try:
    validate({"city": 42, "days": 3}, schema)
except TypeError as e:
    print("caught:", e)`,
          expectedOutput: "caught: wrong type for city",
        },
      ],
    },
    {
      heading: "Why it matters in production",
      text: `In production, tool calls are where an agent touches the real world: databases, APIs, files, payments. Validation is the only thing standing between a hallucinated argument and a real side effect. A \`delete_user\` call with a hallucinated user id is not a test failure — it is a data-loss incident.

So the rule is absolute: validate, then execute, never the other way round. Log every rejected call with the arguments the model produced — that log is the fastest way to see which tool descriptions are confusing the model, and it is the audit trail you need when a tool call goes wrong.

> Why it matters in production: the model's output is untrusted input. Treat a tool call exactly like a request from the public internet — validate the name, the arguments and the types before anything runs.`,
      examples: [
        {
          title: "A bad call is rejected before anything runs",
          code: String.raw`executed = []


def delete_user(user_id):
    executed.append(user_id)
    return "deleted " + str(user_id)


def call_tool(name, args, schema):
    if name != "delete_user":
        raise KeyError("unknown tool: " + name)
    if not isinstance(args.get("user_id"), int) or isinstance(args.get("user_id"), bool):
        raise TypeError("user_id must be an int")
    return delete_user(args["user_id"])


try:
    call_tool("delete_user", {"user_id": "not-an-id"}, None)
except TypeError as e:
    print("rejected:", e)
print("executed:", executed)`,
          expectedOutput: "rejected: user_id must be an int\nexecuted: []",
        },
      ],
    },
  ],
  challenge: {
    title: "Build a typed tool framework with validation",
    prompt: `Implement \`Tool\` and \`ToolRegistry\` below. A tool has a name, a description, a function, a schema mapping argument names to types, a list of required arguments, and optional defaults. \`Tool.call\` must validate before executing: unknown arguments are rejected, required arguments must be present, types must match — and a bool must never pass as an int. \`ToolRegistry.call_tool\` dispatches by name and raises \`KeyError\` for unknown tools.`,
    starter: String.raw`class Tool:
    """A callable tool with a typed argument schema."""

    def __init__(self, name, description, fn, schema, required, defaults=None):
        self.name = name
        self.description = description
        self.fn = fn
        self.schema = schema
        self.required = required
        self.defaults = defaults or {}

    def call(self, args):
        """Validate args, then execute. Returns the function's result."""
        raise NotImplementedError("Tool.call is not implemented yet")


class ToolRegistry:
    """Holds tools by name and dispatches calls to them."""

    def __init__(self):
        self.tools = {}

    def register(self, tool):
        raise NotImplementedError("ToolRegistry.register is not implemented yet")

    def call_tool(self, name, args):
        """Dispatch to the named tool. Raises KeyError for unknown tools."""
        raise NotImplementedError("ToolRegistry.call_tool is not implemented yet")
`,
    solution: String.raw`class Tool:
    """A callable tool with a typed argument schema."""

    def __init__(self, name, description, fn, schema, required, defaults=None):
        self.name = name
        self.description = description
        self.fn = fn
        self.schema = schema
        self.required = required
        self.defaults = defaults or {}

    def call(self, args):
        """Validate args, then execute. Returns the function's result."""
        merged = dict(self.defaults)
        merged.update(args)
        for key in merged:
            if key not in self.schema:
                raise ValueError("unknown argument: " + key)
        for name in self.required:
            if name not in merged:
                raise ValueError("missing: " + name)
        for name, kind in self.schema.items():
            if name not in merged:
                continue
            value = merged[name]
            if kind is int and isinstance(value, bool):
                raise TypeError("wrong type for " + name)
            if not isinstance(value, kind):
                raise TypeError("wrong type for " + name)
        return self.fn(**merged)


class ToolRegistry:
    """Holds tools by name and dispatches calls to them."""

    def __init__(self):
        self.tools = {}

    def register(self, tool):
        self.tools[tool.name] = tool

    def call_tool(self, name, args):
        """Dispatch to the named tool. Raises KeyError for unknown tools."""
        if name not in self.tools:
            raise KeyError("unknown tool: " + name)
        return self.tools[name].call(args)
`,
    tests: String.raw`def make_weather_tool():
    def get_weather(city, days=1):
        return "Sunny in " + city + " for " + str(days) + " day(s)"

    return Tool(
        "get_weather",
        "Current weather for a city",
        get_weather,
        {"city": str, "days": int},
        ["city"],
        {"days": 1},
    )


def test_valid_call():
    tool = make_weather_tool()
    assert tool.call({"city": "Paris", "days": 3}) == "Sunny in Paris for 3 day(s)"


def test_default_applies():
    tool = make_weather_tool()
    assert tool.call({"city": "Paris"}) == "Sunny in Paris for 1 day(s)"


def test_missing_required():
    tool = make_weather_tool()
    try:
        tool.call({"days": 3})
    except ValueError as e:
        assert "missing" in str(e)
        return
    raise AssertionError("missing required arg should raise ValueError")


def test_wrong_type():
    tool = make_weather_tool()
    try:
        tool.call({"city": 42})
    except TypeError as e:
        assert "wrong type" in str(e)
        return
    raise AssertionError("wrong type should raise TypeError")


def test_bool_is_not_int():
    tool = make_weather_tool()
    try:
        tool.call({"city": "Paris", "days": True})
    except TypeError:
        return
    raise AssertionError("a bool must not pass as an int")


def test_unknown_argument():
    tool = make_weather_tool()
    try:
        tool.call({"city": "Paris", "unit": "celsius"})
    except ValueError as e:
        assert "unknown argument" in str(e)
        return
    raise AssertionError("unknown argument should raise ValueError")


def test_registry_dispatch_and_unknown_tool():
    registry = ToolRegistry()
    registry.register(make_weather_tool())
    assert registry.call_tool("get_weather", {"city": "Rome"}) == "Sunny in Rome for 1 day(s)"
    try:
        registry.call_tool("delete_everything", {})
    except KeyError:
        return
    raise AssertionError("unknown tool should raise KeyError")


def _run_tests():
    tests = [
        ("valid call returns a result", test_valid_call),
        ("default applies when arg omitted", test_default_applies),
        ("missing required arg rejected", test_missing_required),
        ("wrong type rejected", test_wrong_type),
        ("bool rejected for int arg", test_bool_is_not_int),
        ("unknown argument rejected", test_unknown_argument),
        ("registry dispatches and rejects unknown tools", test_registry_dispatch_and_unknown_tool),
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
      "Merge defaults under the caller's args first, then validate the merged dict: unknown keys, missing required keys, then types.",
      "Check types with isinstance, but add one special case before it: when the schema says int, a bool value must raise TypeError.",
      "Minimal fix: in Tool.call, reject unknown keys, raise ValueError for missing required args, raise TypeError for wrong types (bool is not int), then return self.fn(**merged); in the registry, look the tool up by name and raise KeyError when it is absent.",
    ],
  },
  bugHunt: {
    title: "The validator that trusts True",
    prompt: `This tool framework passed its demo and then let a bad call through in production: the model passed \`days=True\` and the weather tool happily ran with it. The tests below pin down the behaviour. Only the type check in \`Tool.call\` is wrong; the rest of the framework is fine.`,
    starter: String.raw`class Tool:
    """A callable tool with a typed argument schema."""

    def __init__(self, name, description, fn, schema, required, defaults=None):
        self.name = name
        self.description = description
        self.fn = fn
        self.schema = schema
        self.required = required
        self.defaults = defaults or {}

    def call(self, args):
        merged = dict(self.defaults)
        merged.update(args)
        for key in merged:
            if key not in self.schema:
                raise ValueError("unknown argument: " + key)
        for name in self.required:
            if name not in merged:
                raise ValueError("missing: " + name)
        for name, kind in self.schema.items():
            if name not in merged:
                continue
            if not isinstance(merged[name], kind):
                raise TypeError("wrong type for " + name)
        return self.fn(**merged)
`,
    solution: String.raw`class Tool:
    """A callable tool with a typed argument schema."""

    def __init__(self, name, description, fn, schema, required, defaults=None):
        self.name = name
        self.description = description
        self.fn = fn
        self.schema = schema
        self.required = required
        self.defaults = defaults or {}

    def call(self, args):
        merged = dict(self.defaults)
        merged.update(args)
        for key in merged:
            if key not in self.schema:
                raise ValueError("unknown argument: " + key)
        for name in self.required:
            if name not in merged:
                raise ValueError("missing: " + name)
        for name, kind in self.schema.items():
            if name not in merged:
                continue
            value = merged[name]
            if kind is int and isinstance(value, bool):
                raise TypeError("wrong type for " + name)
            if not isinstance(value, kind):
                raise TypeError("wrong type for " + name)
        return self.fn(**merged)
`,
    tests: String.raw`def make_weather_tool():
    def get_weather(city, days=1):
        return "Sunny in " + city + " for " + str(days) + " day(s)"

    return Tool(
        "get_weather",
        "Current weather for a city",
        get_weather,
        {"city": str, "days": int},
        ["city"],
        {"days": 1},
    )


def test_bool_rejected_for_int():
    tool = make_weather_tool()
    try:
        tool.call({"city": "Paris", "days": True})
    except TypeError:
        return
    raise AssertionError("a bool must not pass as an int")


def test_real_int_still_works():
    tool = make_weather_tool()
    assert tool.call({"city": "Paris", "days": 3}) == "Sunny in Paris for 3 day(s)"


def test_missing_still_rejected():
    tool = make_weather_tool()
    try:
        tool.call({"days": 3})
    except ValueError:
        return
    raise AssertionError("missing required arg should raise ValueError")


def _run_tests():
    tests = [
        ("bool rejected for int arg", test_bool_rejected_for_int),
        ("real int still works", test_real_int_still_works),
        ("missing arg still rejected", test_missing_still_rejected),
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
      "In Python, isinstance(True, int) is True. What does that mean for a validator that only checks isinstance?",
      "The type loop needs one extra check before isinstance: when the schema says int, a bool value is wrong.",
      "Minimal fix: in the type loop, raise TypeError when kind is int and the value is a bool, before the isinstance check.",
    ],
  },
  quiz: [
    {
      question: "What is the tool contract the model sees?",
      options: [
        "The tool's source code",
        "Its name, a description, and an argument schema",
        "Its return value from the last call",
        "The database it reads from",
      ],
      answer: 1,
      explain: "The model only sees the name, description and argument schema — that is the whole contract.",
    },
    {
      question: "What should happen when the model calls a tool with a missing required argument?",
      options: [
        "Run it anyway and hope the function copes",
        "Reject the call with a clear error before anything executes",
        "Fill the missing argument with a random value",
        "Ask the user to type the argument",
      ],
      answer: 1,
      explain: "Validation happens before execution: a missing required argument is rejected with a clear error.",
    },
    {
      question: "Why does isinstance(True, int) matter for tool validation?",
      options: [
        "It does not — True and 1 are the same value",
        "Because bool is a subclass of int, a bool can slip through an int type check",
        "Because True cannot be passed as a function argument",
        "Because it makes validation slower",
      ],
      answer: 1,
      explain: "bool subclasses int, so isinstance(True, int) is True — an int check must reject bools explicitly.",
    },
    {
      question: "A model calls get_weather with an extra argument, unit='celsius', that the function does not take. What is the right behaviour?",
      options: [
        "Ignore the extra argument silently",
        "Reject the call as an unknown argument",
        "Add a unit parameter to the function on the fly",
        "Pass it anyway and let the function crash",
      ],
      answer: 1,
      explain: "Unknown arguments are rejected at the boundary — silently ignoring them hides a model misunderstanding.",
    },
    {
      question: "The model calls delete_user with a user id it invented. What failed?",
      options: [
        "The model — it hallucinated an argument, and validation must catch the type, not the value",
        "The database — it should have refused the id",
        "The description — it should have listed every valid id",
        "Nothing — the call was valid",
      ],
      answer: 0,
      explain: "Type validation cannot catch a well-typed but invented value. For destructive tools, add a confirmation step or an existence check before executing.",
    },
  ],
};
