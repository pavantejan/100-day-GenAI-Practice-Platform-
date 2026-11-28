import type { DayContent } from "./types";

/**
 * Day 9 — Python: async and concurrency.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day09: DayContent = {
  day: 9,
  phase: 1,
  kind: "content",
  title: "Python: async and concurrency",
  concept: "Semaphore-limited parallel fetching",
  minutes: 80,
  sections: [
    {
      heading: "One call at a time is slow",
      text: `An LLM application rarely makes one call. It makes many: ten documents to embed, five prompts to evaluate, a batch of user requests to serve. Run them one at a time and you wait for each round trip in turn; run them all at once and you hit the provider's rate limit. The answer is bounded concurrency: many in flight, but never more than a fixed number.

\`asyncio\` is Python's way of writing code that waits without blocking. An \`async def\` function returns a coroutine; \`await\` pauses it until the thing it waited for is ready, and other work runs in the meantime.`,
      examples: [
        {
          title: "Await one call",
          code: String.raw`import asyncio

async def fetch(key):
    await asyncio.sleep(0)
    return f"result for {key}"

print(asyncio.run(fetch("a")))`,
          expectedOutput: "result for a",
        },
        {
          title: "Await inside a loop",
          code: String.raw`import asyncio

async def fetch(key):
    await asyncio.sleep(0.01)
    return key.upper()

async def main():
    results = []
    for key in ["a", "b", "c"]:
        results.append(await fetch(key))
    return results

print(asyncio.run(main()))`,
          expectedOutput: "['A', 'B', 'C']",
        },
      ],
    },
    {
      heading: "Gather keeps the order",
      text: `\`asyncio.gather\` runs several coroutines together and returns their results in the order the tasks were given, not the order they finished. Order matters: the caller asked for keys in a sequence and expects answers in the same sequence.`,
      examples: [
        {
          title: "Results come back in task order",
          code: String.raw`import asyncio

async def fetch(key, delay):
    await asyncio.sleep(delay)
    return key.upper()

async def main():
    return await asyncio.gather(
        fetch("a", 0.03),
        fetch("b", 0.01),
        fetch("c", 0.02),
    )

print(asyncio.run(main()))`,
          expectedOutput: "['A', 'B', 'C']",
        },
      ],
    },
    {
      heading: "A semaphore sets the bound",
      text: `\`asyncio.Semaphore\` is the bound. Each task acquires the semaphore before calling out and releases it when done, so at most \`limit\` calls are in flight at any moment. The semaphore is what turns "all at once" into "all at once, up to three".

> Why it matters in production: embedding a thousand documents, evaluating a prompt across a test set, or serving a queue of user requests all come down to this shape — gather plus a semaphore. The limit is usually the provider's rate limit, and getting it wrong means either a slow pipeline or a 429 storm.`,
      examples: [
        {
          title: "At most two in flight",
          code: String.raw`import asyncio

async def fetch(sem, key, state):
    async with sem:
        state["in_flight"] += 1
        state["max"] = max(state["max"], state["in_flight"])
        await asyncio.sleep(0.01)
        state["in_flight"] -= 1
        return key.upper()

async def main():
    sem = asyncio.Semaphore(2)
    state = {"in_flight": 0, "max": 0}
    results = await asyncio.gather(*[fetch(sem, k, state) for k in "abcd"])
    return results, state["max"]

results, peak = asyncio.run(main())
print(results)
print("peak in flight:", peak)`,
          expectedOutput: "['A', 'B', 'C', 'D']\npeak in flight: 2",
        },
      ],
    },
  ],
  challenge: {
    title: "Semaphore-limited parallel fetching",
    prompt: `Implement \`fetch_all\` (and the \`asyncio.run\` wrapper \`run_fetch_all\`). Fetch every key with at most \`limit\` calls in flight, and return the results in the order the keys were given. One failing fetch must fail the whole batch.`,
    starter: String.raw`import asyncio


async def fetch_all(keys, fetch, limit=3):
    """Fetch every key with at most limit calls in flight.
    Returns results in the order of keys.
    A failing fetch raises, failing the whole batch."""
    raise NotImplementedError("fetch_all is not implemented yet")


def run_fetch_all(keys, fetch, limit=3):
    """Synchronous wrapper around fetch_all."""
    raise NotImplementedError("run_fetch_all is not implemented yet")
`,
    solution: String.raw`import asyncio


async def _fetch_one(semaphore, fetch, key):
    async with semaphore:
        return await fetch(key)


async def fetch_all(keys, fetch, limit=3):
    """Fetch every key with at most limit calls in flight.
    Returns results in the order of keys.
    A failing fetch raises, failing the whole batch."""
    semaphore = asyncio.Semaphore(limit)
    tasks = [
        asyncio.create_task(_fetch_one(semaphore, fetch, key)) for key in keys
    ]
    return await asyncio.gather(*tasks)


def run_fetch_all(keys, fetch, limit=3):
    """Synchronous wrapper around fetch_all."""
    return asyncio.run(fetch_all(keys, fetch, limit))
`,
    tests: String.raw`import asyncio


def test_results_in_order():
    async def fake_fetch(key):
        await asyncio.sleep(0.01)
        return key.upper()

    assert run_fetch_all(["a", "b", "c"], fake_fetch) == ["A", "B", "C"]


def test_concurrency_is_bounded():
    state = {"current": 0, "max": 0}

    async def fake_fetch(key):
        state["current"] += 1
        state["max"] = max(state["max"], state["current"])
        await asyncio.sleep(0.02)
        state["current"] -= 1
        return key

    run_fetch_all(["a", "b", "c", "d", "e", "f"], fake_fetch, limit=2)
    assert state["max"] == 2, f"max concurrent was {state['max']}, expected 2"


def test_concurrency_actually_happens():
    state = {"current": 0, "max": 0}

    async def fake_fetch(key):
        state["current"] += 1
        state["max"] = max(state["max"], state["current"])
        await asyncio.sleep(0.02)
        state["current"] -= 1
        return key

    run_fetch_all(["a", "b", "c", "d"], fake_fetch, limit=3)
    assert state["max"] > 1, f"fetches ran one at a time (max {state['max']})"


def test_failure_fails_the_batch():
    async def fake_fetch(key):
        if key == "bad":
            raise ValueError("bad key")
        return key

    try:
        run_fetch_all(["a", "bad", "c"], fake_fetch)
    except ValueError:
        pass
    else:
        raise AssertionError("a failing fetch should fail the batch")


def _run_tests():
    tests = [
        ("results in input order", test_results_in_order),
        ("concurrency is bounded by the limit", test_concurrency_is_bounded),
        ("fetches actually run together", test_concurrency_actually_happens),
        ("a failure fails the batch", test_failure_fails_the_batch),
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
      "Create all the tasks first, then gather them — that is what makes the work overlap.",
      "The semaphore wraps the fetch call, not the task creation: async with semaphore around await fetch(key).",
      "Minimal fix: one Semaphore(limit), a task per key that acquires it and awaits fetch, then asyncio.gather(*tasks); the wrapper is asyncio.run(fetch_all(...)).",
    ],
  },
  bugHunt: {
    title: "The batch job that takes ten times too long",
    prompt: `A batch embedding job takes the sum of every call's latency instead of the slowest few. The calls are async, the code looks right — but nothing ever runs in parallel. The bug is in \`fetch_all\`. Find it and fix it.`,
    starter: String.raw`import asyncio


async def fetch_all(keys, fetch, limit=3):
    results = []
    for key in keys:
        results.append(await fetch(key))
    return results


def run_fetch_all(keys, fetch, limit=3):
    return asyncio.run(fetch_all(keys, fetch, limit))
`,
    solution: String.raw`import asyncio


async def _fetch_one(semaphore, fetch, key):
    async with semaphore:
        return await fetch(key)


async def fetch_all(keys, fetch, limit=3):
    semaphore = asyncio.Semaphore(limit)
    tasks = [
        asyncio.create_task(_fetch_one(semaphore, fetch, key)) for key in keys
    ]
    return await asyncio.gather(*tasks)


def run_fetch_all(keys, fetch, limit=3):
    return asyncio.run(fetch_all(keys, fetch, limit))
`,
    tests: String.raw`import asyncio


def test_fetches_run_together():
    state = {"current": 0, "max": 0}

    async def fake_fetch(key):
        state["current"] += 1
        state["max"] = max(state["max"], state["current"])
        await asyncio.sleep(0.02)
        state["current"] -= 1
        return key

    run_fetch_all(["a", "b", "c", "d"], fake_fetch, limit=3)
    assert state["max"] > 1, f"fetches ran one at a time (max {state['max']})"


def test_results_in_order():
    async def fake_fetch(key):
        await asyncio.sleep(0.01)
        return key.upper()

    assert run_fetch_all(["a", "b", "c"], fake_fetch) == ["A", "B", "C"]


def test_concurrency_is_bounded():
    state = {"current": 0, "max": 0}

    async def fake_fetch(key):
        state["current"] += 1
        state["max"] = max(state["max"], state["current"])
        await asyncio.sleep(0.02)
        state["current"] -= 1
        return key

    run_fetch_all(["a", "b", "c", "d", "e", "f"], fake_fetch, limit=2)
    assert state["max"] == 2, f"max concurrent was {state['max']}, expected 2"


def _run_tests():
    tests = [
        ("fetches run together", test_fetches_run_together),
        ("results in input order", test_results_in_order),
        ("concurrency is bounded", test_concurrency_is_bounded),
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
      "The batch takes the sum of the latencies. That means each call waits for the previous one. Where does the waiting happen?",
      "await inside the loop serialises the batch. Concurrency needs the tasks created first.",
      "Minimal fix: create a task per key (each acquiring a Semaphore(limit) around the fetch), then asyncio.gather(*tasks).",
    ],
  },
  quiz: [
    {
      question: "What does asyncio.gather guarantee about the results?",
      options: [
        "They arrive in the order the tasks finished",
        "They arrive in the order the tasks were given",
        "They arrive sorted",
        "They arrive as soon as each finishes",
      ],
      answer: 1,
      explain:
        "gather waits for all tasks and returns results in task order, which is what lets the caller match answers to keys.",
    },
    {
      question: "What is the semaphore for in fetch_all?",
      options: [
        "To make the fetches run faster",
        "To bound how many calls are in flight at once, so the provider's rate limit is respected",
        "To order the results",
        "To retry failed fetches",
      ],
      answer: 1,
      explain:
        "Without the bound, 'all at once' means a thousand concurrent calls and a 429 storm. The semaphore caps the in-flight count.",
    },
    {
      question: "Why does awaiting each fetch inside a for loop run the batch sequentially?",
      options: [
        "Because asyncio is single-threaded",
        "Because each await waits for that call to finish before the loop starts the next one",
        "Because the event loop cannot run two coroutines",
        "Because gather is missing",
      ],
      answer: 1,
      explain:
        "await pauses the loop iteration until the call returns. Concurrency comes from starting all the tasks first, then awaiting them together.",
    },
    {
      question: "Your embedding job takes 100 seconds for 100 documents at 1 second each. What is wrong?",
      options: [
        "The model is too slow",
        "The calls run sequentially — no tasks were created and gathered",
        "The semaphore limit is too high",
        "The documents are too large",
      ],
      answer: 1,
      explain:
        "A hundred 1-second calls that take 100 seconds are serial. With a limit of 10 in flight, the same job takes about 10 seconds.",
    },
    {
      question: "One fetch in a gather raises. What happens to the batch by default?",
      options: [
        "The other results are returned and the error is ignored",
        "gather raises, and the batch fails",
        "The failed fetch is retried automatically",
        "The batch returns partial results",
      ],
      answer: 1,
      explain:
        "By default gather propagates the first exception. If partial results are wanted, return_exceptions=True is the explicit opt-in.",
    },
  ],
};
