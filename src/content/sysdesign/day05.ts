import type { DayContent } from "../types";

/**
 * Day 5 — Backend architecture.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday05: DayContent = {
  day: 5,
  phase: 1,
  kind: "content",
  title: "Backend architecture",
  concept: "REST, RPC, GraphQL",
  minutes: 80,
  sections: [
    {
      heading: "REST: resources and verbs",
      text: `REST models the world as resources with URLs, and uses HTTP verbs for the operations: GET reads, POST creates, PUT replaces, PATCH updates part, DELETE removes. The URL names the thing, the verb names the action, and the response carries a status code that says what happened.

REST is stateless: every request carries everything the server needs, usually an auth token. That is what lets any server handle any request, which is what lets you scale by adding servers. State lives in the database or the client, never in the server's memory.`,
      examples: [
        {
          title: "One resource, five verbs",
          code: String.raw`resource = "/users/42"
verbs = {"GET": "read user 42", "POST": "create a user", "PUT": "replace user 42", "PATCH": "update part of user 42", "DELETE": "remove user 42"}
for verb, meaning in verbs.items():
    print(verb, resource, "->", meaning)`,
          expectedOutput: "GET /users/42 -> read user 42\nPOST /users/42 -> create a user\nPUT /users/42 -> replace user 42\nPATCH /users/42 -> update part of user 42\nDELETE /users/42 -> remove user 42",
        },
      ],
    },
    {
      heading: "RPC and GraphQL: two other shapes",
      text: `RPC models the world as functions: \`createOrder(...)\`, \`chargeCard(...)\`. It is natural when the operation is an action, not a thing — "process this payment" is a verb, and forcing it into a resource shape adds ceremony. gRPC is RPC with binary protobufs and streaming, and it is the default inside many microservice systems.

GraphQL models the world as a graph the client queries: the client asks for exactly the fields it needs, in one request, and the server resolves them. It kills over-fetching and the "five requests to render one screen" problem, at the cost of caching and rate limiting becoming harder — every query is a different shape.`,
      examples: [
        {
          title: "Over-fetching, measured",
          code: String.raw`rest_fields = ["id", "name", "email", "bio", "avatar", "created_at", "settings"]
needed = ["id", "name", "avatar"]
print("REST returns", len(rest_fields), "fields; the screen needs", len(needed))
print("GraphQL returns exactly", len(needed))`,
          expectedOutput: "REST returns 7 fields; the screen needs 3\nGraphQL returns exactly 3",
        },
      ],
    },
    {
      heading: "Which one, and why",
      text: `The interview answer is not "REST always" — it is the trade-off. REST wins for public APIs, caching, and simple CRUD. RPC wins for internal service-to-service calls where the operation is an action. GraphQL wins when many different clients need different slices of the same data.

> Why it matters in production: the API shape decides your caching story, your versioning story and your client complexity. Pick the shape that matches the callers, not the one that is fashionable this year.`,
      examples: [
        {
          title: "Idempotency is a verb property",
          code: String.raw`safe = ["GET", "HEAD", "PUT", "DELETE"]
print("safe to retry without side effects:", safe)
print("POST is not idempotent — retrying it can create the thing twice")`,
          expectedOutput: "safe to retry without side effects: ['GET', 'HEAD', 'PUT', 'DELETE']\nPOST is not idempotent \u2014 retrying it can create the thing twice",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`match_route\` — match a path like \`/users/42\` against a pattern like \`/users/{id}\` and return the parameters.
- \`is_idempotent\` — say whether a method can be safely retried.
- \`pick_fields\` — given a full record and a list of requested fields, return only what was asked for, the GraphQL way.`,
      examples: [
        {
          title: "A route pattern is a template",
          code: String.raw`pattern = "/users/{id}/posts/{post_id}"
print("parameters:", [p.strip("{}") for p in pattern.split("/") if p.startswith("{")])`,
          expectedOutput: "parameters: ['id', 'post_id']",
        },
      ],
    },
  ],
  challenge: {
    title: "Route matching and field selection",
    prompt: `Implement \`match_route\`, \`is_idempotent\` and \`pick_fields\`. \`match_route(pattern, path)\` returns a dict of parameter names to values when the path matches, or None when it does not. A \`{name}\` segment matches any single segment. \`is_idempotent(method)\` returns True for GET, HEAD, PUT, DELETE and PATCH, False for POST. \`pick_fields(record, fields)\` returns a new dict with only the requested fields that exist in the record.`,
    starter: String.raw`def match_route(pattern, path):
    """Match path against a pattern with {param} segments. Return params or None."""
    raise NotImplementedError("match_route is not implemented yet")


def is_idempotent(method):
    """True when retrying the method is safe."""
    raise NotImplementedError("is_idempotent is not implemented yet")


def pick_fields(record, fields):
    """Return only the requested fields that exist."""
    raise NotImplementedError("pick_fields is not implemented yet")
`,
    solution: String.raw`def match_route(pattern, path):
    """Match path against a pattern with {param} segments. Return params or None."""
    p_parts = pattern.split("/")
    q_parts = path.split("/")
    if len(p_parts) != len(q_parts):
        return None
    params = {}
    for p, q in zip(p_parts, q_parts):
        if p.startswith("{") and p.endswith("}"):
            params[p[1:-1]] = q
        elif p != q:
            return None
    return params


def is_idempotent(method):
    """True when retrying the method is safe."""
    return method in ("GET", "HEAD", "PUT", "DELETE", "PATCH")


def pick_fields(record, fields):
    """Return only the requested fields that exist."""
    return {f: record[f] for f in fields if f in record}
`,
    tests: String.raw`def test_match_route():
    assert match_route("/users/{id}", "/users/42") == {"id": "42"}
    assert match_route("/users/{id}/posts/{post_id}", "/users/42/posts/7") == {"id": "42", "post_id": "7"}
    assert match_route("/users/{id}", "/users") is None
    assert match_route("/users/{id}", "/orders/42") is None


def test_is_idempotent():
    assert is_idempotent("GET") is True
    assert is_idempotent("PUT") is True
    assert is_idempotent("POST") is False


def test_pick_fields():
    record = {"id": 1, "name": "Ada", "email": "ada@x.com"}
    assert pick_fields(record, ["id", "name"]) == {"id": 1, "name": "Ada"}
    assert pick_fields(record, ["id", "missing"]) == {"id": 1}

def _run_tests():
    tests = [
        ("match route", test_match_route),
        ("is idempotent", test_is_idempotent),
        ("pick fields", test_pick_fields)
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
      "Split both strings on '/', then compare segment by segment; a {name} segment captures its value.",
      "Idempotent methods are the ones a retry cannot duplicate: GET, HEAD, PUT, DELETE, PATCH.",
      "Minimal fix: walk the pattern segments, capture {params}, reject on any literal mismatch or length mismatch.",
    ],
  },
  bugHunt: {
    title: "The router that matches the wrong user",
    prompt: `Requests for \`/users/42\` sometimes return user 7's data. The router below is the suspect. Only \`match_route\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def match_route(pattern, path):
    p_parts = pattern.split("/")
    q_parts = path.split("/")
    if len(p_parts) != len(q_parts):
        return None
    params = {}
    for p, q in zip(p_parts, q_parts):
        if p.startswith("{") and p.endswith("}"):
            params[p[1:-1]] = q
        elif p != q:
            pass
    return params
`,
    solution: String.raw`def match_route(pattern, path):
    p_parts = pattern.split("/")
    q_parts = path.split("/")
    if len(p_parts) != len(q_parts):
        return None
    params = {}
    for p, q in zip(p_parts, q_parts):
        if p.startswith("{") and p.endswith("}"):
            params[p[1:-1]] = q
        elif p != q:
            return None
    return params
`,
    tests: String.raw`def test_params_are_captured():
    assert match_route("/users/{id}", "/users/42") == {"id": "42"}


def test_literal_mismatch():
    assert match_route("/users/{id}", "/orders/42") is None

def _run_tests():
    tests = [
        ("params are captured", test_params_are_captured),
        ("literal mismatch", test_literal_mismatch)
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
      "A literal segment that does not match should reject the route \u2014 trace /orders/42 against /users/{id}.",
      "The mismatch branch does nothing. The route matches anyway and the {id} captures the wrong value.",
      "Minimal fix: return None when a literal segment differs from the path segment.",
    ],
  },
  quiz: [
    {
      question: "What does REST use the URL for?",
      options: [
        "The action to perform",
        "Naming the resource; the verb names the action",
        "Authentication",
        "The response format",
      ],
      answer: 1,
      explain: "In REST the URL names the thing and the HTTP verb names the operation on it.",
    },
    {
      question: "Why must a REST API be stateless?",
      options: [
        "So any server can handle any request, which is what makes horizontal scaling work",
        "So it is faster",
        "So clients cannot cache",
        "So it needs no database",
      ],
      answer: 0,
      explain: "Stateless requests carry everything needed, so no server holds per-client state and any instance can serve any request.",
    },
    {
      question: "When is RPC a better fit than REST?",
      options: [
        "For public APIs",
        "When the operation is an action, like processing a payment",
        "When clients need different fields",
        "When caching matters most",
      ],
      answer: 1,
      explain: "Actions map naturally to function calls; forcing them into resource shapes adds ceremony.",
    },
    {
      question: "What problem does GraphQL solve?",
      options: [
        "Slow databases",
        "Over-fetching \u2014 the client asks for exactly the fields it needs",
        "Authentication",
        "Rate limiting",
      ],
      answer: 1,
      explain: "GraphQL lets the client request exactly the fields it needs in one request instead of receiving a fixed oversized payload.",
    },
    {
      question: "Why is POST not idempotent?",
      options: [
        "It is too slow",
        "Retrying it can create the resource twice",
        "It cannot carry a body",
        "It is not cached",
      ],
      answer: 1,
      explain: "POST creates a new resource each time it runs, so a retried POST can duplicate the effect.",
    },
  ],
};
