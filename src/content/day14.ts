import type { DayContent } from "./types";

/**
 * Day 14 — Debugging: tracebacks, logging, repro cases (instrument a failing pipeline).
 * Verified: see scripts/verify-content.mjs.
 */
export const day14: DayContent = {
  day: 14,
  phase: 1,
  kind: "content",
  title: "Debugging: tracebacks, logging, repro cases",
  concept: "Instrument a failing pipeline, find the root cause",
  minutes: 80,
  sections: [
    {
      heading: "Read the traceback bottom-up",
      text: `A traceback looks intimidating and reads backwards from how you expect. The top lines are where the call started; the bottom line is where it actually broke — the exception type and message. Start at the bottom: \`ValueError: cannot embed an empty chunk\` tells you what went wrong. Then read up one frame at a time: which function raised it, which function called that one, and with what arguments.

The two most common traceback mistakes are reading only the top (the entry point, which is almost never the bug) and reading only the message without the frames (the message says what failed, the frames say where and why). The file and line number in the last frame is the first place to look — but the bug is often one frame up, in the caller that passed a bad value in.

A repro case is what turns a traceback into a fix. "The pipeline failed on last Tuesday's documents" cannot be debugged. "The pipeline fails on the empty string" can.`,
      examples: [
        {
          title: "The last line is the answer",
          code: String.raw`def parse_number(s):
    return int(s)

try:
    parse_number("12x")
except ValueError as e:
    print("ValueError:", e)
    print("the input was:", repr("12x"))`,
          expectedOutput: "ValueError: invalid literal for int() with base 10: '12x'\nthe input was: '12x'",
        },
      ],
    },
    {
      heading: "Instrument the pipeline: log every stage",
      text: `A pipeline is a chain of stages — load, chunk, embed, search — and when the output is wrong, any stage could be guilty. The fastest way to find out is to log the input and output of every stage: stage name, whether it succeeded, and a short summary of what it produced. Then the failing stage is the last one with "ok" next to it, and the first "FAIL" is the root cause's address.

Log inputs, not just outputs. "Embed failed on an empty chunk" is useful; "embed failed" is not, because it does not say why the chunk was empty. The stage before it — chunk — produced the empty chunk, and its input was the empty string after load stripped the whitespace. The log shows the chain: load returned "", chunk returned [""], embed raised. The root cause is not in embed at all — it is in load, which turned a whitespace-only document into an empty string without saying so.

> Why it matters in production: a RAG pipeline that returns no results for a query has four suspects. Without stage logging you guess; with it you read the log and see that retrieval returned zero chunks because the chunker produced zero chunks because the loader returned an empty document. Ten minutes, not a day.`,
      examples: [
        {
          title: "Log each stage as it runs",
          code: String.raw`log = []

def stage(name, fn, value):
    try:
        result = fn(value)
        log.append(name + ": ok")
        return result
    except Exception as e:
        log.append(name + ": FAIL: " + str(e))
        raise

result = stage("load", lambda t: t.strip(), "  hello  ")
result = stage("chunk", lambda t: [t[i:i + 3] for i in range(0, len(t), 3)], result)
print(result)
print(log)`,
          expectedOutput: "['hel', 'lo']\n['load: ok', 'chunk: ok']",
        },
        {
          title: "The log points at the real culprit",
          code: String.raw`log = []

def stage(name, fn, value):
    try:
        result = fn(value)
        log.append(name + ": ok")
        return result
    except Exception as e:
        log.append(name + ": FAIL: " + str(e))
        raise

def embed(chunk):
    if chunk == "":
        raise ValueError("cannot embed an empty chunk")
    return [float(ord(chunk[0]))]

try:
    result = stage("load", lambda t: t.strip(), "   ")
    chunks = stage("chunk", lambda t: [t[i:i + 3] for i in range(0, len(t), 3)] or [""], result)
    stage("embed", lambda cs: [embed(c) for c in chunks], chunks)
except ValueError:
    pass
print(log)`,
          expectedOutput: "['load: ok', 'chunk: ok', 'embed: FAIL: cannot embed an empty chunk']",
        },
      ],
    },
    {
      heading: "Shrink the repro until it cannot shrink any more",
      text: `Once you can reproduce the failure, shrink the input. Take the failing document, cut it in half, and check whether the smaller half still fails. If it does, keep the half; if not, try the other half. Repeat until removing anything makes the failure disappear. What is left is the minimal repro — often a single character, or an empty string.

A minimal repro does three things. It proves you understand the failure, because you can trigger it with almost nothing. It makes the fix testable: the test is "this input must not fail any more". And it makes the bug report readable: "the pipeline fails on the empty string" is a sentence a teammate can act on, while a 40-page document is not.

The discipline: never fix a bug you cannot reproduce, and never ship a fix without the repro as a regression test. The challenge below builds both — a pipeline runner that names the failing stage, and a minimiser that shrinks the input to the smallest case that still fails.`,
      examples: [
        {
          title: "A one-character repro",
          code: String.raw`def embed(chunk):
    if chunk == "":
        raise ValueError("cannot embed an empty chunk")
    return [float(ord(chunk[0]))]

def fails(text):
    try:
        embed(text)
        return False
    except ValueError:
        return True

print(fails("hello"))
print(fails(""))
print(fails("x"))`,
          expectedOutput: "False\nTrue\nFalse",
        },
      ],
    },
  ],
  challenge: {
    title: "Instrument a failing pipeline, find the root cause",
    prompt: `Implement \`run_pipeline(text, steps)\` and \`minimise(text, steps)\`. \`steps\` is a dict of stage name to function, run in insertion order. \`run_pipeline\` returns a dict with keys "result", "log" and "failed_stage": "log" is a list of "name: ok" or "name: FAIL: <message>" lines, "failed_stage" is the name of the first failing stage (or None), and on failure the run stops at that stage and "result" is None. \`minimise\` shrinks the input by repeatedly trying each half: if a half still fails at the same stage, keep it. It returns the smallest input that still fails at the same stage, or the original input when nothing fails.`,
    starter: String.raw`def run_pipeline(text, steps):
    """Run the pipeline stages in order on text.
    Returns {"result": ..., "log": [...], "failed_stage": name or None}.
    On failure, stop at the failing stage and set result to None."""
    raise NotImplementedError("run_pipeline is not implemented yet")


def minimise(text, steps):
    """Shrink text to the smallest input that still fails at the
    same stage. Returns the original text when nothing fails."""
    raise NotImplementedError("minimise is not implemented yet")
`,
    solution: String.raw`def run_pipeline(text, steps):
    """Run the pipeline stages in order on text.
    Returns {"result": ..., "log": [...], "failed_stage": name or None}.
    On failure, stop at the failing stage and set result to None."""
    log = []
    result = text
    for name, fn in steps.items():
        try:
            result = fn(result)
            log.append(name + ": ok")
        except Exception as e:
            log.append(name + ": FAIL: " + str(e))
            return {"result": None, "log": log, "failed_stage": name}
    return {"result": result, "log": log, "failed_stage": None}


def minimise(text, steps):
    """Shrink text to the smallest input that still fails at the
    same stage. Returns the original text when nothing fails."""
    target = run_pipeline(text, steps)["failed_stage"]
    if target is None:
        return text
    changed = True
    while changed:
        changed = False
        n = len(text)
        if n <= 1:
            break
        half = max(1, n // 2)
        for candidate in (text[:half], text[half:]):
            if run_pipeline(candidate, steps)["failed_stage"] == target:
                text = candidate
                changed = True
                break
    return text
`,
    tests: String.raw`def _embed_one(chunk):
    if chunk == "":
        raise ValueError("cannot embed an empty chunk")
    return [float(ord(chunk[0]))]


def _steps():
    return {
        "load": lambda t: t.strip(),
        "chunk": lambda t: [t[i:i + 3] for i in range(0, len(t), 3)] or [""],
        "embed": lambda cs: [_embed_one(c) for c in cs],
    }


def test_happy_path():
    out = run_pipeline("hello", _steps())
    assert out["failed_stage"] is None
    assert out["result"] == [[104.0], [108.0]]
    assert out["log"] == ["load: ok", "chunk: ok", "embed: ok"]


def test_failing_stage_named():
    out = run_pipeline("   ", _steps())
    assert out["failed_stage"] == "embed"
    assert out["result"] is None
    assert out["log"][-1] == "embed: FAIL: cannot embed an empty chunk"


def test_run_stops_at_failure():
    steps = _steps()
    steps["search"] = lambda v: v
    out = run_pipeline("   ", steps)
    assert out["log"] == ["load: ok", "chunk: ok", "embed: FAIL: cannot embed an empty chunk"]
    assert "search" not in " ".join(out["log"])


def test_minimise():
    assert minimise("   ", _steps()) == " "
    assert minimise("hello", _steps()) == "hello"


def test_minimise_still_fails():
    small = minimise("      ", _steps())
    assert run_pipeline(small, _steps())["failed_stage"] == "embed"


def _run_tests():
    tests = [
        ("happy path logs every stage", test_happy_path),
        ("failing stage is named", test_failing_stage_named),
        ("run stops at the failure", test_run_stops_at_failure),
        ("minimise shrinks the repro", test_minimise),
        ("minimised repro still fails", test_minimise_still_fails),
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
      "run_pipeline walks the stages in dict order, wrapping each call in try/except and appending 'name: ok' or 'name: FAIL: <message>' to the log.",
      "On the first exception, return immediately with result None and failed_stage set to that stage's name — do not run the later stages.",
      "Minimal fix: minimise first reads the failing stage from run_pipeline, then loops: split the text in half, keep a half only if it still fails at the same stage, and stop when the text is one character or nothing shrinks any more.",
    ],
  },
  bugHunt: {
    title: "The pipeline that swallowed its own failure",
    prompt: `This pipeline runner logged the failure and then kept going — later stages ran on None, and the report said nothing failed. The tests below pin down the behaviour. Find the bug and fix it — only \`run_pipeline\` is wrong.`,
    starter: String.raw`def run_pipeline(text, steps):
    log = []
    result = text
    for name, fn in steps.items():
        try:
            result = fn(result)
            log.append(name + ": ok")
        except Exception as e:
            log.append(name + ": FAIL: " + str(e))
            result = None
    return {"result": result, "log": log, "failed_stage": None}
`,
    solution: String.raw`def run_pipeline(text, steps):
    log = []
    result = text
    for name, fn in steps.items():
        try:
            result = fn(result)
            log.append(name + ": ok")
        except Exception as e:
            log.append(name + ": FAIL: " + str(e))
            return {"result": None, "log": log, "failed_stage": name}
    return {"result": result, "log": log, "failed_stage": None}
`,
    tests: String.raw`def _embed_one(chunk):
    if chunk == "":
        raise ValueError("cannot embed an empty chunk")
    return [float(ord(chunk[0]))]


def _steps():
    return {
        "load": lambda t: t.strip(),
        "chunk": lambda t: [t[i:i + 3] for i in range(0, len(t), 3)] or [""],
        "embed": lambda cs: [_embed_one(c) for c in cs],
        "search": lambda v: v,
    }


def test_failed_stage_named():
    out = run_pipeline("   ", _steps())
    assert out["failed_stage"] == "embed"


def test_run_stops_at_failure():
    out = run_pipeline("   ", _steps())
    assert out["log"] == ["load: ok", "chunk: ok", "embed: FAIL: cannot embed an empty chunk"]


def test_happy_path():
    out = run_pipeline("hello", _steps())
    assert out["failed_stage"] is None
    assert out["result"] == [[104.0], [108.0]]


def _run_tests():
    tests = [
        ("failing stage is named", test_failed_stage_named),
        ("run stops at the failure", test_run_stops_at_failure),
        ("happy path still works", test_happy_path),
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
      "Trace it on the whitespace-only input: after embed fails, which stages still run, and what does the returned failed_stage say?",
      "Two things are wrong: the loop keeps going after a failure, and failed_stage is hard-coded to None instead of the stage that failed.",
      "Minimal fix: in the except block, return immediately with failed_stage set to the current stage name.",
    ],
  },
  quiz: [
    {
      question: "Where do you start reading a traceback?",
      options: [
        "At the top, where the call started",
        "At the bottom — the exception type and message say what broke, then read up the frames",
        "In the middle, where the most code is",
        "Nowhere — tracebacks are for the library authors",
      ],
      answer: 1,
      explain: "The bottom line is where the code actually broke. The frames above it say which function raised it and which caller passed the bad value in.",
    },
    {
      question: "Why log the input of each pipeline stage, not just whether it succeeded?",
      options: [
        "Logs are only useful when they are long",
        "The input shows why a stage failed — 'embed failed on an empty chunk' points at the chunker, 'embed failed' points nowhere",
        "Inputs are cheaper to log than outputs",
        "The next stage needs the log to run",
      ],
      answer: 1,
      explain: "A stage's output is the next stage's input. Logging both shows the chain — load returned '', chunk returned [''], embed raised — and the root cause is in load, not embed.",
    },
    {
      question: "What is a minimal repro, and why is it worth shrinking to?",
      options: [
        "The shortest code that fixes the bug",
        "The smallest input that still triggers the failure — it proves you understand the bug and becomes the regression test",
        "A one-line summary of the bug for the ticket",
        "The first failing test in the suite",
      ],
      answer: 1,
      explain: "Shrinking by halves until nothing can be removed leaves the smallest trigger — often one character — which proves the diagnosis and doubles as the regression test.",
    },
    {
      question: "A pipeline returns no results for a query. What is the fastest way to find the guilty stage?",
      options: [
        "Rewrite the pipeline from scratch",
        "Add a log line to every stage showing success and a summary of its output, then read the log",
        "Increase the timeout and try again",
        "Check the model first — it is usually the model's fault",
      ],
      answer: 1,
      explain: "Stage logging turns guessing into reading: the last 'ok' and the first 'FAIL' name the stage, and its logged input names the cause.",
    },
    {
      question: "When is a bug fix done?",
      options: [
        "When the code looks right",
        "When the repro case passes and is kept as a regression test, so the bug cannot come back silently",
        "When the traceback disappears",
        "When the failing stage is renamed",
      ],
      answer: 1,
      explain: "Never ship a fix without the repro as a regression test. The fix is done when the minimal repro passes and the suite guards against the bug returning.",
    },
  ],
};
