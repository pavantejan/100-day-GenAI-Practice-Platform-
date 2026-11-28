import type { DayContent } from "../types";

/**
 * GenAI Interview Day 48 — Tell me about yourself.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday48: DayContent = {
  day: 48,
  phase: 3,
  kind: "content",
  title: "Tell me about yourself",
  concept: "His real resume, 2-minute version",
  minutes: 80,
  sections: [
    {
      heading: "The question, and your real resume",
      text: `The interviewer asks: "Tell me about yourself." You have two minutes, and the only material allowed is your real resume.

Here it is, exactly as it is: Generative AI Engineer at Cognizant Technology Solutions in Hyderabad, since July 2022. Azure OpenAI, LangChain, Azure AI Search, Azure Document Intelligence, Copilot Studio, FastAPI and PostgreSQL. Two systems prove it. Unilever in the UK: LLM content automation with a vector keyword pipeline, about 60 percent manual effort reduction, Azure Functions across Dev, Stage, Pre-Prod and Prod. Wynn Las Vegas: a RAG concierge — document ingestion from PDFs, CMS, menus and social, chunking plus embeddings plus hybrid retrieval, Copilot Studio, a FastAPI backend, Postgres conversation logging.

Two minutes fits three moves: what you do now, the two systems that prove it, and the role you want next. Nothing else. No other employers, no other roles, no numbers that are not on the resume. The interviewer will ask about anything you mention, so mention only what you can defend.`,
      examples: [
        {
          title: "Two minutes, three moves",
          code: String.raw`moves = ["now", "two systems", "next role"]
print(len(moves), "moves in 2 minutes")`,
          expectedOutput: "3 moves in 2 minutes",
        },
        {
          title: "Words at 150 per minute",
          code: String.raw`print(2 * 150, "words for the whole introduction")`,
          expectedOutput: "300 words for the whole introduction",
        },
      ],
    },
    {
      heading: "The follow-ups the introduction invites",
      text: `A good introduction is a menu for the interviewer, and the follow-ups come straight off it. "Tell me more about the Wynn concierge" — the ingestion pipeline, the hybrid retrieval, the conversation logging, in that order. "How did you measure the 60 percent at Unilever?" — the manual effort before and after, on the same content volume, counted the same way. "Why FastAPI and Postgres?" — the backend and the logging store, chosen for the concierge's needs, not because they are fashionable.

Prepare one extra sentence per system, ready to go: the hardest problem in each, and how you solved it. For Wynn, the hard problem was retrieval quality across messy sources — menus, social posts, PDFs — and the answer was the ingestion and chunking pipeline. For Unilever, it was the content automation running safely across four environments, and the answer was the staged Azure Functions rollout.

If a follow-up reaches a detail you do not remember, say so and give the nearest thing you do know. An honest gap beats an invented detail, every time.`,
      examples: [
        {
          title: "The two systems",
          code: String.raw`systems = ["Unilever content automation", "Wynn RAG concierge"]
print(len(systems), "systems")`,
          expectedOutput: "2 systems",
        },
      ],
    },
    {
      heading: "The wrong ways to introduce yourself",
      text: `The common wrong answers are about length and invention. "I will walk through my whole CV, job by job" — two minutes does not fit a CV reading, and the interviewer stops listening halfway through the first job. "I will list every tool I have touched" — a list is not a story, and it invites questions on tools you barely used. "I will round the numbers up a little" — 60 percent is the real number; inventing a bigger one is a lie the follow-up will expose, because a borrowed number has no measurement behind it.

Another trap: ending without a direction. "And that is me" leaves the interviewer with nowhere to go. End with the role you want: GenAI engineering, production LLM systems, the kind of work the two systems already show. The introduction is a tour that ends at the job you are applying for.

> Why it matters in production: this is the first impression of the whole loop. The design round, the incident round and the coding drill all take their questions from the systems you name here — so name the real ones, and be ready to defend them.`,
      examples: [
        {
          title: "The real number",
          code: String.raw`print("about 60 percent manual-effort reduction — Unilever")`,
          expectedOutput: "about 60 percent manual-effort reduction \u2014 Unilever",
        },
      ],
    },
  ],
  challenge: {
    title: "Time the two-minute introduction",
    prompt: `Implement \`intro_seconds(word_count, wpm=150)\`. Spoken English runs about 150 words a minute. Return the seconds the introduction takes, rounded UP — a half-finished sentence still costs the whole second. A 300-word introduction must fit in 120 seconds.

TIMEBOX: 10 minutes. Self-grade: 300 words at 150 wpm is exactly 120 seconds; 301 words is 121, not 120.`,
    starter: String.raw`import math


def intro_seconds(word_count, wpm=150):
    """Return the seconds to speak word_count words at wpm,
    rounded up."""
    raise NotImplementedError("intro_seconds is not implemented yet")
`,
    solution: String.raw`import math


def intro_seconds(word_count, wpm=150):
    """Return the seconds to speak word_count words at wpm,
    rounded up."""
    return math.ceil(word_count / wpm * 60)
`,
    tests: String.raw`def test_300_words_is_two_minutes():
    assert intro_seconds(300) == 120


def test_150_words_is_one_minute():
    assert intro_seconds(150) == 60


def test_301_words_rounds_up():
    assert intro_seconds(301) == 121


def test_faster_speaker():
    assert intro_seconds(300, wpm=180) == 100


def test_zero_words():
    assert intro_seconds(0) == 0


def _run_tests():
    tests = [
        ("300 words is two minutes", test_300_words_is_two_minutes),
        ("150 words is one minute", test_150_words_is_one_minute),
        ("301 words rounds up", test_301_words_rounds_up),
        ("faster speaker", test_faster_speaker),
        ("zero words", test_zero_words)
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
      "Words per minute becomes seconds with: word_count / wpm * 60.",
      "A half-finished sentence still costs the whole second, so round up, not down.",
      "Minimal fix: return math.ceil(word_count / wpm * 60).",
    ],
  },
  bugHunt: {
    title: "The introduction that runs over",
    prompt: `This timer is used to rehearse the two-minute introduction, but every rehearsal runs a few seconds over in the real interview. The tests below pin down the behaviour. Find the bug and fix it — only the rounding is wrong.`,
    starter: String.raw`def intro_seconds(word_count, wpm=150):
    return int(word_count / wpm * 60)
`,
    solution: String.raw`import math


def intro_seconds(word_count, wpm=150):
    return math.ceil(word_count / wpm * 60)
`,
    tests: String.raw`def test_301_words_rounds_up():
    assert intro_seconds(301) == 121


def test_300_words_is_two_minutes():
    assert intro_seconds(300) == 120


def test_150_words_is_one_minute():
    assert intro_seconds(150) == 60


def _run_tests():
    tests = [
        ("301 words rounds up", test_301_words_rounds_up),
        ("300 words is two minutes", test_300_words_is_two_minutes),
        ("150 words is one minute", test_150_words_is_one_minute)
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
      "301 words at 150 wpm is 120.4 seconds. What does int() do to 120.4?",
      "Rounding down tells you the introduction fits when it does not — the last sentence spills over the timebox.",
      "Minimal fix: use math.ceil instead of int.",
    ],
  },
  quiz: [
    {
      question: "What is the only material allowed in your introduction?",
      options: [
        "Your real resume",
        "Any impressive project you have heard of",
        "The job description, rephrased",
        "Your best guesses about the role",
      ],
      answer: 0,
      explain: "Only your real resume: Cognizant since July 2022, the Unilever and Wynn systems, the real numbers.",
    },
    {
      question: "What are the three moves of the two-minute introduction?",
      options: [
        "Past, present, future in equal detail",
        "What you do now, the two systems that prove it, and the role you want next",
        "Education, hobbies, salary",
        "Tools, frameworks, certifications",
      ],
      answer: 1,
      explain: "Now, proof, direction. Three moves, two minutes, nothing else.",
    },
    {
      question: "How many words fit in two minutes at 150 words a minute?",
      options: [
        "150",
        "200",
        "300",
        "600",
      ],
      answer: 2,
      explain: "Two minutes at 150 words a minute is about 300 words. Write it, count it, cut it to fit.",
    },
    {
      question: "The interviewer asks how the 60 percent at Unilever was measured. What is the right answer?",
      options: [
        "Manual effort before and after, on the same content volume, counted the same way",
        "It felt like 60 percent",
        "The client said so",
        "It is an industry standard",
      ],
      answer: 0,
      explain: "A real number has a measurement behind it: same volume, same counting, before and after.",
    },
    {
      question: "How should the introduction end?",
      options: [
        "'And that is me'",
        "With the role you want — GenAI engineering on production LLM systems",
        "With your salary expectations",
        "With a list of tools",
      ],
      answer: 1,
      explain: "End at the job you are applying for. The introduction is a tour that ends at the role you want.",
    },
  ],
};
