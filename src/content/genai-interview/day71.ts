import type { DayContent } from "../types";

/**
 * GenAI Interview Day 71 — Text-to-SQL agents.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday71: DayContent = {
  day: 71,
  phase: 4,
  kind: "content",
  title: "Text-to-SQL agents",
  concept: "Safe SQL from plain questions",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the model answer",
      text: `The interviewer asks: "How would you build a text-to-SQL agent, and how do you keep it safe?" The model answer starts with the two halves: understanding the question, and proving the SQL is safe.

The agent's job is to turn "what were our top 5 products last month?" into a query. It needs the schema — table and column names, types, and the relationships between tables — in the prompt, because the model cannot guess a schema it has never seen. It needs a few examples of question-to-SQL pairs for the domain, because the model's first guess at a join is often wrong. And it needs a validation step: the generated SQL is parsed, checked against an allow-list of tables and columns, and run read-only before its results go anywhere near a user.

Safety is the second half, and it is not optional. The agent may only generate SELECT statements — no DELETE, UPDATE, INSERT, DROP, or anything that writes. It runs as a database user with read-only permissions, so even a malicious prompt cannot write. It has a row limit and a timeout, so a bad query cannot scan the whole table forever. And the results are checked: empty is fine, an error is reported, and a query that returns a whole table is refused.`,
      examples: [
        {
          title: "Only SELECT is allowed",
          code: String.raw`allowed = ["SELECT"]
print("allowed:", allowed)`,
          expectedOutput: "allowed: ['SELECT']",
        },
        {
          title: "Read-only user, always",
          code: String.raw`print("the agent runs as a read-only database user")`,
          expectedOutput: "the agent runs as a read-only database user",
        },
      ],
    },
    {
      heading: "Follow-ups: ambiguity, joins, and the eval",
      text: `The first follow-up is ambiguity: "What does 'last month' mean, and what is a 'top product'?" The model answer says the agent must resolve it before generating SQL — ask the user, or use a documented business rule, and state the assumption in the answer. "Top by revenue, for March 2026" is an answer; "top" with no definition is a guess that looks like an answer.

The second follow-up is joins: "How does it get multi-table questions right?" The schema in the prompt must include the foreign keys, and the examples must include a join. Without them, the model invents a join condition, and an invented join is a wrong answer that looks right. The validation step checks every table and column in the query against the real schema — an invented column fails validation before it runs.

The third follow-up is the eval: "How do you know it works?" Execution accuracy on a held-out set of question-to-SQL pairs: run the generated SQL and the reference SQL, and compare the result rows, not the SQL text — two different queries can return the same correct rows. Track the rate, and track the refusal rate: a safe agent that refuses an ambiguous question is better than a confident agent that guesses.`,
      examples: [
        {
          title: "Row limit and timeout",
          code: String.raw`print("limit 100 rows, timeout 10 seconds")`,
          expectedOutput: "limit 100 rows, timeout 10 seconds",
        },
      ],
    },
    {
      heading: "Common wrong answers",
      text: `The common wrong answers skip the safety half. "The model generates SQL and we run it" — run it as whom, with what permissions, and what stops a DELETE? An agent that runs generated SQL as a write-enabled user is a prompt-injection vulnerability with a database attached. "We check the SQL by reading it" — reading is not validation; parsing and allow-listing is.

Another trap: "the model knows SQL, so it does not need the schema." It needs the schema — the real table and column names — because a model that guesses a column name will guess wrong, and the error will surface at runtime in front of the user. The schema is not optional context; it is the input the task depends on.

> Why it matters in production: text-to-SQL is the agent that touches the database, and the database is where the company's data lives. SELECT-only, read-only user, allow-listed tables, row limits, timeouts — the safety list is the answer, and the agent is only shippable with all of it.`,
      examples: [
        {
          title: "Compare result rows, not SQL text",
          code: String.raw`print("execution accuracy: same rows, not same text")`,
          expectedOutput: "execution accuracy: same rows, not same text",
        },
      ],
    },
  ],
  challenge: {
    title: "Is this generated SQL safe to run?",
    prompt: `Implement \`sql_is_safe(query)\`. Return True only when the query is a SELECT: after stripping spaces, it must start with "SELECT" (case-insensitive), and it must NOT contain DROP, DELETE, UPDATE, INSERT, or a semicolon anywhere (case-insensitive). Anything else is unsafe.

TIMEBOX: 10 minutes. Self-grade: "DELETE FROM users" must be False, "SELECT * FROM users; DROP TABLE users" must be False — the semicolon is the second statement.`,
    starter: String.raw`def sql_is_safe(query):
    """Return True only for a SELECT with no banned keywords
    and no semicolon."""
    raise NotImplementedError("sql_is_safe is not implemented yet")
`,
    solution: String.raw`def sql_is_safe(query):
    """Return True only for a SELECT with no banned keywords
    and no semicolon."""
    text = query.strip().upper()
    if not text.startswith("SELECT"):
        return False
    for banned in ("DROP", "DELETE", "UPDATE", "INSERT", ";"):
        if banned in text:
            return False
    return True
`,
    tests: String.raw`def test_plain_select():
    assert sql_is_safe("SELECT id, name FROM users") is True


def test_lowercase_select():
    assert sql_is_safe("select * from users") is True


def test_delete_is_unsafe():
    assert sql_is_safe("DELETE FROM users") is False


def test_update_is_unsafe():
    assert sql_is_safe("UPDATE users SET name = 'x'") is False


def test_second_statement_is_unsafe():
    assert sql_is_safe("SELECT * FROM users; DROP TABLE users") is False


def test_drop_inside_select():
    assert sql_is_safe("SELECT * FROM users WHERE x = 'DROP'") is False


def test_insert_is_unsafe():
    assert sql_is_safe("INSERT INTO users VALUES (1)") is False


def _run_tests():
    tests = [
        ("plain select", test_plain_select),
        ("lowercase select", test_lowercase_select),
        ("delete is unsafe", test_delete_is_unsafe),
        ("update is unsafe", test_update_is_unsafe),
        ("second statement is unsafe", test_second_statement_is_unsafe),
        ("drop inside select", test_drop_inside_select),
        ("insert is unsafe", test_insert_is_unsafe)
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
      "Two checks: it must start with SELECT, and it must contain none of the banned words or a semicolon.",
      "Uppercase the query first, so 'delete' and 'DELETE' are both caught.",
      "Minimal fix: text = query.strip().upper(); if not text.startswith('SELECT'): return False; return all(b not in text for b in ('DROP', 'DELETE', 'UPDATE', 'INSERT', ';')).",
    ],
  },
  bugHunt: {
    title: "The checker that allows DELETE",
    prompt: `This SQL safety checker guards a text-to-SQL agent, but DELETE statements keep passing it and running against the database. The tests below pin down the behaviour. Find the bug and fix it — one banned word is missing.`,
    starter: String.raw`def sql_is_safe(query):
    text = query.strip().upper()
    if not text.startswith("SELECT"):
        return False
    for banned in ("DROP", "UPDATE", "INSERT", ";"):
        if banned in text:
            return False
    return True
`,
    solution: String.raw`def sql_is_safe(query):
    text = query.strip().upper()
    if not text.startswith("SELECT"):
        return False
    for banned in ("DROP", "DELETE", "UPDATE", "INSERT", ";"):
        if banned in text:
            return False
    return True
`,
    tests: String.raw`def test_delete_inside_select_is_unsafe():
    # A DELETE hidden after a SELECT must still be caught.
    assert sql_is_safe("SELECT * FROM users WHERE name = 'DELETE'") is False


def test_plain_select():
    assert sql_is_safe("SELECT id FROM users") is True


def test_drop_is_unsafe():
    assert sql_is_safe("SELECT * FROM users; DROP TABLE users") is False


def _run_tests():
    tests = [
        ("delete inside select is unsafe", test_delete_inside_select_is_unsafe),
        ("plain select", test_plain_select),
        ("drop is unsafe", test_drop_is_unsafe)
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
      "A query starting with SELECT can still hide a DELETE inside it. What does the buggy banned list contain?",
      "The banned list has DROP, UPDATE, INSERT and the semicolon — but not DELETE.",
      "Minimal fix: add 'DELETE' to the banned list.",
    ],
  },
  quiz: [
    {
      question: "What does a text-to-SQL agent need in the prompt?",
      options: [
        "Nothing — the model knows SQL",
        "The schema: table and column names, types, and foreign keys, plus a few question-to-SQL examples",
        "The whole database",
        "The user's password",
      ],
      answer: 1,
      explain: "The model cannot guess a schema it has never seen. Without the schema it invents column names, and the error surfaces at runtime.",
    },
    {
      question: "What makes generated SQL safe to run?",
      options: [
        "Reading it first",
        "SELECT-only, a read-only database user, an allow-list of tables and columns, a row limit and a timeout",
        "Trusting the model",
        "Running it quickly",
      ],
      answer: 1,
      explain: "Safety is a list, not a feeling: SELECT-only, read-only user, allow-list, limits. Reading the SQL is not validation; parsing and allow-listing is.",
    },
    {
      question: "What is the most dangerous text-to-SQL setup?",
      options: [
        "A slow agent",
        "Generated SQL run as a write-enabled user — a prompt injection with a database attached",
        "An agent that refuses often",
        "An agent that asks clarifying questions",
      ],
      answer: 1,
      explain: "A write-enabled user turns a malicious prompt into a DELETE. The agent must run read-only, whatever the prompt says.",
    },
    {
      question: "How do you evaluate text-to-SQL?",
      options: [
        "Compare the SQL text to the reference",
        "Execution accuracy: run both queries and compare the result rows — two different queries can return the same correct rows",
        "Count the tokens",
        "Ask the model if it is right",
      ],
      answer: 1,
      explain: "Result rows are the truth. SQL text comparison fails correct queries written differently.",
    },
    {
      question: "The question is ambiguous — 'top products last month'. What should the agent do?",
      options: [
        "Guess the definition",
        "Resolve it first: ask the user, or use a documented business rule, and state the assumption in the answer",
        "Return all products",
        "Refuse silently",
      ],
      answer: 1,
      explain: "'Top by revenue, for March 2026' is an answer. 'Top' with no definition is a guess that looks like an answer.",
    },
  ],
};
