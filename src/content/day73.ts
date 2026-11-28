import type { DayContent } from "./types";

export const day73: DayContent = {
  day: 73,
  phase: 4,
  kind: "content",
  title: "Dataset curation for fine-tuning",
  concept: "A clean 500-example fine-tuning set",
  minutes: 80,
  sections: [
    {
      heading: "Fine-tuning is dataset quality, not dataset size",
      text: `A fine-tune learns whatever is in the dataset — the good patterns and the bad ones. Duplicates teach the model to repeat one phrasing. Noisy labels teach it to be wrong with confidence. PII in the examples teaches it to reproduce PII. Five hundred clean examples beat five thousand sloppy ones, every time.

Curation is the unglamorous work that decides whether the fine-tune helps: deduplicate, filter out the too-short and the malformed, strip PII, check the label balance, and read a random sample by hand. Nobody reads all 500 — but everyone should read 50.`,
      examples: [
        {
          title: "Duplicates hide in plain sight",
          code: String.raw`examples = ["What is 2 + 2?", "what is 2 + 2? ", "What is 2 + 2?"]
seen = set()
unique = []
for e in examples:
    key = " ".join(e.lower().split())
    if key not in seen:
        seen.add(key)
        unique.append(e)
print("kept:", len(unique), "of", len(examples))`,
          expectedOutput: "kept: 1 of 3",
        },
      ],
    },
    {
      heading: "The curation pipeline",
      text: `Normalise first: lowercase and collapse whitespace, so "Hello   World" and "hello world" are recognised as the same example. Deduplicate on the normalised text, keeping the first copy. Then filter for quality: drop examples that are too short to teach anything, too long to fit the context, or that contain an email address or other PII pattern.

Then check the balance. If 400 of your 500 examples are maths questions and 10 are greetings, the model will learn maths and forget greetings. Cap the biggest labels or collect more of the small ones — and record the counts in the report, so the next person can see the shape of the data at a glance.`,
      examples: [
        {
          title: "Label balance at a glance",
          code: String.raw`dataset = [
    {"label": "maths"}, {"label": "maths"}, {"label": "science"},
    {"label": "creative"}, {"label": "maths"},
]
counts = {}
for e in dataset:
    counts[e["label"]] = counts.get(e["label"], 0) + 1
print(counts)`,
          expectedOutput: "{'maths': 3, 'science': 1, 'creative': 1}",
        },
      ],
    },
    {
      heading: "Version the dataset like code",
      text: `The dataset is a build input, so it gets the same treatment as code: a version number, a changelog, and a hash. When the fine-tune regresses, the first question is "which dataset version trained this model?" — and the answer must be a version, not a shrug.

Keep the raw data separate from the curated data, and keep the curation script in the repo. Anyone should be able to re-run the pipeline and get the same 500 examples. If curation was a manual afternoon in a spreadsheet, it cannot be reproduced, audited, or fixed — and the next fine-tune starts from scratch.

> Why it matters in production: most fine-tuning failures are dataset failures wearing a training costume. Curate first, train second.`,
      examples: [
        {
          title: "A curation report",
          code: String.raw`report = {
    "kept": 3,
    "dropped_duplicates": 1,
    "dropped_quality": 2,
    "labels": {"maths": 1, "science": 1, "creative": 1},
}
for key, value in report.items():
    print(key, ":", value)`,
          expectedOutput: "kept : 3\ndropped_duplicates : 1\ndropped_quality : 2\nlabels : {'maths': 1, 'science': 1, 'creative': 1}",
        },
      ],
    },
  ],
  challenge: 
  {
    title: "A clean 500-example fine-tuning set",
    prompt: `Build the curation pipeline. normalize(text) lowercases and collapses all whitespace runs to single spaces, stripping the ends. dedupe(examples) removes examples whose normalised text was already seen, keeping the first copy. filter_quality(examples) drops examples whose text is shorter than 10 characters or longer than 200, or that contain an email address. curate(examples, target=500) dedupes, then filters, then takes at most target examples, and returns {"dataset": [...], "kept": n, "dropped_duplicates": n, "dropped_quality": n, "labels": {label: count}} for the kept set.`,
    starter: String.raw`import re

EMAIL_RE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")


def normalize(text):
    """Lowercase, collapse whitespace, strip ends."""
    raise NotImplementedError("normalize is not implemented yet")


def dedupe(examples):
    """Drop examples whose normalised text was already seen."""
    raise NotImplementedError("dedupe is not implemented yet")


def filter_quality(examples):
    """Drop too-short, too-long and PII-containing examples."""
    raise NotImplementedError("filter_quality is not implemented yet")


def curate(examples, target=500):
    """Full pipeline plus a report dict."""
    raise NotImplementedError("curate is not implemented yet")
`,
    solution: String.raw`import re

EMAIL_RE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")


def normalize(text):
    """Lowercase, collapse whitespace, strip ends."""
    return " ".join(text.lower().split())


def dedupe(examples):
    """Drop examples whose normalised text was already seen."""
    seen = set()
    kept = []
    for e in examples:
        key = normalize(e["text"])
        if key not in seen:
            seen.add(key)
            kept.append(e)
    return kept


def filter_quality(examples):
    """Drop too-short, too-long and PII-containing examples."""
    kept = []
    for e in examples:
        text = e["text"]
        if len(text) < 10 or len(text) > 200:
            continue
        if EMAIL_RE.search(text):
            continue
        kept.append(e)
    return kept


def curate(examples, target=500):
    """Full pipeline plus a report dict."""
    deduped = dedupe(examples)
    dropped_duplicates = len(examples) - len(deduped)
    filtered = filter_quality(deduped)
    dropped_quality = len(deduped) - len(filtered)
    dataset = filtered[:target]
    labels = {}
    for e in dataset:
        labels[e["label"]] = labels.get(e["label"], 0) + 1
    return {
        "dataset": dataset,
        "kept": len(dataset),
        "dropped_duplicates": dropped_duplicates,
        "dropped_quality": dropped_quality,
        "labels": labels,
    }
`,
    tests: String.raw`EXAMPLES = [
    {"text": "What is 2 + 2?", "label": "maths"},
    {"text": "what is 2 + 2? ", "label": "maths"},
    {"text": "hi", "label": "greeting"},
    {"text": "Explain photosynthesis in detail please", "label": "science"},
    {"text": "My email is a@b.com, help me", "label": "support"},
    {"text": "Write a haiku about rain", "label": "creative"},
]


def test_normalize():
    assert normalize("  Hello   World ") == "hello world"
    assert normalize("Already clean") == "already clean"


def test_dedupe():
    kept = dedupe(EXAMPLES)
    assert len(kept) == 5
    assert kept[0]["text"] == "What is 2 + 2?"


def test_filter_quality():
    kept = filter_quality(EXAMPLES)
    texts = [e["text"] for e in kept]
    assert "hi" not in texts  # too short
    assert "My email is a@b.com, help me" not in texts  # contains PII
    assert "What is 2 + 2?" in texts


def test_curate_report():
    report = curate(EXAMPLES, target=3)
    assert report["kept"] == 3
    assert report["dropped_duplicates"] == 1
    assert report["dropped_quality"] == 2
    assert len(report["dataset"]) == 3
    assert report["labels"] == {"maths": 1, "science": 1, "creative": 1}


def test_curate_target_caps():
    report = curate(EXAMPLES, target=100)
    assert report["kept"] == 3
    assert len(report["dataset"]) == 3

def _run_tests():
    tests = [
        ("normalise collapses case and whitespace", test_normalize),
        ("duplicates are removed, first copy kept", test_dedupe),
        ("short and PII examples are dropped", test_filter_quality),
        ("curate reports counts and label balance", test_curate_report),
        ("target caps the dataset size", test_curate_target_caps),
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
      "normalize is one line: ' '.join(text.lower().split()) collapses every whitespace run and strips the ends.",
      "dedupe keeps a set of normalised texts and skips any example whose key is already in it; filter_quality checks length first, then the email regex.",
      "Minimal fix: normalize lowercases and joins split(); dedupe tracks seen normalised keys; filter_quality drops len < 10, len > 200 or email matches; curate chains dedupe then filter, caps at target, and counts labels.",
    ],
  },
  bugHunt: 
  {
    title: "The dedupe that kept every duplicate",
    prompt: `The fine-tune kept repeating one phrasing, and the dataset audit found the duplicates were still there — "Hello world" and "hello world" both survived curation. The dedupe below is the suspect. Only dedupe is wrong.`,
    starter: String.raw`def normalize(text):
    """Lowercase, collapse whitespace, strip ends."""
    return " ".join(text.lower().split())


def dedupe(examples):
    """Drop examples whose normalised text was already seen."""
    seen = set()
    kept = []
    for e in examples:
        key = e["text"]
        if key not in seen:
            seen.add(key)
            kept.append(e)
    return kept
`,
    solution: String.raw`def normalize(text):
    """Lowercase, collapse whitespace, strip ends."""
    return " ".join(text.lower().split())


def dedupe(examples):
    """Drop examples whose normalised text was already seen."""
    seen = set()
    kept = []
    for e in examples:
        key = normalize(e["text"])
        if key not in seen:
            seen.add(key)
            kept.append(e)
    return kept
`,
    tests: String.raw`def test_case_duplicate_removed():
    examples = [
        {"text": "Hello world", "label": "a"},
        {"text": "hello world", "label": "a"},
    ]
    assert len(dedupe(examples)) == 1


def test_whitespace_duplicate_removed():
    examples = [
        {"text": "Hello   world", "label": "a"},
        {"text": "hello world", "label": "a"},
    ]
    assert len(dedupe(examples)) == 1


def test_distinct_kept():
    examples = [
        {"text": "Hello world", "label": "a"},
        {"text": "Goodbye world", "label": "a"},
    ]
    assert len(dedupe(examples)) == 2

def _run_tests():
    tests = [
        ("a case-only duplicate is removed", test_case_duplicate_removed),
        ("a whitespace-only duplicate is removed", test_whitespace_duplicate_removed),
        ("distinct examples are kept", test_distinct_kept),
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
      "The function has a normalize helper right above it. Does dedupe actually call it?",
      "It keys on the raw text, so 'Hello world' and 'hello world' are different keys — every near-duplicate survives.",
      "Minimal fix: key on normalize(e['text']) instead of e['text'].",
    ],
  },
  quiz: [
    {
      question: "Why do 500 clean examples beat 5,000 sloppy ones?",
      options: [
        "Clean examples train faster",
        "Duplicates, noisy labels and PII in the data teach the model to repeat, err and leak — quality decides what the model learns",
        "Small datasets are always better",
        "Sloppy data crashes training",
      ],
      answer: 1,
      explain: "A fine-tune learns whatever is in the dataset, good and bad. Duplicates teach repetition, wrong labels teach confident errors, PII teaches leakage.",
    },
    {
      question: "Why normalise text before deduplicating?",
      options: [
        "It makes the text shorter",
        "So 'Hello   World' and 'hello world' are recognised as the same example",
        "It removes PII",
        "It fixes the labels",
      ],
      answer: 1,
      explain: "Raw-text comparison misses near-duplicates that differ only in case or whitespace. Normalising first catches them.",
    },
    {
      question: "Your dataset is 400 maths questions and 10 greetings. What is the risk?",
      options: [
        "None — maths is more important",
        "The model learns maths and forgets greetings; the label balance shapes what the model can do",
        "Training will crash",
        "The dataset is too big",
      ],
      answer: 1,
      explain: "Imbalanced data teaches imbalanced behaviour. Cap the big labels or collect more of the small ones, and record the counts.",
    },
    {
      question: "Why version a dataset like code?",
      options: [
        "It is a legal requirement",
        "So a regression can be traced to the exact dataset version that trained the model",
        "Version numbers make training faster",
        "Datasets expire",
      ],
      answer: 1,
      explain: "When a fine-tune regresses, the first question is which data trained it. A version and a hash answer it; a shrug does not.",
    },
    {
      question: "Why keep the curation script in the repo instead of curating by hand in a spreadsheet?",
      options: [
        "Scripts are faster to write",
        "A script can be re-run to reproduce the same dataset, and audited when something goes wrong",
        "Spreadsheets cannot hold 500 rows",
        "Scripts are required for fine-tuning",
      ],
      answer: 1,
      explain: "Manual curation cannot be reproduced or audited. A scripted pipeline gives the same 500 examples every run, with a report to prove it.",
    },
  ],
};
