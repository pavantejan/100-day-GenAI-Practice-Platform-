import type { DayContent } from "../types";

/**
 * GenAI Interview Day 75 — Multimodal systems.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday75: DayContent = {
  day: 75,
  phase: 4,
  kind: "content",
  title: "Multimodal systems",
  concept: "Vision, voice and text in one system",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the model answer",
      text: `The interviewer asks: "How do you build a system that handles text, images and voice together?" The model answer starts with the split: one understanding per modality, one reasoning over all of them.

Each modality has its own encoder: text into tokens, images into patches or regions, audio into frames. The encoders turn different inputs into the same currency — vectors in a shared space — and the language model reasons over them together. A question about an image is answered by the image's vectors plus the question's tokens; a voice note is transcribed, then treated as text, or encoded directly as audio vectors for the cases where tone matters.

The pipeline has three stages. Ingest: each modality is captured, checked and stored with its metadata — the image's resolution, the audio's language, the text's source. Encode: each modality runs through its encoder, and the vectors are stored alongside the source. Reason: the model takes the vectors it needs for the question and generates, grounding its answer in the modality the question is about.`,
      examples: [
        {
          title: "One encoder per modality",
          code: String.raw`encoders = {"text": "tokens", "image": "patches", "audio": "frames"}
print(len(encoders), "encoders")`,
          expectedOutput: "3 encoders",
        },
        {
          title: "Grounding: show the source",
          code: String.raw`print("answer plus the image region it came from")`,
          expectedOutput: "answer plus the image region it came from",
        },
      ],
    },
    {
      heading: "Follow-ups: grounding, cost, and failure modes",
      text: `The first follow-up is grounding: "How do you know the answer came from the image and not from the model's imagination?" The answer is retrieval over the modality: the image regions or audio segments the answer used are returned alongside it, so a human can check them. A multimodal answer with no grounding is a hallucination with a picture attached.

The second follow-up is cost: "Three encoders is expensive — when is it worth it?" When the task needs the modality. A document question needs text; a chart question needs vision; a call recording needs audio. Encoding everything for every question wastes money; the router decides which encoders run, based on the question and the input type.

The third follow-up is the failure mode: "What breaks?" Each modality fails differently — blurry images, noisy audio, scanned text with OCR errors — and the failure must be visible, not silent. A low-confidence transcription, an unreadable image, a chart the vision encoder cannot parse: the system says so and asks for a better input, instead of guessing.`,
      examples: [
        {
          title: "Route by the question",
          code: String.raw`print("chart question: vision. call recording: audio.")`,
          expectedOutput: "chart question: vision. call recording: audio.",
        },
      ],
    },
    {
      heading: "Common wrong answers",
      text: `The common wrong answers treat multimodality as one model that does everything. "We use a multimodal model, so it handles all of it" — the model is the reasoning step, not the pipeline; ingestion, encoding, storage, routing and grounding are still separate engineering, and the interviewer wants them named. "Voice is just text after transcription" — for most questions it is, but tone, hesitation and overlapping speech are lost in transcription, and the cases where they matter need audio vectors, not text.

Another trap: "more modalities is always better." Each modality adds an encoder, a storage cost, a failure mode and a grounding problem. A system that encodes audio for a question about a chart is wasting money and adding a way to be wrong. The model answer routes by the question, and says which modality each question needs.

> Why it matters in production: users do not live in text. They photograph documents, record voice notes, and share charts. A system that handles one modality well and routes the rest honestly beats a system that claims all three and grounds none.`,
      examples: [
        {
          title: "Say so when a modality fails",
          code: String.raw`print("blurry image: ask for a better input, do not guess")`,
          expectedOutput: "blurry image: ask for a better input, do not guess",
        },
      ],
    },
  ],
  challenge: {
    title: "Route an input to its pipeline",
    prompt: `Implement \`route_modality(kind)\`. Return the pipeline for an input kind: "text" -> "llm", "image" -> "vision", "audio" -> "speech", "video" -> "vision+speech". Any other kind returns "llm". Match case-insensitively.

TIMEBOX: 10 minutes. Self-grade: audio goes to speech, not vision — the router must not mix up the modalities.`,
    starter: String.raw`def route_modality(kind):
    """Return the pipeline for an input kind:
    text -> llm, image -> vision, audio -> speech,
    video -> vision+speech, else llm."""
    raise NotImplementedError("route_modality is not implemented yet")
`,
    solution: String.raw`def route_modality(kind):
    """Return the pipeline for an input kind:
    text -> llm, image -> vision, audio -> speech,
    video -> vision+speech, else llm."""
    table = {
        "text": "llm",
        "image": "vision",
        "audio": "speech",
        "video": "vision+speech",
    }
    return table.get(kind.strip().lower(), "llm")
`,
    tests: String.raw`def test_text():
    assert route_modality("text") == "llm"


def test_image():
    assert route_modality("image") == "vision"


def test_audio():
    assert route_modality("audio") == "speech"


def test_video():
    assert route_modality("video") == "vision+speech"


def test_unknown_is_llm():
    assert route_modality("pdf") == "llm"
    assert route_modality("") == "llm"


def test_case_insensitive():
    assert route_modality("AUDIO") == "speech"
    assert route_modality("Image") == "vision"


def _run_tests():
    tests = [
        ("text", test_text),
        ("image", test_image),
        ("audio", test_audio),
        ("video", test_video),
        ("unknown is llm", test_unknown_is_llm),
        ("case insensitive", test_case_insensitive)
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
      "A dictionary from the lowered kind to its pipeline does this in one lookup.",
      "Strip spaces and lowercase the kind first, so 'AUDIO' still matches.",
      "Minimal fix: table = {'text': 'llm', 'image': 'vision', 'audio': 'speech', 'video': 'vision+speech'}; return table.get(kind.strip().lower(), 'llm').",
    ],
  },
  bugHunt: {
    title: "The router that sends audio to vision",
    prompt: `This modality router is used in a multimodal pipeline, but voice notes keep going to the vision encoder and failing. The tests below pin down the behaviour. Find the bug and fix it — one mapping is wrong.`,
    starter: String.raw`def route_modality(kind):
    table = {
        "text": "llm",
        "image": "vision",
        "audio": "vision",
        "video": "vision+speech",
    }
    return table.get(kind.strip().lower(), "llm")
`,
    solution: String.raw`def route_modality(kind):
    table = {
        "text": "llm",
        "image": "vision",
        "audio": "speech",
        "video": "vision+speech",
    }
    return table.get(kind.strip().lower(), "llm")
`,
    tests: String.raw`def test_audio():
    assert route_modality("audio") == "speech"


def test_image():
    assert route_modality("image") == "vision"


def test_video():
    assert route_modality("video") == "vision+speech"


def _run_tests():
    tests = [
        ("audio", test_audio),
        ("image", test_image),
        ("video", test_video)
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
      "Audio should go to the speech pipeline. What does the buggy table send it to?",
      "Audio and image both map to 'vision' in the buggy table. One of them is wrong.",
      "Minimal fix: map 'audio' to 'speech'.",
    ],
  },
  quiz: [
    {
      question: "How does a multimodal system handle different inputs?",
      options: [
        "One model does everything",
        "One encoder per modality — text to tokens, images to patches, audio to frames — into a shared vector space, then one reasoning step over them",
        "Convert everything to text first",
        "Use a separate model per question",
      ],
      answer: 1,
      explain: "Encoders turn different inputs into the same currency. The model reasons over the vectors together; the pipeline is still separate engineering.",
    },
    {
      question: "How do you know a multimodal answer came from the image, not imagination?",
      options: [
        "Trust the model",
        "Grounding: return the image regions or audio segments the answer used, alongside the answer, so a human can check",
        "Ask the model again",
        "Check the confidence score",
      ],
      answer: 1,
      explain: "A multimodal answer with no grounding is a hallucination with a picture attached. Show the source.",
    },
    {
      question: "When is encoding every modality for every question wrong?",
      options: [
        "Never — more is better",
        "When the task does not need it: encoding audio for a chart question wastes money and adds a way to be wrong",
        "When the user is in a hurry",
        "When the model is small",
      ],
      answer: 1,
      explain: "The router decides which encoders run, based on the question and the input type. Route by the question.",
    },
    {
      question: "What is lost when voice is treated as text after transcription?",
      options: [
        "Nothing",
        "Tone, hesitation and overlapping speech — the cases where they matter need audio vectors, not text",
        "The words",
        "The speaker's identity",
      ],
      answer: 1,
      explain: "For most questions transcription is enough. Where tone matters, audio vectors carry what text cannot.",
    },
    {
      question: "What should the system do with a blurry image or noisy audio?",
      options: [
        "Guess anyway",
        "Say so and ask for a better input, instead of guessing",
        "Skip the question",
        "Use a bigger model",
      ],
      answer: 1,
      explain: "Each modality fails differently, and the failure must be visible, not silent. Guessing is a hallucination.",
    },
  ],
};
