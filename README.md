# 100 days — coding, GenAI, system design and GenAI interviews

A static learning platform: four programs in one app, one day at a time.
Lessons, graded Python challenges, bug hunts and quizzes — with
progress that sticks. No backend, no auth, no database. Progress lives in
the browser (localStorage) with a JSON export/import backup.

361 completable days: GenAI 95 + Interview coding 95 + System Design 95 +
GenAI Interview 76 (buffer days are catch-up by design, not completable).

## Tracks

- **GenAI** — coding + GenAI, the original 100 days (plan-v3 curriculum).
  Outline: `~/workspace/learning-platform/100-day-curriculum-outline.md`.
- **Interview coding** — 100 days of classic interview questions (arrays,
  hash maps, two pointers, sliding window, stacks, queues, linked lists,
  binary search, sorting, heaps, recursion, trees, graphs, DP, design,
  then mock interviews and revision). Same daily format and rules as the
  GenAI track. Outline:
  `~/workspace/learning-platform/100-day-interview-coding-outline.md`.
- **System Design** — 100 days: foundations, core principles, distributed
  systems and resilience, production and patterns, interview cases and
  mocks. Built from the HLD roadmap
  (abhishekgoyal17/one-stop-system-design-resource) and the "System Design
  Full Course by Microsoft SDE" YouTube playlist (linked as Watch resources
  on the matching days), plus GenAI design cases (RAG platform, agent
  platform, LLM gateway).
- **GenAI Interview** — 80 days of Senior GenAI Engineer interview
  readiness: concepts Q&A, scenarios and coding drills, mocks and
  behavioural, advanced topics Q&A (GraphRAG, vLLM, OWASP LLM Top 10,
  A2A, distillation and more).

A track switcher sits in the sidebar (desktop) and the top bar (mobile),
and on the dashboard and days pages. Routes stay day-numbered and resolve
against the active track, so `/days/1` still lands on the GenAI track's
Day 1. Progress is namespaced per track; **XP and level are global across
all four tracks** (XP sums), and **a program day counts toward the streak
when it is complete in any track**. Switching tracks never loses
progress — the choice is remembered in the browser.

## Run it

```bash
npm install
npm run dev      # local dev server, http://localhost:5173
npm run build    # production build into dist/
npm run preview  # serve the production build locally
```

Python runs in the browser via Pyodide, self-hosted from the same origin
(dist/pyodide/, copied there at build time by scripts/copy-pyodide.mjs
from the pyodide npm package plus the numpy wheel, downloaded once per
build) — it is never bundled into the JS. The first Run on a day loads it
(about 15 MB core + 12 MB numpy when needed, cached after that). If the
self-hosted copy fails, the worker falls back to the CDNs in order —
jsDelivr, unpkg, then pyodide.org — and a stalled source fails fast
(30 seconds) instead of hanging. A failed load is recoverable: tapping
Run tries again instead of needing a page reload. Runs that need numpy
get a 60-second timeout (15 seconds otherwise).

WARNING: the worker must stay a classic worker (vite.config.ts,
worker.format "iife"). pyodide-worker.ts loads Pyodide with
importScripts, which does not exist in module workers — with format
"es" every init attempt threw "importScripts is not defined" and Run
never worked in any browser (found 2026-11-28, after the CDN was
wrongly blamed). Do not change the format back without rewriting the
worker to use dynamic import() of the ESM Pyodide build.

## Deploy to GitHub Pages

The workflow is already in place: `.github/workflows/deploy-pages.yml`
(checkout → Node 22 → `npm ci` → `npm run verify` → `npm run build` →
deploy `dist/`). The verify step runs `scripts/verify-content.mjs` and
fails the deploy on any content check failure — content can never ship
broken again.

One repo setting, once:

> Settings → Pages → Source: **GitHub Actions**

Pushes to `main` deploy automatically. The app uses a `HashRouter` and a
relative Vite `base: './'`, so it works under any repo subpath with no
404.html trick needed.

## What is in here

- `src/content/day01.ts` … `day99.ts` — full content for every completable
  GenAI day. Each day is W3Schools-style: the lesson is ordered **sections**
  (one idea each — short text plus 1–3 runnable TryIt examples), then the
  graded **exercises** (coding challenge with tests, bug hunt, quiz). Every
  Python block is verified by `scripts/verify-content.mjs` (solution passes,
  starter fails, bug-hunt solution passes, buggy starter fails, and every
  TryIt example runs cleanly and prints its stored expected output).
- `src/content/interview/day01.ts` … `day99.ts` — the same, for interview
  coding (two sum, hash maps, two pointers, sliding window, stacks,
  deques, linked lists, binary search, and the rest). Pure Python stdlib, no
  numpy. The verifier covers them too (`iday01` … `iday99`).
- `src/content/sysdesign/day01.ts` … `day99.ts` — the System Design track:
  systems simulations in pure Python stdlib (consistent-hashing ring,
  token-bucket limiter, LRU cache, Bloom filter, retry with jitter,
  back-of-envelope calculators). Verifier ids `sday01` … `sday99`.
- `src/content/genai-interview/day01.ts` … `day79.ts` — the GenAI Interview
  track (80 days): Q&A lessons, incident drills and coding drills, timed
  mocks with self-grade rubrics. Verifier ids `gday01` … `gday79`.
