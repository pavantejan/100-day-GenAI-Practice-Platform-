import type { DayContent } from "./types";

export const day82: DayContent = {
  day: 82,
  phase: 5,
  kind: "content",
  title: "Streaming and SSE, WebSockets",
  concept: "Streaming chat endpoint with backpressure",
  minutes: 80,
  sections: [
    {
      heading: "Generators are the streaming primitive",
      text: `A streaming chat endpoint is a generator: it yields one token at a time instead of returning one big answer at the end. The client sees the first word in milliseconds, and a slow or stuck model never blocks the whole response. In Python that is yield; in FastAPI it is a StreamingResponse wrapping an async generator. The shape is the same: produce tokens lazily, send each one as soon as it exists.`,
      examples: [
        {
          title: "Tokens yielded one at a time",
          code: String.raw`def stream_tokens(text):
    for word in text.split():
        yield word + " "

out = "".join(stream_tokens("hello streaming world"))
print(repr(out))`,
          expectedOutput: "'hello streaming world '",
        },
      ],
    },
    {
      heading: "SSE: one event per chunk, blank line to end it",
      text: `Server-Sent Events is the simplest streaming transport: the server sends text lines, each event is data: <payload> followed by a blank line, and the client reads events as they arrive. The blank line is the frame boundary — without it, the client waits forever for the event to finish. A final data: [DONE] event tells the client the stream is over. WebSockets add two-way traffic (the client can interrupt mid-stream), but for one-way model output SSE is less machinery for the same result.`,
      examples: [
        {
          title: "An SSE event is data plus a blank line",
          code: String.raw`def sse_event(data):
    return "data: " + data + "\n\n"

print(repr(sse_event("hello")))
print(repr(sse_event("[DONE]")))`,
          expectedOutput: "'data: hello\\n\\n'\n'data: [DONE]\\n\\n'",
        },
      ],
    },
    {
      heading: "Backpressure: never buffer without a limit",
      text: `If the model produces tokens faster than the client reads them, an unbounded buffer grows until the server runs out of memory. Backpressure is the fix: cap the buffer, and when it is full, either slow the producer down or drop tokens and count them. Dropping sounds harsh, but a chat client that missed a token can re-request; a server that OOMs takes every user down with it. Measure the drop count — it is the signal that your consumers are too slow.`,
      examples: [
        {
          title: "A bounded buffer drops instead of growing",
          code: String.raw`class BoundedBuffer:
    def __init__(self, max_size):
        self.max_size = max_size
        self.items = []
        self.dropped = 0

    def push(self, item):
        if len(self.items) >= self.max_size:
            self.dropped += 1
            return False
        self.items.append(item)
        return True

buf = BoundedBuffer(2)
print(buf.push("a"), buf.push("b"), buf.push("c"))
print("dropped:", buf.dropped, "buffer:", buf.items)`,
          expectedOutput: "True True False\ndropped: 1 buffer: ['a', 'b']",
        },
      ],
    },
  ],
  challenge: {
    title: "Streaming chat endpoint with backpressure",
    prompt: `Implement Streamer: sse_format returns 'data: ' + data + blank line; fake_tokens yields each word of the prompt with a trailing space; stream buffers tokens up to max_buffer (dropping extras and counting them in self.dropped), then yields each buffered token as an SSE event, ending with a [DONE] event.`,
    starter: String.raw`class Streamer:
    """Streaming chat endpoint, simulated in pure Python.
    stream(prompt) yields SSE-formatted chunks from fake tokens.
    A bounded buffer applies backpressure: when full, slow tokens
    are dropped and counted, never buffered without limit.
    sse_format(chunk) returns one SSE event string."""

    def __init__(self, max_buffer=3):
        self.max_buffer = max_buffer
        self.dropped = 0

    def sse_format(self, data):
        raise NotImplementedError("sse_format is not implemented yet")

    def fake_tokens(self, prompt):
        raise NotImplementedError("fake_tokens is not implemented yet")

    def stream(self, prompt):
        raise NotImplementedError("stream is not implemented yet")
`,
    solution: String.raw`class Streamer:
    """Streaming chat endpoint, simulated in pure Python.
    stream(prompt) yields SSE-formatted chunks from fake tokens.
    A bounded buffer applies backpressure: when full, slow tokens
    are dropped and counted, never buffered without limit.
    sse_format(chunk) returns one SSE event string."""

    def __init__(self, max_buffer=3):
        self.max_buffer = max_buffer
        self.dropped = 0

    def sse_format(self, data):
        return "data: " + data + "\n\n"

    def fake_tokens(self, prompt):
        for word in prompt.split():
            yield word + " "

    def stream(self, prompt):
        buffer = []
        for token in self.fake_tokens(prompt):
            if len(buffer) >= self.max_buffer:
                self.dropped += 1
                continue
            buffer.append(token)
        for token in buffer:
            yield self.sse_format(token)
        yield self.sse_format("[DONE]")
`,
    tests: String.raw`def test_sse_format():
    s = Streamer()
    assert s.sse_format("hi") == "data: hi\n\n"


def test_stream_ends_with_done():
    s = Streamer(max_buffer=10)
    events = list(s.stream("hello world"))
    assert events[-1] == "data: [DONE]\n\n"
    assert "".join(e.replace("data: ", "").replace("\n", "") for e in events[:-1]) == "hello world "


def test_backpressure_drops():
    s = Streamer(max_buffer=2)
    events = list(s.stream("one two three four"))
    assert s.dropped == 2, f"dropped {s.dropped}, expected 2"
    assert len(events) == 3  # 2 tokens + DONE


def test_empty_prompt():
    s = Streamer()
    events = list(s.stream(""))
    assert events == ["data: [DONE]\n\n"]

def _run_tests():
    tests = [
        ("SSE event format", test_sse_format),
        ("stream ends with DONE", test_stream_ends_with_done),
        ("backpressure drops overflow", test_backpressure_drops),
        ("empty prompt still ends", test_empty_prompt),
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
      "sse_format is just string building: 'data: ' + data + two newlines.",
      "stream needs two passes: first fill the bounded buffer (counting drops), then yield events from it.",
      "Minimal fix: buffer tokens while len(buffer) < max_buffer, else self.dropped += 1; then yield sse_format for each buffered token plus [DONE].",
    ],
  },
  bugHunt: {
    title: "The stream that never arrives",
    prompt: `Clients connect to the streaming endpoint and see nothing — the browser spins forever, even though the server is producing tokens. The SSE events look right at a glance. Find the bug.`,
    starter: String.raw`class Streamer:
    def __init__(self, max_buffer=3):
        self.max_buffer = max_buffer
        self.dropped = 0

    def sse_format(self, data):
        return "data: " + data + "\n"

    def fake_tokens(self, prompt):
        for word in prompt.split():
            yield word + " "

    def stream(self, prompt):
        buffer = []
        for token in self.fake_tokens(prompt):
            if len(buffer) >= self.max_buffer:
                self.dropped += 1
                continue
            buffer.append(token)
        for token in buffer:
            yield self.sse_format(token)
        yield self.sse_format("[DONE]")
`,
    solution: String.raw`class Streamer:
    """Streaming chat endpoint, simulated in pure Python.
    stream(prompt) yields SSE-formatted chunks from fake tokens.
    A bounded buffer applies backpressure: when full, slow tokens
    are dropped and counted, never buffered without limit.
    sse_format(chunk) returns one SSE event string."""

    def __init__(self, max_buffer=3):
        self.max_buffer = max_buffer
        self.dropped = 0

    def sse_format(self, data):
        return "data: " + data + "\n\n"

    def fake_tokens(self, prompt):
        for word in prompt.split():
            yield word + " "

    def stream(self, prompt):
        buffer = []
        for token in self.fake_tokens(prompt):
            if len(buffer) >= self.max_buffer:
                self.dropped += 1
                continue
            buffer.append(token)
        for token in buffer:
            yield self.sse_format(token)
        yield self.sse_format("[DONE]")
`,
    tests: String.raw`def test_sse_event_ends_with_blank_line():
    s = Streamer()
    event = s.sse_format("hi")
    assert event.endswith("\n\n"), f"event {event!r} must end with a blank line"


def test_stream_events_are_well_formed():
    s = Streamer(max_buffer=10)
    for event in s.stream("hello world"):
        assert event.startswith("data: "), event
        assert event.endswith("\n\n"), event

def _run_tests():
    tests = [
        ("SSE event ends with blank line", test_sse_event_ends_with_blank_line),
        ("all stream events well-formed", test_stream_events_are_well_formed),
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
      "The client waits for each event to be complete before showing it. What marks the end of an SSE event?",
      "Compare sse_format here with the SSE spec: data line, then what?",
      "Minimal fix: end each event with two newlines ('\\n\\n'), not one \u2014 the blank line is the frame boundary.",
    ],
  },
  quiz: [
    {
      question: "Why stream tokens instead of returning the whole answer at once?",
      options: [
        "It uses less bandwidth",
        "The client sees the first word in milliseconds and a slow model never blocks the whole response",
        "It is easier to cache",
        "It avoids rate limits",
      ],
      answer: 1,
      explain: "Streaming turns time-to-first-token from seconds into milliseconds and keeps the connection alive while the model works.",
    },
    {
      question: "What marks the end of one SSE event?",
      options: [
        "A comma",
        "A blank line after the data line",
        "A closing brace",
        "The word END",
      ],
      answer: 1,
      explain: "SSE frames are delimited by a blank line. Without it the client keeps waiting for the event to finish.",
    },
    {
      question: "What is backpressure for?",
      options: [
        "Making the model faster",
        "Stopping an unbounded buffer from growing until the server runs out of memory when the consumer is slow",
        "Compressing the stream",
        "Encrypting tokens",
      ],
      answer: 1,
      explain: "A producer faster than its consumer needs a bounded buffer and a drop or slow-down policy, or memory grows without limit.",
    },
    {
      question: "When would you pick WebSockets over SSE for a chat endpoint?",
      options: [
        "When you only need one-way server-to-client text",
        "When the client must also send messages mid-stream, like interrupting the model",
        "When you want less machinery",
        "Never",
      ],
      answer: 1,
      explain: "SSE is one-way and simpler. Two-way traffic \u2014 interrupts, follow-ups mid-generation \u2014 is what WebSockets are for.",
    },
    {
      question: "Your drop counter on the stream buffer keeps climbing. What does it mean?",
      options: [
        "The model is too fast",
        "Consumers are reading slower than the model produces \u2014 the buffer is full and tokens are being dropped",
        "The network is down",
        "The prompt is too long",
      ],
      answer: 1,
      explain: "Drops are the backpressure signal. Fix the slow consumer or raise the buffer, don't just silence the counter.",
    },
  ],
};
