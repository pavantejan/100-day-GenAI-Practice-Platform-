import type { DayContent } from "./types";

/** Day 34 — Streaming responses and UX. Verified with scripts/verify-content.mjs. */
export const day34: DayContent = {
  day: 34,
  phase: 2,
  kind: "content",
  title: "Streaming responses and UX",
  concept: "SSE streaming endpoint for RAG answers",
  minutes: 80,
  sections: [
    {
      heading: "Users read the first word before the last is written",
      text: `A RAG answer that arrives all at once after ten seconds feels broken. A RAG answer that starts streaming in half a second feels fast, even if the total time is the same. Streaming is a user-experience feature with a protocol behind it: Server-Sent Events (SSE).

SSE is simple: the server sends lines shaped \`data: <payload>\` followed by a blank line, over a long-lived HTTP response. The client reads each event as it arrives and appends the text to the page. No websockets, no polling, no special client library — just a text stream with a shape.

The generator pattern in Python fits SSE perfectly: a function that yields chunks of the answer one at a time is already a stream. The endpoint's job is to wrap each yielded chunk in the SSE shape and flush it.`,
      examples: [
        {
          title: "SSE is lines with a shape",
          code: String.raw`chunk = "Hello"
print("data: " + chunk)
print()
print("each event is a data line plus a blank line")`,
          expectedOutput: "data: Hello\n\neach event is a data line plus a blank line",
        },
        {
          title: "A generator is already a stream",
          code: String.raw`def tokens():
    yield "The "
    yield "refund "
    yield "window."

print("".join(tokens()))`,
          expectedOutput: "The refund window.",
        },
      ],
    },
    {
      heading: "Streaming, backpressure and the done event",
      text: `Three details make streaming robust. First, the stream ends with an explicit event — usually \`data: [DONE]\` — so the client knows the answer is complete and can stop waiting. Second, the server must flush after every event; a buffered stream that arrives all at once is not streaming. Third, backpressure: if the client is slow, the server should slow down rather than buffer an unbounded queue in memory.

Errors mid-stream need a shape too: send an error event and close the stream, rather than leaving the client hanging on a half-answer. And never stream a citation the model has not finished — a half-written "[1" is worse than a late "[1]".

> Why it matters in production: streaming changes what users tolerate. A 10-second answer that streams feels like 1 second; a 10-second answer that does not feels like a failure. It also changes cost accounting: a user who abandons a stream mid-way still consumed the tokens already sent.`,
      examples: [
        {
          title: "The done event ends the stream",
          code: String.raw`events = ["data: The \n\n", "data: refund\n\n", "data: [DONE]\n\n"]
for event in events:
    print(repr(event))`,
          expectedOutput: "'data: The \\n\\n'\n'data: refund\\n\\n'\n'data: [DONE]\\n\\n'",
        },
        {
          title: "Parse SSE back into text",
          code: String.raw`events = ["data: The ", "data: refund"]
text = "".join(e.replace("data: ", "") for e in events)
print(text)`,
          expectedOutput: "The refund",
        },
      ],
    },
    {
      heading: "What streaming does not fix",
      text: `Streaming does not make generation faster — it makes waiting feel shorter. The first token still depends on retrieval, reranking and the model's time-to-first-token, so the biggest streaming win is often upstream: faster retrieval, a smaller rerank set, a model with lower latency to first token.

Test streaming with a slow client, not just a fast one. A client that cannot keep up will buffer, and the buffer is where memory grows.`,
      examples: [
        {
          title: "Time to first token matters most",
          code: String.raw`retrieval_ms = 300
first_token_ms = 500
print("user waits", retrieval_ms + first_token_ms, "ms before the first word")`,
          expectedOutput: "user waits 800 ms before the first word",
        },
      ],
    },
  ],
  challenge: {
    title: "SSE streaming endpoint for RAG answers",
    prompt: `Implement \`stream_answer\`, \`parse_sse\` and \`collect_answer\`. \`stream_answer(answer, chunk_words=3)\` is a generator yielding SSE events: it splits the answer into groups of chunk_words words and yields "data: <group>\\n\\n" per group, then "data: [DONE]\\n\\n". \`parse_sse(events)\` joins the payloads of "data: " lines, skipping the [DONE] event, and returns the joined text. \`collect_answer(answer, chunk_words=3)\` streams then parses, returning the reconstructed answer.`,
    starter: String.raw`def stream_answer(answer, chunk_words=3):
    """Generator yielding SSE events for the answer, grouped by
    chunk_words words, then a [DONE] event."""
    raise NotImplementedError("stream_answer is not implemented yet")


def parse_sse(events):
    """Join the payloads of 'data: ' lines, skipping [DONE]."""
    raise NotImplementedError("parse_sse is not implemented yet")


def collect_answer(answer, chunk_words=3):
    """Stream the answer and parse it back. Returns the answer
    text reconstructed from the events."""
    raise NotImplementedError("collect_answer is not implemented yet")
`,
    solution: String.raw`def stream_answer(answer, chunk_words=3):
    """Generator yielding SSE events for the answer, grouped by
    chunk_words words, then a [DONE] event."""
    words = answer.split()
    for i in range(0, len(words), chunk_words):
        group = " ".join(words[i:i + chunk_words])
        yield "data: " + group + "\n\n"
    yield "data: [DONE]\n\n"


def parse_sse(events):
    """Join the payloads of 'data: ' lines, skipping [DONE]."""
    parts = []
    for event in events:
        for line in event.split("\n"):
            if line.startswith("data: "):
                payload = line[len("data: "):]
                if payload == "[DONE]":
                    continue
                parts.append(payload)
    return " ".join(parts)


def collect_answer(answer, chunk_words=3):
    """Stream the answer and parse it back. Returns the answer
    text reconstructed from the events."""
    return parse_sse(list(stream_answer(answer, chunk_words)))
`,
    tests: String.raw`def test_stream_shape():
    events = list(stream_answer("one two three four five", chunk_words=2))
    assert events[0] == "data: one two\n\n"
    assert events[1] == "data: three four\n\n"
    assert events[2] == "data: five\n\n"
    assert events[3] == "data: [DONE]\n\n"


def test_parse_skips_done():
    events = ["data: hello\n\n", "data: world\n\n", "data: [DONE]\n\n"]
    assert parse_sse(events) == "hello world"


def test_collect_round_trips():
    answer = "The refund window is thirty days from delivery."
    assert collect_answer(answer, chunk_words=3) == answer
    assert collect_answer("", chunk_words=3) == ""


def test_is_a_generator():
    import types
    assert isinstance(stream_answer("hello world"), types.GeneratorType)

def _run_tests():
    tests = [
        ("stream event shape", test_stream_shape),
        ("parse skips DONE", test_parse_skips_done),
        ("collect round-trips", test_collect_round_trips),
        ("stream is a generator", test_is_a_generator),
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
      "Split the answer into words, group them by chunk_words, and yield 'data: ' + group + a blank line for each group.",
      "parse_sse strips the 'data: ' prefix from each line and skips the [DONE] payload.",
      "Minimal fix: collect_answer lists the generator's events and parses them back \u2014 the round trip must equal the original answer.",
    ],
  },
  bugHunt: {
    title: "The stream the client never sees",
    prompt: `The RAG answer streams on the server but the client receives nothing until the whole answer is done — then everything at once. The streaming function below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def stream_answer(answer, chunk_words=3):
    words = answer.split()
    events = []
    for i in range(0, len(words), chunk_words):
        group = " ".join(words[i:i + chunk_words])
        events.append("data: " + group)
    events.append("data: [DONE]")
    return events
`,
    solution: String.raw`def stream_answer(answer, chunk_words=3):
    words = answer.split()
    for i in range(0, len(words), chunk_words):
        group = " ".join(words[i:i + chunk_words])
        yield "data: " + group + "\n\n"
    yield "data: [DONE]\n\n"
`,
    tests: String.raw`def test_events_end_with_blank_line():
    events = list(stream_answer("one two three", chunk_words=1))
    assert all(e.endswith("\n\n") for e in events)


def test_is_a_generator():
    import types
    assert isinstance(stream_answer("hello world"), types.GeneratorType)


def test_done_event_present():
    events = list(stream_answer("hello world", chunk_words=2))
    assert events[-1] == "data: [DONE]\n\n"

def _run_tests():
    tests = [
        ("events end with a blank line", test_events_end_with_blank_line),
        ("stream is a generator", test_is_a_generator),
        ("DONE event is present", test_done_event_present),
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
      "SSE events are separated by a blank line. What does an event without one look like to the client?",
      "The function also returns a finished list instead of yielding \u2014 nothing can arrive before the whole answer is built.",
      "Minimal fix: yield each event as 'data: ' + group + blank line, and yield the [DONE] event the same way.",
    ],
  },
  quiz: [
    {
      question: "What shape does an SSE event have?",
      options: [
        "A JSON object",
        "A 'data: <payload>' line followed by a blank line",
        "An XML tag",
        "A websocket frame",
      ],
      answer: 1,
      explain: "That blank line is the event boundary; without it the client cannot tell events apart.",
    },
    {
      question: "What ends an SSE stream?",
      options: [
        "Closing the connection silently",
        "An explicit event such as 'data: [DONE]'",
        "A timeout",
        "The last word",
      ],
      answer: 1,
      explain: "The client needs to know the answer is complete and can stop waiting.",
    },
    {
      question: "Why does streaming feel fast even when total time is unchanged?",
      options: [
        "It is actually faster",
        "The user reads the first word in half a second instead of waiting ten seconds for the whole answer",
        "It uses less bandwidth",
        "It skips retrieval",
      ],
      answer: 1,
      explain: "Streaming shortens time-to-first-token, which is what the user feels.",
    },
    {
      question: "A stream that arrives all at once is probably\u2026",
      options: [
        "Too fast",
        "Buffered \u2014 the server did not flush after each event, or built a list instead of yielding",
        "Too slow",
        "Missing the DONE event",
      ],
      answer: 1,
      explain: "A generator that yields per chunk, flushed per event, is what makes streaming real.",
    },
    {
      question: "What does streaming NOT fix?",
      options: [
        "Perceived latency",
        "Total generation time \u2014 the first token still depends on retrieval and model latency",
        "User impatience",
        "Long answers",
      ],
      answer: 1,
      explain: "Streaming makes waiting feel shorter; faster retrieval and lower first-token latency make it actually shorter.",
    },
  ],
};
