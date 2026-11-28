import type { DayContent } from "./types";

/**
 * Day 52 — Text-to-SQL agents.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 * SQL runs against in-memory stub tables — no database driver is used.
 */
export const day52: DayContent = {
  day: 52,
  phase: 3,
  kind: "content",
  title: "Text-to-SQL agents",
  concept: "An agent that turns questions into safe, validated SQL",
  minutes: 80,
  sections: [
    {
      heading: "Questions become queries",
      text: `A text-to-SQL agent turns "how many orders are there?" into \`SELECT COUNT(*) FROM orders\` and runs it. The hard part is not the translation — it is the trust. A model that writes SQL freely can write \`DROP TABLE orders\` just as easily as a SELECT, and it can read columns the user is not allowed to see. So the agent never runs raw model output. It generates, then validates, then executes — and the validator, not the model, decides what runs.

Generation starts with intent: "how many" means a count, "total revenue" means a sum, "list customers" means a column projection. The toy agent in this lesson maps intents to templates; a real one asks the model to fill the template. Either way, the output is a SQL string that has not yet earned the right to run.`,
      examples: [
        {
          title: "Route the question to an intent",
          code: String.raw`def intent(question):
    q = question.lower()
    if "how many" in q:
        return "count"
    if "total revenue" in q:
        return "sum"
    return "unknown"


print(intent("How many orders are there?"))
print(intent("What is the total revenue?"))
print(intent("Tell me a joke"))`,
          expectedOutput: "count\nsum\nunknown",
        },
        {
          title: "One intent, one template",
          code: String.raw`TEMPLATES = {
    "count": "SELECT COUNT(*) FROM orders",
    "sum": "SELECT SUM(amount) FROM orders",
}

print(TEMPLATES["count"])
print(TEMPLATES["sum"])`,
          expectedOutput: "SELECT COUNT(*) FROM orders\nSELECT SUM(amount) FROM orders",
        },
      ],
    },
    {
      heading: "Validate before you execute",
      text: `The validator is an allowlist, not a blocklist. It checks four things, in order:

1. **Only SELECT.** The query must start with SELECT. Anything else — DELETE, DROP, UPDATE — is rejected before it is even parsed.
2. **No forbidden tokens.** No semicolons, no \`--\` comments, no DROP/DELETE/UPDATE/INSERT/ALTER anywhere in the string. A semicolon is how a second statement hides inside the first.
3. **Known table.** The table after FROM must be in the schema the agent is allowed to read.
4. **Known columns.** Every column in the SELECT list — and in the WHERE clause — must exist in that table. A column the schema does not have is either a hallucination or a leak attempt.

A query that fails any check never reaches the database. The error goes back to the model as feedback ("unknown column: secret — the orders table has id and amount"), and the model tries again within a retry budget.`,
      examples: [
        {
          title: "Reject the dangerous, allow the safe",
          code: String.raw`def validate(sql):
    low = sql.strip().lower()
    if not low.startswith("select"):
        return "rejected: only SELECT allowed"
    if ";" in low or "drop" in low:
        return "rejected: forbidden token"
    return "ok"


print(validate("SELECT name FROM customers"))
print(validate("SELECT name FROM customers; DROP TABLE customers"))
print(validate("DELETE FROM orders"))`,
          expectedOutput: "ok\nrejected: forbidden token\nrejected: only SELECT allowed",
        },
      ],
    },
    {
      heading: "Execute against a stub, then show the answer",
      text: `Execution happens against the smallest possible surface: a read-only connection, a per-user schema view, and a row limit. The agent in this lesson runs against in-memory tables — the same shape as a real database, with none of the risk. The result rows go back to the model, which writes the answer in plain language: "You have 2 orders over 100, totalling 200."

Two production rules close the day. First, **parameters, not string concatenation**: a value from the user goes in as a parameter, never pasted into the SQL text — that is what stops "orders over 100 OR 1=1" from becoming a full-table dump. Second, **limit every query**: a missing LIMIT on a million-row table is a denial of service you wrote yourself.

> Why it matters in production: a text-to-SQL agent is a database client that takes instructions from untrusted text. The validator and the parameterised execution are the whole security model — without them, the agent is a SQL injection vulnerability with a friendly interface.`,
      examples: [
        {
          title: "Filter and total the stub rows",
          code: String.raw`orders = [{"id": 1, "amount": 50}, {"id": 2, "amount": 150}]


def over(rows, limit):
    return [r for r in rows if r["amount"] > limit]


print(over(orders, 100))
print("total:", sum(r["amount"] for r in orders))`,
          expectedOutput: "[{'id': 2, 'amount': 150}]\ntotal: 200",
        },
      ],
    },
  ],
  challenge: {
    title: "Text-to-SQL agent: generate, validate, execute",
    prompt: `Implement \`generate_sql\`, \`validate_sql\` and \`run_query\`. \`generate_sql(question)\` maps intents to SQL: "how many orders" -> COUNT, "total revenue"/"total sales" -> SUM(amount), "list customers" -> name and email, "orders over N" -> id and amount with WHERE amount > N; anything else raises ValueError. \`validate_sql(sql, schema)\` returns (True, "ok") or (False, reason): only SELECT, no forbidden tokens (drop, delete, update, insert, alter, ";", "--"), table after FROM in schema, and every SELECT and WHERE column in that table. \`run_query(sql, tables)\` validates against the tables' columns and executes SELECT, COUNT(*) and SUM(col), with an optional WHERE col > number or col = 'value'.`,
    starter: String.raw`def generate_sql(question):
    """Turn a plain question into a SQL string.
    Raises ValueError for questions with no known intent."""
    raise NotImplementedError("generate_sql is not implemented yet")


def validate_sql(sql, schema):
    """Validate a SQL string against schema (table -> columns).
    Returns (True, "ok") or (False, reason)."""
    raise NotImplementedError("validate_sql is not implemented yet")


def run_query(sql, tables):
    """Validate and execute sql against in-memory tables
    (table name -> list of row dicts). Returns a list of
    row dicts; COUNT(*) returns [{"count": n}], SUM(col)
    returns [{"total": x}]. Raises ValueError when invalid."""
    raise NotImplementedError("run_query is not implemented yet")
`,
    solution: String.raw`def generate_sql(question):
    """Turn a plain question into a SQL string.
    Raises ValueError for questions with no known intent."""
    q = question.lower()
    if "how many" in q and "order" in q:
        return "SELECT COUNT(*) FROM orders"
    if "total revenue" in q or "total sales" in q:
        return "SELECT SUM(amount) FROM orders"
    if "list" in q and "customer" in q:
        return "SELECT name, email FROM customers"
    if "orders over" in q:
        amount = "".join(ch for ch in q if ch.isdigit())
        return "SELECT id, amount FROM orders WHERE amount > " + amount
    raise ValueError("cannot answer this question")


def validate_sql(sql, schema):
    """Validate a SQL string against schema (table -> columns).
    Returns (True, "ok") or (False, reason)."""
    low = sql.strip().lower()
    if not low.startswith("select"):
        return False, "only SELECT queries are allowed"
    for bad in ("drop", "delete", "update", "insert", "alter", ";", "--"):
        if bad in low:
            return False, "forbidden token: " + bad
    parts = low.split("from", 1)
    if len(parts) < 2:
        return False, "missing FROM"
    select_part = parts[0][len("select"):].strip()
    rest = parts[1].strip()
    table = rest.split()[0]
    if table not in schema:
        return False, "unknown table: " + table
    cols = schema[table]
    if select_part != "*":
        for item in select_part.split(","):
            item = item.strip()
            if item.startswith("count(") or item.startswith("sum("):
                inner = item[item.index("(") + 1:item.index(")")]
                if inner != "*" and inner not in cols:
                    return False, "unknown column: " + inner
            elif item not in cols:
                return False, "unknown column: " + item
    if "where" in rest:
        where = rest.split("where", 1)[1].strip()
        wcol = where.split()[0]
        if wcol not in cols:
            return False, "unknown column: " + wcol
    return True, "ok"


def run_query(sql, tables):
    """Validate and execute sql against in-memory tables
    (table name -> list of row dicts). Returns a list of
    row dicts; COUNT(*) returns [{"count": n}], SUM(col)
    returns [{"total": x}]. Raises ValueError when invalid."""
    schema = {}
    for name, rows in tables.items():
        schema[name] = list(rows[0].keys()) if rows else []
    ok, reason = validate_sql(sql, schema)
    if not ok:
        raise ValueError(reason)
    low = sql.strip().lower()
    select_part = low.split("from", 1)[0][len("select"):].strip()
    rest = low.split("from", 1)[1].strip()
    table = rest.split()[0]
    rows = tables[table]
    if "where" in rest:
        where = rest.split("where", 1)[1].strip()
        if ">" in where:
            col, val = [p.strip() for p in where.split(">")]
            rows = [r for r in rows if r[col] > float(val)]
        elif "=" in where:
            col, val = [p.strip() for p in where.split("=", 1)]
            val = val.strip("'\"")
            rows = [r for r in rows if str(r[col]) == val]
    if select_part.startswith("count("):
        return [{"count": len(rows)}]
    if select_part.startswith("sum("):
        col = select_part[select_part.index("(") + 1:select_part.index(")")]
        return [{"total": sum(r[col] for r in rows)}]
    if select_part == "*":
        return [dict(r) for r in rows]
    cols = [c.strip() for c in select_part.split(",")]
    return [{c: r[c] for c in cols} for r in rows]
`,
    tests: String.raw`SCHEMA = {
    "orders": ["id", "amount"],
    "customers": ["id", "name", "email"],
}

TABLES = {
    "orders": [{"id": 1, "amount": 50}, {"id": 2, "amount": 150}],
    "customers": [{"id": 1, "name": "Asha", "email": "a@example.com"}],
}


def test_generate_sql():
    assert generate_sql("How many orders are there?") == "SELECT COUNT(*) FROM orders"
    assert generate_sql("What is the total revenue?") == "SELECT SUM(amount) FROM orders"
    assert generate_sql("List all customers") == "SELECT name, email FROM customers"
    assert generate_sql("Show orders over 100") == "SELECT id, amount FROM orders WHERE amount > 100"


def test_generate_sql_unknown():
    try:
        generate_sql("Tell me a joke")
    except ValueError:
        return
    raise AssertionError("an unknown question should raise ValueError")


def test_validate_sql():
    assert validate_sql("SELECT name FROM customers", SCHEMA) == (True, "ok")
    ok, _ = validate_sql("SELECT id, amount FROM orders WHERE amount > 100", SCHEMA)
    assert ok is True
    ok, _ = validate_sql("DROP TABLE orders", SCHEMA)
    assert ok is False
    ok, _ = validate_sql("SELECT name FROM users", SCHEMA)
    assert ok is False
    ok, _ = validate_sql("SELECT secret FROM customers", SCHEMA)
    assert ok is False
    ok, _ = validate_sql("SELECT name FROM customers; DROP TABLE customers", SCHEMA)
    assert ok is False


def test_run_query():
    assert run_query("SELECT COUNT(*) FROM orders", TABLES) == [{"count": 2}]
    assert run_query("SELECT SUM(amount) FROM orders", TABLES) == [{"total": 200}]
    assert run_query("SELECT id, amount FROM orders WHERE amount > 100", TABLES) == [{"id": 2, "amount": 150}]
    assert run_query("SELECT name FROM customers", TABLES) == [{"name": "Asha"}]


def test_run_query_rejects_invalid():
    try:
        run_query("DELETE FROM orders", TABLES)
    except ValueError:
        return
    raise AssertionError("an invalid query should raise ValueError")


def _run_tests():
    tests = [
        ("generate maps intents to SQL", test_generate_sql),
        ("unknown questions raise", test_generate_sql_unknown),
        ("validate allows safe, rejects the rest", test_validate_sql),
        ("run executes against stub tables", test_run_query),
        ("run rejects invalid SQL", test_run_query_rejects_invalid),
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
      "generate_sql is keyword routing on the lowercased question: check the intents in order and raise ValueError when none matches.",
      "validate_sql checks four things in order: starts with SELECT, no forbidden tokens, table in schema, every SELECT and WHERE column in that table.",
      "Minimal fix: run_query builds the schema from the tables' row keys, validates first and raises on failure, then filters rows on WHERE and handles COUNT(*), SUM(col), * and column lists.",
    ],
  },
  bugHunt: {
    title: "The validator that forgot the WHERE clause",
    prompt: `A user asked for "orders where password = 'x'" and the agent ran it — the query reached the database even though the orders table has no password column. The validator checks the table and the SELECT columns, but something is missing. Only \`validate_sql\` is wrong.`,
    starter: String.raw`def validate_sql(sql, schema):
    low = sql.strip().lower()
    if not low.startswith("select"):
        return False, "only SELECT queries are allowed"
    for bad in ("drop", "delete", "update", "insert", "alter", ";", "--"):
        if bad in low:
            return False, "forbidden token: " + bad
    parts = low.split("from", 1)
    if len(parts) < 2:
        return False, "missing FROM"
    select_part = parts[0][len("select"):].strip()
    rest = parts[1].strip()
    table = rest.split()[0]
    if table not in schema:
        return False, "unknown table: " + table
    cols = schema[table]
    if select_part != "*":
        for item in select_part.split(","):
            item = item.strip()
            if item.startswith("count(") or item.startswith("sum("):
                inner = item[item.index("(") + 1:item.index(")")]
                if inner != "*" and inner not in cols:
                    return False, "unknown column: " + inner
            elif item not in cols:
                return False, "unknown column: " + item
    return True, "ok"
`,
    solution: String.raw`def validate_sql(sql, schema):
    low = sql.strip().lower()
    if not low.startswith("select"):
        return False, "only SELECT queries are allowed"
    for bad in ("drop", "delete", "update", "insert", "alter", ";", "--"):
        if bad in low:
            return False, "forbidden token: " + bad
    parts = low.split("from", 1)
    if len(parts) < 2:
        return False, "missing FROM"
    select_part = parts[0][len("select"):].strip()
    rest = parts[1].strip()
    table = rest.split()[0]
    if table not in schema:
        return False, "unknown table: " + table
    cols = schema[table]
    if select_part != "*":
        for item in select_part.split(","):
            item = item.strip()
            if item.startswith("count(") or item.startswith("sum("):
                inner = item[item.index("(") + 1:item.index(")")]
                if inner != "*" and inner not in cols:
                    return False, "unknown column: " + inner
            elif item not in cols:
                return False, "unknown column: " + item
    if "where" in rest:
        where = rest.split("where", 1)[1].strip()
        wcol = where.split()[0]
        if wcol not in cols:
            return False, "unknown column: " + wcol
    return True, "ok"
`,
    tests: String.raw`SCHEMA = {
    "orders": ["id", "amount"],
    "customers": ["id", "name", "email"],
}


def test_where_column_is_validated():
    ok, reason = validate_sql("SELECT id FROM orders WHERE password = 'x'", SCHEMA)
    assert ok is False, f"unknown WHERE column was accepted: {reason}"


def test_valid_where_still_passes():
    ok, _ = validate_sql("SELECT id, amount FROM orders WHERE amount > 100", SCHEMA)
    assert ok is True


def test_unknown_select_column_still_rejected():
    ok, _ = validate_sql("SELECT secret FROM customers", SCHEMA)
    assert ok is False


def _run_tests():
    tests = [
        ("WHERE column is validated", test_where_column_is_validated),
        ("valid WHERE still passes", test_valid_where_still_passes),
        ("unknown SELECT column still rejected", test_unknown_select_column_still_rejected),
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
      "The validator checks the table and the SELECT list. What other part of the query names a column?",
      "The WHERE clause names a column too, and the buggy validator never looks at it — any name passes there.",
      "Minimal fix: after the SELECT check, parse the WHERE clause and reject it when its first column is not in the table's columns.",
    ],
  },
  quiz: [
    {
      question: "Why must a text-to-SQL agent validate before executing?",
      options: [
        "To make the SQL faster",
        "Because a model that writes SQL freely can write DROP or read columns the user may not see — the validator decides what runs",
        "To save tokens",
        "Because databases require validation",
      ],
      answer: 1,
      explain: "The model is untrusted text. Validation is the security boundary between the model's words and the database.",
    },
    {
      question: "What does the validator check first?",
      options: [
        "The column names",
        "That the query starts with SELECT — anything else is rejected before parsing",
        "The row count",
        "The table size",
      ],
      answer: 1,
      explain: "Only SELECT is allowed. DELETE, DROP and UPDATE never get parsed at all.",
    },
    {
      question: "Why is a semicolon forbidden in the generated SQL?",
      options: [
        "It is hard to type",
        "A semicolon lets a second statement hide inside the first — 'SELECT ...; DROP TABLE ...'",
        "It slows the query down",
        "Postgres does not allow semicolons",
      ],
      answer: 1,
      explain: "Stacked statements are the classic injection shape: one safe-looking query carrying a destructive one after the semicolon.",
    },
    {
      question: "A user value should reach the database as what?",
      options: [
        "Pasted into the SQL text",
        "A parameter, never concatenated into the SQL string",
        "A comment in the query",
        "A separate query",
      ],
      answer: 1,
      explain: "Concatenation lets 'orders over 100 OR 1=1' become a full-table dump. Parameters keep values as data, not code.",
    },
    {
      question: "'SELECT id FROM orders WHERE password = x' passed validation although orders has no password column. What is the bug?",
      options: [
        "The table check is missing",
        "The validator checks the SELECT columns but never the WHERE clause column",
        "The query does not start with SELECT",
        "The semicolon check is missing",
      ],
      answer: 1,
      explain: "Every part of the query that names a column must be checked — SELECT, WHERE, and any JOIN. A check that stops at SELECT leaves the WHERE clause open.",
    },
  ],
};
