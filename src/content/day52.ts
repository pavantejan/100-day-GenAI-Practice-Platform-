import type { DayContent } from "./types";

/**
 * Day 52 — Structured agents.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day52: DayContent = {
  day: 52,
  phase: 3,
  kind: "content",
  title: "Structured agents",
  concept: "An agent that only emits validated JSON actions",
  minutes: 80,
  sections: [
    {
      heading: "Free text is a parsing problem",
      text: `A ReAct agent writes "Action: search[Paris]" and your code parses it with string splits. That works until the model writes "Action: search (Paris)" or "I think I should search for Paris" or an action with a bracket inside the argument. Free text is a parsing problem you re-solve on every failure.

A structured agent removes the problem: the model must reply with JSON, and only JSON, in a fixed shape — \`{"action": "search", "args": {"query": "Paris"}}\`. Your code does \`json.loads\`, validates the shape, and runs the action. No string splitting, no guessing where the argument starts.

JSON mode (or a structured-output schema) makes the model produce that shape reliably, but the validator still matters: a model can return valid JSON with an unknown action, a missing argument, or an argument of the wrong type. Parse, then validate, then execute — the same order as Day 42, now applied to the model's whole reply.`,
      examples: [
        {
          title: "One JSON action, parsed and read",
          code: String.raw`import json

reply = '{"action": "search", "args": {"query": "Paris"}}'
action = json.loads(reply)
print(action["action"])
print(action["args"]["query"])`,
          expectedOutput: "search\nParis",
        },
        {
          title: "Bad JSON is a normal failure, not a crash",
          code: String.raw`import json

for reply in ['{"action": "search"}', 'not json at all']:
    try:
        print(json.loads(reply))
    except ValueError:
        print("invalid JSON, ask the model to retry")`,
          expectedOutput: "{'action': 'search'}\ninvalid JSON, ask the model to retry",
        },
      ],
    },
    {
      heading: "Validate the action, not just the JSON",
      text: `Valid JSON is necessary and not sufficient. The action must also be one the agent is allowed to take, and its arguments must match the tool's schema. Three checks, in order:

1. **It parses.** \`json.loads\` succeeds and returns a dict.
2. **The action is known.** The \`action\` field names a tool in the allowlist — not any string the model invented.
3. **The arguments are valid.** \`args\` is a dict, the required arguments are present, and their types match.

When a check fails, the agent retries: the error goes back to the model as feedback ("that was not valid JSON — reply with a JSON object with action and args"), and the model tries again. A retry budget caps the attempts, exactly like every other loop in this phase. An agent that cannot produce a valid action in N tries stops with an error instead of guessing.`,
      examples: [
        {
          title: "Validate action name and args",
          code: String.raw`ALLOWED = ["search", "calculator"]


def validate(action):
    if action.get("action") not in ALLOWED:
        raise ValueError("unknown action: " + str(action.get("action")))
    if not isinstance(action.get("args"), dict):
        raise ValueError("args must be an object")
    return action


print(validate({"action": "search", "args": {"query": "Paris"}}))
try:
    validate({"action": "delete_user", "args": {}})
except ValueError as e:
    print("rejected:", e)`,
          expectedOutput: "{'action': 'search', 'args': {'query': 'Paris'}}\nrejected: unknown action: delete_user",
        },
      ],
    },
    {
      heading: "Why it matters in production",
      text: `Structured output is what makes agents reliable enough to call real tools in production. A free-text action parser fails in ways that depend on the model's mood; a JSON validator fails in exactly three ways, each with a clear error and a retry path. Reliability is not about the model being perfect — it is about the failure modes being few and known.

It also makes the agent testable. Feed it canned JSON replies — valid, malformed, unknown action, wrong types — and check that each one is handled. You cannot write that test suite for a string-splitting parser without enumerating every way a model might write an action.

> Why it matters in production: if the model's reply is a contract, validate the contract. JSON plus three checks turns "the model said something" into "the agent will do exactly this, or stop".`,
      examples: [
        {
          title: "Retry after bad JSON, then succeed",
          code: String.raw`replies = ['not json', '{"action": "search", "args": {"query": "Paris"}}']
tries = 0
for reply in replies:
    tries += 1
    try:
        import json
        action = json.loads(reply)
        print("valid on try", tries, ":", action["action"])
        break
    except ValueError:
        print("try", tries, "invalid JSON, retrying")`,
          expectedOutput: "try 1 invalid JSON, retrying\nvalid on try 2 : search",
        },
      ],
    },
  ],
  challenge: {
    title: "Build an agent that only emits validated JSON actions",
    prompt: `Implement \`parse_action\` and \`run_structured\` below. \`parse_action(text, allowed)\` parses the reply as JSON and validates it: it must be a dict, "action" must name an allowed tool, and "args" must be a dict. Raise \`ValueError\` with a clear message on any failure. \`run_structured(llm, allowed, max_retries)\` asks the model for an action, retries on validation failure (feeding the error back), and returns the validated action dict — or {"error": ...} when the retries run out.`,
    starter: String.raw`import json


def parse_action(text, allowed):
    """Parse and validate a JSON action.
    Returns {"action": str, "args": dict}. Raises ValueError on failure."""
    raise NotImplementedError("parse_action is not implemented yet")


def run_structured(llm, allowed, max_retries=2):
    """Ask the model for one JSON action, retrying on validation failure.
    llm(feedback) -> reply string; feedback is "" on the first try.
    Returns the validated action dict, or {"error": str}."""
    raise NotImplementedError("run_structured is not implemented yet")
`,
    solution: String.raw`import json


def parse_action(text, allowed):
    """Parse and validate a JSON action.
    Returns {"action": str, "args": dict}. Raises ValueError on failure."""
    try:
        action = json.loads(text)
    except ValueError:
        raise ValueError("reply is not valid JSON")
    if not isinstance(action, dict):
        raise ValueError("reply must be a JSON object")
    if action.get("action") not in allowed:
        raise ValueError("unknown action: " + str(action.get("action")))
    if not isinstance(action.get("args"), dict):
        raise ValueError("args must be an object")
    return {"action": action["action"], "args": action["args"]}


def run_structured(llm, allowed, max_retries=2):
    """Ask the model for one JSON action, retrying on validation failure.
    llm(feedback) -> reply string; feedback is "" on the first try.
    Returns the validated action dict, or {"error": str}."""
    feedback = ""
    attempts = 0
    while attempts <= max_retries:
        attempts += 1
        reply = llm(feedback)
        try:
            return parse_action(reply, allowed)
        except ValueError as e:
            feedback = str(e) + " Reply with a JSON object with action and args."
    return {"error": "could not produce a valid action after " + str(attempts) + " attempts"}
`,
    tests: String.raw`def test_valid_action_parses():
    result = parse_action('{"action": "search", "args": {"query": "Paris"}}', ["search", "calculator"])
    assert result == {"action": "search", "args": {"query": "Paris"}}


def test_invalid_json_raises():
    try:
        parse_action("not json", ["search"])
    except ValueError as e:
        assert "not valid JSON" in str(e)
        return
    raise AssertionError("invalid JSON should raise ValueError")


def test_unknown_action_raises():
    try:
        parse_action('{"action": "delete_user", "args": {}}', ["search"])
    except ValueError as e:
        assert "unknown action" in str(e)
        return
    raise AssertionError("unknown action should raise ValueError")


def test_args_must_be_object():
    try:
        parse_action('{"action": "search", "args": "Paris"}', ["search"])
    except ValueError as e:
        assert "args must be an object" in str(e)
        return
    raise AssertionError("non-dict args should raise ValueError")


def test_non_object_json_raises():
    try:
        parse_action('["search"]', ["search"])
    except ValueError as e:
        assert "JSON object" in str(e)
        return
    raise AssertionError("a JSON list should raise ValueError")


def test_run_retries_then_succeeds():
    replies = ['not json', '{"action": "search", "args": {"query": "Paris"}}']
    state = {"i": 0}

    def llm(feedback):
        reply = replies[state["i"]]
        state["i"] += 1
        return reply

    result = run_structured(llm, ["search"])
    assert result == {"action": "search", "args": {"query": "Paris"}}


def test_run_gives_up_after_retries():
    def llm(feedback):
        return "still not json"

    result = run_structured(llm, ["search"], max_retries=2)
    assert "error" in result


def _run_tests():
    tests = [
        ("valid action parses", test_valid_action_parses),
        ("invalid JSON raises", test_invalid_json_raises),
        ("unknown action raises", test_unknown_action_raises),
        ("args must be an object", test_args_must_be_object),
        ("non-object JSON raises", test_non_object_json_raises),
        ("run retries then succeeds", test_run_retries_then_succeeds),
        ("run gives up after retries", test_run_gives_up_after_retries),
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
      "parse_action: json.loads first, then check the result is a dict, the action is in allowed, and args is a dict — each failure raises ValueError with a clear message.",
      "run_structured loops attempts 0..max_retries: call llm(feedback), try to parse, and on ValueError set feedback to the error plus a retry instruction.",
      "Minimal fix: in parse_action, validate in order — JSON, dict, known action, dict args. In run_structured, return the parsed action on success and an error dict after max_retries + 1 attempts.",
    ],
  },
  bugHunt: {
    title: "The validator that checks everything except the action",
    prompt: `This structured agent accepts any action name the model invents — \`delete_everything\` sails through as long as the JSON parses and \`args\` is an object. The action-name check is missing entirely. The tests below pin down the behaviour. Only \`parse_action\` is wrong; the retry loop is fine.`,
    starter: String.raw`import json


def parse_action(text, allowed):
    try:
        action = json.loads(text)
    except ValueError:
        raise ValueError("reply is not valid JSON")
    if not isinstance(action, dict):
        raise ValueError("reply must be a JSON object")
    if not isinstance(action.get("args"), dict):
        raise ValueError("args must be an object")
    return {"action": action.get("action"), "args": action["args"]}
`,
    solution: String.raw`import json


def parse_action(text, allowed):
    try:
        action = json.loads(text)
    except ValueError:
        raise ValueError("reply is not valid JSON")
    if not isinstance(action, dict):
        raise ValueError("reply must be a JSON object")
    if action.get("action") not in allowed:
        raise ValueError("unknown action: " + str(action.get("action")))
    if not isinstance(action.get("args"), dict):
        raise ValueError("args must be an object")
    return {"action": action["action"], "args": action["args"]}
`,
    tests: String.raw`def test_unknown_action_rejected():
    try:
        parse_action('{"action": "delete_everything", "args": {}}', ["search", "calculator"])
    except ValueError as e:
        assert "unknown action" in str(e)
        return
    raise AssertionError("unknown action should raise ValueError")


def test_known_action_still_passes():
    result = parse_action('{"action": "search", "args": {"query": "Paris"}}', ["search", "calculator"])
    assert result == {"action": "search", "args": {"query": "Paris"}}


def test_invalid_json_still_rejected():
    try:
        parse_action("not json", ["search"])
    except ValueError:
        return
    raise AssertionError("invalid JSON should raise ValueError")


def test_bad_args_still_rejected():
    try:
        parse_action('{"action": "search", "args": "Paris"}', ["search"])
    except ValueError:
        return
    raise AssertionError("non-dict args should raise ValueError")


def _run_tests():
    tests = [
        ("unknown action rejected", test_unknown_action_rejected),
        ("known action still passes", test_known_action_still_passes),
        ("invalid JSON still rejected", test_invalid_json_still_rejected),
        ("bad args still rejected", test_bad_args_still_rejected),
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
      "The validator checks the JSON, the dict shape, and the args — but what does it check about the action field itself?",
      "The bug is a missing check: parse_action never compares action['action'] against the allowed list, so any name passes.",
      "Minimal fix: after the dict check, add `if action.get('action') not in allowed: raise ValueError('unknown action: ' + str(action.get('action')))`.",
    ],
  },
  quiz: [
    {
      question: "Why should an agent emit JSON actions instead of free text?",
      options: [
        "JSON is shorter",
        "JSON has one parse rule and a fixed shape, so the code validates it instead of guessing how the model phrased the action",
        "Models prefer JSON",
        "JSON is faster to generate",
      ],
      answer: 1,
      explain: "Free text needs string parsing that breaks on new phrasings; JSON parses one way and validates against a shape.",
    },
    {
      question: "What are the three validation checks for a JSON action?",
      options: [
        "Length, language, tone",
        "It parses as JSON, the action is known, and args is a dict with valid types",
        "It is short, it mentions a tool, it has no brackets",
        "It came from the model, it is recent, it is complete",
      ],
      answer: 1,
      explain: "Parse, known action, valid args — in that order. Each failure has a clear error and a retry path.",
    },
    {
      question: "A reply is valid JSON with an unknown action name. What should happen?",
      options: [
        "Run it anyway — the JSON parsed",
        "Reject it with 'unknown action' and let the model retry",
        "Ignore the action and return the last answer",
        "Add the action to the allowlist",
      ],
      answer: 1,
      explain: "Valid JSON is not sufficient. An unknown action is rejected, and the error goes back as retry feedback.",
    },
    {
      question: "What should run_structured do when the model cannot produce a valid action within the retry budget?",
      options: [
        "Keep retrying forever",
        "Return an error dict and stop, instead of guessing",
        "Run the last invalid action anyway",
        "Ask the user to type the JSON",
      ],
      answer: 1,
      explain: "The retry budget is the safety exit. Past it, the agent reports the failure instead of acting on an unvalidated reply.",
    },
    {
      question: "A structured agent executes delete_everything although the allowlist is ['search', 'calculator']. What is the bug?",
      options: [
        "The JSON parser is broken",
        "The validator never checks the action name against the allowlist",
        "The retry budget is too high",
        "The args were not a dict",
      ],
      answer: 1,
      explain: "If the action-name check is missing, any name passes as long as the JSON parses — the allowlist is never enforced.",
    },
  ],
};
