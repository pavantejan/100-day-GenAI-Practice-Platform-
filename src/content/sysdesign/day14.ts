import type { DayContent } from "../types";

/**
 * Day 14 — Real-time communication.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday14: DayContent = {
  day: 14,
  phase: 1,
  kind: "content",
  title: "Real-time communication",
  concept: "Polling vs SSE vs WebSockets",
  minutes: 80,
  sections: [
    {
      heading: "Polling: simple, wasteful",
      text: `Polling is the client asking, again and again: "anything new?" Short polling asks every few seconds; long polling asks and the server waits until there is something to say or a timeout hits. It works everywhere, through every proxy and firewall, because it is just HTTP.

The cost is obvious: most polls return "nothing new", and each one is a full HTTP request with headers, a connection, and a database query. For a chat app with a message every minute and a poll every two seconds, 29 of 30 requests are wasted.`,
      examples: [
        {
          title: "Most polls return nothing",
          code: String.raw`polls_per_minute = 30
messages_per_minute = 1
print("wasted polls per minute:", polls_per_minute - messages_per_minute)`,
          expectedOutput: "wasted polls per minute: 29",
        },
      ],
    },
    {
      heading: "SSE: the server talks, the client listens",
      text: `Server-Sent Events keep one HTTP connection open and the server pushes text events down it. The client never asks again; the server speaks when it has something to say. It is perfect for one-way streams — live scores, stock ticks, build logs, notifications.

SSE is still HTTP, so it passes through the same proxies and load balancers as normal requests, and the browser reconnects automatically with the last event id. Its limit is direction: the client cannot send messages back over the same connection.`,
      examples: [
        {
          title: "One connection, many events",
          code: String.raw`events = ["goal!", "goal!", "full time"]
print("one HTTP connection, events pushed:", len(events))
print("no polling, no wasted requests")`,
          expectedOutput: "one HTTP connection, events pushed: 3\nno polling, no wasted requests",
        },
      ],
    },
    {
      heading: "WebSockets: a real two-way conversation",
      text: `A WebSocket starts as an HTTP request that upgrades into a persistent, full-duplex connection. Either side can send at any time, with tiny framing overhead per message. That is what a chat app, a multiplayer game, or a collaborative editor needs: low latency in both directions.

The price is state. A WebSocket connection lives on one server, so scaling means sticky sessions or a pub/sub backplane so a message sent to server A can reach a client connected to server B. The protocol is simple; the infrastructure around it is the work.

Watch the playlist video "Polling vs Server-Sent Events (SSE) vs WebSockets" (https://youtube.com/playlist?list=PLtUBJBQF5VJgSzegWtlFiNTWehra8eSHU) — it compares all three on the same problem, which is the comparison an interviewer will ask for.

> Why it matters in production: real-time is a cost decision. Polling is cheap to build and expensive to run; WebSockets are expensive to build and cheap to run. Pick by the message rate and the direction of the traffic.`,
      examples: [
        {
          title: "Messages per connection",
          code: String.raw`print("polling: one HTTP request per check")
print("SSE: one connection, server pushes")
print("WebSocket: one connection, both sides send")`,
          expectedOutput: "polling: one HTTP request per check\nSSE: one connection, server pushes\nWebSocket: one connection, both sides send",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`polling_cost\` — count the wasted requests in a polling design.
- \`EventStream\` — a tiny SSE-style broadcaster with subscribe and publish.
- \`choose_realtime\` — pick polling, SSE or WebSocket from the requirements.`,
      examples: [
        {
          title: "Waste grows with the poll rate",
          code: String.raw`interval_s = 2
print("polls per hour:", 3600 // interval_s)
print("at one message per hour, almost all are wasted")`,
          expectedOutput: "polls per hour: 1800\nat one message per hour, almost all are wasted",
        },
      ],
    },
  ],
  challenge: {
    title: "Polling cost and a tiny event broadcaster",
    prompt: `Implement \`polling_cost\`, \`EventStream\` and \`choose_realtime\`. \`polling_cost(interval_s, duration_s, messages)\` returns (total_polls, wasted_polls) where total polls is duration // interval and wasted polls is total polls minus the number of messages (floored at 0). \`EventStream\` has \`subscribe(name)\` returning a list that later publishes append to, and \`publish(event)\` appending the event to every subscriber's list. \`choose_realtime(needs_two_way, updates_per_minute)\` returns "websocket" when two-way communication is needed, "sse" when updates are frequent (more than 1 per minute) and one-way, and "polling" otherwise.`,
    starter: String.raw`def polling_cost(interval_s, duration_s, messages):
    """Return (total polls, wasted polls) for a polling design."""
    raise NotImplementedError("polling_cost is not implemented yet")


class EventStream:
    """Tiny server-sent-events broadcaster (single-threaded simulation)."""

    def __init__(self):
        raise NotImplementedError("EventStream is not implemented yet")

    def subscribe(self, name):
        raise NotImplementedError("subscribe is not implemented yet")

    def publish(self, event):
        raise NotImplementedError("publish is not implemented yet")


def choose_realtime(needs_two_way, updates_per_minute):
    """Pick websocket, sse or polling from the requirements."""
    raise NotImplementedError("choose_realtime is not implemented yet")
`,
    solution: String.raw`def polling_cost(interval_s, duration_s, messages):
    """Return (total polls, wasted polls) for a polling design."""
    total = duration_s // interval_s
    wasted = max(0, total - messages)
    return total, wasted


class EventStream:
    """Tiny server-sent-events broadcaster (single-threaded simulation)."""

    def __init__(self):
        self.subscribers = []

    def subscribe(self, name):
        inbox = []
        self.subscribers.append(inbox)
        return inbox

    def publish(self, event):
        for inbox in self.subscribers:
            inbox.append(event)


def choose_realtime(needs_two_way, updates_per_minute):
    """Pick websocket, sse or polling from the requirements."""
    if needs_two_way:
        return "websocket"
    if updates_per_minute > 1:
        return "sse"
    return "polling"
`,
    tests: String.raw`def test_polling_cost():
    assert polling_cost(2, 60, 1) == (30, 29)
    assert polling_cost(10, 60, 10) == (6, 0)
    assert polling_cost(5, 60, 0) == (12, 12)


def test_event_stream():
    stream = EventStream()
    alice = stream.subscribe("alice")
    bob = stream.subscribe("bob")
    stream.publish("goal!")
    stream.publish("full time")
    assert alice == ["goal!", "full time"]
    assert bob == ["goal!", "full time"]


def test_choose_realtime():
    assert choose_realtime(True, 100) == "websocket"
    assert choose_realtime(False, 30) == "sse"
    assert choose_realtime(False, 1) == "polling"
    assert choose_realtime(False, 0) == "polling"

def _run_tests():
    tests = [
        ("polling cost", test_polling_cost),
        ("event stream", test_event_stream),
        ("choose realtime", test_choose_realtime)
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
      "Total polls is duration divided by the interval; wasted polls is the rest, never below zero.",
      "Subscribe returns a fresh list per subscriber; publish appends to every one of them.",
      "Minimal fix: two-way wins first, then frequent one-way updates pick SSE, and rare updates stay with polling.",
    ],
  },
  bugHunt: {
    title: "The broadcaster that only tells the first subscriber",
    prompt: `Only the first user sees live updates; everyone else sees nothing. The broadcaster below is the suspect. Only \`publish\` is wrong. Find the bug and fix it.`,
    starter: String.raw`class EventStream:
    def __init__(self):
        self.subscribers = []

    def subscribe(self, name):
        inbox = []
        self.subscribers.append(inbox)
        return inbox

    def publish(self, event):
        if self.subscribers:
            self.subscribers[0].append(event)
`,
    solution: String.raw`class EventStream:
    def __init__(self):
        self.subscribers = []

    def subscribe(self, name):
        inbox = []
        self.subscribers.append(inbox)
        return inbox

    def publish(self, event):
        for inbox in self.subscribers:
            inbox.append(event)
`,
    tests: String.raw`def test_all_subscribers_get_events():
    stream = EventStream()
    a = stream.subscribe("a")
    b = stream.subscribe("b")
    stream.publish("x")
    assert a == ["x"]
    assert b == ["x"]


def test_no_subscribers_is_safe():
    stream = EventStream()
    stream.publish("x")

def _run_tests():
    tests = [
        ("all subscribers get events", test_all_subscribers_get_events),
        ("no subscribers is safe", test_no_subscribers_is_safe)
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
      "Publish touches one subscriber. Which one, and what should happen to the rest?",
      "Only subscribers[0] receives the event \u2014 the rest never hear about it.",
      "Minimal fix: loop over every subscriber and append the event to each inbox.",
    ],
  },
  quiz: [
    {
      question: "When is polling the right choice?",
      options: [
        "A chat app",
        "Rare updates where simplicity beats efficiency",
        "Live stock ticks",
        "A multiplayer game",
      ],
      answer: 1,
      explain: "Polling is simple and works everywhere; when updates are rare, the wasted requests barely matter.",
    },
    {
      question: "What is SSE's main limitation?",
      options: [
        "It needs a special browser",
        "It is one-way \u2014 the server pushes, the client cannot send back on the same connection",
        "It is slower than polling",
        "It cannot reconnect",
      ],
      answer: 1,
      explain: "SSE is server-to-client only; the client uses normal HTTP requests to send anything back.",
    },
    {
      question: "Why does a WebSocket need a pub/sub backplane at scale?",
      options: [
        "To encrypt messages",
        "A connection lives on one server, so a message arriving at another server must still reach the client",
        "To compress messages",
        "To authenticate users",
      ],
      answer: 1,
      explain: "Without a shared channel, a message handled by server A cannot reach a client connected to server B.",
    },
    {
      question: "A live score feed updates 30 times a minute, one-way. What fits best?",
      options: [
        "Short polling",
        "SSE",
        "WebSocket",
        "Long polling forever",
      ],
      answer: 1,
      explain: "Frequent one-way updates are SSE's sweet spot: one connection, server pushes, no wasted polls.",
    },
    {
      question: "Long polling differs from short polling in that\u2026",
      options: [
        "It polls faster",
        "The server waits until there is something to say or a timeout hits, instead of answering immediately",
        "It uses WebSockets",
        "It never returns",
      ],
      answer: 1,
      explain: "Long polling holds the request open until an event arrives, cutting the wasted empty responses.",
    },
  ],
};
