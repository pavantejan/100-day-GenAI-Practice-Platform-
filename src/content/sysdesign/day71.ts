import type { DayContent } from "../types";

/**
 * Day 71 — Service mesh.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday71: DayContent = {
  day: 71,
  phase: 4,
  kind: "content",
  title: "Service mesh",
  concept: "Sidecars, mTLS, traffic control",
  minutes: 80,
  sections: [
    {
      heading: "A sidecar for every service",
      text: `A service mesh puts a small proxy — a sidecar — next to every service instance. The service talks to its sidecar; the sidecar talks to the world. Retries, timeouts, load balancing, encryption and telemetry all move out of the application code and into the sidecar, configured centrally. The application stays simple; the mesh owns the networking.

The cost is real: an extra hop on every call, more moving parts, and a control plane to operate. The mesh earns its keep when the fleet is large enough that every service reimplementing retries and mTLS is the bigger cost.`,
      examples: [
        {
          title: "The sidecar owns the networking",
          code: String.raw`# Application code: call the service by name.
# Sidecar: resolve, load-balance, retry, encrypt, observe.
print("app: GET http://billing/charge")
print("sidecar: mTLS, retry x2, timeout 500ms, trace span")`,
          expectedOutput: "app: GET http://billing/charge\nsidecar: mTLS, retry x2, timeout 500ms, trace span",
        },
      ],
    },
    {
      heading: "mTLS: every call authenticated and encrypted",
      text: `Mutual TLS means both sides of a call prove who they are with certificates, and the traffic between them is encrypted. The mesh issues short-lived certificates to every sidecar and rotates them automatically, so services authenticate each other without any shared secret in code. A policy can then say 'only the checkout service may call billing' — and the mesh enforces it, whatever the application does.

Without the mesh, that policy is a hope: any service with network access can call any other. With it, identity is cryptographic and the policy is enforced at the proxy.`,
      examples: [
        {
          title: "mTLS policy: who may call billing?",
          code: String.raw`allowed = {"checkout", "refunds"}
for caller in ("checkout", "search", "refunds"):
    print(caller, "-> billing:", "allowed" if caller in allowed else "denied")`,
          expectedOutput: "checkout -> billing: allowed\nsearch -> billing: denied\nrefunds -> billing: allowed",
        },
      ],
    },
    {
      heading: "Traffic control: splits, mirrors, fault injection",
      text: `The mesh controls traffic at the proxy: split 5% to the canary, mirror production traffic to a shadow service for testing, inject faults — a 500ms delay, a 10% error rate — to test the caller's resilience without touching its code. Those are deployment and testing tools that used to need application changes, now done in configuration.

> Why it matters in production: the mesh is infrastructure for the fleet, not a feature for one service. Adopt it when the networking concerns — retries, encryption, observability — are being reimplemented in every service. Before that, a library is cheaper.`,
      examples: [
        {
          title: "A traffic split must add to 100",
          code: String.raw`split = {"v1": 95, "v2": 5}
print("split sums to:", sum(split.values()))
print("valid:", sum(split.values()) == 100)`,
          expectedOutput: "split sums to: 100\nvalid: True",
        },
      ],
    },
  ],
  challenge: {
    title: "Traffic split validation and weighted routing",
    prompt: `Implement \`validate_split(weights)\`: \`weights\` is a dict of version -> percentage; return True only when the weights sum to 100 and every weight is >= 0. Implement \`route(request_key, weights, seed=0)\`: deterministically pick a version by hashing \`f"{seed}:{request_key}"\` with md5, taking the hash modulo 100, and walking the versions in sorted order through their cumulative weights; return the version whose range contains the value. Implement \`mtls_allowed(caller, service, policy)\`: \`policy\` is a dict of service -> set of allowed callers; return True when the caller is allowed for the service.`,
    starter: String.raw`import hashlib


def validate_split(weights):
    """True when the weights sum to 100 and none is negative."""
    raise NotImplementedError("validate_split is not implemented yet")


def route(request_key, weights, seed=0):
    """Deterministic weighted routing by md5 hash of seed:key."""
    raise NotImplementedError("route is not implemented yet")


def mtls_allowed(caller, service, policy):
    """True when the caller is in the policy's allowed set for the service."""
    raise NotImplementedError("mtls_allowed is not implemented yet")
`,
    solution: String.raw`import hashlib


def validate_split(weights):
    """True when the weights sum to 100 and none is negative."""
    if not weights:
        return False
    if any(w < 0 for w in weights.values()):
        return False
    return sum(weights.values()) == 100


def route(request_key, weights, seed=0):
    """Deterministic weighted routing by md5 hash of seed:key."""
    digest = hashlib.md5(f"{seed}:{request_key}".encode()).hexdigest()
    value = int(digest, 16) % 100
    cumulative = 0
    for version in sorted(weights):
        cumulative += weights[version]
        if value < cumulative:
            return version
    return sorted(weights)[-1]


def mtls_allowed(caller, service, policy):
    """True when the caller is in the policy's allowed set for the service."""
    return caller in policy.get(service, set())
`,
    tests: String.raw`def test_validate():
    assert validate_split({"v1": 95, "v2": 5}) is True
    assert validate_split({"v1": 90, "v2": 5}) is False
    assert validate_split({"v1": 105, "v2": -5}) is False
    assert validate_split({}) is False


def test_route_deterministic():
    weights = {"v1": 90, "v2": 10}
    assert route("req-1", weights) == route("req-1", weights)
    assert route("req-1", weights, seed=1) in weights


def test_route_distribution():
    weights = {"v1": 90, "v2": 10}
    counts = {"v1": 0, "v2": 0}
    for i in range(1000):
        counts[route(f"req-{i}", weights)] += 1
    assert 50 < counts["v2"] < 160, f"v2 got {counts['v2']} of 1000"


def test_route_single_version():
    assert route("anything", {"v1": 100}) == "v1"


def test_mtls():
    policy = {"billing": {"checkout", "refunds"}}
    assert mtls_allowed("checkout", "billing", policy) is True
    assert mtls_allowed("search", "billing", policy) is False
    assert mtls_allowed("checkout", "search", policy) is False


def _run_tests():
    tests = [
        ("validate split", test_validate),
        ("route is deterministic", test_route_deterministic),
        ("route distribution", test_route_distribution),
        ("single version routing", test_route_single_version),
        ("mTLS policy", test_mtls),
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
      "Validation is two checks: no negative weight, and the sum is exactly 100. An empty split is not a valid split.",
      "Route by hashing seed:key, taking the hash modulo 100, and walking the sorted versions through their cumulative weights \u2014 the first version whose cumulative weight exceeds the value wins.",
      "Minimal fix: validate checks any(w < 0) and sum == 100; route hashes with md5, mods by 100, and walks sorted versions cumulatively; mtls_allowed checks membership in policy.get(service, set()).",
    ],
  },
  bugHunt: {
    title: "The canary that received all the traffic",
    prompt: `A 5% canary received 100% of traffic for an hour — the weights were ignored and every request went to the first version. The \`route\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`import hashlib


def route(request_key, weights, seed=0):
    digest = hashlib.md5(f"{seed}:{request_key}".encode()).hexdigest()
    value = int(digest, 16) % 100
    return sorted(weights)[0]
`,
    solution: String.raw`import hashlib


def route(request_key, weights, seed=0):
    digest = hashlib.md5(f"{seed}:{request_key}".encode()).hexdigest()
    value = int(digest, 16) % 100
    cumulative = 0
    for version in sorted(weights):
        cumulative += weights[version]
        if value < cumulative:
            return version
    return sorted(weights)[-1]
`,
    tests: String.raw`def test_canary_gets_some_traffic():
    weights = {"v1": 95, "v2": 5}
    counts = {"v1": 0, "v2": 0}
    for i in range(1000):
        counts[route(f"req-{i}", weights)] += 1
    assert 10 < counts["v2"] < 100, f"v2 got {counts['v2']} of 1000"


def test_deterministic():
    weights = {"v1": 90, "v2": 10}
    assert route("req-1", weights) == route("req-1", weights)


def test_single_version():
    assert route("x", {"v1": 100}) == "v1"


def _run_tests():
    tests = [
        ("canary gets some traffic", test_canary_gets_some_traffic),
        ("routing is deterministic", test_deterministic),
        ("single version", test_single_version),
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
      "The buggy route computes the hash value and then ignores it, always returning the first sorted version.",
      "Weighted routing needs the value to pick a range: walk the versions in order, accumulating weights, and return the first version whose cumulative weight exceeds the value.",
      "Minimal fix: accumulate weights over sorted versions and return the version where value < cumulative.",
    ],
  },
  quiz: [
    {
      question: "What is a sidecar in a service mesh?",
      options: [
        "A backup service",
        "A small proxy running next to each service instance that owns retries, timeouts, load balancing, encryption and telemetry",
        "A database replica",
        "A load balancer",
      ],
      answer: 1,
      explain: "The sidecar takes the networking concerns out of application code and into centrally configured infrastructure. The app calls a name; the sidecar does the rest.",
    },
    {
      question: "What does mutual TLS (mTLS) give you that plain TLS does not?",
      options: [
        "Faster encryption",
        "Both sides prove who they are, so a policy can say exactly which services may call which \u2014 and the mesh enforces it",
        "Longer certificates",
        "No certificates at all",
      ],
      answer: 1,
      explain: "Plain TLS authenticates the server to the client. mTLS authenticates both ways, so identity is cryptographic and the access policy is enforced at the proxy, not hoped for in code.",
    },
    {
      question: "A traffic split is {v1: 95, v2: 5}. What does the mesh do with a request?",
      options: [
        "It sends it to v1 always",
        "It routes it by a deterministic hash, so about 5% of requests reach v2",
        "It sends it to both",
        "It picks randomly each time with no consistency",
      ],
      answer: 1,
      explain: "Weighted routing hashes the request key into a 0\u201399 range and picks the version whose weight covers it. About 5% land on v2, deterministically per key.",
    },
    {
      question: "When is a service mesh worth its cost?",
      options: [
        "For any system with two services",
        "When the fleet is large enough that every service reimplementing retries, mTLS and observability costs more than the mesh",
        "Never",
        "Only for banks",
      ],
      answer: 1,
      explain: "The mesh adds a hop per call and a control plane to operate. It earns its keep when the networking concerns are duplicated across many services \u2014 before that, a library is cheaper.",
    },
    {
      question: "What is traffic mirroring in a mesh?",
      options: [
        "Copying traffic to a backup datacenter",
        "Sending a copy of production traffic to a shadow service for testing, without affecting the real response",
        "Load balancing",
        "Retrying a request",
      ],
      answer: 1,
      explain: "Mirroring lets a new version see real traffic and be measured against it, while users only ever get the response from the live version.",
    },
  ],
};
