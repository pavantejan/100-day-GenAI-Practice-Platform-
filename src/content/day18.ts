import type { DayContent } from "./types";

/**
 * Day 18 — Capstone 1, day 1: build the semantic search engine.
 * Verified: see scripts/verify-content.mjs.
 */
export const day18: DayContent = {
  day: 18,
  phase: 1,
  kind: "capstone",
  title: "Capstone 1 — semantic search engine",
  concept: "Pure Python and NumPy CLI, chunker, embeddings, cosine search",
  minutes: 80,
  brief: `Capstone 1 — semantic search engine from scratch: a pure Python and NumPy CLI. It takes a folder of text documents, chunks them, embeds the chunks, and answers a query with the most similar chunks by cosine search. Portfolio artifact #1.

Acceptance criteria: the CLI takes a folder and a query and prints the top 3 chunks with their scores; chunking never drops the last chunk; search ranks a document about cats above a document about dogs for the query "cat"; a query with no vocabulary words returns score-0 results, not a crash; the test suite passes.`,
  sections: [
    {
      heading: "What you are building today",
      text: `Capstone 1 is a semantic search engine from scratch: a pure Python and NumPy CLI. It takes a folder of text documents, chunks them, embeds the chunks, and answers a query with the most similar chunks by cosine search. This is portfolio artifact #1 — the first thing in the program that is a working tool, not an exercise.

Today is the build day. The design doc from Day 16 is the plan: load, chunk, embed, search. The three interface functions from Day 16 — \`embed\`, \`cosine\`, \`search\` — are already written and tested; today you assemble them into a command-line tool and wire in the chunker from Day 11.

Acceptance criteria, written as tests that must pass: the CLI takes a folder and a query and prints the top 3 chunks with their scores; chunking never drops the last chunk; search ranks a document about cats above a document about dogs for the query "cat"; a query with no vocabulary words returns score-0 results, not a crash; the test suite passes.`,
      examples: [
        {
          title: "The CLI skeleton",
          code: String.raw`# search.py — the capstone's shape. Fill in each stage from Days 11 and 16.
# Usage: python3 search.py <folder> "<query>"

def main(folder, query):
    docs = load_folder(folder)      # list of (filename, text)
    chunks = []
    for name, text in docs:
        for chunk in chunk_text(text, 200, 20):
            chunks.append((name, chunk))
    ranked = search(query, [c for _, c in chunks])
    for chunk in ranked[:3]:
        print(chunk)

print("stages: load, chunk, embed, search")`,
          expectedOutput: "stages: load, chunk, embed, search",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `Work in this order, and do not skip ahead — each milestone is a working program, not a half-written file.

1. **Loader.** Read every \`.txt\` file in the folder into a list of (filename, text). Skip empty files with a log line, the way Day 14 taught you: a silent skip is a bug waiting to happen.
2. **Chunker.** Reuse the Day 11 chunker — size 200, overlap 20 — and keep its regression test. A chunk remembers which file it came from, so a result can say where it was found.
3. **Embeddings and search.** Reuse the Day 16 interface. Bag-of-words embeddings over a vocabulary built from the documents themselves are fine for today; the point is the pipeline, and the interface means a real embedding model drops in later without touching search.
4. **CLI.** Two arguments — folder and query — and output that prints the top 3 chunks with their scores, best first. Use the cost estimator habit from Day 12: print the token estimate for the query so the user sees what the search cost.

Stop at the end of milestone 4 with a tool that runs end to end on a folder of your own documents. Tests and the demo are tomorrow.`,
      examples: [],
    },
    {
      heading: "What to deliver by the end of the day",
      text: `A folder with \`search.py\`, the reused chunker and search functions, and a small set of sample documents — three or four short text files on different topics, so the ranking is visible. Run it once yourself with a query you know the answer to, and once with a query that matches nothing, and check both behave the way the acceptance criteria say.

Do not polish the output format, do not add a web UI, and do not swap in a real embedding API today. The capstone is judged on the acceptance criteria, and every extra feature is time taken from the tests and demo tomorrow.`,
      examples: [],
    },
  ],
};
