import type { DayContent } from "./types";

/**
 * Day 53 — Async agents and concurrency.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day53: DayContent = {
  day: 53,
  phase: 3,
  kind: "content",
  title: "Async agents and concurrency",
  concept: "Parallel tool calls with timeout handling",
  minutes: 80,
  sections: [
    {
      heading: "Agents wait on tools, not on each other",
      text: `An agent that calls three tools one after another waits for each in turn: search takes 2 seconds, fetch takes 2 seconds, compute takes 1 second — 5 seconds total. The calls do not depend on each other, so the agent should run them in parallel and wait once: about 2 seconds total.

Python's \`asyncio\` is the tool for this. Each tool call becomes a coroutine — a function that can pause while it waits — and \`asyncio.gather\` runs them together and returns the results **in the order the calls were started**, not the order they finished. That ordering guarantee is what makes parallel results usable: result 0 belongs to call 0, always.

The agent loop itself stays sequential — think, act, observe — but a single step can fan out to several independent tool calls at once. That is the concurrency pattern for agents: sequential reasoning, parallel tools.`,
      examples: [
        {
          title: "gather runs tools in parallel, results in order",
          code: String.raw`import asyncio


async def search(query):
    await asyncio.sleep(0.01)
    return "results for " + query


async def fetch(url):
    await asyncio.sleep(0.01)
    return "page: " + url


async def main():
    results = await asyncio.gather(search("Paris"), fetch("example.com/paris"))
    print(results)


asyncio.run(main())`,
          expectedOutput: "['results for Paris', 'page: example.com/paris']",
        },
        {
          title: "A slow call does not reorder the results",
          code: String.raw`import asyncio


async def slow():
    await asyncio.sleep(0.03)
    return "slow done"


async def fast():
    await asyncio.sleep(0.01)
    return "fast done"


async def main():
    results = await asyncio.gather(slow(), fast())
    print(results)


asyncio.run(main())`,
          expectedOutput: "['slow done', 'fast done']",
        },
      ],
    },
    {
      heading: "Timeouts: one slow tool must not stall the run",
      text: `Parallel calls need a timeout each. Without one, a single hung tool — a search API that never answers — stalls the whole step, and the agent sits there until the user gives up. \`asyncio.wait_for\` wraps a call with a deadline: past the deadline it raises \`TimeoutError\`, and your code records a timeout for that call instead of a result.

The key decision is per-call, not per-batch. If one call of three times out, the other two results are still good — the agent can answer from partial results, retry just the failed call, or tell the user which source was unavailable. A timeout that kills the whole batch throws away good work.

Record timeouts as data, not exceptions: \`{"label": "search", "error": "timeout"}\` sits in the results list next to the successes, in the same order, so the code that merges results never has to guess which call failed.`,
      examples: [
        {
          title: "wait_for turns a slow call into a timeout",
          code: String.raw`import asyncio


async def slow_tool():
    await asyncio.sleep(0.1)
    return "too late"


async def main():
    try:
        result = await asyncio.wait_for(slow_tool(), timeout=0.02)
        print(result)
    except asyncio.TimeoutError:
        print("timeout: slow_tool did not answer in time")


asyncio.run(main())`,
          expectedOutput: "timeout: slow_tool did not answer in time",
        },
      ],
    },
    {
      heading: "Why it matters in production",
      text: `Concurrency is where agent latency is won or lost. A research agent that searches, fetches and summarises in parallel answers in the time of its slowest tool, not the sum of all three. Users feel that difference on every single run.

But parallel calls multiply the failure modes: results that arrive out of order, a timeout in the middle of a batch, a tool that fails while the others succeed. The discipline is three rules: gather for order, wait_for for deadlines, and record every outcome — result or timeout — in the same ordered list.

> Why it matters in production: an agent that calls tools one at a time is leaving latency on the table, and an agent that parallelises without timeouts is one hung API away from a frozen run. Parallel with deadlines is the production default.`,
      examples: [
        {
          title: "Three calls, one deadline each, results in order",
          code: String.raw`import asyncio


async def call(label, delay):
    await asyncio.sleep(delay)
    return label + " ok"


async def main():
    jobs = [call("search", 0.02), call("fetch", 0.01), call("compute", 0.01)]
    results = await asyncio.gather(*jobs)
    print(results)


asyncio.run(main())`,
          expectedOutput: "['search ok', 'fetch ok', 'compute ok']",
        },
      ],
    },
  ],
  challenge: {
    title: "Run parallel tool calls with timeout handling",
    prompt: `Implement \`fetch_all\` below. It takes a list of jobs — (label, delay, value) triples standing in for tool calls — and a per-call \`timeout\` in seconds. Run all jobs in parallel with \`asyncio.gather\`, wrap each in \`asyncio.wait_for\`, and return a list of dicts in input order: {"label": ..., "result": ...} on success, {"label": ..., "error": "timeout"} when a call exceeds its deadline. A timeout in one job must not affect the others.`,
    starter: String.raw`import asyncio


async def fetch_all(jobs, timeout=0.05):
    """Run jobs in parallel with a per-call timeout.

    jobs: list of (label, delay, value). Each job sleeps delay seconds
    then produces value. Returns a list of dicts in input order:
    {"label": ..., "result": ...} or {"label": ..., "error": "timeout"}.
    """
    raise NotImplementedError("fetch_all is not implemented yet")
`,
    solution: String.raw`import asyncio


async def _run_one(label, delay, value, timeout):
    try:
        await asyncio.wait_for(asyncio.sleep(delay), timeout=timeout)
        return {"label": label, "result": value}
    except asyncio.TimeoutError:
        return {"label": label, "error": "timeout"}


async def fetch_all(jobs, timeout=0.05):
    """Run jobs in parallel with a per-call timeout.

    jobs: list of (label, delay, value). Each job sleeps delay seconds
    then produces value. Returns a list of dicts in input order:
    {"label": ..., "result": ...} or {"label": ..., "error": "timeout"}.
    """
    return await asyncio.gather(
        *[_run_one(label, delay, value, timeout) for label, delay, value in jobs]
    )
`,
    tests: String.raw`def test_results_keep_input_order():
    jobs = [("slow", 0.03, "S"), ("fast", 0.01, "F"), ("mid", 0.02, "M")]
    results = asyncio.run(fetch_all(jobs, timeout=0.05))
    assert [r["label"] for r in results] == ["slow", "fast", "mid"]
    assert [r["result"] for r in results] == ["S", "F", "M"]


def test_timeout_recorded_not_raised():
    jobs = [("ok", 0.01, "done"), ("hung", 0.1, "never")]
    results = asyncio.run(fetch_all(jobs, timeout=0.02))
    assert results[0] == {"label": "ok", "result": "done"}
    assert results[1] == {"label": "hung", "error": "timeout"}


def test_all_succeed():
    jobs = [("a", 0.01, 1), ("b", 0.01, 2), ("c", 0.01, 3)]
    results = asyncio.run(fetch_all(jobs, timeout=0.05))
    assert results == [
        {"label": "a", "result": 1},
        {"label": "b", "result": 2},
        {"label": "c", "result": 3},
    ]


def test_empty_jobs():
    assert asyncio.run(fetch_all([], timeout=0.05)) == []


def test_timeout_does_not_block_others():
    jobs = [("hung", 0.1, "never"), ("ok1", 0.01, 1), ("ok2", 0.01, 2)]
    results = asyncio.run(fetch_all(jobs, timeout=0.02))
    assert results[1] == {"label": "ok1", "result": 1}
    assert results[2] == {"label": "ok2", "result": 2}


def _run_tests():
    tests = [
        ("results keep input order", test_results_keep_input_order),
        ("timeout recorded, not raised", test_timeout_recorded_not_raised),
        ("all jobs succeed", test_all_succeed),
        ("empty job list", test_empty_jobs),
        ("timeout does not block others", test_timeout_does_not_block_others),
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
      "Wrap each job in a helper coroutine: wait_for(sleep(delay), timeout), return the result dict, and catch TimeoutError to return the timeout dict.",
      "asyncio.gather returns results in the order the coroutines were passed — that is the ordering guarantee you need.",
      "Minimal fix: gather over one helper per job; the helper awaits wait_for(asyncio.sleep(delay), timeout) and returns {'label': label, 'result': value} or {'label': label, 'error': 'timeout'}.",
    ],
  },
  bugHunt: {
    title: "The results that came back in the wrong order",
    prompt: `This parallel runner works — every result arrives — but the results no longer line up with the calls that produced them. The slow search result is filed under the fast fetch, and the agent answers with the wrong source. The tests below pin down the behaviour. Only the result collection in \`fetch_all\` is wrong; the per-job timeout logic is fine.`,
    starter: String.raw`import asyncio


async def _run_one(label, delay, value, timeout):
    try:
        await asyncio.wait_for(asyncio.sleep(delay), timeout=timeout)
        return {"label": label, "result": value}
    except asyncio.TimeoutError:
        return {"label": label, "error": "timeout"}


async def fetch_all(jobs, timeout=0.05):
    results = []
    coros = [_run_one(label, delay, value, timeout) for label, delay, value in jobs]
    for coro in asyncio.as_completed(coros):
        results.append(await coro)
    return results
`,
    solution: String.raw`import asyncio


async def _run_one(label, delay, value, timeout):
    try:
        await asyncio.wait_for(asyncio.sleep(delay), timeout=timeout)
        return {"label": label, "result": value}
    except asyncio.TimeoutError:
        return {"label": label, "error": "timeout"}


async def fetch_all(jobs, timeout=0.05):
    return await asyncio.gather(
        *[_run_one(label, delay, value, timeout) for label, delay, value in jobs]
    )
`,
    tests: String.raw`def test_results_keep_input_order():
    jobs = [("slow", 0.03, "S"), ("fast", 0.01, "F"), ("mid", 0.02, "M")]
    results = asyncio.run(fetch_all(jobs, timeout=0.05))
    assert [r["label"] for r in results] == ["slow", "fast", "mid"]
    assert [r["result"] for r in results] == ["S", "F", "M"]


def test_timeout_still_recorded():
    jobs = [("ok", 0.01, "done"), ("hung", 0.1, "never")]
    results = asyncio.run(fetch_all(jobs, timeout=0.02))
    by_label = {r["label"]: r for r in results}
    assert by_label["ok"] == {"label": "ok", "result": "done"}
    assert by_label["hung"] == {"label": "hung", "error": "timeout"}


def test_single_job_unaffected():
    results = asyncio.run(fetch_all([("only", 0.01, 1)], timeout=0.05))
    assert results == [{"label": "only", "result": 1}]


def _run_tests():
    tests = [
        ("results keep input order", test_results_keep_input_order),
        ("timeout still recorded", test_timeout_still_recorded),
        ("single job unaffected", test_single_job_unaffected),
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
      "The results are all present but in completion order — the fast job first. Which collection call returns results in completion order instead of input order?",
      "The bug is asyncio.as_completed: it yields each coroutine as it finishes, so the results list is ordered by speed, not by the input list.",
      "Minimal fix: replace the as_completed loop with asyncio.gather, which returns results in the order the coroutines were passed.",
    ],
  },
  quiz: [
    {
      question: "What ordering guarantee does asyncio.gather give?",
      options: [
        "Results arrive in the order the calls finished",
        "Results arrive in the order the calls were started",
        "Results arrive sorted by value",
        "Results arrive in random order",
      ],
      answer: 1,
      explain: "gather returns results in the order the coroutines were passed, whatever order they finished in.",
    },
    {
      question: "Why wrap each parallel tool call in asyncio.wait_for?",
      options: [
        "To make the calls run faster",
        "So one hung tool becomes a recorded timeout instead of stalling the whole step",
        "To limit how many calls run at once",
        "To sort the results",
      ],
      answer: 1,
      explain: "wait_for puts a deadline on each call; past it, the call is recorded as a timeout and the rest of the batch continues.",
    },
    {
      question: "Three independent tool calls take 2s, 2s and 1s. How long does the parallel step take?",
      options: [
        "5 seconds — the sum",
        "About 2 seconds — the slowest call",
        "1 second — the fastest call",
        "0 seconds — they run instantly",
      ],
      answer: 1,
      explain: "In parallel, the step takes as long as its slowest call, not the sum of all three.",
    },
    {
      question: "A timeout in one call of a batch should be handled how?",
      options: [
        "Cancel the whole batch and throw the good results away",
        "Record it as a timeout for that call and keep the other results",
        "Retry the whole batch from the start",
        "Ignore it and pretend the call succeeded",
      ],
      answer: 1,
      explain: "Timeouts are per-call data. The other results are still good — record the timeout and move on.",
    },
    {
      question: "Parallel results come back ordered by speed instead of by input order. What is the bug?",
      options: [
        "The timeouts are too short",
        "The results were collected with as_completed instead of gather",
        "The jobs were started in the wrong order",
        "asyncio.sleep is unreliable",
      ],
      answer: 1,
      explain: "as_completed yields results in completion order; gather preserves input order.",
    },
  ],
};
