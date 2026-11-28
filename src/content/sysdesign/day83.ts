import type { DayContent } from "../types";

/**
 * System Design Day 83 — Design Instagram Reels.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday83: DayContent = {
  day: 83,
  phase: 5,
  kind: "content",
  title: "Design Instagram Reels",
  concept: "Feed and video delivery",
  minutes: 80,
  sections: [
    {
      heading: "Start with the numbers, not the boxes",
      text: `A short-video feed is a storage and delivery problem with a ranking problem on top. The numbers decide which one dominates: how many videos are uploaded a day, how many are watched, and how much of a video the average viewer actually sees — most viewers swipe after a few seconds, so the system must not pay the full cost of every video for every viewer.

Take 10 million uploads a day at 30 MB each. That is 300 TB of new video a day before transcoding multiplies it into five renditions. But views dwarf uploads: a billion views a day means the read path — the feed, the CDN, the first seconds of playback — is where the money goes.

Watch: "Design Instagram Reels Architecture" — https://youtube.com/playlist?list=PLtUBJBQF5VJgSzegWtlFiNTWehra8eSHU — it follows a video from upload to the first frame on a phone, which is the journey this day traces.`,
      examples: [
        {
          title: "New video storage per day",
          code: String.raw`uploads_per_day = 10_000_000
mb_per_video = 30
tb_per_day = uploads_per_day * mb_per_video / 1_000_000
print("TB per day:", int(tb_per_day))
print("renditions multiply it by:", 5)
print("TB per day after transcode:", int(tb_per_day * 5))`,
          expectedOutput: "TB per day: 300\nrenditions multiply it by: 5\nTB per day after transcode: 1500",
        },
        {
          title: "Most viewers never finish a reel",
          code: String.raw`views = 1_000_000_000
avg_watch_seconds = 8
full_length_seconds = 30
print("fraction watched:", round(avg_watch_seconds / full_length_seconds, 2))`,
          expectedOutput: "fraction watched: 0.27",
        },
      ],
    },
    {
      heading: "The API and the feed",
      text: `Three calls matter: upload, watch, and the feed itself. Upload takes the video, stores the original, and queues transcoding — the uploader gets a fast acknowledgement and the renditions appear as they finish. Watch is a stream, not a download: the player asks for the next few seconds at a quality the connection can hold.

The feed is a ranking problem. A candidate set is built from people you follow, videos similar to ones you watched, and a small exploration slice; each candidate is scored on predicted watch time, likes, comments, shares and completion rate, then the top few are served. The exploration slice is deliberate — a feed that only shows what you already like goes stale, and new creators never get discovered.

Pre-fetching is the hidden cost. The player quietly loads the first seconds of the next two videos while you watch the current one, which is why swiping feels instant — and why a viewer who swipes fast burns bandwidth on videos they never see.`,
      examples: [
        {
          title: "Score a reel for the feed",
          code: String.raw`def score(likes, comments, shares, age_hours):
    return likes + 3 * comments + 5 * shares - 2 * age_hours

print(score(100, 10, 5, 1))
print(score(50, 40, 20, 1))
print(score(1000, 5, 2, 48))`,
          expectedOutput: "153\n268\n929",
        },
        {
          title: "Pre-fetch cost of a fast swiper",
          code: String.raw`seconds_prefetched = 3
bitrate_mbps = 2
mb_per_swipe = seconds_prefetched * bitrate_mbps / 8
print("MB burned per swipe:", round(mb_per_swipe, 2))
print("MB for 100 swipes:", round(mb_per_swipe * 100, 1))`,
          expectedOutput: "MB burned per swipe: 0.75\nMB for 100 swipes: 75.0",
        },
      ],
    },
    {
      heading: "Scale, failure, and trade-offs",
      text: `Transcoding is the write bottleneck and the CDN is the read answer. Transcode is a queue: upload fast, transcode in the background, serve the original or the first finished rendition meanwhile. The queue absorbs the upload spike after a viral moment instead of dropping it.

Delivery is edge caching with adaptive quality. The first seconds of a popular video live on edge servers near the viewer, and the player steps quality up or down with the connection — a stall costs a viewer, a blurry first second does not. Cold videos — the long tail nobody watches — stay in cheap object storage and are fetched on demand, not pushed to every edge.

The trade-off to name: freshness versus cost. A feed computed live for every swipe is fresh and expensive; a feed pre-computed every few minutes is cheap and slightly stale. Most systems pre-compute and patch in the newest posts from follows on top.

> Why it matters in production: the expensive decision is not the ranking formula, it is what you pre-fetch, pre-compute and pre-transcode. The feed that feels instant is the one that paid the cost before the user asked.`,
      examples: [
        {
          title: "Edge cache hit rate decides the bill",
          code: String.raw`views = 1_000_000_000
mb_per_view = 6
hit_rate = 0.9
origin_tb = views * mb_per_view * (1 - hit_rate) / 1_000_000
print("TB served from origin per day:", int(origin_tb))`,
          expectedOutput: "TB served from origin per day: 599",
        },
      ],
    },
  ],
  challenge: {
    title: "Rank reels for the feed",
    prompt: `Implement \`rank_reels(posts)\`. Each post is a dict with \`id\`, \`likes\`, \`comments\`, \`shares\` and \`age_hours\`. Score = likes + 3 * comments + 5 * shares - 2 * age_hours. Return the post ids sorted by score descending; ties break by lower age (newer first), then lower id.`,
    starter: String.raw`def rank_reels(posts):
    """Return post ids sorted by feed score, best first.
    Score = likes + 3*comments + 5*shares - 2*age_hours.
    Ties: newer first, then lower id."""
    raise NotImplementedError("rank_reels is not implemented yet")
`,
    solution: String.raw`def rank_reels(posts):
    """Return post ids sorted by feed score, best first.
    Score = likes + 3*comments + 5*shares - 2*age_hours.
    Ties: newer first, then lower id."""
    def score(p):
        return p["likes"] + 3 * p["comments"] + 5 * p["shares"] - 2 * p["age_hours"]

    ranked = sorted(posts, key=lambda p: (-score(p), p["age_hours"], p["id"]))
    return [p["id"] for p in ranked]
`,
    tests: String.raw`def test_best_first():
    posts = [{"id": 1, "likes": 100, "comments": 10, "shares": 5, "age_hours": 1},
             {"id": 2, "likes": 50, "comments": 40, "shares": 20, "age_hours": 1}]
    assert rank_reels(posts) == [2, 1]


def test_shares_count_more_than_likes():
    posts = [{"id": 1, "likes": 500, "comments": 0, "shares": 0, "age_hours": 0},
             {"id": 2, "likes": 0, "comments": 0, "shares": 101, "age_hours": 0}]
    assert rank_reels(posts) == [2, 1]


def test_old_post_decays():
    posts = [{"id": 1, "likes": 1000, "comments": 5, "shares": 2, "age_hours": 48},
             {"id": 2, "likes": 100, "comments": 10, "shares": 5, "age_hours": 1}]
    assert rank_reels(posts) == [1, 2]


def test_tie_newer_first():
    posts = [{"id": 1, "likes": 100, "comments": 0, "shares": 0, "age_hours": 5},
             {"id": 2, "likes": 100, "comments": 0, "shares": 0, "age_hours": 1}]
    assert rank_reels(posts) == [2, 1]


def test_empty_feed():
    assert rank_reels([]) == []


def _run_tests():
    tests = [
        ("best first", test_best_first),
        ("shares count more than likes", test_shares_count_more_than_likes),
        ("old post decays", test_old_post_decays),
        ("tie goes to newer", test_tie_newer_first),
        ("empty feed", test_empty_feed)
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
      "Compute one score per post first, then sort by it.",
      "Sort descending by score, ascending by age, ascending by id — a single sorted call with a tuple key does all three.",
      "Minimal fix: score = likes + 3*comments + 5*shares - 2*age_hours; sorted(posts, key=lambda p: (-score(p), p['age_hours'], p['id'])).",
    ],
  },
  bugHunt: {
    title: "The feed that buries the most-shared reel",
    prompt: `A reel with ten times the shares of every other post is ranking near the bottom of the feed. The ranking function below is the suspect — only \`rank_reels\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def rank_reels(posts):
    def score(p):
        return p["likes"] + 3 * p["comments"] - 2 * p["age_hours"]

    ranked = sorted(posts, key=lambda p: (-score(p), p["age_hours"], p["id"]))
    return [p["id"] for p in ranked]
`,
    solution: String.raw`def rank_reels(posts):
    def score(p):
        return p["likes"] + 3 * p["comments"] + 5 * p["shares"] - 2 * p["age_hours"]

    ranked = sorted(posts, key=lambda p: (-score(p), p["age_hours"], p["id"]))
    return [p["id"] for p in ranked]
`,
    tests: String.raw`def test_shares_count():
    posts = [{"id": 1, "likes": 500, "comments": 0, "shares": 0, "age_hours": 0},
             {"id": 2, "likes": 0, "comments": 0, "shares": 101, "age_hours": 0}]
    assert rank_reels(posts) == [2, 1]


def test_likes_still_matter():
    posts = [{"id": 1, "likes": 100, "comments": 10, "shares": 5, "age_hours": 1},
             {"id": 2, "likes": 50, "comments": 40, "shares": 20, "age_hours": 1}]
    assert rank_reels(posts) == [2, 1]


def _run_tests():
    tests = [
        ("shares count", test_shares_count),
        ("likes still matter", test_likes_still_matter)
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
      "The most-shared reel ranks low, so the score must be ignoring something about shares.",
      "Compare the score formula with the spec: likes, comments, shares, age. One term is missing.",
      "Minimal fix: add 5 * shares to the score.",
    ],
  },
  quiz: [
    {
      question: "Why does the uploader get a fast acknowledgement before transcoding finishes?",
      options: [
        "Transcoding is instant",
        "Upload and transcode are decoupled by a queue — the upload is stored, the renditions are built in the background",
        "The uploader does not need the video",
        "Videos are served from the original",
      ],
      answer: 1,
      explain: "The queue absorbs the transcode spike. The user waits for the upload, not for five renditions to be encoded.",
    },
    {
      question: "Why does the player pre-fetch the next videos while you watch?",
      options: [
        "To use up bandwidth",
        "So swiping feels instant — the first seconds are already on the phone",
        "To count views early",
        "To warm the CDN",
      ],
      answer: 1,
      explain: "Instant swiping is pre-paid: the first seconds of the next videos are downloaded before you ask for them.",
    },
    {
      question: "What is the exploration slice of the feed for?",
      options: [
        "It fills empty space",
        "It shows new creators and new topics, so the feed does not go stale and new creators can be discovered",
        "It is an ad slot",
        "It shows the oldest videos",
      ],
      answer: 1,
      explain: "A feed that only repeats what you already liked decays. Exploration is how discovery happens.",
    },
    {
      question: "A video nobody watches sits in object storage, not on edge servers. Why?",
      options: [
        "Edge servers are full",
        "Cold videos are fetched on demand — pushing every video to every edge would cost more than the views are worth",
        "Object storage is faster",
        "Edge servers cannot store video",
      ],
      answer: 1,
      explain: "Cache the hot videos at the edge; leave the long tail in cheap storage until someone asks for it.",
    },
    {
      question: "The feed is pre-computed every few minutes instead of live per swipe. What is traded away?",
      options: [
        "Accuracy",
        "Freshness — a brand-new post may take minutes to appear, in exchange for a much cheaper feed",
        "Ranking quality",
        "The exploration slice",
      ],
      answer: 1,
      explain: "Pre-computation trades a few minutes of freshness for a feed that costs a fraction of a live one.",
    },
  ],
};
