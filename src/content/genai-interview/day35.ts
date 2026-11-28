import type { DayContent } from "../types";

/**
 * GenAI Interview Day 35 — Coding: OCR and PDF parsing drill.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday35: DayContent = {
  day: 35,
  phase: 2,
  kind: "content",
  title: "Coding: OCR and PDF parsing drill",
  concept: "Mock extractor plus real samples; real parsing lives in the bridge lab",
  minutes: 80,
  sections: [
    {
      heading: "The drill: extract text from a mock PDF",
      text: `The interviewer asks you to write the text-extraction half of a document parser. Real PDF parsing lives in the bridge lab — with a real library, real files, and all the mess that comes with them. This drill uses a mock: pages are lists of lines, headers and footers are marked, and your job is the logic that turns lines into clean text.

The rules: skip header and footer lines (marked \`HEADER:\` and \`FOOTER:\`), join a line ending in \`-\` with the next line, dropping the hyphen and adding no space — that is a word split across a line break, and "informa-tion" must become "information". Join ordinary lines with a space, and treat a blank line as a paragraph break. Return the paragraphs joined by blank lines.

The follow-up is usually "what breaks in real PDFs?" The answer is everything this mock hides: text in columns that reads across instead of down, scanned pages with no text layer at all, tables that need cell structure, and fonts that lie about which character they represent. The mock tests the logic; the bridge lab tests the reality.`,
      examples: [
        {
          title: "De-hyphenate across a line break",
          code: String.raw`def clean(lines):
    out = []
    for line in lines:
        if out and out[-1].endswith("-"):
            out[-1] = out[-1][:-1] + line
        else:
            out.append(line)
    return out

print(clean(["informa-", "tion is power.", "next line."]))`,
          expectedOutput: "['information is power.', 'next line.']",
        }
      ],
    },
    {
      heading: "Headers, footers and paragraphs",
      text: `Headers and footers repeat on every page — the document title, the page number, the confidentiality notice. Indexing them means every chunk matches every query for the title words, and the retrieval results fill with noise. Skipping them is a one-line rule in the mock and a layout problem in reality, where a header is recognised by position, not by a marker.

Paragraphs matter because chunks should respect them: a chunk that starts mid-paragraph loses the context the paragraph provides, and a chunk that merges two paragraphs mixes two ideas. The blank line is the paragraph boundary in the mock; in a real document it is the spacing between blocks, and the parser must learn to see it.

The sample data in this drill is a restaurant menu and a policy page — real samples in the sense that they have the shapes real documents have: a title line, a hyphenated word, a footer with a page number, and a paragraph break. The extractor must handle all four without being told which page has which.`,
      examples: [
        {
          title: "A mock menu page, extracted",
          code: String.raw`page = ["HEADER: Wynn Dining", "The buffet opens at 6pm.", "Reser-", "vations recommended.", "FOOTER: Page 1"]
kept = [line for line in page if not line.startswith("HEADER:") and not line.startswith("FOOTER:")]
print(kept)`,
          expectedOutput: "['The buffet opens at 6pm.', 'Reser-', 'vations recommended.']",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three mistakes that fail the drill:

- **Keeping the hyphen and adding a space.** "informa- tion" is not a word. A line ending in \`-\` joins directly to the next line with the hyphen dropped.
- **Indexing headers and footers.** Every chunk then contains the document title, and the title words match every query. Skip them before the text reaches the index.
- **Joining everything with spaces.** Paragraph breaks carry meaning — two paragraphs are two ideas. Flattening them into one line loses the structure the chunker needs.

> Why it matters in production: the Wynn concierge ingests PDFs, menus and CMS pages. The extractor is the first stage of that pipeline, and its bugs — a kept hyphen, an indexed footer — show up as wrong answers months later. Real parsing, with a real library and real files, lives in the bridge lab.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Mock PDF text extractor",
    prompt: `Implement \`extract_text(pages)\`. \`pages\` is a list of pages; each page is a list of lines. Rules: skip lines starting with "HEADER:" or "FOOTER:"; a line ending in "-" joins directly to the next line with the hyphen dropped; blank lines separate paragraphs; other lines join with a single space within a paragraph. Return the paragraphs joined by "\\n\\n". Empty input returns "".`,
    starter: String.raw`def extract_text(pages):
    """Extract clean text from mock PDF pages."""
    raise NotImplementedError("extract_text is not implemented yet")
`,
    solution: String.raw`def extract_text(pages):
    """Extract clean text from mock PDF pages."""
    paragraphs = []
    current = []
    pending_hyphen = False
    for page in pages:
        for line in page:
            if line.startswith("HEADER:") or line.startswith("FOOTER:"):
                continue
            if line == "":
                if current:
                    paragraphs.append(" ".join(current))
                    current = []
                pending_hyphen = False
                continue
            if pending_hyphen:
                current[-1] = current[-1] + line
                pending_hyphen = False
            else:
                current.append(line)
            if current and current[-1].endswith("-"):
                current[-1] = current[-1][:-1]
                pending_hyphen = True
    if current:
        paragraphs.append(" ".join(current))
    return "\n\n".join(paragraphs)
`,
    tests: String.raw`def test_plain():
    pages = [["The buffet opens at 6pm.", "Reservations recommended."]]
    assert extract_text(pages) == "The buffet opens at 6pm. Reservations recommended."
def test_headers():
    pages = [["HEADER: Wynn Dining", "The buffet opens at 6pm.", "FOOTER: Page 1"]]
    assert extract_text(pages) == "The buffet opens at 6pm."
def test_hyphen():
    pages = [["Reser-", "vations recommended."]]
    assert extract_text(pages) == "Reservations recommended."
def test_paragraphs():
    pages = [["First paragraph.", "", "Second paragraph."]]
    assert extract_text(pages) == "First paragraph.\n\nSecond paragraph."
def test_empty():
    assert extract_text([]) == ""
    assert extract_text([[]]) == ""

def _run_tests():
    tests = [
        ("extracts plain lines", test_plain),
        ("skips headers and footers", test_headers),
        ("de-hyphenates across lines", test_hyphen),
        ("blank lines split paragraphs", test_paragraphs),
        ("empty input is empty", test_empty),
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
      "Skip HEADER:/FOOTER: lines before anything else.",
      "A trailing hyphen means the next line continues the same word — drop the hyphen, add no space.",
      "Minimal fix: track a pending-hyphen flag; join lines with spaces inside a paragraph, split paragraphs on blank lines.",
    ],
  },
  bugHunt:   {
    title: "The extractor that keeps the hyphen",
    prompt: `This extractor turns "Reser-vations" into "Reser- vations" — the word is broken in the index, and no query for "reservations" ever matches it. The header skipping is right and the paragraphs are right — only the hyphen join is wrong. Find the bug and fix it.`,
    starter: String.raw`def extract_text(pages):
    paragraphs = []
    current = []
    for page in pages:
        for line in page:
            if line.startswith("HEADER:") or line.startswith("FOOTER:"):
                continue
            if line == "":
                if current:
                    paragraphs.append(" ".join(current))
                    current = []
                continue
            current.append(line)
    if current:
        paragraphs.append(" ".join(current))
    return "\n\n".join(paragraphs)
`,
    solution: String.raw`def extract_text(pages):
    paragraphs = []
    current = []
    pending_hyphen = False
    for page in pages:
        for line in page:
            if line.startswith("HEADER:") or line.startswith("FOOTER:"):
                continue
            if line == "":
                if current:
                    paragraphs.append(" ".join(current))
                    current = []
                pending_hyphen = False
                continue
            if pending_hyphen:
                current[-1] = current[-1] + line
                pending_hyphen = False
            else:
                current.append(line)
            if current and current[-1].endswith("-"):
                current[-1] = current[-1][:-1]
                pending_hyphen = True
    if current:
        paragraphs.append(" ".join(current))
    return "\n\n".join(paragraphs)
`,
    tests: String.raw`def test_hyphen():
    pages = [["Reser-", "vations recommended."]]
    assert extract_text(pages) == "Reservations recommended."
def test_plain():
    pages = [["The buffet opens at 6pm.", "Reservations recommended."]]
    assert extract_text(pages) == "The buffet opens at 6pm. Reservations recommended."
def test_headers():
    pages = [["HEADER: T", "Hello.", "FOOTER: P1"]]
    assert extract_text(pages) == "Hello."
def _run_tests():
    tests = [
        ("hyphenated word is whole", test_hyphen),
        ("plain lines still work", test_plain),
        ("headers still skipped", test_headers),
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
      "The word comes out as 'Reser- vations' — where does the space come from?",
      "Lines are joined with spaces, but a hyphenated break must join with no space and no hyphen.",
      "Minimal fix: when a line ends in '-', drop the hyphen and glue the next line directly onto it.",
    ],
  },
  quiz: [
    {
      question: "A line ends in a hyphen in a PDF. What does it mean?",
      options: [
        "The word is hyphenated",
        "A word was split across the line break — join it directly, dropping the hyphen",
        "The line is a heading",
        "The text is corrupted",
      ],
      answer: 1,
      explain: "A trailing hyphen is a line-break split, not part of the word. 'Reser-' + 'vations' is 'Reservations' — joined with no space.",
    },
    {
      question: "Why skip headers and footers before indexing?",
      options: [
        "They are long",
        "They repeat on every page, so every chunk would match queries for the title words",
        "They are in a different font",
        "They slow the index",
      ],
      answer: 1,
      explain: "Repeated headers fill every chunk with the same words, and retrieval results fill with noise. Skip them before the text reaches the index.",
    },
    {
      question: "What does a blank line mean in the mock extractor?",
      options: [
        "A missing line",
        "A paragraph break",
        "The end of the document",
        "A page break",
      ],
      answer: 1,
      explain: "Blank lines separate paragraphs — two ideas. Flattening them loses the structure the chunker needs.",
    },
    {
      question: "What breaks in real PDFs that this mock hides?",
      options: [
        "Nothing",
        "Multi-column layouts, scanned pages with no text layer, tables, and lying fonts",
        "Only large files",
        "Only colour",
      ],
      answer: 1,
      explain: "Real PDFs have columns that read across, scanned pages with no text, tables needing cell structure, and fonts that misreport characters. That is the bridge lab's job.",
    },
    {
      question: "Where does real PDF parsing live in this program?",
      options: [
        "In this drill",
        "In the bridge lab, with a real library and real files",
        "In the chunker",
        "Nowhere",
      ],
      answer: 1,
      explain: "This drill tests the extraction logic on a mock. Real parsing — real files, real mess — lives in the bridge lab, separate from this track.",
    }
  ],
};
