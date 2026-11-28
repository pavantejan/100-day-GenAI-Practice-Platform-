import type { DayContent } from "../types";

/**
 * GenAI Interview Day 12 — Multimodal and voice: what changes.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday12: DayContent = {
  day: 12,
  phase: 1,
  kind: "content",
  title: "Multimodal and voice: what changes",
  concept: "Beyond text",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the answer in one breath",
      text: `The interviewer asks: "What changes when the input is not text — images, audio, video?" The model answer is that the pipeline stays the same shape, but the costs and the failure modes change.

**Images** become tokens: an image is split into tiles (typically 512x512), each tile costs a fixed number of tokens, and a high-resolution image costs several tiles. A screenshot of a document is therefore a token bill, not a free input — and the model reads the image, it does not run OCR on it, so small text in a busy image comes back garbled.

**Voice** becomes text first: speech-to-text, then the same text pipeline, then optionally text-to-speech on the way out. The new failure modes are transcription errors (names, numbers, accents), turn-taking (when has the user finished speaking?), and latency — a voice answer that takes 5 seconds feels broken in a way a text answer never does.

**Video** is frames plus audio: sampled frames as images, the audio track transcribed, and the two aligned by timestamp. The cost is the sum of both, and the hard part is synchronisation — the frame at 00:42 must match the words spoken at 00:42.`,
      examples: [
        {
          title: "An image is a token bill",
          code: String.raw`import math

def image_tiles(width, height, tile=512):
    return math.ceil(width / tile) * math.ceil(height / tile)

print("512x512 photo:", image_tiles(512, 512), "tiles")
print("2048x1536 screenshot:", image_tiles(2048, 1536), "tiles")
print("1024x1024 at 170 tokens a tile:", image_tiles(1024, 1024) * 170, "tokens")`,
          expectedOutput: "512x512 photo: 1 tiles\n2048x1536 screenshot: 12 tiles\n1024x1024 at 170 tokens a tile: 680 tokens",
        }
      ],
    },
    {
      heading: "What stays the same, and what breaks",
      text: `What stays the same: chunking, retrieval, grounding, evaluation. A voice answer still needs its claims checked against a source, and an image answer still needs the model to point at what it saw. The eval set still decides whether the system works.

What breaks: the assumptions text makes. Text is exact; transcription is approximate, so a voice pipeline needs a confirmation step for numbers and names ("did you mean 88412?"). Text is cheap to store; video is not, so the retention and privacy story gets harder — a recorded call is PII in a way a chat log is not. And text is deterministic to re-run; a voice pipeline has three models in a chain, and a failure in any one of them looks like a failure in all of them — so log each stage separately.

The follow-up interviewers ask: "How do you keep a voice agent from interrupting the user?" The answer is voice activity detection plus a short silence threshold, and a barge-in rule: the user speaking while the agent talks is a signal, not noise. Say it as a product decision, not a model feature.`,
      examples: [
        {
          title: "Voice is a chain of three models",
          code: String.raw`CHAIN = [("speech-to-text", 800), ("LLM answer", 1200), ("text-to-speech", 600)]
total = sum(ms for _, ms in CHAIN)
for name, ms in CHAIN:
    print(name, ms, "ms")
print("total voice latency:", total, "ms — above 2s feels broken")`,
          expectedOutput: "speech-to-text 800 ms\nLLM answer 1200 ms\ntext-to-speech 600 ms\ntotal voice latency: 2600 ms — above 2s feels broken",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three answers that lose marks:

- **"The model reads the image, so OCR is obsolete."** The model reads images approximately. Small text, tables and handwriting come back with errors — for exact extraction, a dedicated OCR/extraction step still wins, and the model verifies rather than reads.
- **"Voice is just text with a microphone."** Transcription errors, turn-taking, latency and the privacy of recordings are all new problems. A text pipeline with a microphone bolted on is a demo, not a product.
- **"Video is just many images."** Frames without the audio track lose the words, and audio without timestamps loses the alignment. The hard part is keeping the two in sync, not processing either one alone.

> Why it matters in production: multimodal systems multiply both the cost and the failure modes. The engineers who ship them are the ones who budget per modality and log per stage.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Multimodal cost estimator",
    prompt: `Implement \`image_tiles(width, height, tile=512)\` and \`multimodal_cost(text_tokens, width, height, audio_minutes, prices)\`. Tiles are ceil(width/tile) * ceil(height/tile). \`prices\` is a dict with "text_per_million", "tokens_per_tile" and "audio_per_minute". The image cost is tiles * tokens_per_tile priced at the text rate; audio is minutes * audio_per_minute. Return the total cost in dollars.`,
    starter: String.raw`import math


def image_tiles(width, height, tile=512):
    """Number of tiles for an image of this size."""
    raise NotImplementedError("image_tiles is not implemented yet")


def multimodal_cost(text_tokens, width, height, audio_minutes, prices):
    """Total cost in dollars for one multimodal call."""
    raise NotImplementedError("multimodal_cost is not implemented yet")
`,
    solution: String.raw`import math


def image_tiles(width, height, tile=512):
    """Number of tiles for an image of this size."""
    return math.ceil(width / tile) * math.ceil(height / tile)


def multimodal_cost(text_tokens, width, height, audio_minutes, prices):
    """Total cost in dollars for one multimodal call."""
    tiles = image_tiles(width, height)
    image_tokens = tiles * prices["tokens_per_tile"]
    token_cost = (text_tokens + image_tokens) * prices["text_per_million"] / 1_000_000
    audio_cost = audio_minutes * prices["audio_per_minute"]
    return token_cost + audio_cost
`,
    tests: String.raw`def test_tiles():
    assert image_tiles(512, 512) == 1
    assert image_tiles(513, 512) == 2
    assert image_tiles(2048, 1536) == 12
    assert image_tiles(1024, 1024) == 4
def test_text_only():
    prices = {"text_per_million": 3.0, "tokens_per_tile": 170, "audio_per_minute": 0.006}
    assert multimodal_cost(1000, 0, 0, 0, prices) == 1000 * 3.0 / 1_000_000
def test_image():
    prices = {"text_per_million": 3.0, "tokens_per_tile": 170, "audio_per_minute": 0.006}
    cost = multimodal_cost(0, 1024, 1024, 0, prices)
    assert cost == 4 * 170 * 3.0 / 1_000_000
def test_audio():
    prices = {"text_per_million": 3.0, "tokens_per_tile": 170, "audio_per_minute": 0.006}
    assert multimodal_cost(0, 0, 0, 10, prices) == 0.06
def _run_tests():
    tests = [
        ("tiles round up", test_tiles),
        ("text-only call costs the text rate", test_text_only),
        ("image adds tile tokens", test_image),
        ("audio adds per-minute cost", test_audio),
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
      "Tiles are a ceiling division in both dimensions, multiplied together.",
      "Image cost is tiles times tokens-per-tile, priced at the text token rate; audio is minutes times the per-minute price.",
      "Minimal fix: image_tiles uses math.ceil on both sides; multimodal_cost adds token cost and audio cost.",
    ],
  },
  bugHunt:   {
    title: "The estimator that undercounts partial tiles",
    prompt: `This estimator bills a 513-pixel-wide image as one tile, and finance keeps finding image costs higher than estimated. The audio pricing is right and the token math is right — only the tile count is wrong. Find the bug and fix it.`,
    starter: String.raw`import math


def image_tiles(width, height, tile=512):
    return (width // tile) * (height // tile)


def multimodal_cost(text_tokens, width, height, audio_minutes, prices):
    tiles = image_tiles(width, height)
    image_tokens = tiles * prices["tokens_per_tile"]
    token_cost = (text_tokens + image_tokens) * prices["text_per_million"] / 1_000_000
    audio_cost = audio_minutes * prices["audio_per_minute"]
    return token_cost + audio_cost
`,
    solution: String.raw`import math


def image_tiles(width, height, tile=512):
    return math.ceil(width / tile) * math.ceil(height / tile)


def multimodal_cost(text_tokens, width, height, audio_minutes, prices):
    tiles = image_tiles(width, height)
    image_tokens = tiles * prices["tokens_per_tile"]
    token_cost = (text_tokens + image_tokens) * prices["text_per_million"] / 1_000_000
    audio_cost = audio_minutes * prices["audio_per_minute"]
    return token_cost + audio_cost
`,
    tests: String.raw`def test_partial():
    assert image_tiles(513, 512) == 2
    assert image_tiles(512, 513) == 2
def test_exact():
    assert image_tiles(1024, 1024) == 4
    assert image_tiles(512, 512) == 1
def test_zero():
    assert image_tiles(0, 0) == 0
def _run_tests():
    tests = [
        ("partial tile counts as a tile", test_partial),
        ("exact tiles unchanged", test_exact),
        ("zero size is zero tiles", test_zero),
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
      "A 513-pixel image needs 2 tiles across, but floor division gives 1 — what does // do to a remainder?",
      "Floor division drops the partial tile; the tile count must round up.",
      "Minimal fix: use math.ceil(width / tile) * math.ceil(height / tile).",
    ],
  },
  quiz: [
    {
      question: "How is an image priced into tokens?",
      options: [
        "One token per image",
        "Split into tiles; each tile costs a fixed number of tokens",
        "By file size in bytes",
        "Images are free",
      ],
      answer: 1,
      explain: "Images are split into tiles (typically 512x512) and each tile costs a fixed token count. A high-resolution image is several tiles.",
    },
    {
      question: "Why does a voice pipeline need a confirmation step for numbers and names?",
      options: [
        "The model is slow",
        "Transcription is approximate — names and numbers are where it errs",
        "Users like confirming",
        "The law requires it",
      ],
      answer: 1,
      explain: "Speech-to-text makes errors, worst on names and numbers. Confirming them ('did you mean 88412?') is a product requirement, not politeness.",
    },
    {
      question: "A voice answer takes 5 seconds end to end. Why does that feel broken when a text answer does not?",
      options: [
        "Users read slower",
        "Voice is conversational — a 5-second silence reads as a dead line, while text waits visibly",
        "Audio is heavier",
        "The model is different",
      ],
      answer: 1,
      explain: "Voice has turn-taking expectations. Silence in a conversation feels like failure; in text, the user sees the wait happening.",
    },
    {
      question: "What is the hard part of video understanding?",
      options: [
        "Storing the frames",
        "Keeping frames and the transcribed audio aligned by timestamp",
        "Counting the frames",
        "Playing the video",
      ],
      answer: 1,
      explain: "Frames without audio lose the words; audio without timestamps loses alignment. Synchronisation is the hard part, not either modality alone.",
    },
    {
      question: "Why log each stage of a voice pipeline separately?",
      options: [
        "Logs are cheap",
        "Three models in a chain means a failure in any one looks like a failure in all — per-stage logs locate it",
        "Regulations demand it",
        "The user asks for it",
      ],
      answer: 1,
      explain: "Speech-to-text, LLM and text-to-speech are separate stages. Only per-stage logging tells you which one failed.",
    }
  ],
};
