import type { DayContent } from "../types";

/**
 * Day 67 — Microservices.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday67: DayContent = {
  day: 67,
  phase: 4,
  kind: "content",
  title: "Microservices",
  concept: "Boundaries, ownership, versioning",
  minutes: 80,
  sections: [
    {
      heading: "Services follow boundaries, not diagrams",
      text: `A microservice is a deployable that owns one bounded context — one coherent piece of the domain, with its own data, its own team, and its own release cycle. The boundary is the design: billing owns charges and refunds; orders owns carts and checkouts; neither reaches into the other's tables. When the boundary is right, teams move independently. When it is wrong — a service split down the middle of one transaction — every feature becomes a distributed transaction and a coordination meeting.

The test of a boundary is the change: if a feature routinely changes two services together, the boundary is in the wrong place. Merge them, or redraw it.`,
      examples: [
        {
          title: "A boundary is tested by the change",
          code: String.raw`# Feature 'refund an order' touches billing only: good boundary.
# Feature 'apply a discount' touches orders, pricing and billing: the
# boundary is wrong — pricing lives in two places.
features = {"refund": ["billing"], "discount": ["orders", "pricing", "billing"]}
for name, services in features.items():
    print(name, "touches", len(services), "service(s)")`,
          expectedOutput: "refund touches 1 service(s)\ndiscount touches 3 service(s)",
        },
      ],
    },
    {
      heading: "Ownership: one team, one service, one database",
      text: `Each service has one owning team, and that team owns the service's data, its schema, its uptime and its on-call. No shared databases: a shared database is a shared schema, and a shared schema means every team's deploy can break every other team. Services talk through versioned APIs and events, never through each other's tables.

Ownership also means the team feels the pain of its own choices. The team that ships a slow endpoint gets paged for it. That feedback loop is the whole point of the ownership model.`,
      examples: [
        {
          title: "No shared databases",
          code: String.raw`owners = {"billing": "team-payments", "orders": "team-checkout"}
print("billing db owner:", owners["billing"])
print("orders db owner:", owners["orders"])
print("a shared db would make both teams own one schema")`,
          expectedOutput: "billing db owner: team-payments\norders db owner: team-checkout\na shared db would make both teams own one schema",
        },
      ],
    },
    {
      heading: "Versioning: the contract is the API",
      text: `An API is a contract with every client that uses it, and contracts change carefully. Additive changes — a new optional field, a new endpoint — are safe. Breaking changes — removing a field, changing its meaning — need a new version, and the old version lives until its clients have moved. Semantic versioning names the change: a major bump means breaking, a minor bump means additive, a patch means a fix.

> Why it matters in production: the microservices bill is paid in versioning, observability and distributed transactions. The architecture earns its keep only when the boundaries are right and the ownership is real — otherwise it is a distributed monolith, which is the worst of both worlds.`,
      examples: [
        {
          title: "Semantic versioning, in one line",
          code: String.raw`def compatible(client_minor, server):
    major, minor, _ = (int(x) for x in server.split("."))
    return major == 1 and minor >= client_minor

print("server 1.4, client needs 1.2:", compatible(2, "1.4.0"))
print("server 2.0, client needs 1.2:", compatible(2, "2.0.0"))`,
          expectedOutput: "server 1.4, client needs 1.2: True\nserver 2.0, client needs 1.2: False",
        },
      ],
    },
  ],
  challenge: {
    title: "Semver compatibility and service ownership",
    prompt: `Implement \`parse_version(version)\` returning a \`(major, minor, patch)\` tuple of ints for a string like "1.4.2"; \`compatible(server, required_minor)\` returning True when the server is major 1 and its minor >= \`required_minor\` (major 2+ is a breaking change for a v1 client); \`is_breaking(old, new)\` returning True when the major version changed; \`owner_of(service, owners)\` returning the owning team, or "unowned" when the service has no owner.`,
    starter: String.raw`def parse_version(version):
    """Parse "1.4.2" into (1, 4, 2)."""
    raise NotImplementedError("parse_version is not implemented yet")


def compatible(server, required_minor):
    """True when server is major 1 and minor >= required_minor."""
    raise NotImplementedError("compatible is not implemented yet")


def is_breaking(old, new):
    """True when the major version changed between old and new."""
    raise NotImplementedError("is_breaking is not implemented yet")


def owner_of(service, owners):
    """Owning team for the service, or "unowned"."""
    raise NotImplementedError("owner_of is not implemented yet")
`,
    solution: String.raw`def parse_version(version):
    """Parse "1.4.2" into (1, 4, 2)."""
    parts = version.split(".")
    return (int(parts[0]), int(parts[1]), int(parts[2]))


def compatible(server, required_minor):
    """True when server is major 1 and minor >= required_minor."""
    major, minor, _ = parse_version(server)
    return major == 1 and minor >= required_minor


def is_breaking(old, new):
    """True when the major version changed between old and new."""
    return parse_version(old)[0] != parse_version(new)[0]


def owner_of(service, owners):
    """Owning team for the service, or "unowned"."""
    return owners.get(service, "unowned")
`,
    tests: String.raw`def test_parse():
    assert parse_version("1.4.2") == (1, 4, 2)
    assert parse_version("2.0.0") == (2, 0, 0)


def test_compatible():
    assert compatible("1.4.0", 2) is True
    assert compatible("1.2.0", 2) is True
    assert compatible("1.1.0", 2) is False
    assert compatible("2.0.0", 2) is False


def test_breaking():
    assert is_breaking("1.4.2", "2.0.0") is True
    assert is_breaking("1.4.2", "1.5.0") is False
    assert is_breaking("1.4.2", "1.4.3") is False


def test_owner():
    owners = {"billing": "team-payments"}
    assert owner_of("billing", owners) == "team-payments"
    assert owner_of("orders", owners) == "unowned"


def _run_tests():
    tests = [
        ("parse version", test_parse),
        ("compatibility", test_compatible),
        ("breaking change", test_breaking),
        ("owner lookup", test_owner),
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
      "Split the version string on '.' and convert each part to an int \u2014 the tuple comparison then works naturally.",
      "Compatibility for a v1 client needs two things: major == 1, and minor >= the required minor. Either one failing is incompatible.",
      "Minimal fix: parse_version splits and ints the parts; compatible checks major == 1 and minor >= required_minor; is_breaking compares the majors; owner_of uses .get with 'unowned'.",
    ],
  },
  bugHunt: {
    title: "The compatibility check that rejected equal versions",
    prompt: `Clients on minor version 2 were rejected by a server on 1.2.0 — the exact version they needed. The \`compatible\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def parse_version(version):
    parts = version.split(".")
    return (int(parts[0]), int(parts[1]), int(parts[2]))


def compatible(server, required_minor):
    major, minor, _ = parse_version(server)
    return major == 1 and minor > required_minor
`,
    solution: String.raw`def parse_version(version):
    parts = version.split(".")
    return (int(parts[0]), int(parts[1]), int(parts[2]))


def compatible(server, required_minor):
    major, minor, _ = parse_version(server)
    return major == 1 and minor >= required_minor
`,
    tests: String.raw`def test_equal_minor_is_compatible():
    assert compatible("1.2.0", 2) is True


def test_higher_minor_is_compatible():
    assert compatible("1.4.0", 2) is True


def test_lower_minor_is_not():
    assert compatible("1.1.0", 2) is False


def test_major_two_is_not():
    assert compatible("2.0.0", 2) is False


def _run_tests():
    tests = [
        ("equal minor is compatible", test_equal_minor_is_compatible),
        ("higher minor is compatible", test_higher_minor_is_compatible),
        ("lower minor is not", test_lower_minor_is_not),
        ("major two is not", test_major_two_is_not),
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
      "A server on 1.2.0 serves a client that needs minor 2 \u2014 the versions are equal, and equal should be enough.",
      "The buggy check uses strict > on the minor version, so the exact required version is rejected.",
      "Minimal fix: use >= instead of > for the minor comparison.",
    ],
  },
  quiz: [
    {
      question: "What decides where a microservice boundary goes?",
      options: [
        "Team size",
        "The bounded context \u2014 one coherent piece of the domain, with its own data and team",
        "The database schema",
        "The programming language",
      ],
      answer: 1,
      explain: "Boundaries follow the domain, not the org chart or the tech. A feature that routinely changes two services together means the boundary is in the wrong place.",
    },
    {
      question: "Why must services never share a database?",
      options: [
        "Databases are expensive",
        "A shared database is a shared schema \u2014 every team's deploy can break every other team",
        "It is slower",
        "It violates the licence",
      ],
      answer: 1,
      explain: "A shared database couples teams at the schema level, which is the tightest coupling there is. Services talk through versioned APIs and events, never through each other's tables.",
    },
    {
      question: "What does a major version bump mean in semantic versioning?",
      options: [
        "A new feature",
        "A breaking change \u2014 clients may need to change",
        "A bug fix",
        "A performance improvement",
      ],
      answer: 1,
      explain: "Major means breaking: a removed field or a changed meaning. Minor means additive, patch means a fix. The major bump is the warning.",
    },
    {
      question: "A service has no owning team. What is the problem?",
      options: [
        "None \u2014 shared ownership is fine",
        "Nobody owns its uptime, its schema or its on-call \u2014 so nobody feels its pain or fixes it",
        "It will be faster",
        "It cannot be deployed",
      ],
      answer: 1,
      explain: "Ownership is the feedback loop: the team that ships a slow endpoint gets paged for it. An unowned service has no loop, so it rots.",
    },
    {
      question: "What is a 'distributed monolith'?",
      options: [
        "A very large monolith",
        "Microservices with wrong boundaries \u2014 all the costs of distribution with none of the independence, because every change still spans services",
        "A monolith deployed on many machines",
        "A service mesh",
      ],
      answer: 1,
      explain: "Split down the middle of one transaction, services become a monolith with network calls: every feature is a distributed transaction and a coordination meeting.",
    },
  ],
};
