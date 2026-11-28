import type { DayContent } from "../types";

/**
 * Interview Day 64 — Design: URL shortener and hashing.
 * Verified: the reference solution passes all tests, the buggy version
 * fails the round-trip tests (see scripts/verify-content.mjs).
 */
export const iday64: DayContent = {
  day: 64,
  phase: 4,
  kind: "content",
  title: "Design: URL shortener and hashing",
  concept: "Design a URL shortener, then code the codec",
  minutes: 80,
  sections: [
    {
      heading: "The design: a counter, a codec, and two maps",
      text: `A URL shortener turns a long URL into a short one like \`sho.rt/3d7\` and back again. The design has three parts: a way to mint short codes, a way to store the mapping, and a redirect that looks the code up.

The classic minting strategy is a counter. Every new URL gets the next integer id (1, 2, 3, …), and the id is written in base 62 — digits plus lowercase plus uppercase letters — so id 12345 becomes the short code \`3d7\`. Base 62 packs about 62^6 ≈ 56 billion codes into 6 characters, and the codes are short, opaque and collision-free by construction, because the counter never repeats.

Two hash maps complete the service: short code → long URL for redirects, and long URL → short code so shortening the same URL twice returns the same code (idempotency). In production the maps live in a database, the counter in an atomic increment (a database sequence or Redis INCR), and the redirect is a 301 so browsers cache it.

The alternative minting strategy is hashing the URL and taking the first few characters. It needs no counter, but two different URLs can hash to the same prefix, so you must detect collisions and retry with a salt — more moving parts for no benefit at interview scale.`,
      examples: [
        {
          title: "Base 62 packs a counter into a few characters",
          code: String.raw`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def encode_id(n):
    if n == 0:
        return ALPHABET[0]
    out = ""
    while n > 0:
        out = ALPHABET[n % 62] + out
        n //= 62
    return out

print(encode_id(0))     # 0
print(encode_id(61))    # Z — the last single character
print(encode_id(62))    # 10 — two characters from here on
print(encode_id(12345)) # 3d7`,
          expectedOutput: "0\nZ\n10\n3d7",
        },
      ],
    },
    {
      heading: "Decoding is the reverse walk",
      text: `Decoding walks the code left to right, treating it as a base-62 number: start at 0, and for each character, multiply the running total by 62 and add the character's index in the alphabet. \`3d7\` decodes as ((3 × 62 + 13) × 62 + 7) = 12345 — the exact reverse of encoding.

The one thing that must match between encode and decode is the alphabet order. If encode uses digits-then-lowercase-then-uppercase but decode looks characters up in a different order, every multi-character code decodes to the wrong id. That mismatch is the classic bug in this problem, and it only shows up for ids of 62 and above — single-character codes decode correctly under any alphabet that agrees on the first 62 positions, which is why tests must include a two-character code.

> Why it matters in an interview: the URL shortener is the design question that turns into code. Interviewers check the counter-plus-base62 choice, the two maps, idempotency, and a decode that is the exact inverse of encode.`,
      examples: [
        {
          title: "Decode is encode run backwards",
          code: String.raw`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def encode_id(n):
    if n == 0:
        return ALPHABET[0]
    out = ""
    while n > 0:
        out = ALPHABET[n % 62] + out
        n //= 62
    return out

def decode_id(code):
    n = 0
    for ch in code:
        n = n * 62 + ALPHABET.index(ch)
    return n

for n in [0, 1, 61, 62, 12345, 999999]:
    print(n, decode_id(encode_id(n)))`,
          expectedOutput: "0 0\n1 1\n61 61\n62 62\n12345 12345\n999999 999999",
        },
        {
          title: "The shortener: two maps and a counter",
          code: String.raw`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def encode_id(n):
    if n == 0:
        return ALPHABET[0]
    out = ""
    while n > 0:
        out = ALPHABET[n % 62] + out
        n //= 62
    return out

class Shortener:
    def __init__(self):
        self.counter = 0
        self.long_to_short = {}
        self.short_to_long = {}

    def shorten(self, long_url):
        if long_url in self.long_to_short:
            return self.long_to_short[long_url]
        self.counter += 1
        code = encode_id(self.counter)
        short = "https://sho.rt/" + code
        self.long_to_short[long_url] = short
        self.short_to_long[short] = long_url
        return short

    def expand(self, short_url):
        return self.short_to_long.get(short_url, "")

s = Shortener()
a = s.shorten("https://example.com/a/very/long/page")
print(a)
print(s.shorten("https://example.com/a/very/long/page"))  # same code
print(s.expand(a))`,
          expectedOutput: "https://sho.rt/1\nhttps://sho.rt/1\nhttps://example.com/a/very/long/page",
        },
      ],
    },
    {
      heading: "Scale, collisions, and what the interviewer really asks",
      text: `At interview scale the follow-ups are: what if two servers mint ids at once (a single counter becomes a bottleneck, so use ranges — server A mints 1–1,000,000, server B mints 1,000,001–2,000,000 — or a distributed id generator); what if a code is requested a million times a second (cache the hot mappings, put a CDN in front of the redirect); and what if a user wants a custom alias (check the alias against the code map first, and reserve words like \`admin\` and \`login\`).

Expiry and analytics are the usual extensions: store a created-at timestamp and an expiry with each mapping, and count redirects per code. None of that changes the core, which is what you code: counter, base-62 codec, two maps, idempotent shorten, empty string for an unknown code.`,
      examples: [
        {
          title: "Unknown codes expand to nothing",
          code: String.raw`class Shortener:
    def __init__(self):
        self.short_to_long = {"https://sho.rt/1": "https://example.com/home"}

    def expand(self, short_url):
        return self.short_to_long.get(short_url, "")

s = Shortener()
print(repr(s.expand("https://sho.rt/1")))
print(repr(s.expand("https://sho.rt/zzz")))  # never minted`,
          expectedOutput: "'https://example.com/home'\n''",
        },
      ],
    },
  ],
  challenge: {
    title: "URL shortener codec",
    prompt: `Implement \`Codec\` with \`encode(longUrl)\` and \`decode(shortUrl)\`. \`encode\` returns a short URL of the form \`https://sho.rt/<code>\` where \`<code>\` is a base-62 encoding of a counter that starts at 1 and increments per new URL. Encoding the same long URL twice must return the same short URL. \`decode\` returns the original long URL, or \`""\` for a code that was never minted. Use the alphabet digits + lowercase + uppercase, in that order.`,
    starter: String.raw`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"


class Codec:
    """URL shortener: counter + base-62 codec, two maps."""

    def __init__(self):
        raise NotImplementedError("Codec is not implemented yet")

    def encode(self, longUrl):
        raise NotImplementedError("Codec is not implemented yet")

    def decode(self, shortUrl):
        raise NotImplementedError("Codec is not implemented yet")
`,
    solution: String.raw`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"


def _encode_id(n):
    if n == 0:
        return ALPHABET[0]
    out = ""
    while n > 0:
        out = ALPHABET[n % 62] + out
        n //= 62
    return out


def _decode_id(code):
    n = 0
    for ch in code:
        n = n * 62 + ALPHABET.index(ch)
    return n


class Codec:
    """URL shortener: counter + base-62 codec, two maps."""

    def __init__(self):
        self.counter = 0
        self.long_to_short = {}
        self.short_to_long = {}

    def encode(self, longUrl):
        if longUrl in self.long_to_short:
            return self.long_to_short[longUrl]
        self.counter += 1
        short = "https://sho.rt/" + _encode_id(self.counter)
        self.long_to_short[longUrl] = short
        self.short_to_long[short] = longUrl
        return short

    def decode(self, shortUrl):
        return self.short_to_long.get(shortUrl, "")
`,
    tests: String.raw`def test_round_trip():
    c = Codec()
    url = "https://example.com/a/very/long/page"
    short = c.encode(url)
    assert short.startswith("https://sho.rt/")
    assert c.decode(short) == url


def test_first_code_is_one():
    c = Codec()
    assert c.encode("https://example.com/one") == "https://sho.rt/1"


def test_idempotent_encode():
    c = Codec()
    url = "https://example.com/same"
    assert c.encode(url) == c.encode(url)
    assert c.encode(url) == "https://sho.rt/1"


def test_different_urls_different_codes():
    c = Codec()
    a = c.encode("https://example.com/a")
    b = c.encode("https://example.com/b")
    assert a != b
    assert c.decode(a) == "https://example.com/a"
    assert c.decode(b) == "https://example.com/b"


def test_base62_two_char_codes():
    c = Codec()
    for i in range(61):
        c.encode(f"https://example.com/{i}")
    # The 62nd new URL gets id 62 -> code "10"
    short = c.encode("https://example.com/sixty-two")
    assert short == "https://sho.rt/10"
    assert c.decode(short) == "https://example.com/sixty-two"


def test_unknown_code():
    c = Codec()
    assert c.decode("https://sho.rt/zzz") == ""


def _run_tests():
    tests = [
        ("round trip", test_round_trip),
        ("first code is 1", test_first_code_is_one),
        ("idempotent encode", test_idempotent_encode),
        ("different urls, different codes", test_different_urls_different_codes),
        ("base-62 two-char codes", test_base62_two_char_codes),
        ("unknown code", test_unknown_code),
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
      "Mint ids from a counter starting at 1, and write each id in base 62 with the alphabet digits + lowercase + uppercase.",
      "Keep two maps: long URL -> short URL (for idempotency) and short URL -> long URL (for decode).",
      "Minimal fix: decode walks the code left to right with n = n * 62 + ALPHABET.index(ch) — the same 62 and the same alphabet order as encode.",
    ],
  },
  bugHunt: {
    title: "The codec that decodes to the wrong id",
    prompt: `This shortener encodes correctly but decodes multi-character codes to the wrong id, so long URLs come back wrong once the counter passes 61. The tests below pin down the behaviour. Find the bug and fix it — one number in the decode loop is wrong.`,
    starter: String.raw`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"


def _encode_id(n):
    if n == 0:
        return ALPHABET[0]
    out = ""
    while n > 0:
        out = ALPHABET[n % 62] + out
        n //= 62
    return out


def _decode_id(code):
    n = 0
    for ch in code:
        n = n * 61 + ALPHABET.index(ch)
    return n


class Codec:
    def __init__(self):
        self.counter = 0
        self.long_to_short = {}
        self.short_to_long = {}

    def encode(self, longUrl):
        if longUrl in self.long_to_short:
            return self.long_to_short[longUrl]
        self.counter += 1
        short = "https://sho.rt/" + _encode_id(self.counter)
        self.long_to_short[longUrl] = short
        self.short_to_long[short] = longUrl
        return short

    def decode(self, shortUrl):
        return self.short_to_long.get(shortUrl, "")
`,
    solution: String.raw`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"


def _encode_id(n):
    if n == 0:
        return ALPHABET[0]
    out = ""
    while n > 0:
        out = ALPHABET[n % 62] + out
        n //= 62
    return out


def _decode_id(code):
    n = 0
    for ch in code:
        n = n * 62 + ALPHABET.index(ch)
    return n


class Codec:
    def __init__(self):
        self.counter = 0
        self.long_to_short = {}
        self.short_to_long = {}

    def encode(self, longUrl):
        if longUrl in self.long_to_short:
            return self.long_to_short[longUrl]
        self.counter += 1
        short = "https://sho.rt/" + _encode_id(self.counter)
        self.long_to_short[longUrl] = short
        self.short_to_long[short] = longUrl
        return short

    def decode(self, shortUrl):
        return self.short_to_long.get(shortUrl, "")
`,
    tests: String.raw`def test_decode_round_trip():
    # _decode_id must be the exact inverse of _encode_id.
    assert _decode_id(_encode_id(62)) == 62
    assert _decode_id(_encode_id(12345)) == 12345
    assert _decode_id(_encode_id(999999)) == 999999


def test_single_char_codes():
    assert _decode_id(_encode_id(1)) == 1
    assert _decode_id(_encode_id(61)) == 61


def test_codec_round_trip():
    c = Codec()
    for i in range(61):
        c.encode(f"https://example.com/{i}")
    short = c.encode("https://example.com/sixty-two")
    assert short == "https://sho.rt/10"
    assert c.decode(short) == "https://example.com/sixty-two"


def _run_tests():
    tests = [
        ("decode round trip", test_decode_round_trip),
        ("single-char codes", test_single_char_codes),
        ("codec round trip", test_codec_round_trip),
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
      "Encode writes the id in base 62 — every digit is a remainder mod 62. What base does the decode loop multiply by?",
      "Single-character codes decode fine either way, which is why the bug hides until the counter passes 61. Test a two-character code.",
      "Minimal fix: in _decode_id, change n * 61 to n * 62 — decode must use the same base as encode.",
    ],
  },
  quiz: [
    {
      question: "Why mint short codes from a counter instead of hashing the URL?",
      options: [
        "Counters are faster to compute",
        "A counter never repeats, so codes are collision-free by construction",
        "Hashes cannot be decoded",
        "Counters produce shorter codes",
      ],
      answer: 1,
      explain: "Each new URL gets the next integer, so no two URLs ever share an id. Hashing needs collision detection and retries.",
    },
    {
      question: "Why base 62 and not base 10 for the code?",
      options: [
        "Base 62 codes are always unique",
        "62 characters per position packs far more ids into a short code",
        "Base 10 cannot represent large numbers",
        "URLs cannot contain digits",
      ],
      answer: 1,
      explain: "With 62 symbols per character, 6 characters hold about 56 billion ids. Base 10 would need far more characters for the same range.",
    },
    {
      question: "What does the long-URL → short-URL map give you?",
      options: [
        "Faster redirects",
        "Idempotency: shortening the same URL twice returns the same code",
        "Shorter codes",
        "Collision detection",
      ],
      answer: 1,
      explain: "Checking the map first means a repeated shorten returns the existing code instead of minting a second one for the same URL.",
    },
    {
      question: "encode_id(62) is \"10\". What does decode_id(\"10\") return when decode multiplies by 61 instead of 62?",
      options: ["62", "61", "10", "0"],
      answer: 1,
      explain: "Decoding \"10\" with base 61 gives 1 × 61 + 0 = 61, not 62. Encode and decode must use the same base.",
    },
    {
      question: "In production, what breaks first when one server mints ids from a single counter?",
      options: [
        "The base-62 codec",
        "The counter becomes a bottleneck and a single point of failure",
        "The redirect cache",
        "The short codes run out",
      ],
      answer: 1,
      explain: "Every shorten would need a round trip to one counter. The fix is id ranges per server or a distributed id generator.",
    },
  ],
};