- `src/content/tracks.ts` — the four tracks (`genai`, `interview`,
  `sysdesign`, `genai-interview`) and their metadata;
  `src/content/index.ts` resolves content per track
  (`getDay(track, day)`, `hasFullContent(track, day)`, `trackDays(track)`).
- `src/components/TryIt.tsx` — the "Try it Yourself" block: a small Monaco
  editor prefilled with the example, a Run button (Pyodide, output only —
  no grading, no attempt recorded, no XP), the expected output beside it
  for comparison, and a Reset button. Editor and output sit side by side
  on desktop and stack on mobile.
- `src/content/days.ts` — all 100 titles and concepts from the GenAI
  curriculum outline. `src/content/interview-days.ts`,
  `src/content/sysdesign-days.ts` and `src/content/genai-interview-days.ts`
  are the same for the other tracks. Buffer days (20/40/60/80/100, and
  20/40/60/80 for the 80-day track) have no content file, by design.
- `src/engine/rules.ts` — the canonical progression rules (plan-v3 §5). XP is
  derived from state, never incremented: lesson 10, challenge 20 (+10 first
  try), bug hunt 20 (+10 first try), quiz 10 (+5 for 5/5), level every 500 XP,
  hints −5/−10/−15, solution after 3 failed attempts = 0 XP for that
  exercise. A day is complete when the challenge passes, the bug hunt is
  fixed and the quiz is 4/5 or better. The rules engine is unchanged by the
  tracks work — it runs per day, per track.
- `src/engine/streak.ts` — streaks over program days (Mon–Fri); buffer days
  count automatically, weekends never break a streak, one freeze banked per
  week. The streak is computed over a merged day record: a program day
  counts when it is complete in any track.
- `src/engine/pyodide.ts` + `pyodide-worker.ts` — Python in a Web Worker.
  A run that hangs past 15 seconds is killed and reported as a timeout, so
  an infinite loop can never freeze the page.
- `src/progress/` — the `ProgressStore` interface (`store.ts`), the
  localStorage implementation (`localStore.ts`), JSON export/import
  (`exportImport.ts`), and the React provider (`ProgressContext.tsx`).
  Swapping in an API-backed store later means implementing the interface —
  components never touch localStorage directly. Progress state is version 2,
  namespaced per track: `{ version: 2, startedAt, tracks: { genai: { days,
  drafts }, interview: { days, drafts }, sysdesign: { days, drafts },
  "genai-interview": { days, drafts } } }`. A version 1 backup (flat
  `{ days, drafts }`, no track) is accepted on load and import and migrated
  as the genai track, the rest empty — existing GenAI progress is never
  lost. A version 2 backup from before the new tracks existed loads fine
  too: the missing tracks start empty, never resetting existing progress.
  Export/import JSON always covers all four tracks. The active track is a
  separate localStorage value (`hundred-days.track.v1`), default genai.
- `src/components/` — sidebar (desktop) + bottom nav and top bar (mobile),
  stat cards, the heatmap, the code runner (Monaco + Pyodide +
  hints + solution unlock), the TryIt block, the quiz block, and the track
  switcher (segmented four-track control).
- `src/pages/` — Dashboard, Days, Day view, Review, Settings (export /
  import / reset). The day view renders the lesson as sections with a
  section index at the top and Previous/Next links between sections, then
  the exercises. On small screens the graded coding challenges carry a
  "best on a laptop" note but stay usable.

## Mobile and laptop

The same site serves both. Below the `md` breakpoint the sidebar becomes a
slim top bar (title + level/XP) and a fixed bottom nav (Dashboard, Days,
Review, Settings); the content padding tightens and TryIt blocks stack
editor above output. Desktop layout is unchanged. Progress still lives in
the browser (localStorage), so moving between phone and laptop means
Export on one device and Import on the other — see Settings.

## Content verification

```bash
node scripts/verify-content.mjs           # all days, all four tracks
node scripts/verify-content.mjs day03     # one GenAI day
node scripts/verify-content.mjs iday03    # one interview day
node scripts/verify-content.mjs sday03    # one system-design day
node scripts/verify-content.mjs gday03    # one GenAI-interview day
```

The harness extracts the Python from each day file and runs it under the
system Python: the solution must pass its tests, the starter must fail them,
and the same for the bug hunt (fixed code passes, buggy starter fails).
Each TryIt example must also exit without error and print exactly its
stored expected output.

## Design

Dark, quiet, studious — a night desk. Graphite surfaces, hairline borders,
one amber accent used only where it means something (progress, the current
day, the primary action). The richness lives in two moments: the 100-day
heatmap on the dashboard and the code editor. No gradients, no glows, no
emoji icons (lucide line icons, 16px, 1.5 stroke), sentence case throughout.
Design direction follows the `unslop` skill
(https://github.com/heydamir/unslop.git, CC BY 4.0, credit Damir Sokolovsky).

- Product: a 100-day coding and GenAI program for one working engineer.
- Character: quiet, exact, studious.
- World: a night desk — ink-dark surfaces, a lamp's warm light, paper notes,
  one terminal window with the day's code.
- Moments: the 100-day heatmap; the code editor where the day's code runs.
- Signature: a thin hairline progress rule under each day that fills with
  amber as its three parts complete.
