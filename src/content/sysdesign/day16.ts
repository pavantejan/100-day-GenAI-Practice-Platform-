import type { DayContent } from "../types";

/**
 * Day 16 — Back-of-the-envelope estimation.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday16: DayContent = {
  day: 16,
  phase: 1,
  kind: "content",
  title: "Back-of-the-envelope estimation",
  concept: "The numbers cheat sheet",
  minutes: 80,
  sections: [
    {
      heading: "Estimation is arithmetic, not guessing",
      text: `A back-of-the-envelope estimate turns a vague "a lot of users" into numbers you can design against: requests per second, storage per day, bandwidth, servers. The method is always the same: pick the driving numbers, multiply, and round to powers of ten. Precision is not the goal — being within a factor of ten is.

The numbers you need are small: a million users, a thousand requests per second, a megabyte per photo, a hundred bytes per row. Round everything. 86,400 seconds in a day becomes 10^5; a month becomes 3 x 10^6 seconds.`,
      examples: [
        {
          title: "A day is 10^5 seconds",
          code: String.raw`print("seconds per day:", 86400, "-> round to 100,000")
print("1 million requests a day is about", 1_000_000 // 100_000, "per second")`,
          expectedOutput: "seconds per day: 86400 -> round to 100,000\n1 million requests a day is about 10 per second",
        },
      ],
    },
    {
      heading: "Storage, bandwidth and QPS",
      text: `Three multiplications cover most estimates. QPS is daily active users times requests per user per day, divided by seconds per day — and remember the peak is several times the average. Storage is writes per day times bytes per write times days retained. Bandwidth is bytes per response times responses per second.

The common mistake is forgetting the peak. Traffic is not flat: the evening peak can be 3-5x the average, and the launch-day peak can be 10x. Design for the peak, budget for the average.`,
      examples: [
        {
          title: "Peak is a multiple of average",
          code: String.raw`average_qps = 1000
print("average:", average_qps, "qps")
print("evening peak (3x):", average_qps * 3, "qps")
print("launch peak (10x):", average_qps * 10, "qps")`,
          expectedOutput: "average: 1000 qps\nevening peak (3x): 3000 qps\nlaunch peak (10x): 10000 qps",
        },
      ],
    },
    {
      heading: "The interview method",
      text: `In a design interview, estimation is the first five minutes: clarify the scale, write the numbers down, and let them drive every later decision. "A billion photos at 1MB each is a petabyte" changes the storage design; "10,000 writes per second" changes the database choice.

> Why it matters in production: every capacity plan, every cost estimate, every "will this fit" question is this arithmetic. The engineer who can estimate in the meeting is the one whose designs do not fall over on launch day.`,
      examples: [
        {
          title: "A billion photos",
          code: String.raw`photos = 1_000_000_000
mb_each = 1
print("storage:", photos * mb_each // 1_000_000, "TB")
print("that is a petabyte — it changes the design")`,
          expectedOutput: "storage: 1000 TB\nthat is a petabyte \u2014 it changes the design",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`qps\` — requests per second from daily users and requests per user.
- \`storage_gb\` — storage from writes per day, bytes per write and retention days.
- \`servers_needed\` — servers from peak QPS and per-server capacity.`,
      examples: [
        {
          title: "Writes per day to gigabytes",
          code: String.raw`writes = 10_000_000
bytes_each = 200
days = 365
gb = writes * bytes_each * days // 1_000_000_000
print("one year of writes:", gb, "GB")`,
          expectedOutput: "one year of writes: 730 GB",
        },
      ],
    },
  ],
  challenge: {
    title: "The back-of-the-envelope calculator",
    prompt: `Implement \`qps\`, \`storage_gb\` and \`servers_needed\`. \`qps(daily_users, requests_per_user)\` returns daily_users * requests_per_user / 86400. \`storage_gb(writes_per_day, bytes_per_write, retention_days)\` returns writes_per_day * bytes_per_write * retention_days / 1e9. \`servers_needed(peak_qps, per_server_qps)\` returns the ceiling of peak_qps / per_server_qps. Use math.ceil for the server count.`,
    starter: String.raw`import math


def qps(daily_users, requests_per_user):
    """Average requests per second."""
    raise NotImplementedError("qps is not implemented yet")


def storage_gb(writes_per_day, bytes_per_write, retention_days):
    """Storage in gigabytes over the retention period."""
    raise NotImplementedError("storage_gb is not implemented yet")


def servers_needed(peak_qps, per_server_qps):
    """Servers needed, rounded up — a fraction of a server is a whole server."""
    raise NotImplementedError("servers_needed is not implemented yet")
`,
    solution: String.raw`import math


def qps(daily_users, requests_per_user):
    """Average requests per second."""
    return daily_users * requests_per_user / 86400


def storage_gb(writes_per_day, bytes_per_write, retention_days):
    """Storage in gigabytes over the retention period."""
    return writes_per_day * bytes_per_write * retention_days / 1e9


def servers_needed(peak_qps, per_server_qps):
    """Servers needed, rounded up — a fraction of a server is a whole server."""
    return math.ceil(peak_qps / per_server_qps)
`,
    tests: String.raw`def test_qps():
    assert qps(86400, 1) == 1.0
    assert qps(1_000_000, 10) == 1_000_000 * 10 / 86400


def test_storage_gb():
    assert storage_gb(1_000_000, 1000, 30) == 30.0
    assert storage_gb(10_000_000, 200, 365) == 730.0


def test_servers_needed():
    assert servers_needed(1000, 100) == 10
    assert servers_needed(1001, 100) == 11
    assert servers_needed(50, 100) == 1

def _run_tests():
    tests = [
        ("qps", test_qps),
        ("storage gb", test_storage_gb),
        ("servers needed", test_servers_needed)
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
      "QPS is total daily requests divided by 86,400 seconds.",
      "Storage is writes times bytes times days, divided by a billion bytes per gigabyte.",
      "Minimal fix: server count is a ceiling \u2014 use math.ceil, never floor, because a fraction of a server is a whole one.",
    ],
  },
  bugHunt: {
    title: "The capacity plan that under-provisions by one server",
    prompt: `The service kept falling over at peak, always exactly one server short. The \`servers_needed\` below is the suspect. Only \`servers_needed\` is wrong. Find the bug and fix it.`,
    starter: String.raw`import math


def servers_needed(peak_qps, per_server_qps):
    return int(peak_qps / per_server_qps)
`,
    solution: String.raw`import math


def servers_needed(peak_qps, per_server_qps):
    return math.ceil(peak_qps / per_server_qps)
`,
    tests: String.raw`def test_rounds_up():
    assert servers_needed(1001, 100) == 11


def test_exact_division():
    assert servers_needed(1000, 100) == 10

def _run_tests():
    tests = [
        ("rounds up", test_rounds_up),
        ("exact division", test_exact_division)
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
      "1001 requests at 100 per server: how many servers does the floor give you, and how many do you need?",
      "int() truncates \u2014 it floors. 10.01 servers becomes 10, and the 1 extra request per second has nowhere to go.",
      "Minimal fix: use math.ceil instead of int.",
    ],
  },
  quiz: [
    {
      question: "How many seconds are in a day, rounded for estimation?",
      options: [
        "3,600",
        "86,400 \u2014 round to 10^5",
        "1,000,000",
        "60,000",
      ],
      answer: 1,
      explain: "86,400 rounds to 10^5, which makes the division easy: a million requests a day is about 10 per second.",
    },
    {
      question: "Why design for peak QPS instead of average QPS?",
      options: [
        "Averages are wrong",
        "Traffic is bursty \u2014 the evening peak can be 3-5x the average",
        "Peaks are cheaper",
        "Averages ignore users",
      ],
      answer: 1,
      explain: "Average load fits on paper; the peak is what the system actually has to survive.",
    },
    {
      question: "A billion 1MB photos need how much storage?",
      options: [
        "1 TB",
        "1 PB",
        "1 GB",
        "100 TB",
      ],
      answer: 1,
      explain: "A billion times a megabyte is 10^15 bytes \u2014 a petabyte, which changes the storage design entirely.",
    },
    {
      question: "You need 10.01 servers. How many do you provision?",
      options: [
        "10",
        "11 \u2014 a fraction of a server is a whole server",
        "10.01",
        "9",
      ],
      answer: 1,
      explain: "Server counts round up; provisioning 10 leaves the extra load with nowhere to go.",
    },
    {
      question: "What is the goal of a back-of-the-envelope estimate?",
      options: [
        "An exact number",
        "Within a factor of ten \u2014 enough to drive design decisions",
        "A cost quote",
        "A marketing claim",
      ],
      answer: 1,
      explain: "Estimation is about order of magnitude: enough to choose the database, the storage and the server count.",
    },
  ],
};
