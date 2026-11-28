import type { DayContent } from "../types";

/**
 * System Design Day 90 — Design a video platform.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday90: DayContent = {
  day: 90,
  phase: 5,
  kind: "content",
  title: "Design a video platform",
  concept: "YouTube-style, upload, transcode, CDN",
  minutes: 80,
  sections: [
    {
      heading: "Start with the numbers, not the boxes",
      text: `A video platform is a storage problem, a compute problem, and a delivery problem, in that order of pain. The numbers decide which one you feel first: hours uploaded per minute, the size of each rendition, and the share of views that go to a tiny fraction of videos.

Take 500 hours uploaded every minute. An hour of video at 1080p is roughly a gigabyte before transcoding, and transcoding multiplies it into five renditions — so the ingest pipeline writes terabytes an hour, every hour, forever. Storage is the bill you cannot negotiate down; you can only tier it.

Views are the opposite shape: a small number of videos take most of the views, and the long tail takes the rest. The CDN exists for the head; cheap object storage exists for the tail.`,
      examples: [
        {
          title: "Storage from uploads alone",
          code: String.raw`hours_per_minute = 500
gb_per_hour = 1
print("GB per minute:", hours_per_minute * gb_per_hour)
print("TB per day:", hours_per_minute * gb_per_hour * 1440 // 1000)`,
          expectedOutput: "GB per minute: 500\nTB per day: 720",
        },
        {
          title: "Renditions multiply the storage",
          code: String.raw`original_gb = 1
renditions = 5
print("GB stored per GB uploaded:", original_gb * renditions)`,
          expectedOutput: "GB stored per GB uploaded: 5",
        },
      ],
    },
    {
      heading: "The API and the upload path",
      text: `Upload is resumable by design: a large file is split into chunks, each chunk is uploaded and acknowledged separately, and a dropped connection resumes from the last acknowledged chunk instead of starting over. The metadata — title, description, owner — is stored when the upload completes, and the video is not visible until at least one playable rendition exists.

Transcoding is a queue with priorities. A new upload gets the full ladder — 1080p, 720p, 480p, 360p, 240p — but the low renditions finish first, so playback can start quickly at low quality and step up. The ladder is capped by the source: a 480p source never produces a 1080p rendition, because upscaling invents pixels and wastes storage.

Playback is adaptive. The player measures the connection and switches renditions mid-stream, downloading the video in short segments — a few seconds each — so a quality change takes effect at the next segment, not the next video.`,
      examples: [
        {
          title: "Chunked upload resumes, it does not restart",
          code: String.raw`total_mb = 500
chunk_mb = 10
uploaded_chunks = 37
print("chunks total:", total_mb // chunk_mb)
print("chunks left:", total_mb // chunk_mb - uploaded_chunks)`,
          expectedOutput: "chunks total: 50\nchunks left: 13",
        },
        {
          title: "Segmented playback switches quality fast",
          code: String.raw`segment_seconds = 4
print("seconds to the next quality switch:", segment_seconds)`,
          expectedOutput: "seconds to the next quality switch: 4",
        },
      ],
    },
    {
      heading: "Scale, failure, and trade-offs",
      text: `The transcode queue is the write bottleneck. It absorbs upload spikes — a viral event uploads a flood, the queue grows, and nobody's upload fails. Prioritisation matters: fresh uploads from large channels get capacity first, because their viewers are waiting; the long tail can wait minutes.

Delivery is edge caching plus adaptive bitrate. Popular videos live on edge servers near viewers; the first segment is the one that decides whether the viewer stays, so it is the most aggressively cached. A stall costs a viewer; a brief dip to 480p does not.

The trade-off to name: quality versus cost, per video. A video with ten views does not earn five renditions and edge placement — it gets the ladder it needs and stays in cheap storage. A video with ten million views earns every rendition, every edge, and a pre-warmed cache. Spend the delivery budget where the viewers are.

> Why it matters in production: the platform is a pipeline — upload, transcode, store, deliver — and each stage has its own queue, its own bottleneck, and its own failure mode. Say which stage breaks first at your scale, and you have the design.`,
      examples: [
        {
          title: "Most views go to a few videos",
          code: String.raw`videos = 1_000_000
top_share = 0.01
views_share = 0.8
print("top videos:", int(videos * top_share))
print("share of views they take:", views_share)`,
          expectedOutput: "top videos: 10000\nshare of views they take: 0.8",
        },
      ],
    },
  ],
  challenge: {
    title: "Choose the transcode ladder for a source",
    prompt: `Implement \`choose_renditions(source_height)\`. The ladder is [(1080, 5000), (720, 2500), (480, 1000), (360, 600), (240, 300)] as (height, kbps). Return the renditions whose height is <= the source height, best first. If the source is smaller than every rendition, return just the lowest one, [(240, 300)].`,
    starter: String.raw`LADDER = [(1080, 5000), (720, 2500), (480, 1000), (360, 600), (240, 300)]


def choose_renditions(source_height):
    """Return the renditions for a source video.
    Only heights <= source_height; never upscale.
    If none fit, return just the lowest rendition."""
    raise NotImplementedError("choose_renditions is not implemented yet")
`,
    solution: String.raw`LADDER = [(1080, 5000), (720, 2500), (480, 1000), (360, 600), (240, 300)]


def choose_renditions(source_height):
    """Return the renditions for a source video.
    Only heights <= source_height; never upscale.
    If none fit, return just the lowest rendition."""
    chosen = [r for r in LADDER if r[0] <= source_height]
    if not chosen:
        return [LADDER[-1]]
    return chosen
`,
    tests: String.raw`def test_full_hd_source():
    assert choose_renditions(1080) == [(1080, 5000), (720, 2500), (480, 1000), (360, 600), (240, 300)]


def test_sd_source():
    assert choose_renditions(480) == [(480, 1000), (360, 600), (240, 300)]


def test_720_source_keeps_720():
    assert choose_renditions(720) == [(720, 2500), (480, 1000), (360, 600), (240, 300)]


def test_tiny_source_gets_lowest():
    assert choose_renditions(100) == [(240, 300)]


def test_240_source():
    assert choose_renditions(240) == [(240, 300)]


def _run_tests():
    tests = [
        ("full HD source", test_full_hd_source),
        ("SD source", test_sd_source),
        ("720 source keeps 720", test_720_source_keeps_720),
        ("tiny source gets lowest", test_tiny_source_gets_lowest),
        ("240 source", test_240_source)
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
      "Filter the ladder to heights that fit inside the source — upscaling invents pixels.",
      "The matching height itself counts: a 720p source gets a 720p rendition.",
      "Minimal fix: [r for r in LADDER if r[0] <= source_height], or [LADDER[-1]] when that list is empty.",
    ],
  },
  bugHunt: {
    title: "The transcode that drops the matching rendition",
    prompt: `A 720p upload plays back at 480p as its best quality — the 720p rendition is never produced. The ladder function below is the suspect — only the comparison is wrong. Find the bug and fix it.`,
    starter: String.raw`LADDER = [(1080, 5000), (720, 2500), (480, 1000), (360, 600), (240, 300)]


def choose_renditions(source_height):
    chosen = [r for r in LADDER if r[0] < source_height]
    if not chosen:
        return [LADDER[-1]]
    return chosen
`,
    solution: String.raw`LADDER = [(1080, 5000), (720, 2500), (480, 1000), (360, 600), (240, 300)]


def choose_renditions(source_height):
    chosen = [r for r in LADDER if r[0] <= source_height]
    if not chosen:
        return [LADDER[-1]]
    return chosen
`,
    tests: String.raw`def test_720_source_keeps_720():
    assert choose_renditions(720) == [(720, 2500), (480, 1000), (360, 600), (240, 300)]


def test_1080_source_keeps_1080():
    assert choose_renditions(1080)[0] == (1080, 5000)


def _run_tests():
    tests = [
        ("720 source keeps 720", test_720_source_keeps_720),
        ("1080 source keeps 1080", test_1080_source_keeps_1080)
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
      "The bug shows exactly when the source height matches a rendition height. What does the comparison do with equality?",
      "A strict less-than drops the rendition that matches the source — the best quality the source actually has.",
      "Minimal fix: use <= so the matching rendition is included.",
    ],
  },
  quiz: [
    {
      question: "Why is an upload split into chunks?",
      options: [
        "Chunks are faster",
        "A dropped connection resumes from the last acknowledged chunk instead of restarting a gigabyte upload",
        "Chunks compress better",
        "The server requires it",
      ],
      answer: 1,
      explain: "Resumable upload is the point. A big file over a flaky connection must resume, not restart.",
    },
    {
      question: "Why cap the transcode ladder at the source height?",
      options: [
        "To save time",
        "Upscaling invents pixels and wastes storage — a 480p source never earns a 1080p rendition",
        "Players cannot upscale",
        "The ladder is fixed",
      ],
      answer: 1,
      explain: "A rendition taller than the source adds no detail, only bytes. The ladder stops at the source.",
    },
    {
      question: "Why is the first video segment the most aggressively cached?",
      options: [
        "It is the smallest",
        "It decides whether the viewer stays — a stall at the start costs a viewer, a dip in quality later does not",
        "It is the easiest to cache",
        "It has the most ads",
      ],
      answer: 1,
      explain: "The first seconds are the abandonment point. Cache them everywhere; the rest can follow.",
    },
    {
      question: "A video with ten views gets five renditions and edge placement. What is wrong?",
      options: [
        "Nothing",
        "The delivery budget is spent where there are no viewers — cold videos earn a minimal ladder and cheap storage",
        "Ten views is a lot",
        "Edge placement is free",
      ],
      answer: 1,
      explain: "Quality and placement follow views. Spend the delivery budget on the head, not the tail.",
    },
    {
      question: "What does adaptive bitrate actually adapt to?",
      options: [
        "The video length",
        "The viewer's connection, switching renditions at segment boundaries",
        "The time of day",
        "The uploader's settings",
      ],
      answer: 1,
      explain: "The player measures throughput and steps quality up or down at the next few-second segment.",
    },
  ],
};
