import type { DayContent } from "../types";

/**
 * Day 2 — Networking fundamentals.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday02: DayContent = {
  day: 2,
  phase: 1,
  kind: "content",
  title: "Networking fundamentals",
  concept: "TCP vs UDP, sockets, HTTP/2",
  minutes: 80,
  sections: [
    {
      heading: "TCP: reliable, ordered, slower to start",
      text: `TCP is a conversation. The handshake opens it, sequence numbers keep every byte in order, acknowledgements confirm delivery, and the sender retransmits what is lost. If a packet arrives twice, TCP deduplicates it. The application sees a clean byte stream and never thinks about packets.

The price is latency: the handshake costs a round trip, head-of-line blocking means one lost packet stalls everything behind it, and congestion control slows the sender down when the network struggles.`,
      examples: [
        {
          title: "Order matters",
          code: String.raw`packets = [(2, "world"), (1, "hello "), (3, "!")]
ordered = [text for _, text in sorted(packets)]
print("".join(ordered))
print("TCP delivers them in order even if they arrive shuffled")`,
          expectedOutput: "hello world!\nTCP delivers them in order even if they arrive shuffled",
        },
        {
          title: "Checksum catches corruption",
          code: String.raw`def checksum(data):
    return sum(data) % 256

print(checksum(b"hello"))
print(checksum(b"hallo"))
print("different bytes, different checksum")`,
          expectedOutput: "20\n16\ndifferent bytes, different checksum",
        },
      ],
    },
    {
      heading: "UDP: fast, unordered, lossy",
      text: `UDP is a postcard. No handshake, no ordering, no retransmission, no congestion control — just a datagram with a destination. A packet can arrive out of order, twice, or never, and the sender will not know.

That sounds broken, but it is exactly what live video, voice calls and games want: a late packet is useless anyway, so retransmitting it would only add delay. DNS runs on UDP for the same reason — a tiny request where one round trip beats reliability.`,
      examples: [
        {
          title: "UDP drops and nobody notices",
          code: String.raw`sent = ["a", "b", "c", "d", "e"]
received = ["a", "c", "e"]  # b and d lost in transit
print("sent:", len(sent), "received:", len(received))
print("UDP does not retransmit — the app must cope")`,
          expectedOutput: "sent: 5 received: 3\nUDP does not retransmit \u2014 the app must cope",
        },
      ],
    },
    {
      heading: "Sockets, ports and HTTP/2",
      text: `A socket is one end of a connection: an IP address plus a port. The server listens on a port (80, 443), the client gets an ephemeral port, and the pair of sockets is the connection. A port is just a number that says which program on the machine should receive the bytes.

HTTP/2 keeps the same semantics as HTTP/1.1 but changes the transport: many requests share one TCP connection as interleaved streams, headers are compressed, and the server can push. HTTP/3 goes further and runs over QUIC on UDP, removing TCP's head-of-line blocking entirely.

> Why it matters in production: choosing TCP or UDP is choosing which failures you handle yourself. Pick TCP when every byte matters, UDP when timeliness beats completeness, and let the protocol version be a deployment detail, not an application rewrite.`,
      examples: [
        {
          title: "One connection, many streams",
          code: String.raw`streams = ["css", "js", "image", "api"]
print("HTTP/1.1: one request at a time per connection")
print("HTTP/2:", len(streams), "streams multiplexed on one connection")`,
          expectedOutput: "HTTP/1.1: one request at a time per connection\nHTTP/2: 4 streams multiplexed on one connection",
        },
        {
          title: "Ports route to programs",
          code: String.raw`services = {80: "http", 443: "https", 5432: "postgres", 6379: "redis"}
for port in sorted(services):
    print(port, "->", services[port])`,
          expectedOutput: "80 -> http\n443 -> https\n5432 -> postgres\n6379 -> redis",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`reorder\` — put received packets back in sequence order, dropping duplicates.
- \`checksum_ok\` — verify a packet's checksum, the way TCP validates every segment.
- \`choose_protocol\` — given what the application needs (reliability, order, low latency), pick TCP or UDP and say why.`,
      examples: [
        {
          title: "Duplicates are dropped",
          code: String.raw`seen = set()
for seq in [1, 2, 2, 3, 1]:
    if seq not in seen:
        seen.add(seq)
print(sorted(seen))`,
          expectedOutput: "[1, 2, 3]",
        },
      ],
    },
  ],
  challenge: {
    title: "Reassemble packets and pick a protocol",
    prompt: `Implement \`reorder\`, \`checksum_ok\` and \`choose_protocol\`. \`reorder\` takes a list of (seq, payload) pairs and returns the payloads in sequence order, dropping duplicate sequence numbers. \`checksum_ok\` returns True when \`sum(data) % 256\` equals the given checksum. \`choose_protocol\` returns "TCP" when reliability or ordering is required, otherwise "UDP".`,
    starter: String.raw`def reorder(packets):
    """Return payloads in sequence order, duplicates dropped."""
    raise NotImplementedError("reorder is not implemented yet")


def checksum_ok(data, checksum):
    """True when sum(data) % 256 equals checksum."""
    raise NotImplementedError("checksum_ok is not implemented yet")


def choose_protocol(needs_reliability, needs_order, needs_low_latency):
    """TCP when reliability or order is required, else UDP."""
    raise NotImplementedError("choose_protocol is not implemented yet")
`,
    solution: String.raw`def reorder(packets):
    """Return payloads in sequence order, duplicates dropped."""
    best = {}
    for seq, payload in packets:
        if seq not in best:
            best[seq] = payload
    return [best[seq] for seq in sorted(best)]


def checksum_ok(data, checksum):
    """True when sum(data) % 256 equals checksum."""
    return sum(data) % 256 == checksum


def choose_protocol(needs_reliability, needs_order, needs_low_latency):
    """TCP when reliability or order is required, else UDP."""
    if needs_reliability or needs_order:
        return "TCP"
    return "UDP"
`,
    tests: String.raw`def test_reorder():
    assert reorder([(2, "b"), (1, "a"), (3, "c")]) == ["a", "b", "c"]
    assert reorder([(1, "a"), (1, "a2"), (2, "b")]) == ["a", "b"]
    assert reorder([]) == []


def test_checksum_ok():
    assert checksum_ok(b"hello", sum(b"hello") % 256) is True
    assert checksum_ok(b"hallo", sum(b"hello") % 256) is False


def test_choose_protocol():
    assert choose_protocol(True, False, False) == "TCP"
    assert choose_protocol(False, True, True) == "TCP"
    assert choose_protocol(False, False, True) == "UDP"
    assert choose_protocol(False, False, False) == "UDP"

def _run_tests():
    tests = [
        ("reorder", test_reorder),
        ("checksum ok", test_checksum_ok),
        ("choose protocol", test_choose_protocol)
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
      "Sort by the sequence number, and keep only the first copy of each.",
      "The checksum is a one-line comparison: sum of the bytes mod 256.",
      "Minimal fix: reorder sorts by seq and dedupes; choose_protocol returns TCP if reliability or order is needed.",
    ],
  },
  bugHunt: {
    title: "The reassembler that keeps the duplicate",
    prompt: `A file transfer keeps corrupting: the reassembled file has some chunks twice. The \`reorder\` below is the suspect. Only \`reorder\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def reorder(packets):
    best = {}
    for seq, payload in packets:
        best[seq] = payload
    return [best[seq] for seq in sorted(best)]
`,
    solution: String.raw`def reorder(packets):
    best = {}
    for seq, payload in packets:
        if seq not in best:
            best[seq] = payload
    return [best[seq] for seq in sorted(best)]
`,
    tests: String.raw`def test_first_copy_wins():
    assert reorder([(1, "a"), (1, "a2"), (2, "b")]) == ["a", "b"]


def test_order():
    assert reorder([(2, "b"), (1, "a")]) == ["a", "b"]

def _run_tests():
    tests = [
        ("first copy wins", test_first_copy_wins),
        ("order", test_order)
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
      "The duplicate sequence number appears twice in the input. Which copy ends up in the dict?",
      "Assigning unconditionally lets the last copy win. The first copy is the original.",
      "Minimal fix: only store a sequence number the first time it is seen.",
    ],
  },
  quiz: [
    {
      question: "What does TCP guarantee that UDP does not?",
      options: [
        "Lower latency",
        "Ordered, reliable delivery with retransmission",
        "Smaller packets",
        "No handshake",
      ],
      answer: 1,
      explain: "TCP guarantees order and delivery; UDP offers neither.",
    },
    {
      question: "Why does live video often use UDP?",
      options: [
        "UDP is encrypted",
        "A late packet is useless \u2014 retransmitting it only adds delay",
        "UDP never loses packets",
        "TCP cannot carry video",
      ],
      answer: 1,
      explain: "For real-time media, timeliness beats completeness; a retransmitted frame arrives too late to show.",
    },
    {
      question: "What is a socket?",
      options: [
        "A DNS record",
        "One end of a connection: an IP address plus a port",
        "A type of HTTP header",
        "A TLS certificate",
      ],
      answer: 1,
      explain: "A socket is an IP plus a port \u2014 the address a program listens on or connects from.",
    },
    {
      question: "What is TCP head-of-line blocking?",
      options: [
        "The server refuses new connections",
        "One lost packet stalls everything behind it on the same connection",
        "The handshake takes too long",
        "Too many ports are open",
      ],
      answer: 1,
      explain: "TCP delivers in order, so a lost segment blocks all later bytes until it is retransmitted.",
    },
    {
      question: "What does HTTP/2 add over HTTP/1.1?",
      options: [
        "A new request format",
        "Multiplexed streams and header compression on one connection",
        "Built-in authentication",
        "UDP transport",
      ],
      answer: 1,
      explain: "HTTP/2 multiplexes many streams on one TCP connection and compresses headers; the request semantics stay the same.",
    },
  ],
};
