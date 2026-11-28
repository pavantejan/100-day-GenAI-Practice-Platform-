import type { DayContent } from "../types";

/**
 * Day 9 — Content delivery networks.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday09: DayContent = {
  day: 9,
  phase: 1,
  kind: "content",
  title: "Content delivery networks",
  concept: "Push vs pull, edge caching",
  minutes: 80,
  sections: [
    {
      heading: "The edge is closer than the origin",
      text: `A CDN is a network of servers spread around the world that cache your content close to your users. A user in Hyderabad fetches a video from a server in Hyderabad instead of one in Virginia, and the round trip drops from 200ms to 20ms.

The origin server still holds the truth. The edge holds copies. The CDN's job is to decide which copies to hold, for how long, and what to do when a copy is missing or stale.`,
      examples: [
        {
          title: "Distance costs time",
          code: String.raw`print("Hyderabad to Virginia: about 200 ms")
print("Hyderabad to Hyderabad: about 20 ms")
print("the edge is 10x closer")`,
          expectedOutput: "Hyderabad to Virginia: about 200 ms\nHyderabad to Hyderabad: about 20 ms\nthe edge is 10x closer",
        },
      ],
    },
    {
      heading: "Push vs pull",
      text: `Pull CDNs fetch from the origin on demand: the first request for a file misses, the edge fetches it, caches it, and serves it. Nothing is pre-loaded, so unpopular content never wastes edge storage. Push CDNs are the opposite: you upload content to the edge yourself, ahead of time, so the first request is already a hit.

Pull fits a website with a long tail of pages. Push fits a video launch where you know a million people will ask for the same file in the first minute and the origin must never see that spike.`,
      examples: [
        {
          title: "First request: hit or miss",
          code: String.raw`cache = set()
def fetch(url):
    if url in cache:
        return "HIT"
    cache.add(url)
    return "MISS — fetched from origin"

print(fetch("/video.mp4"))
print(fetch("/video.mp4"))`,
          expectedOutput: "MISS \u2014 fetched from origin\nHIT",
        },
      ],
    },
    {
      heading: "Invalidation is the hard part",
      text: `There are only two hard things in computer science, and cache invalidation is one of them. A CDN copy lives until its TTL expires or until you purge it. A short TTL keeps content fresh and increases origin load; a long TTL is fast and can serve yesterday's price, yesterday's headline, yesterday's bug.

The practical answers: version your static assets in the filename (\`app.v2.js\`, never \`app.js\`), so a new deploy is a new URL and nothing needs purging; and purge by path only for the few dynamic pages that genuinely change.

> Why it matters in production: a CDN is the cheapest scale you can buy. It absorbs traffic spikes, it hides origin outages for cached content, and it is the first thing you add when the origin starts sweating.`,
      examples: [
        {
          title: "Versioned filenames never go stale",
          code: String.raw`print("app.js — must be purged on every deploy")
print("app.v2.js — a new URL, a fresh cache entry, no purge")`,
          expectedOutput: "app.js \u2014 must be purged on every deploy\napp.v2.js \u2014 a new URL, a fresh cache entry, no purge",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`EdgeCache\` — a tiny edge cache with TTL and hit/miss tracking.
- \`origin_load\` — given a request trace and a TTL, count how many requests reach the origin.
- \`versioned\` — turn a filename into a versioned one.`,
      examples: [
        {
          title: "TTL decides origin load",
          code: String.raw`ttl_long = 3600
ttl_short = 60
print("long TTL: fewer origin fetches, staler content")
print("short TTL: fresher content, more origin fetches")`,
          expectedOutput: "long TTL: fewer origin fetches, staler content\nshort TTL: fresher content, more origin fetches",
        },
      ],
    },
  ],
  challenge: {
    title: "Simulate an edge cache",
    prompt: `Implement the \`EdgeCache\` class. \`fetch(url, now)\` returns "HIT" when the URL is cached and not expired, otherwise it stores the URL with an expiry of now + ttl and returns "MISS". \`purge(url)\` removes a URL from the cache. \`hit_rate()\` returns the fraction of fetches that were hits (0.0 when nothing has been fetched). Also implement \`versioned(filename, version)\` which inserts the version before the extension: versioned("app.js", "v2") is "app.v2.js".`,
    starter: String.raw`class EdgeCache:
    """Edge cache with a TTL, in simulated seconds."""

    def __init__(self, ttl):
        raise NotImplementedError("EdgeCache is not implemented yet")

    def fetch(self, url, now):
        raise NotImplementedError("fetch is not implemented yet")

    def purge(self, url):
        raise NotImplementedError("purge is not implemented yet")

    def hit_rate(self):
        raise NotImplementedError("hit_rate is not implemented yet")


def versioned(filename, version):
    """Insert version before the extension: app.js -> app.v2.js."""
    raise NotImplementedError("versioned is not implemented yet")
`,
    solution: String.raw`class EdgeCache:
    """Edge cache with a TTL, in simulated seconds."""

    def __init__(self, ttl):
        self.ttl = ttl
        self.store = {}
        self.hits = 0
        self.total = 0

    def fetch(self, url, now):
        self.total += 1
        expiry = self.store.get(url)
        if expiry is not None and now < expiry:
            self.hits += 1
            return "HIT"
        self.store[url] = now + self.ttl
        return "MISS"

    def purge(self, url):
        self.store.pop(url, None)

    def hit_rate(self):
        if self.total == 0:
            return 0.0
        return self.hits / self.total


def versioned(filename, version):
    """Insert version before the extension: app.js -> app.v2.js."""
    name, dot, ext = filename.rpartition(".")
    if not dot:
        return filename + "." + version
    return f"{name}.{version}.{ext}"
`,
    tests: String.raw`def test_edge_cache():
    cache = EdgeCache(ttl=100)
    assert cache.fetch("/a", 0) == "MISS"
    assert cache.fetch("/a", 50) == "HIT"
    assert cache.fetch("/a", 100) == "MISS"  # expired at exactly now + ttl
    assert cache.hit_rate() == 1 / 3


def test_purge():
    cache = EdgeCache(ttl=100)
    cache.fetch("/a", 0)
    cache.purge("/a")
    assert cache.fetch("/a", 10) == "MISS"


def test_versioned():
    assert versioned("app.js", "v2") == "app.v2.js"
    assert versioned("style.css", "v10") == "style.v10.css"
    assert versioned("README", "v1") == "README.v1"

def _run_tests():
    tests = [
        ("edge cache", test_edge_cache),
        ("purge", test_purge),
        ("versioned", test_versioned)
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
      "A hit needs the URL stored and now before its expiry; a miss stores it with expiry now + ttl.",
      "Expiry is strict: at exactly now + ttl the entry is already stale.",
      "Minimal fix: store expiry on a miss, compare now < expiry on fetch, and split the filename on the last dot.",
    ],
  },
  bugHunt: {
    title: "The edge cache that never expires",
    prompt: `Users keep seeing yesterday's homepage after a deploy. The edge cache below is the suspect. Only \`fetch\` is wrong. Find the bug and fix it.`,
    starter: String.raw`class EdgeCache:
    def __init__(self, ttl):
        self.ttl = ttl
        self.store = {}
        self.hits = 0
        self.total = 0

    def fetch(self, url, now):
        self.total += 1
        if url in self.store:
            self.hits += 1
            return "HIT"
        self.store[url] = now + self.ttl
        return "MISS"

    def purge(self, url):
        self.store.pop(url, None)

    def hit_rate(self):
        if self.total == 0:
            return 0.0
        return self.hits / self.total
`,
    solution: String.raw`class EdgeCache:
    def __init__(self, ttl):
        self.ttl = ttl
        self.store = {}
        self.hits = 0
        self.total = 0

    def fetch(self, url, now):
        self.total += 1
        expiry = self.store.get(url)
        if expiry is not None and now < expiry:
            self.hits += 1
            return "HIT"
        self.store[url] = now + self.ttl
        return "MISS"

    def purge(self, url):
        self.store.pop(url, None)

    def hit_rate(self):
        if self.total == 0:
            return 0.0
        return self.hits / self.total
`,
    tests: String.raw`def test_expires():
    cache = EdgeCache(ttl=100)
    cache.fetch("/a", 0)
    assert cache.fetch("/a", 150) == "MISS"


def test_still_hits_before_expiry():
    cache = EdgeCache(ttl=100)
    cache.fetch("/a", 0)
    assert cache.fetch("/a", 50) == "HIT"

def _run_tests():
    tests = [
        ("expires", test_expires),
        ("still hits before expiry", test_still_hits_before_expiry)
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
      "The cache checks whether the URL is stored \u2014 but never when it was stored. What did it store alongside the URL?",
      "The expiry timestamp is stored but never compared. Every stored URL is a hit forever.",
      "Minimal fix: hit only when now is before the stored expiry.",
    ],
  },
  quiz: [
    {
      question: "What does a CDN cache at the edge?",
      options: [
        "The database",
        "Copies of content close to the user",
        "User passwords",
        "Source code",
      ],
      answer: 1,
      explain: "The edge holds cached copies so users fetch from a nearby server instead of the origin.",
    },
    {
      question: "When does a pull CDN fetch from the origin?",
      options: [
        "On every request",
        "On a cache miss \u2014 the first request for a file",
        "Once a day",
        "Never",
      ],
      answer: 1,
      explain: "Pull CDNs fetch on demand on a miss, then cache the result for the next requests.",
    },
    {
      question: "When is a push CDN the right choice?",
      options: [
        "A blog with a long tail",
        "A video launch where a million people want the same file at once",
        "An API",
        "A database",
      ],
      answer: 1,
      explain: "Push pre-loads the edge so the first request is already a hit and the origin never sees the spike.",
    },
    {
      question: "Why version static filenames instead of purging?",
      options: [
        "It is faster to type",
        "A new URL is a fresh cache entry \u2014 no purge needed, no stale copies",
        "It saves disk",
        "It encrypts the file",
      ],
      answer: 1,
      explain: "Versioned filenames make deploys cache-safe: the old URL keeps working and the new URL is fetched fresh.",
    },
    {
      question: "A short TTL trades what for what?",
      options: [
        "Speed for money",
        "Freshness for origin load \u2014 fresher content, more origin fetches",
        "Security for speed",
        "Storage for latency",
      ],
      answer: 1,
      explain: "Short TTLs expire fast so content stays fresh, but more requests miss and reach the origin.",
    },
  ],
};
