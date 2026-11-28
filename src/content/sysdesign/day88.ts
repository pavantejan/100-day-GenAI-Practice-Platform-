import type { DayContent } from "../types";

/**
 * System Design Day 88 — Design a notification system.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday88: DayContent = {
  day: 88,
  phase: 5,
  kind: "content",
  title: "Design a notification system",
  concept: "Fan-out, preferences, retries",
  minutes: 80,
  sections: [
    {
      heading: "Start with the numbers, not the boxes",
      text: `A notification system is a fan-out problem: one event becomes thousands or millions of deliveries, each on the channel the user chose, at an hour the user accepts, exactly once. The scale sentence is the event rate times the average fan-out — a post liked by 100,000 followers is 100,000 deliveries from one event.

State the numbers first: events a day, average recipients per event, and the delivery deadline. A password reset must arrive in seconds; a weekly digest can wait hours. The deadline decides whether the system is a queue with retries or a batch job.

The correctness bar is unforgiving in the other direction: a notification sent twice is annoying, a notification never sent is a broken product, and a notification sent at 3 a.m. is a deleted app.`,
      examples: [
        {
          title: "Fan-out turns one event into many deliveries",
          code: String.raw`events_per_day = 1_000_000
avg_recipients = 50
print("deliveries per day:", events_per_day * avg_recipients)
print("deliveries per second:", events_per_day * avg_recipients // 86400)`,
          expectedOutput: "deliveries per day: 50000000\ndeliveries per second: 578",
        },
        {
          title: "A viral event breaks the average",
          code: String.raw`followers = 100_000
print("deliveries from one viral post:", followers)`,
          expectedOutput: "deliveries from one viral post: 100000",
        },
      ],
    },
    {
      heading: "The API and the delivery path",
      text: `The flow has four stages. An event arrives — a like, a comment, a payment. A fan-out service expands it into deliveries using each recipient's preferences: which event types they want, on which channels, and during which hours. A queue holds the deliveries, and workers send them through the channel providers — email, push, SMS — with retries.

Preferences are data, not code: a per-user record of event types, channels, and quiet hours. The fan-out service reads them at send time, so a user who disables email at noon stops getting email at noon, without a deploy. Quiet hours are checked against the recipient's timezone, never the server's — a 3 a.m. delivery is a bug in timezone handling, not in intent.

Deduplication is by delivery identity: one (user, channel, event) is one delivery, however many times the event is retried or replayed. Without that key, a retry after a partial failure sends the same notification twice.`,
      examples: [
        {
          title: "Quiet hours in the recipient's timezone",
          code: String.raw`def in_quiet_hours(hour, start, end):
    if start <= end:
        return start <= hour < end
    return hour >= start or hour < end

print(in_quiet_hours(3, 22, 7))
print(in_quiet_hours(10, 22, 7))
print(in_quiet_hours(23, 22, 7))`,
          expectedOutput: "True\nFalse\nTrue",
        },
        {
          title: "Retry schedule with backoff",
          code: String.raw`delays = [1, 5, 15, 60]
print("retry delays in minutes:", delays)
print("total wait before giving up:", sum(delays), "minutes")`,
          expectedOutput: "retry delays in minutes: [1, 5, 15, 60]\ntotal wait before giving up: 81 minutes",
        },
      ],
    },
    {
      heading: "Scale, failure, and trade-offs",
      text: `Fan-out is the bottleneck, and there are two shapes. Fan-out on write: when the event happens, write one delivery per recipient into the queue — simple, and the cost is paid at the moment of the event. Fan-out on read: store the event once and let each user pull their own notifications when they open the app — cheaper for inactive users, slower for the ones who want a push now. Push notifications force fan-out on write; an in-app inbox can be fan-out on read. The interview answer picks per channel, not one shape for everything.

Retries need a dead-letter queue. A delivery that fails four times with backoff is not retried forever — it lands in the dead-letter queue with the error, and an operator or an automated job decides whether the address is dead or the provider is down. Retrying a dead address forever is how a queue falls behind by a day.

Ordering is per user, not global. Two notifications to the same user should arrive in the order they happened; notifications to different users have no ordering relationship. A per-user sequence number, or a single queue partition per user, is enough — global ordering is a cost nobody needs.

> Why it matters in production: notifications are a trust surface. Exactly-once delivery, quiet hours in the right timezone, and a dead-letter queue are what keep a fan-out system from becoming a spam cannon.`,
      examples: [
        {
          title: "Dead-letter queue keeps the main queue moving",
          code: String.raw`failed = 120
total = 1_000_000
print("failure rate:", round(failed / total, 4))
print("dead-lettered today:", failed)`,
          expectedOutput: "failure rate: 0.0001\ndead-lettered today: 120",
        },
      ],
    },
  ],
  challenge: {
    title: "Route one event to its deliveries",
    prompt: `Implement \`route_notification(event, users)\`. \`event\` is a dict with \`id\`, \`type\` and \`hour\` (the recipient's local hour). Each user is a dict with \`id\`, \`channels\` (list), \`types\` (event types they want) and \`quiet\` (a (start, end) tuple, or None). Return a list of (user_id, channel) deliveries: skip users who do not want the type, skip users in quiet hours, and never return the same (user, channel) twice.`,
    starter: String.raw`def route_notification(event, users):
    """Return [(user_id, channel)] deliveries for one event.
    Skip unwanted types, quiet hours, and duplicates."""
    raise NotImplementedError("route_notification is not implemented yet")
`,
    solution: String.raw`def route_notification(event, users):
    """Return [(user_id, channel)] deliveries for one event.
    Skip unwanted types, quiet hours, and duplicates."""
    def in_quiet(hour, quiet):
        if quiet is None:
            return False
        start, end = quiet
        if start <= end:
            return start <= hour < end
        return hour >= start or hour < end

    deliveries = []
    seen = set()
    for user in users:
        if event["type"] not in user["types"]:
            continue
        if in_quiet(event["hour"], user["quiet"]):
            continue
        for channel in user["channels"]:
            key = (user["id"], channel)
            if key in seen:
                continue
            seen.add(key)
            deliveries.append(key)
    return deliveries
`,
    tests: String.raw`def test_basic_routing():
    event = {"id": "e1", "type": "like", "hour": 10}
    users = [{"id": "u1", "channels": ["email", "push"],
              "types": ["like"], "quiet": None}]
    assert route_notification(event, users) == [("u1", "email"), ("u1", "push")]


def test_unwanted_type_skipped():
    event = {"id": "e1", "type": "like", "hour": 10}
    users = [{"id": "u1", "channels": ["email"],
              "types": ["comment"], "quiet": None}]
    assert route_notification(event, users) == []


def test_quiet_hours_skip():
    event = {"id": "e1", "type": "like", "hour": 3}
    users = [{"id": "u1", "channels": ["push"],
              "types": ["like"], "quiet": (22, 7)}]
    assert route_notification(event, users) == []


def test_quiet_hours_overnight_wrap():
    event = {"id": "e1", "type": "like", "hour": 23}
    users = [{"id": "u1", "channels": ["push"],
              "types": ["like"], "quiet": (22, 7)}]
    assert route_notification(event, users) == []
    event2 = {"id": "e1", "type": "like", "hour": 8}
    assert route_notification(event2, users) == [("u1", "push")]


def test_duplicate_channels_deduped():
    event = {"id": "e1", "type": "like", "hour": 10}
    users = [{"id": "u1", "channels": ["email", "email", "push"],
              "types": ["like"], "quiet": None}]
    assert route_notification(event, users) == [("u1", "email"), ("u1", "push")]


def _run_tests():
    tests = [
        ("basic routing", test_basic_routing),
        ("unwanted type skipped", test_unwanted_type_skipped),
        ("quiet hours skip", test_quiet_hours_skip),
        ("quiet hours overnight wrap", test_quiet_hours_overnight_wrap),
        ("duplicate channels deduped", test_duplicate_channels_deduped)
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
      "Check the type filter and quiet hours before adding any channel for a user.",
      "Quiet hours can wrap midnight: when start > end, the quiet window is hour >= start or hour < end.",
      "Minimal fix: filter by type and quiet hours, then add each (user, channel) once using a seen set.",
    ],
  },
  bugHunt: {
    title: "The notification that arrived twice on two channels",
    prompt: `A user who asked for both email and push gets only the email — the push never arrives. The router below is the suspect — only the deduplication is wrong. Find the bug and fix it.`,
    starter: String.raw`def route_notification(event, users):
    def in_quiet(hour, quiet):
        if quiet is None:
            return False
        start, end = quiet
        if start <= end:
            return start <= hour < end
        return hour >= start or hour < end

    deliveries = []
    seen = set()
    for user in users:
        if event["type"] not in user["types"]:
            continue
        if in_quiet(event["hour"], user["quiet"]):
            continue
        for channel in user["channels"]:
            key = (user["id"], event["id"])
            if key in seen:
                continue
            seen.add(key)
            deliveries.append((user["id"], channel))
    return deliveries
`,
    solution: String.raw`def route_notification(event, users):
    def in_quiet(hour, quiet):
        if quiet is None:
            return False
        start, end = quiet
        if start <= end:
            return start <= hour < end
        return hour >= start or hour < end

    deliveries = []
    seen = set()
    for user in users:
        if event["type"] not in user["types"]:
            continue
        if in_quiet(event["hour"], user["quiet"]):
            continue
        for channel in user["channels"]:
            key = (user["id"], channel)
            if key in seen:
                continue
            seen.add(key)
            deliveries.append((user["id"], channel))
    return deliveries
`,
    tests: String.raw`def test_both_channels_arrive():
    event = {"id": "e1", "type": "like", "hour": 10}
    users = [{"id": "u1", "channels": ["email", "push"],
              "types": ["like"], "quiet": None}]
    assert route_notification(event, users) == [("u1", "email"), ("u1", "push")]


def test_duplicate_channel_still_deduped():
    event = {"id": "e1", "type": "like", "hour": 10}
    users = [{"id": "u1", "channels": ["email", "email"],
              "types": ["like"], "quiet": None}]
    assert route_notification(event, users) == [("u1", "email")]


def _run_tests():
    tests = [
        ("both channels arrive", test_both_channels_arrive),
        ("duplicate channel still deduped", test_duplicate_channel_still_deduped)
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
      "One channel arrives and the other does not. What does the dedup key contain — and what does it leave out?",
      "The key is (user, event), so the second channel looks like a duplicate of the first. A delivery is identified by user and channel, not by event alone.",
      "Minimal fix: dedup on (user_id, channel), not (user_id, event_id).",
    ],
  },
  quiz: [
    {
      question: "One event with 100,000 followers becomes how many deliveries?",
      options: [
        "One",
        "100,000 — fan-out multiplies the event by its recipients",
        "100",
        "It depends on the event type",
      ],
      answer: 1,
      explain: "Fan-out is the multiplier. The event rate times the average fan-out is the delivery rate the system must sustain.",
    },
    {
      question: "Why check quiet hours against the recipient's timezone, not the server's?",
      options: [
        "Servers have no timezone",
        "A 3 a.m. delivery in the recipient's night is a bug in timezone handling — the server's clock says nothing about the user's night",
        "It is faster",
        "Recipients prefer server time",
      ],
      answer: 1,
      explain: "Quiet hours are about the user's night. Checking the server's clock delivers at 3 a.m. somewhere in the world.",
    },
    {
      question: "A delivery fails four times with backoff. What should happen next?",
      options: [
        "Retry forever",
        "It goes to a dead-letter queue with the error, so the main queue keeps moving and someone can decide what is dead",
        "Drop it silently",
        "Send it to every channel instead",
      ],
      answer: 1,
      explain: "A dead-letter queue bounds retries. Retrying a dead address forever is how a queue falls a day behind.",
    },
    {
      question: "Push notifications need fan-out on write; an in-app inbox can use fan-out on read. Why the difference?",
      options: [
        "Push is faster",
        "A push must reach the user now, so deliveries are written at event time; an inbox is pulled when the user opens the app",
        "Inboxes have no users",
        "Push has no queue",
      ],
      answer: 1,
      explain: "The delivery deadline picks the shape. Push cannot wait for the user to ask; an inbox can.",
    },
    {
      question: "What does the (user, channel, event) dedup key protect against?",
      options: [
        "Spam",
        "A retry or replay after a partial failure sending the same notification twice",
        "Quiet hours",
        "Wrong channels",
      ],
      answer: 1,
      explain: "Retries are inevitable. The dedup key makes a retried delivery a no-op instead of a duplicate notification.",
    },
  ],
};
