import type { DayContent } from "./types";

/**
 * Day 8 — Python: generators and streaming.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day08: DayContent = {
  day: 8,
  phase: 1,
  kind: "content",
  title: "Python: generators and streaming",
  concept: "SSE parsing and streamed text assembly",
  minutes: 80,
  sections: [
    {
      heading: "Answers arrive in pieces",
      text: `An LLM that streams its answer sends a sequence of small events, not one big response. Your code has to consume that sequence as it arrives — show the user the first words while the rest is still generating — and it has to do it without holding the whole answer in memory twice. That is what generators are for: a function that yields one piece at a time, pausing between pieces, resuming when the next piece is asked for.`,
      examples: [
        {
          title: "Yield one piece at a time",
          code: String.raw`def stream_words():
    yield "Hello"
    yield " "
    yield "world"

print("".join(stream_words()))
print(type(stream_words()).__name__)`,
          expectedOutput: "Hello world\ngenerator",
        },
        {
          title: "A generator builds nothing up front",
          code: String.raw`def big():
    n = 0
    while True:
        yield n
        n += 1

g = big()
print([next(g) for _ in range(3)])
print("it never built the whole list")`,
          expectedOutput: "[0, 1, 2]\nit never built the whole list",
        },
      ],
    },
    {
      heading: "Server-Sent Events",
      text: `Streaming APIs usually speak SSE: text lines, one event per group of lines. A line starting with \`data:\` carries payload (usually JSON); a blank line ends the event; lines starting with \`:\` are comments and are ignored. The parser is a small state machine: accumulate \`data:\` lines until a blank line, then yield the parsed event.

Two details are easy to miss. First, a single event's data can span several \`data:\` lines — join them with newlines before parsing. Second, the stream often ends without a trailing blank line, so the last event must be flushed when the input runs out. A parser that forgets the flush silently drops the final chunk of every answer.`,
      examples: [
        {
          title: "Parse two events",
          code: String.raw`import json

def parse_sse(text):
    events = []
    data_lines = []
    for line in text.splitlines():
        if line.startswith(":"):
            continue
        if line.startswith("data:"):
            data_lines.append(line[5:].strip())
        elif line == "":
            if data_lines:
                events.append(json.loads("\n".join(data_lines)))
                data_lines = []
    if data_lines:
        events.append(json.loads("\n".join(data_lines)))
    return events

stream = 'data: {"t": "Hello"}\n\ndata: {"t": " world"}\n'
print(parse_sse(stream))`,
          expectedOutput: "[{'t': 'Hello'}, {'t': ' world'}]",
        },
        {
          title: "The last event still counts",
          code: String.raw`import json

def parse_sse(text):
    events = []
    data_lines = []
    for line in text.splitlines():
        if line.startswith(":"):
            continue
        if line.startswith("data:"):
            data_lines.append(line[5:].strip())
        elif line == "":
            if data_lines:
                events.append(json.loads("\n".join(data_lines)))
                data_lines = []
    if data_lines:
        events.append(json.loads("\n".join(data_lines)))
    return events

stream = 'data: {"t": "Hello"}\n'
print(parse_sse(stream))`,
          expectedOutput: "[{'t': 'Hello'}]",
        },
      ],
    },
    {
      heading: "Assembling text",
      text: `Each event carries a delta — a fragment of the answer. Assembling the text means walking the events, pulling out the content when it is there, and skipping the events that carry none (the first event often has an empty delta, the last carries a finish reason instead of text). The result is a generator of strings, and the caller joins them or prints them as they arrive.

> Why it matters in production: streaming is the difference between a chat UI that feels instant and one that feels frozen for ten seconds. It also changes error handling — a failure halfway through a stream means a partial answer is already on screen, so the UI has to say so. Generators keep the memory profile flat no matter how long the answer is.`,
      examples: [
        {
          title: "Join the deltas",
          code: String.raw`def assemble(events):
    for event in events:
        delta = event.get("choices", [{}])[0].get("delta", {})
        text = delta.get("content")
        if text:
            yield text

events = [
    {"choices": [{"delta": {}}]},
    {"choices": [{"delta": {"content": "Hello"}}]},
    {"choices": [{"delta": {"content": " world"}}]},
    {"choices": [{"delta": {}, "finish_reason": "stop"}]},
]
print("".join(assemble(events)))`,
          expectedOutput: "Hello world",
        },
      ],
    },
  ],
  challenge: {
    title: "Parse SSE events and assemble streamed text",
    prompt: `Implement \`parse_sse\` and \`stream_text\`. \`parse_sse\` yields parsed JSON dicts: \`data:\` lines accumulate, a blank line ends an event, comment lines are ignored, and a final event with no trailing blank line is still yielded. \`stream_text\` yields the content of each event's first choice delta, skipping events with no content.`,
    starter: String.raw`import json


def parse_sse(lines):
    """Parse Server-Sent Events lines into dicts.
    'data:' lines accumulate; a blank line ends an event.
    Comment lines (starting with ':') and other fields are ignored.
    The last event is yielded even without a trailing blank line."""
    raise NotImplementedError("parse_sse is not implemented yet")


def stream_text(events):
    """Yield the 'content' of each event's first choice delta,
    skipping events that carry no content."""
    raise NotImplementedError("stream_text is not implemented yet")
`,
    solution: String.raw`import json


def parse_sse(lines):
    """Parse Server-Sent Events lines into dicts.
    'data:' lines accumulate; a blank line ends an event.
    Comment lines (starting with ':') and other fields are ignored.
    The last event is yielded even without a trailing blank line."""
    data_lines = []
    for line in lines:
        line = line.rstrip("\n")
        if line == "":
            if data_lines:
                yield json.loads("\n".join(data_lines))
                data_lines = []
        elif line.startswith("data:"):
            data_lines.append(line[5:].strip())
    if data_lines:
        yield json.loads("\n".join(data_lines))


def stream_text(events):
    """Yield the 'content' of each event's first choice delta,
    skipping events that carry no content."""
    for event in events:
        choices = event.get("choices", [])
        if not choices:
            continue
        content = choices[0].get("delta", {}).get("content")
        if content:
            yield content
`,
    tests: String.raw`import json


def test_parse_two_events():
    lines = [
        'data: {"choices": [{"delta": {"content": "Hello"}}]}',
        "",
        'data: {"choices": [{"delta": {"content": " world"}}]}',
        "",
    ]
    events = list(parse_sse(lines))
    assert len(events) == 2
    assert events[0]["choices"][0]["delta"]["content"] == "Hello"
    assert events[1]["choices"][0]["delta"]["content"] == " world"


def test_parse_ignores_comments_and_fields():
    lines = [
        ": ping",
        "event: message",
        'data: {"a": 1}',
        "",
    ]
    assert list(parse_sse(lines)) == [{"a": 1}]


def test_parse_final_event_without_blank_line():
    lines = [
        'data: {"a": 1}',
        "",
        'data: {"b": 2}',
    ]
    assert list(parse_sse(lines)) == [{"a": 1}, {"b": 2}]


def test_stream_text():
    events = [
        {"choices": [{"delta": {}}]},
        {"choices": [{"delta": {"content": "Hel"}}]},
        {"choices": [{"delta": {"content": "lo"}}]},
        {"choices": [{"delta": {"content": ""}}]},
        {"choices": [{"delta": {"finish_reason": "stop"}}]},
        {"choices": []},
    ]
    assert "".join(stream_text(events)) == "Hello"


def _run_tests():
    tests = [
        ("parse two events", test_parse_two_events),
        ("comments and other fields ignored", test_parse_ignores_comments_and_fields),
        ("final event without a blank line", test_parse_final_event_without_blank_line),
        ("stream_text assembles content", test_stream_text),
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
      "Keep a list of data lines. A blank line means: parse what you have, yield it, clear the list.",
      "After the loop ends, check the list once more — the last event may never have had its blank line.",
      "Minimal fix: accumulate line[5:].strip() for 'data:' lines, yield json.loads on a blank line and once more after the loop; stream_text walks event['choices'][0]['delta'].get('content') and yields only truthy values.",
    ],
  },
  bugHunt: {
    title: "The stream that loses its last words",
    prompt: `Streaming answers are always missing their final chunk. The UI shows the answer right up to the last few words, then stops. The events arrive fine — the bug is in \`parse_sse\`. Find it and fix it.`,
    starter: String.raw`import json


def parse_sse(lines):
    data_lines = []
    for line in lines:
        line = line.rstrip("\n")
        if line == "":
            if data_lines:
                yield json.loads("\n".join(data_lines))
                data_lines = []
        elif line.startswith("data:"):
            data_lines.append(line[5:].strip())
`,
    solution: String.raw`import json


def parse_sse(lines):
    data_lines = []
    for line in lines:
        line = line.rstrip("\n")
        if line == "":
            if data_lines:
                yield json.loads("\n".join(data_lines))
                data_lines = []
        elif line.startswith("data:"):
            data_lines.append(line[5:].strip())
    if data_lines:
        yield json.loads("\n".join(data_lines))
`,
    tests: String.raw`import json


def test_events_with_blank_lines():
    lines = ['data: {"a": 1}', "", 'data: {"b": 2}', ""]
    assert list(parse_sse(lines)) == [{"a": 1}, {"b": 2}]


def test_final_event_without_blank_line():
    lines = ['data: {"a": 1}', "", 'data: {"b": 2}']
    assert list(parse_sse(lines)) == [{"a": 1}, {"b": 2}], "last event was dropped"


def test_single_event_no_blank_line():
    lines = ['data: {"a": 1}']
    assert list(parse_sse(lines)) == [{"a": 1}]


def _run_tests():
    tests = [
        ("events with blank lines", test_events_with_blank_lines),
        ("final event without a blank line", test_final_event_without_blank_line),
        ("single event, no blank line", test_single_event_no_blank_line),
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
      "The missing words are always the final chunk. What ends the stream — a blank line, or the input running out?",
      "The parser only yields on a blank line. The stream's last event never gets one.",
      "Minimal fix: after the loop, yield the accumulated data lines if there are any.",
    ],
  },
  quiz: [
    {
      question: "In SSE, what ends an event?",
      options: [
        "A line starting with 'data:'",
        "A blank line",
        "A closing brace",
        "A line starting with ':'",
      ],
      answer: 1,
      explain:
        "data: lines accumulate; the blank line is the event boundary. Comment lines starting with ':' are ignored.",
    },
    {
      question: "Why does a streaming SSE parser need to flush after the input ends?",
      options: [
        "To close the HTTP connection",
        "Because the last event often has no trailing blank line, and would otherwise be dropped",
        "To parse the final event faster",
        "Because the JSON parser requires it",
      ],
      answer: 1,
      explain:
        "Streams commonly end right after the last data line. Without a flush, the final chunk of every answer is lost.",
    },
    {
      question: "What is the main advantage of a generator over building a list for streamed text?",
      options: [
        "Generators are faster for small inputs",
        "Memory stays flat — one piece at a time, no matter how long the answer",
        "Generators can be indexed",
        "Generators skip empty deltas automatically",
      ],
      answer: 1,
      explain:
        "A generator yields each piece and forgets it. A list holds the whole answer, which is exactly what streaming exists to avoid.",
    },
    {
      question:
        "Your chat UI shows the answer up to the last few words, then stops, every time. What is the most likely cause?",
      options: [
        "The model stopped generating",
        "The parser drops the final SSE event because the stream ends without a blank line",
        "The network is slow",
        "The token limit was hit",
      ],
      answer: 1,
      explain:
        "A consistently missing tail is the signature of a missing flush — the last event arrives but is never yielded.",
    },
    {
      question: "Why should stream_text skip events with no content instead of yielding empty strings?",
      options: [
        "Empty strings break the JSON parser",
        "The first event often has an empty delta, and the last carries a finish reason — yielding them adds noise the caller must filter",
        "Empty strings are invalid in Python",
        "The UI cannot render empty strings",
      ],
      answer: 1,
      explain:
        "Not every event carries text. Filtering at the source keeps the consumer simple: every yielded string is real content.",
    },
  ],
};
