import type { DayContent } from "./types";

/**
 * Day 15 — Git and code review habits (review a simulated PR diff, find 3 real issues).
 * Verified: see scripts/verify-content.mjs.
 */
export const day15: DayContent = {
  day: 15,
  phase: 1,
  kind: "content",
  title: "Git and code review habits",
  concept: "Review a simulated PR diff, find 3 real issues",
  minutes: 80,
  sections: [
    {
      heading: "Review the diff, not the person",
      text: `A pull request is a conversation about a change, and the diff is the whole conversation. A good review reads every added line and asks three questions: does this do what the description says, does it break anything that already worked, and will the next person to read it understand it?

The habits that make reviews fast are boring and mechanical. Keep the diff small — one change per PR, so the reviewer can hold the whole thing in their head. Write a description that says what changed and why, not just what the code does — the code already says that. And review promptly: a PR that sits for three days goes stale, conflicts, and gets rubber-stamped.

Git habits support the same goal. A branch per change, commits that each do one thing, messages that say why ("fix chunker dropping the last chunk") rather than what ("fix stuff"). When the history reads like a story, a bug hunt six months later starts with \`git log\`, not with guessing.`,
      examples: [
        {
          title: "A review checklist",
          code: String.raw`checklist = [
    "small diff, one change",
    "tests included for the new behaviour",
    "no secrets or credentials in the diff",
    "no debug prints left in",
]
for item in checklist:
    print("[ ]", item)`,
          expectedOutput: "[ ] small diff, one change\n[ ] tests included for the new behaviour\n[ ] no secrets or credentials in the diff\n[ ] no debug prints left in",
        },
      ],
    },
    {
      heading: "Three catches every Python reviewer knows",
      text: `Most real PR issues are not deep algorithmic flaws. They are the same few mistakes, and a reviewer who checks for them catches most of what matters:

1. A hardcoded secret. \`api_key = "sk-live-12345"\` in the diff means the key is in git history forever, even if a later commit removes it. Secrets belong in environment variables or a vault, never in code.
2. A mutable default argument. \`def add_item(item, items=[])\` shares one list across every call, so items added in one call appear in the next. The default is created once, when the function is defined — not once per call.
3. A bare \`except:\` that swallows errors. It hides the traceback, the stage that failed, and the reason — the exact information Day 14 taught you to preserve. Catch the specific exception, log it, and decide what to do.

> Why it matters in production: the secret in the diff is the incident. The mutable default is the bug that only appears after the second request. The bare except is the reason nobody can explain why the pipeline silently returned nothing. All three are caught in review, in minutes, for free.`,
      examples: [
        {
          title: "The mutable default, in action",
          code: String.raw`def add_item(item, items=[]):
    items.append(item)
    return items

print(add_item("a"))
print(add_item("b"))
print(add_item("c", []))`,
          expectedOutput: "['a']\n['a', 'b']\n['c']",
        },
        {
          title: "A tiny diff reviewer",
          code: String.raw`def review_diff(lines):
    issues = []
    for i, raw in enumerate(lines, start=1):
        line = raw[1:] if raw.startswith("+") else raw
        stripped = line.strip()
        if ("api_key" in line or "password" in line) and "=" in line and '"' in line:
            issues.append("line " + str(i) + ": hardcoded secret")
        if stripped.startswith("def ") and ("=[]" in line or "= []" in line or "={}" in line or "= {}" in line):
            issues.append("line " + str(i) + ": mutable default argument")
        if stripped == "except:":
            issues.append("line " + str(i) + ": bare except swallows errors")
        if "print(" in line:
            issues.append("line " + str(i) + ": debug print left in")
    return issues

diff = [
    '+api_key = "sk-live-12345"',
    "+def add_item(item, items=[]):",
    "+    return items",
]
print(review_diff(diff))`,
          expectedOutput: "['line 1: hardcoded secret', 'line 2: mutable default argument']",
        },
      ],
    },
    {
      heading: "The review loop: small, fast, kind",
      text: `A review is a loop, not a verdict. Author opens the PR, reviewer leaves comments on specific lines, author fixes or explains, reviewer approves. Two rules keep the loop short:

First, comment on the code, not the author. "This default is shared across calls" is a fact about the code; "you always forget this" is not a review. Second, distinguish must-fix from nice-to-have. A hardcoded secret blocks the merge. A variable name you would have chosen differently does not — say so, and let the author decide.

The same loop applies to your own work. Before opening a PR, review your own diff: \`git diff\` shows exactly what the reviewer will see, and half of all review comments disappear when the author reads their own diff first. Run the tests, read the diff, then open the PR.`,
      examples: [
        {
          title: "Review your own diff first",
          code: String.raw`# The commands you run before every PR — shown as data, not run here.
before_pr = [
    "git diff --stat",
    "git diff",
    "python3 -m pytest -q",
]
for step in before_pr:
    print("run:", step)
print("then open the PR with a what-and-why description")`,
          expectedOutput: "run: git diff --stat\nrun: git diff\nrun: python3 -m pytest -q\nthen open the PR with a what-and-why description",
        },
      ],
    },
  ],
  challenge: {
    title: "Review a simulated PR diff, find 3 real issues",
    prompt: `Implement \`review_diff(lines)\` for a simulated PR diff. \`lines\` is a list of added lines, each starting with "+". Return a list of issue strings, one per problem found, in the form "line <n>: <what is wrong>" with line numbers starting at 1. Flag all four categories: a hardcoded secret (a line assigning "api_key" or "password" to a quoted literal), a mutable default argument ("def ..." with "= []" or "= {}"), a bare "except:" that swallows errors, and a debug "print(" left in. Clean lines produce no issues.`,
    starter: String.raw`def review_diff(lines):
    """Review the added lines of a PR diff.
    Returns a list of "line <n>: <issue>" strings, one per problem.
    Flags hardcoded secrets, mutable default arguments, bare except
    clauses, and debug prints. Clean diffs return []."""
    raise NotImplementedError("review_diff is not implemented yet")
`,
    solution: String.raw`def review_diff(lines):
    """Review the added lines of a PR diff.
    Returns a list of "line <n>: <issue>" strings, one per problem.
    Flags hardcoded secrets, mutable default arguments, bare except
    clauses, and debug prints. Clean diffs return []."""
    issues = []
    for i, raw in enumerate(lines, start=1):
        line = raw[1:] if raw.startswith("+") else raw
        stripped = line.strip()
        if ("api_key" in line or "password" in line) and "=" in line and '"' in line:
            issues.append("line " + str(i) + ": hardcoded secret")
        if stripped.startswith("def ") and ("=[]" in line or "= []" in line or "={}" in line or "= {}" in line):
            issues.append("line " + str(i) + ": mutable default argument")
        if stripped == "except:":
            issues.append("line " + str(i) + ": bare except swallows errors")
        if "print(" in line:
            issues.append("line " + str(i) + ": debug print left in")
    return issues
`,
    tests: String.raw`def test_three_real_issues():
    diff = [
        '+api_key = "sk-live-12345"',
        "+def add_item(item, items=[]):",
        "+    items.append(item)",
        "+try:",
        "+    risky()",
        "+except:",
        "+    pass",
    ]
    issues = review_diff(diff)
    assert len(issues) == 3, issues
    assert any("hardcoded secret" in s for s in issues)
    assert any("mutable default" in s for s in issues)
    assert any("bare except" in s for s in issues)


def test_line_numbers():
    diff = [
        '+api_key = "sk-live-12345"',
        "+x = 1",
        "+def f(opts={}):",
    ]
    issues = review_diff(diff)
    assert issues[0].startswith("line 1:")
    assert issues[1].startswith("line 3:")


def test_debug_print_flagged():
    diff = ['+    print("debug:", value)']
    issues = review_diff(diff)
    assert len(issues) == 1
    assert "debug print" in issues[0]


def test_clean_diff():
    diff = [
        "+def add_item(item, items=None):",
        "+    if items is None:",
        "+        items = []",
        "+    items.append(item)",
        "+    return items",
    ]
    assert review_diff(diff) == []


def test_password_counts_as_secret():
    diff = ['+password = "hunter2"']
    issues = review_diff(diff)
    assert len(issues) == 1
    assert "hardcoded secret" in issues[0]


def _run_tests():
    tests = [
        ("finds the three real issues", test_three_real_issues),
        ("line numbers are right", test_line_numbers),
        ("debug print is flagged", test_debug_print_flagged),
        ("clean diff passes", test_clean_diff),
        ("password counts as a secret", test_password_counts_as_secret),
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
      "Walk the lines with enumerate starting at 1, strip the leading '+' from each added line, and check the four patterns in order.",
      "A secret is an assignment to api_key or password with a quoted literal; a mutable default is a def line containing '= []' or '= {}'.",
      "Minimal fix: append 'line <n>: hardcoded secret' for secrets, 'line <n>: mutable default argument' for def lines with a list or dict default, 'line <n>: bare except swallows errors' for a bare except:, and 'line <n>: debug print left in' for print( calls.",
    ],
  },
  bugHunt: {
    title: "The reviewer that missed the leaked key",
    prompt: `This diff reviewer passed its demo and then approved a PR that leaked a live API key — it only looked for the word "password". The tests below pin down the behaviour. Find the bug and fix it — only the secret check is wrong.`,
    starter: String.raw`def review_diff(lines):
    issues = []
    for i, raw in enumerate(lines, start=1):
        line = raw[1:] if raw.startswith("+") else raw
        stripped = line.strip()
        if "password" in line and "=" in line and '"' in line:
            issues.append("line " + str(i) + ": hardcoded secret")
        if stripped.startswith("def ") and ("=[]" in line or "= []" in line or "={}" in line or "= {}" in line):
            issues.append("line " + str(i) + ": mutable default argument")
        if stripped == "except:":
            issues.append("line " + str(i) + ": bare except swallows errors")
        if "print(" in line:
            issues.append("line " + str(i) + ": debug print left in")
    return issues
`,
    solution: String.raw`def review_diff(lines):
    issues = []
    for i, raw in enumerate(lines, start=1):
        line = raw[1:] if raw.startswith("+") else raw
        stripped = line.strip()
        if ("api_key" in line or "password" in line) and "=" in line and '"' in line:
            issues.append("line " + str(i) + ": hardcoded secret")
        if stripped.startswith("def ") and ("=[]" in line or "= []" in line or "={}" in line or "= {}" in line):
            issues.append("line " + str(i) + ": mutable default argument")
        if stripped == "except:":
            issues.append("line " + str(i) + ": bare except swallows errors")
        if "print(" in line:
            issues.append("line " + str(i) + ": debug print left in")
    return issues
`,
    tests: String.raw`def test_api_key_flagged():
    diff = ['+api_key = "sk-live-12345"']
    issues = review_diff(diff)
    assert len(issues) == 1
    assert "hardcoded secret" in issues[0]


def test_password_still_flagged():
    diff = ['+password = "hunter2"']
    assert len(review_diff(diff)) == 1


def test_mutable_default_still_flagged():
    diff = ["+def add_item(item, items=[]):"]
    issues = review_diff(diff)
    assert len(issues) == 1
    assert "mutable default" in issues[0]


def _run_tests():
    tests = [
        ("api_key is flagged", test_api_key_flagged),
        ("password is still flagged", test_password_still_flagged),
        ("mutable default is still flagged", test_mutable_default_still_flagged),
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
      "The secret check looks for one word. What other words do secrets appear under in real code?",
      "An api_key assignment is a secret just like a password assignment — the check must catch both.",
      "Minimal fix: change the secret condition to ('api_key' in line or 'password' in line).",
    ],
  },
  quiz: [
    {
      question: "Why is a hardcoded API key in a PR worse than a bug in the same PR?",
      options: [
        "Keys are longer than bugs",
        "The key stays in git history forever, even if a later commit removes it — it must be revoked, not just deleted",
        "Keys make the tests fail",
        "Keys slow down the code review",
      ],
      answer: 1,
      explain: "Removing the line does not remove it from history. A leaked key must be revoked and rotated; the fix is a secret manager or environment variable, not a follow-up commit.",
    },
    {
      question: "What happens when you call add_item('b') after add_item('a') with def add_item(item, items=[])?",
      options: [
        "It returns ['b'] — each call gets a fresh list",
        "It returns ['a', 'b'] — the default list is created once and shared across calls",
        "It raises TypeError",
        "It returns []",
      ],
      answer: 1,
      explain: "Default arguments are evaluated once, when the function is defined. The same list object is reused, so items accumulate across calls.",
    },
    {
      question: "What is the safe replacement for a mutable default argument?",
      options: [
        "Use a tuple instead",
        "Use None as the default and create a fresh list inside the function",
        "Use a global list",
        "Remove the parameter entirely",
      ],
      answer: 1,
      explain: "def add_item(item, items=None) with 'if items is None: items = []' inside gives every call its own fresh list.",
    },
    {
      question: "Why is a bare except: a review blocker?",
      options: [
        "It makes the code run slower",
        "It swallows the traceback and the reason — the exact information you need to debug the failure",
        "It is a syntax error in Python 3",
        "It only catches ValueError",
      ],
      answer: 1,
      explain: "A bare except hides which exception happened and why. Catch the specific exception, log it, and decide what to do — never swallow it silently.",
    },
    {
      question: "Before opening a PR, what should the author do first?",
      options: [
        "Ask the reviewer to read the code in the editor",
        "Run the tests and read their own diff — half of all review comments disappear when the author reviews first",
        "Merge to main and open the PR afterwards",
        "Delete the branch so the reviewer starts fresh",
      ],
      answer: 1,
      explain: "git diff shows exactly what the reviewer will see. Reading it first catches stray debug prints, leftover secrets and accidental changes before anyone else has to.",
    },
  ],
};
