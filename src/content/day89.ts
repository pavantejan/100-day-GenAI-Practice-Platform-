import type { DayContent } from "./types";

export const day89: DayContent = {
  day: 89,
  phase: 5,
  kind: "content",
  title: "Auth and security",
  concept: "Per-user retrieval filtering, no cross-user leaks",
  minutes: 80,
  sections: [
    {
      heading: "Tokens prove who is asking",
      text: `A token is a signed statement: this user id, valid until this time, signed with a secret only the server knows. The server verifies the signature and the expiry on every request — a token with a forged user id fails the signature check, and an expired token fails the time check. Secrets live in environment variables or a secret manager, never in code and never in a log. Short expiries (minutes to an hour) plus a refresh flow limit the damage when a token leaks.`,
      examples: [
        {
          title: "A signed token",
          code: String.raw`import hashlib
import hmac

SECRET = "s3cret"

def make_token(user_id, expiry):
    payload = f"{user_id}:{expiry}"
    sig = hmac.new(SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()
    return payload + ":" + sig

print(make_token("u1", 1000))`,
          expectedOutput: "u1:1000:44043395091528ba83b9be42a9ee5613f8e76b7ea6df714cdac171f185e9061b",
        },
      ],
    },
    {
      heading: "Filter first, rank second",
      text: `The most dangerous retrieval bug is also the quietest: rank all documents, take the top k, then filter to the user's own. If another user's documents outrank the caller's, the caller gets fewer results — or, if the filter is forgotten entirely, someone else's private notes. The filter must run before the ranking: restrict to the caller's documents first, then take the top k from that set. Per-user filtering is not a feature; it is the security boundary of the whole product.`,
      examples: [
        {
          title: "Only the caller's documents",
          code: String.raw`docs = [
    {"id": "d1", "user_id": "u1", "text": "u1 private note"},
    {"id": "d2", "user_id": "u2", "text": "u2 private note"},
    {"id": "d3", "user_id": "u1", "text": "u1 second note"},
]

def retrieve(user_id, docs):
    return [d for d in docs if d["user_id"] == user_id]

print([d["id"] for d in retrieve("u1", docs)])`,
          expectedOutput: "['d1', 'd3']",
        },
      ],
    },
    {
      heading: "Expiry is a security control, not a nicety",
      text: `An expired token that still works is a token that never dies — a leaked credential stays valid forever. Check now against expiry on every verification, and treat a missing or malformed token as unauthenticated, never as a default user. The same discipline applies to API keys: rotate them, scope them to one purpose, and revoke them the moment they appear anywhere they should not.`,
      examples: [
        {
          title: "Expiry check",
          code: String.raw`def is_expired(expiry, now):
    return now > expiry

print("expired?", is_expired(1000, 1500))
print("expired?", is_expired(1000, 500))`,
          expectedOutput: "expired? True\nexpired? False",
        },
      ],
    },
  ],
  challenge: {
    title: "Tokens and per-user retrieval",
    prompt: `Implement verify_token(token, now): split the token into user_id, expiry, signature; recompute the HMAC and reject on mismatch (use hmac.compare_digest); reject when now > expiry; otherwise return the user_id. Implement retrieve_for_user(user_id, docs, top_k=2): filter to the user's docs FIRST, sort by score descending, return the top_k.`,
    starter: String.raw`import hashlib
import hmac

SECRET = "s3cret"


def make_token(user_id, expiry):
    payload = f"{user_id}:{expiry}"
    sig = hmac.new(SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()
    return payload + ":" + sig


def verify_token(token, now):
    """Return the user_id if the signature matches and the
    token has not expired (now <= expiry), else None."""
    raise NotImplementedError("verify_token is not implemented yet")


def retrieve_for_user(user_id, docs, top_k=2):
    """Return the top_k docs belonging to user_id, filtered
    BEFORE ranking. Each doc has 'user_id' and 'score'."""
    raise NotImplementedError("retrieve_for_user is not implemented yet")
`,
    solution: String.raw`import hashlib
import hmac

SECRET = "s3cret"


def make_token(user_id, expiry):
    payload = f"{user_id}:{expiry}"
    sig = hmac.new(SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()
    return payload + ":" + sig


def verify_token(token, now):
    """Return the user_id if the signature matches and the
    token has not expired (now <= expiry), else None."""
    try:
        user_id, expiry, sig = token.split(":")
    except ValueError:
        return None
    payload = f"{user_id}:{expiry}"
    expected = hmac.new(SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig, expected):
        return None
    if now > int(expiry):
        return None
    return user_id


def retrieve_for_user(user_id, docs, top_k=2):
    """Return the top_k docs belonging to user_id, filtered
    BEFORE ranking. Each doc has 'user_id' and 'score'."""
    owned = [d for d in docs if d["user_id"] == user_id]
    owned.sort(key=lambda d: d["score"], reverse=True)
    return owned[:top_k]
`,
    tests: String.raw`def test_valid_token():
    token = make_token("u1", 1000)
    assert verify_token(token, now=500) == "u1"


def test_expired_token_rejected():
    token = make_token("u1", 1000)
    assert verify_token(token, now=1500) is None


def test_tampered_token_rejected():
    token = make_token("u1", 1000)
    parts = token.split(":")
    bad = parts[0] + ":" + parts[1] + ":0" * 64
    assert verify_token(bad, now=500) is None
    swapped = "u2:" + parts[1] + ":" + parts[2]
    assert verify_token(swapped, now=500) is None


def test_retrieval_filters_before_ranking():
    docs = [
        {"id": "a", "user_id": "u2", "score": 0.99},
        {"id": "b", "user_id": "u1", "score": 0.80},
        {"id": "c", "user_id": "u1", "score": 0.70},
        {"id": "d", "user_id": "u1", "score": 0.60},
    ]
    got = retrieve_for_user("u1", docs, top_k=2)
    assert [d["id"] for d in got] == ["b", "c"], got


def test_retrieval_never_leaks():
    docs = [
        {"id": "a", "user_id": "u2", "score": 0.99},
        {"id": "b", "user_id": "u2", "score": 0.98},
    ]
    assert retrieve_for_user("u1", docs, top_k=2) == []

def _run_tests():
    tests = [
        ("valid token verifies", test_valid_token),
        ("expired token rejected", test_expired_token_rejected),
        ("tampered token rejected", test_tampered_token_rejected),
        ("retrieval filters before ranking", test_retrieval_filters_before_ranking),
        ("retrieval never leaks", test_retrieval_never_leaks),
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
      "verify_token: split on ':', recompute the signature over user_id:expiry, compare, then check the time.",
      "A tampered user id changes the payload, so the signature check catches it \u2014 if you verify the signature at all.",
      "Minimal fix: verify signature with compare_digest and expiry with now > int(expiry); retrieve filters by user_id before sorting and slicing.",
    ],
  },
  bugHunt: {
    title: "The leak that only shows up under load",
    prompt: `Users report seeing fewer of their own documents when the system is busy — and once, a support ticket showed a snippet of another user's note. Retrieval filters by user id, so how? Find the bug.`,
    starter: String.raw`def retrieve_for_user(user_id, docs, top_k=2):
    ranked = sorted(docs, key=lambda d: d["score"], reverse=True)
    top = ranked[:top_k]
    return [d for d in top if d["user_id"] == user_id]
`,
    solution: String.raw`def retrieve_for_user(user_id, docs, top_k=2):
    owned = [d for d in docs if d["user_id"] == user_id]
    owned.sort(key=lambda d: d["score"], reverse=True)
    return owned[:top_k]
`,
    tests: String.raw`def test_own_docs_not_crowded_out():
    docs = [
        {"id": "a", "user_id": "u2", "score": 0.99},
        {"id": "b", "user_id": "u2", "score": 0.98},
        {"id": "c", "user_id": "u1", "score": 0.80},
        {"id": "d", "user_id": "u1", "score": 0.70},
    ]
    got = retrieve_for_user("u1", docs, top_k=2)
    assert [d["id"] for d in got] == ["c", "d"], f"got {[d['id'] for d in got]}"


def test_no_leak():
    docs = [
        {"id": "a", "user_id": "u2", "score": 0.99},
        {"id": "b", "user_id": "u1", "score": 0.50},
    ]
    got = retrieve_for_user("u1", docs, top_k=1)
    assert all(d["user_id"] == "u1" for d in got)

def _run_tests():
    tests = [
        ("own docs not crowded out", test_own_docs_not_crowded_out),
        ("no cross-user leak", test_no_leak),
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
      "The filter exists \u2014 but when does it run relative to the ranking and the top-k cut?",
      "Ranking first and slicing to top_k before filtering means other users' docs can crowd the caller's docs out of the result.",
      "Minimal fix: filter to the caller's docs first, then sort and take top_k from that set only.",
    ],
  },
  quiz: [
    {
      question: "What does verifying a token's signature prove?",
      options: [
        "The token is fresh",
        "The token was issued by someone holding the secret, and its contents were not tampered with",
        "The user is an admin",
        "The token will never expire",
      ],
      answer: 1,
      explain: "The signature binds the payload to the secret. Change one character of the user id and the signature stops matching.",
    },
    {
      question: "Why must retrieval filter BEFORE ranking, not after?",
      options: [
        "It is faster",
        "Ranking first lets other users' documents occupy the top-k slots, crowding out \u2014 or leaking \u2014 the caller's own docs",
        "Sorting needs a filter",
        "It uses less memory",
      ],
      answer: 1,
      explain: "Filter-then-rank guarantees the top k come from the caller's set. Rank-then-filter guarantees nothing.",
    },
    {
      question: "An expired token is accepted. What is the real risk?",
      options: [
        "Users stay logged in longer",
        "A leaked token never dies \u2014 the credential stays valid forever",
        "The server gets slower",
        "Nothing, expiry is cosmetic",
      ],
      answer: 1,
      explain: "Expiry bounds the damage of a leak. Without the check, a stolen token is a permanent key.",
    },
    {
      question: "Where should API secrets live?",
      options: [
        "In the source code",
        "In environment variables or a secret manager, never in code or logs",
        "In the database",
        "In a comment",
      ],
      answer: 1,
      explain: "Code gets copied, logged and leaked. Secrets belong in a store built for them, with rotation and revocation.",
    },
    {
      question: "A token fails to parse (wrong number of parts). What should verify do?",
      options: [
        "Treat it as the admin user",
        "Return None \u2014 malformed means unauthenticated, never a default user",
        "Try to fix it",
        "Crash the server",
      ],
      answer: 1,
      explain: "Fail closed: anything unverifiable is unauthenticated. A default user on parse failure is a backdoor.",
    },
  ],
};
