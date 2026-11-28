import type { DayContent } from "../types";

/**
 * Day 63 — Security architecture.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday63: DayContent = {
  day: 63,
  phase: 4,
  kind: "content",
  title: "Security architecture",
  concept: "Auth, secrets, network segmentation",
  minutes: 80,
  sections: [
    {
      heading: "Defence in depth: no single wall",
      text: `Security architecture is layers, because every layer fails sometimes. The network layer segments: the database lives in a private subnet that the internet cannot reach, and only the application tier can talk to it. The identity layer authenticates every caller — services included, with short-lived credentials, not a shared password from 2019. The data layer encrypts at rest and in transit. A breach has to cross all of them, not one.

The perimeter is not the wall; it is the outermost layer. Assume it will be crossed, and design so the crossing buys the attacker almost nothing.`,
      examples: [
        {
          title: "Segmentation: who can reach the database?",
          code: String.raw`can_reach_db = {"internet": False, "app tier": True, "admin vpn": True}
for who, allowed in can_reach_db.items():
    print(who, "-> db:", "allowed" if allowed else "blocked")`,
          expectedOutput: "internet -> db: blocked\napp tier -> db: allowed\nadmin vpn -> db: allowed",
        },
      ],
    },
    {
      heading: "Secrets: short-lived, rotated, never in code",
      text: `A secret in source control is a secret in every clone, every backup, and every future leak of the repository — and removing it from the code does not remove it from history. Secrets live in a secret manager, are injected at runtime, are short-lived where possible, and are rotated on a schedule. A database password that is 90 days old is a password that has had 90 days to leak.

Service-to-service auth is the same idea: each service gets its own identity and a token that expires in minutes or hours, not a shared key that never expires. When a service is compromised, you revoke its identity — you do not re-key the world.`,
      examples: [
        {
          title: "A 90-day-old secret is overdue for rotation",
          code: String.raw`age_days = 95
print("secret age:", age_days, "days")
print("rotation due:", age_days > 90)`,
          expectedOutput: "secret age: 95 days\nrotation due: True",
        },
        {
          title: "Short-lived tokens limit the blast radius",
          code: String.raw`print("a leaked 1-hour token is useful for 1 hour")
print("a leaked never-expiring key is useful forever")`,
          expectedOutput: "a leaked 1-hour token is useful for 1 hour\na leaked never-expiring key is useful forever",
        },
      ],
    },
    {
      heading: "Authorisation: who, what, which",
      text: `Authentication answers 'who are you'; authorisation answers 'what may you do, to which resource'. The check needs all three: the role, the action, and the resource. A check that looks at the role alone — 'admins can delete' — without checking which tenant's data is being deleted, is a privilege escalation waiting for a curious admin.

> Why it matters in production: the most expensive security incidents are rarely exotic exploits. They are a secret in a repo, a token that never expired, and an authorisation check that forgot the resource. The architecture that prevents them is boring, layered, and reviewed.`,
      examples: [
        {
          title: "Authorisation needs role, action AND resource",
          code: String.raw`policy = {("admin", "delete", "tenant-a"): True, ("admin", "delete", "tenant-b"): False}
print("admin deleting tenant-a data:", policy[("admin", "delete", "tenant-a")])
print("admin deleting tenant-b data:", policy[("admin", "delete", "tenant-b")])`,
          expectedOutput: "admin deleting tenant-a data: True\nadmin deleting tenant-b data: False",
        },
      ],
    },
  ],
  challenge: {
    title: "Authorisation, token expiry and secret rotation",
    prompt: `Implement \`authorize(role, resource, action, policy)\`: \`policy\` is a set of \`(role, resource, action)\` tuples that are allowed; return True only when the exact tuple is in the policy. Implement \`token_valid(exp, now)\` returning True when \`now < exp\`. Implement \`secret_due_rotation(age_days, max_age_days=90)\` returning True when \`age_days > max_age_days\`.`,
    starter: String.raw`def authorize(role, resource, action, policy):
    """True only when (role, resource, action) is in the policy."""
    raise NotImplementedError("authorize is not implemented yet")


def token_valid(exp, now):
    """True while the token has not expired (now < exp)."""
    raise NotImplementedError("token_valid is not implemented yet")


def secret_due_rotation(age_days, max_age_days=90):
    """True when the secret is older than the maximum age."""
    raise NotImplementedError("secret_due_rotation is not implemented yet")
`,
    solution: String.raw`def authorize(role, resource, action, policy):
    """True only when (role, resource, action) is in the policy."""
    return (role, resource, action) in policy


def token_valid(exp, now):
    """True while the token has not expired (now < exp)."""
    return now < exp


def secret_due_rotation(age_days, max_age_days=90):
    """True when the secret is older than the maximum age."""
    return age_days > max_age_days
`,
    tests: String.raw`def test_authorize_exact():
    policy = {("admin", "tenant-a", "delete"), ("viewer", "tenant-a", "read")}
    assert authorize("admin", "tenant-a", "delete", policy) is True
    assert authorize("viewer", "tenant-a", "read", policy) is True


def test_authorize_wrong_resource():
    policy = {("admin", "tenant-a", "delete")}
    assert authorize("admin", "tenant-b", "delete", policy) is False


def test_authorize_wrong_action():
    policy = {("admin", "tenant-a", "delete")}
    assert authorize("admin", "tenant-a", "read", policy) is False


def test_authorize_unknown_role():
    policy = {("admin", "tenant-a", "delete")}
    assert authorize("viewer", "tenant-a", "delete", policy) is False


def test_token_expiry():
    assert token_valid(1000, 999) is True
    assert token_valid(1000, 1000) is False
    assert token_valid(1000, 1001) is False


def test_rotation():
    assert secret_due_rotation(95) is True
    assert secret_due_rotation(90) is False
    assert secret_due_rotation(30) is False
    assert secret_due_rotation(31, max_age_days=30) is True


def _run_tests():
    tests = [
        ("authorize exact match", test_authorize_exact),
        ("wrong resource denied", test_authorize_wrong_resource),
        ("wrong action denied", test_authorize_wrong_action),
        ("unknown role denied", test_authorize_unknown_role),
        ("token expiry", test_token_expiry),
        ("rotation schedule", test_rotation),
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
      "Authorisation is a membership test on the full tuple \u2014 role, resource and action together. Any part missing is a denial.",
      "A token is valid while now is strictly before exp; at exp itself it is already expired.",
      "Minimal fix: authorize checks (role, resource, action) in policy; token_valid is now < exp; secret_due_rotation is age_days > max_age_days.",
    ],
  },
  bugHunt: {
    title: "The authorisation check that forgot the tenant",
    prompt: `An admin deleted another tenant's data: the check confirmed the role was 'admin' and never looked at which tenant the data belonged to. The \`authorize\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def authorize(role, resource, action, policy):
    for allowed_role, _, allowed_action in policy:
        if role == allowed_role and action == allowed_action:
            return True
    return False
`,
    solution: String.raw`def authorize(role, resource, action, policy):
    return (role, resource, action) in policy
`,
    tests: String.raw`def test_cross_tenant_denied():
    policy = {("admin", "tenant-a", "delete")}
    assert authorize("admin", "tenant-b", "delete", policy) is False


def test_same_tenant_allowed():
    policy = {("admin", "tenant-a", "delete")}
    assert authorize("admin", "tenant-a", "delete", policy) is True


def test_wrong_action_denied():
    policy = {("admin", "tenant-a", "delete")}
    assert authorize("admin", "tenant-a", "read", policy) is False


def _run_tests():
    tests = [
        ("cross-tenant denied", test_cross_tenant_denied),
        ("same tenant allowed", test_same_tenant_allowed),
        ("wrong action denied", test_wrong_action_denied),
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
      "The check loops over the policy but ignores one of the three fields. Which one?",
      "It compares role and action but throws the resource away with an underscore \u2014 so any tenant's data passes for an admin.",
      "Minimal fix: check the full (role, resource, action) tuple against the policy.",
    ],
  },
  quiz: [
    {
      question: "What is defence in depth?",
      options: [
        "One very strong firewall",
        "Layers \u2014 network, identity, data \u2014 so a breach must cross all of them, not one",
        "Encrypting everything twice",
        "Hiring more security engineers",
      ],
      answer: 1,
      explain: "Every layer fails sometimes. Segmentation, short-lived credentials and encryption together mean one crossed layer buys the attacker almost nothing.",
    },
    {
      question: "Why must secrets never live in source control?",
      options: [
        "They make the repo bigger",
        "A secret in git is in every clone and backup, and removing it from the code does not remove it from history",
        "Secret managers are cheaper",
        "Code review would catch it",
      ],
      answer: 1,
      explain: "Git history keeps the secret forever, in every copy of the repo. A leaked secret must be revoked, not just deleted from the current code.",
    },
    {
      question: "Why should service tokens be short-lived?",
      options: [
        "To make services faster",
        "To limit the blast radius: a leaked one-hour token is useful for one hour, a never-expiring key forever",
        "To save memory",
        "To simplify rotation",
      ],
      answer: 1,
      explain: "Expiry bounds the damage of a leak. When a service is compromised, you revoke its identity instead of re-keying the world.",
    },
    {
      question: "An admin can delete tenant-a's data. Should they be able to delete tenant-b's?",
      options: [
        "Yes \u2014 admins can delete anything",
        "No \u2014 authorisation checks role, action AND resource; the tenant is part of the check",
        "Only on weekends",
        "Only if they ask first",
      ],
      answer: 1,
      explain: "A role-only check is a privilege escalation. The resource \u2014 which tenant's data \u2014 is part of the authorisation decision, every time.",
    },
    {
      question: "Why does the database live in a private subnet?",
      options: [
        "To make it faster",
        "So the internet cannot reach it directly \u2014 only the application tier can",
        "To save IP addresses",
        "To hide it from developers",
      ],
      answer: 1,
      explain: "Segmentation means the database has no public path at all. An attacker must cross the application tier first, and that tier is a much smaller target.",
    },
  ],
};
