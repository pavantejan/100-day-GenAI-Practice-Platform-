import type { DayContent } from "../types";

/**
 * Day 1 — How the internet works.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday01: DayContent = {
  day: 1,
  phase: 1,
  kind: "content",
  title: "How the internet works",
  concept: "DNS, TCP/IP, HTTP request lifecycle",
  minutes: 80,
  sections: [
    {
      heading: "What happens when you type a URL",
      text: `You type \`example.com\` and press Enter. A surprising amount happens before a single byte of the page arrives — and every step is a system-design building block you will reuse for the next 100 days.

First, DNS turns the name into an IP address. Your browser asks a resolver, the resolver asks the root, then the top-level domain, then the authoritative server — or, usually, it answers from cache. Then TCP opens a connection with a three-way handshake, TLS negotiates encryption, and only then does the browser send the HTTP request and wait for the response.

> Why it matters in production: every hop is a place where latency hides and where things fail. DNS caching, connection reuse, and keeping the number of round trips low are the cheapest performance wins in any system.`,
      examples: [
        {
          title: "Split a URL into its parts",
          code: String.raw`url = "https://example.com:443/search?q=hello#top"
scheme, rest = url.split("://", 1)
hostport, _, path = rest.partition("/")
host, _, port = hostport.partition(":")
print("scheme:", scheme)
print("host:", host)
print("port:", port)
print("path:", path)`,
          expectedOutput: "scheme: https\nhost: example.com\nport: 443\npath: search?q=hello#top",
        },
        {
          title: "Count the round trips",
          code: String.raw`# DNS (1) + TCP handshake (1) + TLS (1-2) + HTTP request (1)
round_trips = {"dns": 1, "tcp_handshake": 1, "tls": 2, "http_request": 1}
print("round trips before first byte:", sum(round_trips.values()))
print("with keep-alive, the next request costs:", round_trips["http_request"])`,
          expectedOutput: "round trips before first byte: 5\nwith keep-alive, the next request costs: 1",
        },
      ],
    },
    {
      heading: "DNS is a cache all the way down",
      text: `DNS is a distributed database with caching at every layer: the browser, the operating system, the resolver, and the authoritative server's TTL. A TTL of 300 seconds means a record can be at most five minutes stale — and also that a bad record clears itself in five minutes.

That trade-off — freshness versus load — appears everywhere in system design. A cache that never expires is fast and wrong; a cache that expires constantly is correct and useless. The TTL is the knob you turn.`,
      examples: [
        {
          title: "A TTL decides staleness",
          code: String.raw`ttl_seconds = 300
print("a record can be stale for at most", ttl_seconds, "seconds")
print("lookups per hour with no cache:", 3600)
print("lookups per hour with a 300s cache:", 3600 // ttl_seconds)`,
          expectedOutput: "a record can be stale for at most 300 seconds\nlookups per hour with no cache: 3600\nlookups per hour with a 300s cache: 12",
        },
      ],
    },
    {
      heading: "TCP/IP and HTTP: the layers",
      text: `The internet is layers, and each layer only talks to the one below it. IP moves packets between addresses and does not promise they arrive. TCP adds reliability on top: order, retransmission, flow control. HTTP is the application protocol that rides on TCP: a request line, headers, and an optional body.

The layering is the lesson. When a request fails, the layer tells you where to look: DNS means the name did not resolve, TCP means the connection never opened, TLS means the certificate or handshake failed, HTTP means the server answered with an error status.`,
      examples: [
        {
          title: "Build a raw HTTP request",
          code: String.raw`request = "GET /search?q=hello HTTP/1.1\\r\\nHost: example.com\\r\\nAccept: text/html\\r\\n\\r\\n"
print(request.split("\\r\\n")[0])
print("headers:", request.count("\\r\\n") - 2)`,
          expectedOutput: "GET /search?q=hello HTTP/1.1\nheaders: 2",
        },
        {
          title: "Status codes in one line each",
          code: String.raw`codes = {200: "OK", 301: "moved permanently", 404: "not found", 429: "too many requests", 503: "service unavailable"}
for code in sorted(codes):
    print(code, "-", codes[code])`,
          expectedOutput: "200 - OK\n301 - moved permanently\n404 - not found\n429 - too many requests\n503 - service unavailable",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`parse_url\` — split a URL into scheme, host, port and path, with sensible defaults (443 for https, 80 for http).
- \`build_request\` — turn a method, path and host into a valid HTTP/1.1 request string.
- \`count_round_trips\` — given whether DNS and the connection are cached, count the round trips before the first byte.

> Why it matters in production: a load balancer, a CDN and a client all do exactly this parsing. Getting the defaults and the edge cases right — a URL with no port, a path with a query string — is the difference between a client that works and one that fails on real-world URLs.`,
      examples: [
        {
          title: "Default ports",
          code: String.raw`defaults = {"http": 80, "https": 443}
for scheme in ["http", "https"]:
    print(scheme, "->", defaults[scheme])`,
          expectedOutput: "http -> 80\nhttps -> 443",
        },
      ],
    },
  ],
  challenge: {
    title: "Parse URLs and count the round trips",
    prompt: `Implement \`parse_url\`, \`build_request\` and \`count_round_trips\`. \`parse_url\` returns a dict with keys \`scheme\`, \`host\`, \`port\` and \`path\`. A missing port defaults to 443 for https and 80 for http; a missing path defaults to \`/\`. \`build_request\` returns a request string ending with a blank line. \`count_round_trips\` counts DNS (1 if not cached), TCP (1 if no keep-alive connection), TLS (2 for https on a new connection, 0 otherwise) and the HTTP request (1).`,
    starter: String.raw`def parse_url(url):
    """Split url into scheme, host, port, path. Defaults: 443 https, 80 http, path '/'."""
    raise NotImplementedError("parse_url is not implemented yet")


def build_request(method, path, host):
    """Return a minimal HTTP/1.1 request string ending with a blank line."""
    raise NotImplementedError("build_request is not implemented yet")


def count_round_trips(scheme, dns_cached, connection_reused):
    """Round trips before the first byte of the response."""
    raise NotImplementedError("count_round_trips is not implemented yet")
`,
    solution: String.raw`def parse_url(url):
    """Split url into scheme, host, port, path. Defaults: 443 https, 80 http, path '/'."""
    scheme, rest = url.split("://", 1)
    hostport, _, path = rest.partition("/")
    host, sep, port = hostport.partition(":")
    if not sep:
        port = 443 if scheme == "https" else 80
    else:
        port = int(port)
    if not path:
        path = "/"
    else:
        path = "/" + path
    return {"scheme": scheme, "host": host, "port": port, "path": path}


def build_request(method, path, host):
    """Return a minimal HTTP/1.1 request string ending with a blank line."""
    return f"{method} {path} HTTP/1.1\\r\\nHost: {host}\\r\\n\\r\\n"


def count_round_trips(scheme, dns_cached, connection_reused):
    """Round trips before the first byte of the response."""
    trips = 1  # the HTTP request itself
    if not dns_cached:
        trips += 1
    if not connection_reused:
        trips += 1  # TCP handshake
        if scheme == "https":
            trips += 2  # TLS handshake
    return trips
`,
    tests: String.raw`def test_parse_url():
    assert parse_url("https://example.com/search?q=x") == {"scheme": "https", "host": "example.com", "port": 443, "path": "/search?q=x"}
    assert parse_url("http://api.internal:8080/v1/users") == {"scheme": "http", "host": "api.internal", "port": 8080, "path": "/v1/users"}
    assert parse_url("https://example.com") == {"scheme": "https", "host": "example.com", "port": 443, "path": "/"}


def test_build_request():
    req = build_request("GET", "/search?q=x", "example.com")
    assert req == "GET /search?q=x HTTP/1.1\\r\\nHost: example.com\\r\\n\\r\\n", repr(req)


def test_round_trips():
    assert count_round_trips("https", False, False) == 5
    assert count_round_trips("https", True, True) == 1
    assert count_round_trips("http", False, False) == 3
    assert count_round_trips("http", True, False) == 2

def _run_tests():
    tests = [
        ("parse url", test_parse_url),
        ("build request", test_build_request),
        ("round trips", test_round_trips)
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
      "Split on '://' first, then on the first '/' \u2014 the host and port live between them.",
      "Default ports are a lookup by scheme; a missing path becomes '/'.",
      "Minimal fix: parse with partition, default the port by scheme, and add DNS 1 + TCP 1 + TLS 2 only when the connection is new.",
    ],
  },
  bugHunt: {
    title: "The URL parser that loses the query string",
    prompt: `A client's requests started failing whenever the URL had a query string: \`/search?q=hello\` arrived at the server as just \`/search\`. The parser below is the suspect. Only \`parse_url\` is wrong; the rest is fine. Find the bug and fix it.`,
    starter: String.raw`def parse_url(url):
    scheme, rest = url.split("://", 1)
    hostport, _, path = rest.partition("/")
    host, sep, port = hostport.partition(":")
    if not sep:
        port = 443 if scheme == "https" else 80
    else:
        port = int(port)
    if not path:
        path = "/"
    else:
        path = "/" + path.split("?")[0]
    return {"scheme": scheme, "host": host, "port": port, "path": path}
`,
    solution: String.raw`def parse_url(url):
    scheme, rest = url.split("://", 1)
    hostport, _, path = rest.partition("/")
    host, sep, port = hostport.partition(":")
    if not sep:
        port = 443 if scheme == "https" else 80
    else:
        port = int(port)
    if not path:
        path = "/"
    else:
        path = "/" + path
    return {"scheme": scheme, "host": host, "port": port, "path": path}
`,
    tests: String.raw`def test_keeps_query():
    assert parse_url("https://example.com/search?q=hello")["path"] == "/search?q=hello"


def test_keeps_plain_path():
    assert parse_url("https://example.com/about")["path"] == "/about"


def test_default_path():
    assert parse_url("https://example.com")["path"] == "/"

def _run_tests():
    tests = [
        ("keeps query", test_keeps_query),
        ("keeps plain path", test_keeps_plain_path),
        ("default path", test_default_path)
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
      "The query string vanishes somewhere between the URL and the returned path \u2014 trace one URL by hand.",
      "One line strips everything after '?'. The path should keep it.",
      "Minimal fix: drop the `.split(\"?\")[0]` \u2014 keep the whole path.",
    ],
  },
  quiz: [
    {
      question: "When you type a URL, what does DNS do first?",
      options: [
        "Opens the TCP connection",
        "Turns the hostname into an IP address",
        "Negotiates TLS encryption",
        "Sends the HTTP request",
      ],
      answer: 1,
      explain: "DNS resolves the name to an IP address before any connection can open.",
    },
    {
      question: "Why is a short DNS TTL both good and bad?",
      options: [
        "It makes DNS faster",
        "It clears bad records quickly but increases lookup load",
        "It removes the need for TCP",
        "It encrypts the lookup",
      ],
      answer: 1,
      explain: "A short TTL bounds staleness but forces more lookups; a long TTL is the opposite trade-off.",
    },
    {
      question: "What does TCP add on top of IP?",
      options: [
        "Encryption",
        "Reliable, ordered delivery with retransmission",
        "Name resolution",
        "Caching",
      ],
      answer: 1,
      explain: "IP moves packets with no delivery promise; TCP adds order, retransmission and flow control.",
    },
    {
      question: "A fresh https request with nothing cached costs how many round trips in the day's model?",
      options: [
        "1",
        "3",
        "5",
        "2",
      ],
      answer: 2,
      explain: "DNS 1 + TCP 1 + TLS 2 + HTTP 1 = 5 round trips before the first byte.",
    },
    {
      question: "A request fails with a DNS error. Where is the problem?",
      options: [
        "The server returned a 500",
        "The name did not resolve \u2014 look at DNS, not the app server",
        "The TLS certificate expired",
        "The HTTP path is wrong",
      ],
      answer: 1,
      explain: "The layer tells you where to look: a DNS failure means the name never became an IP address.",
    },
  ],
};
