import type { DayContent } from "./types";

/**
 * Day 7 — Python: decorators and context managers.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day07: DayContent = {
  day: 7,
  phase: 1,
  kind: "content",
  title: "Python: decorators and context managers",
  concept: "Retry decorator with backoff and jitter",
  minutes: 80,
  sections: [
    {
      heading: "A decorator adds behaviour",
      text: `A decorator is a function that takes a function and returns a new one. That one sentence covers most of what decorators are for: add behaviour — logging, timing, retries, caching — without touching the function itself. The function keeps its job; the decorator adds the policy around it.`,
      examples: [
        {
          title: "Log before and after",
          code: String.raw`def log_calls(fn):
    def wrapper(*args, **kwargs):
        print("calling", fn.__name__)
        result = fn(*args, **kwargs)
        print("done:", result)
        return result
    return wrapper

@log_calls
def add(a, b):
    return a + b

add(2, 3)`,
          expectedOutput: "calling add\ndone: 5",
        },
        {
          title: "functools.wraps keeps the name",
          code: String.raw`import functools

def plain(fn):
    def wrapper(*args, **kwargs):
        return fn(*args, **kwargs)
    return wrapper

def wrapped(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        return fn(*args, **kwargs)
    return wrapper

@plain
def first():
    pass

@wrapped
def second():
    pass

print(first.__name__)
print(second.__name__)`,
          expectedOutput: "wrapper\nsecond",
        },
      ],
    },
    {
      heading: "Retry, done properly",
      text: `LLM calls fail. Rate limits, timeouts, transient 500s. A retry decorator turns "call it again" into a policy with four knobs:

- **max_attempts** — how many tries in total, including the first.
- **base_delay and backoff** — the wait grows: 0.1s, 0.2s, 0.4s. Exponential backoff is what keeps a struggling service from being hammered by every client at once.
- **jitter** — a small random addition to each delay, so a thousand clients that failed together do not all retry at the same instant.
- **exceptions** — which errors are worth retrying. A rate limit is; a bad API key is not. Retrying an error that will never succeed is just a slower failure.

Two details matter. First, \`functools.wraps\` copies the original function's name and docstring onto the wrapper — without it, every decorated function reports its name as "wrapper" in logs and tracebacks. Second, the decorator must take its timing functions as parameters (here \`sleep_fn\` and \`rand_fn\`), or the delays cannot be tested without actually waiting.`,
      examples: [
        {
          title: "Backoff grows the wait",
          code: String.raw`base_delay = 0.1
delays = [round(base_delay * (2 ** i), 2) for i in range(3)]
print(delays)`,
          expectedOutput: "[0.1, 0.2, 0.4]",
        },
        {
          title: "A flaky call that succeeds on try 3",
          code: String.raw`import functools

def retry(max_attempts):
    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            tries = 0
            while True:
                tries += 1
                try:
                    return fn(*args, **kwargs)
                except ValueError:
                    if tries >= max_attempts:
                        raise
        return wrapper
    return decorator

calls = {"n": 0}

@retry(max_attempts=3)
def flaky():
    calls["n"] += 1
    if calls["n"] < 3:
        raise ValueError("rate limited")
    return "ok"

print(flaky())
print("tries:", calls["n"])`,
          expectedOutput: "ok\ntries: 3",
        },
      ],
    },
    {
      heading: "The failure mode to remember",
      text: `The most common retry bug is the silent one: the final failure is caught and the function returns \`None\` instead of raising. The caller then treats "no result" as a result, and the real error — the rate limit, the timeout — never reaches the logs. A retry that gives up must raise, always.

> Why it matters in production: every LLM call you make at work goes through a retry policy like this one. The difference between a resilient client and a flaky one is rarely the model — it is the backoff, the jitter, and the decision about which errors deserve a second try.`,
      examples: [
        {
          title: "Swallowing the error hides it",
          code: String.raw`def retry_swallow(fn):
    try:
        return fn()
    except ValueError:
        return None

def retry_raise(fn):
    return fn()

def boom():
    raise ValueError("rate limited")

print("swallow gives:", retry_swallow(boom))
try:
    retry_raise(boom)
except ValueError as e:
    print("raise gives:", e)`,
          expectedOutput: "swallow gives: None\nraise gives: rate limited",
        },
      ],
    },
  ],
  challenge: {
    title: "Retry decorator with backoff and jitter",
    prompt: `Implement \`retry\` as a decorator factory. Delays grow exponentially from \`base_delay\` by \`backoff\`, plus a random jitter up to \`jitter\`. Only the listed \`exceptions\` are retried; anything else raises immediately. The final failure must raise — never return None. \`sleep_fn\` and \`rand_fn\` are injectable so the timing can be tested.`,
    starter: String.raw`import functools
import random
import time


def retry(max_attempts=3, base_delay=0.1, backoff=2.0, jitter=0.1,
          exceptions=(Exception,), sleep_fn=time.sleep,
          rand_fn=random.uniform):
    """Decorator factory. Retries fn up to max_attempts times.
    Delays: base_delay, then multiplied by backoff each time,
    plus rand_fn(0, jitter). Only exceptions are retried.
    Preserves the wrapped function's name."""
    raise NotImplementedError("retry is not implemented yet")
`,
    solution: String.raw`import functools
import random
import time


def retry(max_attempts=3, base_delay=0.1, backoff=2.0, jitter=0.1,
          exceptions=(Exception,), sleep_fn=time.sleep,
          rand_fn=random.uniform):
    """Decorator factory. Retries fn up to max_attempts times.
    Delays: base_delay, then multiplied by backoff each time,
    plus rand_fn(0, jitter). Only exceptions are retried.
    Preserves the wrapped function's name."""

    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            delay = base_delay
            for attempt in range(max_attempts):
                try:
                    return fn(*args, **kwargs)
                except exceptions as e:
                    if attempt == max_attempts - 1:
                        raise
                    sleep_fn(delay + rand_fn(0, jitter))
                    delay *= backoff
            # Unreachable: the loop either returns or raises.
            raise AssertionError("unreachable")

        return wrapper

    return decorator
`,
    tests: String.raw`def test_succeeds_after_failures():
    calls = {"n": 0}

    @retry(max_attempts=3, sleep_fn=lambda s: None, rand_fn=lambda a, b: 0)
    def flaky():
        calls["n"] += 1
        if calls["n"] < 3:
            raise RuntimeError("boom")
        return "ok"

    assert flaky() == "ok"
    assert calls["n"] == 3


def test_raises_after_max_attempts():
    calls = {"n": 0}

    @retry(max_attempts=3, sleep_fn=lambda s: None, rand_fn=lambda a, b: 0)
    def always_fails():
        calls["n"] += 1
        raise RuntimeError("boom")

    try:
        always_fails()
    except RuntimeError:
        pass
    else:
        raise AssertionError("should have raised after max_attempts")
    assert calls["n"] == 3, f"called {calls['n']} times, expected 3"


def test_backoff_delays():
    slept = []

    @retry(max_attempts=3, base_delay=0.1, backoff=2.0, jitter=0,
           sleep_fn=slept.append, rand_fn=lambda a, b: 0)
    def always_fails():
        raise RuntimeError("boom")

    try:
        always_fails()
    except RuntimeError:
        pass
    assert slept == [0.1, 0.2], f"got {slept}"


def test_only_listed_exceptions_retry():
    calls = {"n": 0}

    @retry(max_attempts=3, exceptions=(KeyError,),
           sleep_fn=lambda s: None, rand_fn=lambda a, b: 0)
    def wrong_error():
        calls["n"] += 1
        raise ValueError("not retryable")

    try:
        wrong_error()
    except ValueError:
        pass
    assert calls["n"] == 1, f"called {calls['n']} times, expected 1"


def test_preserves_name():
    @retry(sleep_fn=lambda s: None, rand_fn=lambda a, b: 0)
    def my_function():
        """Docstring."""
        return 1

    assert my_function.__name__ == "my_function"
    assert my_function.__doc__ == "Docstring."


def _run_tests():
    tests = [
        ("succeeds after failures", test_succeeds_after_failures),
        ("raises after max attempts", test_raises_after_max_attempts),
        ("backoff delays grow", test_backoff_delays),
        ("only listed exceptions retry", test_only_listed_exceptions_retry),
        ("preserves the wrapped name", test_preserves_name),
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
      "The decorator is three layers: retry(...) returns decorator, decorator(fn) returns wrapper, wrapper calls fn in a loop.",
      "Track the delay in a variable: sleep for it, then multiply it by backoff before the next try.",
      "Minimal fix: loop max_attempts times; on the listed exceptions, raise on the last attempt and sleep(delay + rand_fn(0, jitter)) otherwise; wrap the inner function with functools.wraps.",
    ],
  },
  bugHunt: {
    title: "The retry that swallowed the error",
    prompt: `An LLM client keeps returning empty results instead of errors, and the failures never reach the logs. The retry decorator below is the suspect. Find the bug and fix it.`,
    starter: String.raw`import functools
import random
import time


def retry(max_attempts=3, base_delay=0.1, backoff=2.0, jitter=0.1,
          exceptions=(Exception,), sleep_fn=time.sleep,
          rand_fn=random.uniform):
    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            delay = base_delay
            for attempt in range(max_attempts):
                try:
                    return fn(*args, **kwargs)
                except exceptions:
                    if attempt == max_attempts - 1:
                        return None
                    sleep_fn(delay + rand_fn(0, jitter))
                    delay *= backoff
            return None

        return wrapper

    return decorator
`,
    solution: String.raw`import functools
import random
import time


def retry(max_attempts=3, base_delay=0.1, backoff=2.0, jitter=0.1,
          exceptions=(Exception,), sleep_fn=time.sleep,
          rand_fn=random.uniform):
    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            delay = base_delay
            for attempt in range(max_attempts):
                try:
                    return fn(*args, **kwargs)
                except exceptions:
                    if attempt == max_attempts - 1:
                        raise
                    sleep_fn(delay + rand_fn(0, jitter))
                    delay *= backoff
            raise AssertionError("unreachable")

        return wrapper

    return decorator
`,
    tests: String.raw`def test_final_failure_raises():
    @retry(max_attempts=3, sleep_fn=lambda s: None, rand_fn=lambda a, b: 0)
    def always_fails():
        raise RuntimeError("boom")

    try:
        result = always_fails()
    except RuntimeError:
        return
    raise AssertionError(f"should have raised, got {result!r}")


def test_success_still_works():
    calls = {"n": 0}

    @retry(max_attempts=3, sleep_fn=lambda s: None, rand_fn=lambda a, b: 0)
    def flaky():
        calls["n"] += 1
        if calls["n"] < 2:
            raise RuntimeError("boom")
        return "ok"

    assert flaky() == "ok"


def _run_tests():
    tests = [
        ("final failure raises", test_final_failure_raises),
        ("success still works", test_success_still_works),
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
      "The client returns empty results instead of errors. What does the decorator return when every attempt fails?",
      "return None on the last attempt turns a failure into a result. The caller cannot tell them apart.",
      "Minimal fix: raise on the last attempt instead of returning None.",
    ],
  },
  quiz: [
    {
      question: "What is the purpose of jitter in a retry delay?",
      options: [
        "To make retries faster",
        "To spread out retries so many clients that failed together do not all retry at the same instant",
        "To randomise which exception gets retried",
        "To reduce the number of attempts",
      ],
      answer: 1,
      explain:
        "Without jitter, every client that hit the same outage retries on the same schedule and hammers the recovering service together.",
    },
    {
      question: "Why must a retry decorator re-raise on the final failure?",
      options: [
        "Because the caller needs to know the call failed — returning None turns a failure into a silent empty result",
        "Because Python requires it",
        "Because the delay would otherwise be wasted",
        "Because the function must always return something",
      ],
      answer: 0,
      explain:
        "A swallowed error never reaches the logs. The caller treats 'no result' as a result, and the real failure disappears.",
    },
    {
      question: "Which error should a retry policy NOT retry?",
      options: [
        "A rate limit (429)",
        "A transient timeout",
        "A bad API key (401)",
        "A temporary 500 from the provider",
      ],
      answer: 2,
      explain:
        "A bad key will fail the same way every time. Retrying it is just a slower failure — retry only errors that can succeed on a later attempt.",
    },
    {
      question: "What does functools.wraps do in a decorator?",
      options: [
        "It makes the function run faster",
        "It copies the original function's name and docstring onto the wrapper",
        "It adds retry behaviour automatically",
        "It prevents the function from raising",
      ],
      answer: 1,
      explain:
        "Without wraps, every decorated function reports its name as 'wrapper' in logs, tracebacks and debuggers.",
    },
    {
      question:
        "Your service recovers from an outage, then immediately falls over again under a wave of retries. What is missing?",
      options: [
        "More attempts",
        "Exponential backoff with jitter",
        "A longer timeout",
        "A bigger rate limit",
      ],
      answer: 1,
      explain:
        "Fixed, synchronised retries create a thundering herd. Backoff spreads the load and jitter desynchronises the clients.",
    },
  ],
};
