import type { DayContent } from "../types";

/**
 * GenAI Interview Day 16 — Explain your system.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday16: DayContent = {
  day: 16,
  phase: 1,
  kind: "content",
  title: "Explain your system",
  concept: "Walk through a real one: Wynn RAG concierge, Unilever content automation",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the answer in one breath",
      text: `The interviewer asks: "Walk me through a system you actually built." This is the question the whole track has been preparing for — and the answer is a real system, told in four parts: what it does, how it is built, the hard decisions, and the numbers.

The system is the Wynn Las Vegas RAG concierge. A guest asks a question — about a restaurant, a show, a reservation — and the concierge answers from the resort's own documents: PDFs, the CMS, menus, social posts. It does not answer from the model's memory of Las Vegas; it answers from Wynn's current documents, with the conversation logged so the team can see what guests actually ask.

The second system is the Unilever content automation in the UK: an LLM pipeline that turns source material into finished content, with a vector keyword pipeline (ada-002 embeddings plus Azure AI Search) doing the retrieval. It cut manual effort by about 60% — the number that belongs in the first minute of the answer, not the last.`,
      examples: [
        {
          title: "The concierge, in one diagram-in-words",
          code: String.raw`PIPELINE = ["ingest (PDF/CMS/menus/social)", "chunk + embed", "hybrid retrieval", "Copilot Studio", "FastAPI backend", "Postgres conversation log"]
for i, stage in enumerate(PIPELINE, start=1):
    print(str(i) + ".", stage)`,
          expectedOutput: "1. ingest (PDF/CMS/menus/social)\n2. chunk + embed\n3. hybrid retrieval\n4. Copilot Studio\n5. FastAPI backend\n6. Postgres conversation log",
        }
      ],
    },
    {
      heading: "Architecture in one diagram-in-words",
      text: `Say it as a flow, top to bottom, in about thirty seconds: "Documents come in from PDFs, the CMS, menus and social posts. They are chunked and embedded, and stored with metadata saying where each chunk came from. A guest's question goes through hybrid retrieval — vectors plus keywords — and the top chunks go to the model with an instruction to answer only from them. The answer goes back through a FastAPI backend, and every conversation is logged to Postgres so we can measure what guests ask and where the answers fail."

For Unilever, the same shape with a different payload: "Source material goes in, the vector keyword pipeline retrieves the relevant passages, the model drafts the content, and a human reviews before it ships. It runs on Azure Functions across Dev, Stage, Pre-Prod and Prod, so a change is promoted through environments instead of being deployed straight to production."

The hard decisions are the interesting part, so name two: why hybrid retrieval instead of vectors alone (menus and names are exact-token problems), and why the conversation log exists (without it, there is no eval set and no way to know the system is degrading). Decisions, not features, are what interviewers grade.`,
      examples: [
        {
          title: "The Unilever number, stated plainly",
          code: String.raw`before_hours = 100
after_hours = 40
saved = before_hours - after_hours
print("manual effort before:", before_hours, "hours")
print("manual effort after:", after_hours, "hours")
print("reduction:", str(saved) + "%")`,
          expectedOutput: "manual effort before: 100 hours\nmanual effort after: 40 hours\nreduction: 60%",
        }
      ],
    },
    {
      heading: "How to tell it in the interview",
      text: `The structure that works: problem first ("guests asked questions the website could not answer"), architecture second (the diagram-in-words), one hard decision third (hybrid retrieval, or the four-environment promotion), and the number last ("about 60% manual effort reduction on the Unilever pipeline"). Ninety seconds, four beats, no rambling.

The common wrong answers are all versions of the same mistake: listing technologies instead of decisions. "We used Azure OpenAI, LangChain, FastAPI and Postgres" tells the interviewer what was in the room, not what you decided. "We chose hybrid retrieval because menus are exact-token lookups, and we logged every conversation because without it we could not measure quality" tells them how you think.

And the trap to avoid: never invent a project you did not build, and never inflate the number. The Unilever figure is about 60% manual-effort reduction — say "about 60%", say how it was measured (hours of manual work before and after), and stop. A precise-sounding invented number is worse than an approximate true one.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Concierge answer with citations — and knowing when to say no",
    prompt: `Implement \`answer(query, chunks, threshold=0.3)\`. \`chunks\` is a list of (text, source) pairs. Score each chunk by word overlap with the query: shared lowercased words / query words. Return ("I don't know — that isn't in our documents.", None) when the best score is below the threshold. Otherwise return (best chunk text, best chunk source). Ties go to the earliest chunk.`,
    starter: String.raw`def answer(query, chunks, threshold=0.3):
    """Answer from the best-matching chunk, or say you don't know.
    Returns (answer_text, source_or_None)."""
    raise NotImplementedError("answer is not implemented yet")
`,
    solution: String.raw`def answer(query, chunks, threshold=0.3):
    """Answer from the best-matching chunk, or say you don't know.
    Returns (answer_text, source_or_None)."""
    qwords = set(query.lower().split())
    best_score = -1.0
    best = None
    for text, source in chunks:
        words = set(text.lower().split())
        shared = len(qwords & words)
        score = shared / len(qwords) if qwords else 0.0
        if score > best_score:
            best_score = score
            best = (text, source)
    if best is None or best_score < threshold:
        return ("I don't know — that isn't in our documents.", None)
    return best
`,
    tests: String.raw`def test_answer():
    chunks = [("The buffet opens at 6pm.", "dining.pdf"), ("The show starts at 9pm.", "shows.pdf")]
    text, source = answer("when does the buffet open", chunks)
    assert text == "The buffet opens at 6pm."
    assert source == "dining.pdf"
def test_dont_know():
    chunks = [("The buffet opens at 6pm.", "dining.pdf")]
    text, source = answer("what is the weather on Mars", chunks)
    assert text.startswith("I don't know")
    assert source is None
def test_threshold():
    chunks = [("The buffet opens at 6pm.", "dining.pdf")]
    text, _ = answer("buffet dinner menu hours", chunks, threshold=0.9)
    assert text.startswith("I don't know")
    text, _ = answer("buffet dinner menu hours", chunks, threshold=0.1)
    assert text == "The buffet opens at 6pm."
def test_empty():
    text, source = answer("anything", [])
    assert text.startswith("I don't know")
    assert source is None
def _run_tests():
    tests = [
        ("answers from the best chunk", test_answer),
        ("says no when nothing matches", test_dont_know),
        ("threshold is respected", test_threshold),
        ("empty chunks say no", test_empty),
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
      "Score each chunk by the share of query words it contains.",
      "Below the threshold, the honest answer is 'I don't know' — never invent one.",
      "Minimal fix: best score is shared query words / all query words; return the best chunk above the threshold, else the don't-know answer with source None.",
    ],
  },
  bugHunt:   {
    title: "The concierge that never says it doesn't know",
    prompt: `This concierge answers every question, including ones the documents cannot answer — guests got confident, wrong answers about shows that do not exist. The scoring is right — only the threshold check is wrong. Find the bug and fix it.`,
    starter: String.raw`def answer(query, chunks, threshold=0.3):
    qwords = set(query.lower().split())
    best_score = -1.0
    best = None
    for text, source in chunks:
        words = set(text.lower().split())
        shared = len(qwords & words)
        score = shared / len(qwords) if qwords else 0.0
        if score > best_score:
            best_score = score
            best = (text, source)
    if best is None or best_score >= 0:
        return best
    return ("I don't know — that isn't in our documents.", None)
`,
    solution: String.raw`def answer(query, chunks, threshold=0.3):
    qwords = set(query.lower().split())
    best_score = -1.0
    best = None
    for text, source in chunks:
        words = set(text.lower().split())
        shared = len(qwords & words)
        score = shared / len(qwords) if qwords else 0.0
        if score > best_score:
            best_score = score
            best = (text, source)
    if best is None or best_score < threshold:
        return ("I don't know — that isn't in our documents.", None)
    return best
`,
    tests: String.raw`def test_dont_know():
    chunks = [("The buffet opens at 6pm.", "dining.pdf")]
    text, source = answer("what is the weather on Mars", chunks)
    assert text.startswith("I don't know")
    assert source is None
def test_answer():
    chunks = [("The buffet opens at 6pm.", "dining.pdf")]
    text, source = answer("when does the buffet open", chunks)
    assert text == "The buffet opens at 6pm."
    assert source == "dining.pdf"
def test_empty():
    text, source = answer("anything", [])
    assert text.startswith("I don't know")
    assert source is None
def _run_tests():
    tests = [
        ("unrelated question says no", test_dont_know),
        ("matching question still answers", test_answer),
        ("empty chunks say no", test_empty),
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
      "Every score is >= 0, so the 'don't know' branch can never run — what should the comparison be?",
      "The check must compare the best score against the threshold, not against zero.",
      "Minimal fix: return the don't-know answer when best is None or best_score < threshold.",
    ],
  },
  quiz: [
    {
      question: "What are the four beats of a good 'walk me through your system' answer?",
      options: [
        "Tools, tools, tools, tools",
        "Problem, architecture, one hard decision, the number",
        "History, team, budget, roadmap",
        "Features, features, features, demo",
      ],
      answer: 1,
      explain: "Problem first, architecture second, one hard decision third, the measured number last. Ninety seconds, four beats.",
    },
    {
      question: "Why hybrid retrieval for the Wynn concierge, not vectors alone?",
      options: [
        "Vectors are slower",
        "Menus and names are exact-token problems — keyword search catches what vectors miss",
        "Hybrid is cheaper",
        "Vectors cannot read PDFs",
      ],
      answer: 1,
      explain: "A guest asking for a dish or a show by name needs exact-token matching. Vectors handle meaning; keywords handle names.",
    },
    {
      question: "Why log every concierge conversation to Postgres?",
      options: [
        "For billing",
        "Without it there is no eval set and no way to know the system is degrading",
        "Because logs are required",
        "To train the model",
      ],
      answer: 1,
      explain: "The conversation log is the source of real user questions — the eval set — and the only way to measure quality drift in production.",
    },
    {
      question: "What was the headline number for the Unilever content automation?",
      options: [
        "100% automation",
        "About 60% manual-effort reduction",
        "10x faster",
        "Zero errors",
      ],
      answer: 1,
      explain: "The Unilever LLM content automation cut manual effort by about 60%. Say it as 'about 60%', with how it was measured, and stop.",
    },
    {
      question: "Why is listing technologies a weak answer to 'walk me through your system'?",
      options: [
        "Interviewers dislike technology",
        "It says what was in the room, not what you decided — decisions are what get graded",
        "It takes too long",
        "Technologies change",
      ],
      answer: 1,
      explain: "A list of tools is not an answer. The decisions — why hybrid retrieval, why the log exists, why four environments — show how you think.",
    }
  ],
};
