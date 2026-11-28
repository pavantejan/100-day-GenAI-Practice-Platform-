import type { DayContent } from "./types";

/**
 * Day 13 — LLM APIs in production (resilient client: timeouts and fallback model).
 * Verified: see scripts/verify-content.mjs.
 */
export const day13: DayContent = {
  day: 13,
  phase: 1,
  kind: "content",
  title: "LLM APIs in production",
  concept: "Resilient client: timeouts and fallback model",
  minutes: 80,
  sections: [
    {
      heading: "Every API call can fail",
      text: `An LLM call in a demo always works. An LLM call in production fails in at least four ways: the request times out, the provider returns a 500, the rate limit fires, or the model returns something unusable. A client that assumes success turns each of those into a crashed request and an angry user.

The first defence is a timeout. Without one, a hung request holds a worker thread, a connection and a user's patience forever — and one slow provider can take down your whole service by exhausting its thread pool. Set a timeout on every call: short enough that a hung call fails fast, long enough that a normal call succeeds. Five seconds for a short completion is a reasonable starting point.

The second defence is to treat failure as data, not as an exception to panic over. Catch the timeout, log it, and decide what to do next — retry, fall back, or fail gracefully with a message the user can act on.`,
      examples: [
        {
          title: "A fake client that fails once, then works",
          code: String.raw`class FakeClient:
    def __init__(self, name, fail_times, response):
        self.name = name
        self.fail_times = fail_times
        self.response = response
        self.calls = 0

    def call(self, prompt):
        self.calls += 1
        if self.calls <= self.fail_times:
            raise TimeoutError("timed out after 5s")
        return self.response

primary = FakeClient("gpt-4.1", 1, "Paris is the capital of France.")
for attempt in range(1, 3):
    try:
        print(primary.call("What is the capital of France?"))
        break
    except TimeoutError:
        print("attempt", attempt, "timed out, retrying")`,
          expectedOutput: "attempt 1 timed out, retrying\nParis is the capital of France.",
        },
      ],
    },
    {
      heading: "Retry, then fall back to a cheaper model",
      text: `A retry fixes transient failures — the provider hiccuped, the network dropped one packet. Retry the same model once or twice, then stop: retrying a genuinely broken model ten times just burns money and time, and hammering a rate-limited API makes the limit worse.

When retries are exhausted, fall back. The fallback is usually a smaller, cheaper model: it answers most questions well enough, and a slightly worse answer beats no answer. The pattern is a list of clients in priority order — primary, then fallback — and the caller walks the list until one succeeds. Every attempt is logged, so the on-call engineer can see that the primary failed 40 times last night and the fallback carried the load.

The caller returns which model answered, not just the answer. Downstream code needs to know: the fallback's answer may need a different confidence label, and the cost report needs the right price row.`,
      examples: [
        {
          title: "Primary fails, fallback answers",
          code: String.raw`class FakeClient:
    def __init__(self, name, fail_times, response):
        self.name = name
        self.fail_times = fail_times
        self.response = response
        self.calls = 0

    def call(self, prompt):
        self.calls += 1
        if self.calls <= self.fail_times:
            raise TimeoutError("timed out after 5s")
        return self.response

primary = FakeClient("gpt-4.1", 5, "never")
fallback = FakeClient("gpt-4.1-mini", 0, "Hello from the fallback.")
for client in [primary, fallback]:
    try:
        print(client.name, "->", client.call("Hi"))
        break
    except TimeoutError:
        print(client.name, "failed, trying next")`,
          expectedOutput: "gpt-4.1 failed, trying next\ngpt-4.1-mini -> Hello from the fallback.",
        },
        {
          title: "A bounded attempt budget",
          code: String.raw`class FakeClient:
    def __init__(self, name, fail_times, response):
        self.name = name
        self.fail_times = fail_times
        self.response = response
        self.calls = 0

    def call(self, prompt):
        self.calls += 1
        if self.calls <= self.fail_times:
            raise TimeoutError("timed out after 5s")
        return self.response

primary = FakeClient("gpt-4.1", 10, "never")
fallback = FakeClient("gpt-4.1-mini", 10, "never")
attempts = 0
for client in [primary, fallback]:
    for _ in range(2):
        attempts += 1
        try:
            print(client.call("Hi"))
        except TimeoutError:
            print("attempt", attempts, "failed on", client.name)
print("total attempts:", attempts)`,
          expectedOutput: "attempt 1 failed on gpt-4.1\nattempt 2 failed on gpt-4.1\nattempt 3 failed on gpt-4.1-mini\nattempt 4 failed on gpt-4.1-mini\ntotal attempts: 4",
        },
      ],
    },
    {
      heading: "Fail gracefully when everything fails",
      text: `Sometimes every model is down. The client must still do something sensible: raise one clear error that says all models failed and why, instead of leaking the last provider's raw exception. The caller — an API endpoint, a queue worker — can then return a 503 with a "try again in a minute" message, or queue the request for later.

Three rules for the whole pattern:

- Bound everything. Retries per model, models in the list, total time. An unbounded retry loop is an outage that never ends.
- Never retry on a bad request. A 400 means your prompt or parameters are wrong; sending the same request again will fail the same way. Retry only timeouts, 500s and rate limits.
- Log every attempt. The log is what turns "the answers were worse last night" into "the primary failed 40 times and the fallback answered 40 queries" — a fact you can act on.

> Why it matters in production: a RAG service that crashes when the LLM provider hiccups is down for every user because of one provider's bad five minutes. A resilient client turns that into a slightly worse answer for a few users, and nobody files a ticket.`,
      examples: [
        {
          title: "One clear error when all models fail",
          code: String.raw`class FakeClient:
    def __init__(self, name, fail_times, response):
        self.name = name
        self.fail_times = fail_times
        self.response = response
        self.calls = 0

    def call(self, prompt):
        self.calls += 1
        if self.calls <= self.fail_times:
            raise TimeoutError("timed out after 5s")
        return self.response

def call_resilient(prompt, clients, max_attempts=2):
    errors = []
    for client in clients:
        for _ in range(max_attempts):
            try:
                return client.name, client.call(prompt)
            except TimeoutError as e:
                errors.append(client.name + ": " + str(e))
    raise RuntimeError("all models failed: " + "; ".join(errors))

try:
    call_resilient("Hi", [FakeClient("gpt-4.1", 5, "never")], max_attempts=2)
except RuntimeError as e:
    print("caught:", e)`,
          expectedOutput: "caught: all models failed: gpt-4.1: timed out after 5s; gpt-4.1: timed out after 5s",
        },
      ],
    },
  ],
  challenge: {
    title: "Resilient client: timeouts and fallback model",
    prompt: `Implement \`call_resilient(prompt, clients, max_attempts=2)\` using the \`FakeClient\` class below. Try each client in order, up to \`max_attempts\` times each. Return a tuple of (model name, response) from the first success. If every attempt on every client raises \`TimeoutError\`, raise \`RuntimeError\` with a message that mentions all models failed.`,
    starter: String.raw`class FakeClient:
    """A stand-in for a real LLM client. call() raises TimeoutError
    for the first fail_times calls, then returns response."""

    def __init__(self, name, fail_times, response):
        self.name = name
        self.fail_times = fail_times
        self.response = response
        self.calls = 0

    def call(self, prompt):
        self.calls += 1
        if self.calls <= self.fail_times:
            raise TimeoutError("timed out after 5s")
        return self.response


def call_resilient(prompt, clients, max_attempts=2):
    """Try each client in order, up to max_attempts times each.
    Return (model name, response) on the first success.
    Raise RuntimeError if every attempt on every client fails."""
    raise NotImplementedError("call_resilient is not implemented yet")
`,
    solution: String.raw`class FakeClient:
    """A stand-in for a real LLM client. call() raises TimeoutError
    for the first fail_times calls, then returns response."""

    def __init__(self, name, fail_times, response):
        self.name = name
        self.fail_times = fail_times
        self.response = response
        self.calls = 0

    def call(self, prompt):
        self.calls += 1
        if self.calls <= self.fail_times:
            raise TimeoutError("timed out after 5s")
        return self.response


def call_resilient(prompt, clients, max_attempts=2):
    """Try each client in order, up to max_attempts times each.
    Return (model name, response) on the first success.
    Raise RuntimeError if every attempt on every client fails."""
    errors = []
    for client in clients:
        for _ in range(max_attempts):
            try:
                return client.name, client.call(prompt)
            except TimeoutError as e:
                errors.append(client.name + ": " + str(e))
    raise RuntimeError("all models failed: " + "; ".join(errors))
`,
    tests: String.raw`def test_primary_first_try():
    primary = FakeClient("gpt-4.1", 0, "A")
    fallback = FakeClient("gpt-4.1-mini", 0, "B")
    assert call_resilient("Hi", [primary, fallback]) == ("gpt-4.1", "A")
    assert primary.calls == 1
    assert fallback.calls == 0


def test_retry_same_model():
    primary = FakeClient("gpt-4.1", 1, "A")
    assert call_resilient("Hi", [primary]) == ("gpt-4.1", "A")
    assert primary.calls == 2


def test_fallback_after_retries():
    primary = FakeClient("gpt-4.1", 10, "A")
    fallback = FakeClient("gpt-4.1-mini", 0, "B")
    assert call_resilient("Hi", [primary, fallback]) == ("gpt-4.1-mini", "B")
    assert primary.calls == 2
    assert fallback.calls == 1


def test_all_fail_raises():
    primary = FakeClient("gpt-4.1", 10, "A")
    fallback = FakeClient("gpt-4.1-mini", 10, "B")
    try:
        call_resilient("Hi", [primary, fallback])
    except RuntimeError as e:
        assert "all models failed" in str(e)
        return
    raise AssertionError("expected RuntimeError when every model fails")


def test_attempts_are_capped():
    primary = FakeClient("gpt-4.1", 10, "A")
    fallback = FakeClient("gpt-4.1-mini", 0, "B")
    call_resilient("Hi", [primary, fallback], max_attempts=3)
    assert primary.calls == 3


def _run_tests():
    tests = [
        ("primary succeeds first try", test_primary_first_try),
        ("retry on the same model", test_retry_same_model),
        ("fallback after retries", test_fallback_after_retries),
        ("all models failing raises", test_all_fail_raises),
        ("attempts are capped per model", test_attempts_are_capped),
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
      "Two nested loops: for each client, try up to max_attempts times — and only move to the next client when this one's attempts run out.",
      "Catch TimeoutError around each call, remember the error, and return (client.name, response) the moment a call succeeds.",
      "Minimal fix: return the (name, response) tuple on success, collect the errors, and raise RuntimeError('all models failed: ...') after every loop finishes.",
    ],
  },
  bugHunt: {
    title: "The fallback that never ran",
    prompt: `This resilient client passed its demo and silently returned nothing whenever the primary model failed — the fallback never ran. The tests below pin down the behaviour. Find the bug and fix it — only the error handling in \`call_resilient\` is wrong.`,
    starter: String.raw`class FakeClient:
    """A stand-in for a real LLM client. call() raises TimeoutError
    for the first fail_times calls, then returns response."""

    def __init__(self, name, fail_times, response):
        self.name = name
        self.fail_times = fail_times
        self.response = response
        self.calls = 0

    def call(self, prompt):
        self.calls += 1
        if self.calls <= self.fail_times:
            raise TimeoutError("timed out after 5s")
        return self.response


def call_resilient(prompt, clients, max_attempts=2):
    for client in clients:
        for _ in range(max_attempts):
            try:
                return client.name, client.call(prompt)
            except TimeoutError:
                return None
    raise RuntimeError("all models failed")
`,
    solution: String.raw`class FakeClient:
    """A stand-in for a real LLM client. call() raises TimeoutError
    for the first fail_times calls, then returns response."""

    def __init__(self, name, fail_times, response):
        self.name = name
        self.fail_times = fail_times
        self.response = response
        self.calls = 0

    def call(self, prompt):
        self.calls += 1
        if self.calls <= self.fail_times:
            raise TimeoutError("timed out after 5s")
        return self.response


def call_resilient(prompt, clients, max_attempts=2):
    errors = []
    for client in clients:
        for _ in range(max_attempts):
            try:
                return client.name, client.call(prompt)
            except TimeoutError as e:
                errors.append(client.name + ": " + str(e))
    raise RuntimeError("all models failed: " + "; ".join(errors))
`,
    tests: String.raw`def test_fallback_runs():
    primary = FakeClient("gpt-4.1", 10, "A")
    fallback = FakeClient("gpt-4.1-mini", 0, "B")
    assert call_resilient("Hi", [primary, fallback]) == ("gpt-4.1-mini", "B")


def test_primary_success():
    primary = FakeClient("gpt-4.1", 0, "A")
    assert call_resilient("Hi", [primary]) == ("gpt-4.1", "A")


def test_all_fail_raises():
    primary = FakeClient("gpt-4.1", 10, "A")
    try:
        call_resilient("Hi", [primary])
    except RuntimeError:
        return
    raise AssertionError("expected RuntimeError when every model fails")


def _run_tests():
    tests = [
        ("fallback runs when primary fails", test_fallback_runs),
        ("primary success still works", test_primary_success),
        ("all models failing raises", test_all_fail_raises),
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
      "Trace it when the primary fails: what does the except block do, and does the loop ever reach the fallback?",
      "Returning None on the first failure swallows the error and ends the whole function — the retry loop and the fallback list never get a chance.",
      "Minimal fix: in the except block, record the error and let the loop continue to the next attempt and the next client; raise RuntimeError only after every attempt is exhausted.",
    ],
  },
  quiz: [
    {
      question: "Why must every LLM call have a timeout?",
      options: [
        "Timeouts make the model answer faster",
        "Without one, a hung request holds a worker, a connection and a user's patience forever",
        "The API refuses calls without a timeout",
        "Timeouts reduce the token cost",
      ],
      answer: 1,
      explain: "A hung call with no timeout blocks a worker indefinitely, and enough hung calls exhaust the pool and take the service down.",
    },
    {
      question: "When should you retry the same model, and when should you fall back?",
      options: [
        "Retry forever on the same model; never fall back",
        "Retry once or twice for transient failures, then fall back to a cheaper model",
        "Fall back immediately; retries are always a waste",
        "Retry only on 400 errors, fall back on timeouts",
      ],
      answer: 1,
      explain: "Retries fix transient hiccups. After one or two, the model is genuinely broken for now, so the fallback answers instead of burning more time and money.",
    },
    {
      question: "Why should the caller return which model answered, not just the answer?",
      options: [
        "The model name is needed to format the answer",
        "Cost reporting needs the right price row, and a fallback answer may deserve a different confidence label",
        "The API requires the model name in the response",
        "It makes the logs shorter",
      ],
      answer: 1,
      explain: "Downstream code prices the call and judges the answer's trustworthiness — both depend on which model actually produced it.",
    },
    {
      question: "Which failure should you NOT retry?",
      options: [
        "A timeout",
        "A 500 from the provider",
        "A rate-limit 429",
        "A 400 bad request — your prompt or parameters are wrong",
      ],
      answer: 3,
      explain: "A 400 means the request itself is wrong. Sending the identical request again fails identically; fix the request instead.",
    },
    {
      question: "What should happen when every model in the list has failed?",
      options: [
        "Return None and let the caller guess",
        "Keep retrying until one works",
        "Raise one clear error saying all models failed, so the caller can return a 503 or queue the request",
        "Return an empty string as the answer",
      ],
      answer: 2,
      explain: "One clear error lets the caller fail gracefully — a 503 with 'try again in a minute' or a queued retry — instead of leaking a raw provider exception or a silent None.",
    },
  ],
};
