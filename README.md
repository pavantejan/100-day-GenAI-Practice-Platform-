# 100 days — coding and GenAI

A static learning platform: 100 days of coding and GenAI, one day at a time.
Lessons, graded Python challenges, bug hunts and quizzes — with progress that
sticks. No backend, no auth, no database. Progress lives in the browser
(localStorage) with a JSON export/import backup.

## Run it

```bash
npm install
npm run dev      # local dev server, http://localhost:5173
npm run build    # production build into dist/
npm run preview  # serve the production build locally
```

Python runs in the browser via Pyodide, loaded from the jsDelivr CDN at
runtime — it is never bundled. The first Run on a day loads it (about
10–20 MB, cached after that).

## Deploy to GitHub Pages

The workflow is already in place: `.github/workflows/deploy-pages.yml`
(checkout → Node 22 → `npm ci` → `npm run build` → deploy `dist/`).

One repo setting, once:

> Settings → Pages → Source: **GitHub Actions**

Pushes to `main` deploy automatically. The app uses a `HashRouter` and a
relative Vite `base: './'`, so it works under any repo subpath with no
404.html trick needed.

## What is in here

- `src/content/day01.ts` … `day10.ts` — full content for Days 1–10: lesson,
  coding challenge with tests, bug hunt, quiz. Every Python block is verified
  by `scripts/verify-content.mjs` (solution passes, starter fails, bug-hunt
  solution passes, buggy starter fails).
- `src/content/days.ts` — all 100 titles and concepts from the curriculum
  outline. Days 11–100 are outline entries only: viewable, not completable
  yet.
- `src/engine/rules.ts` — the canonical progression rules (plan-v3 §5). XP is
  derived from state, never incremented: lesson 10, challenge 20 (+10 first
  try), bug hunt 20 (+10 first try), quiz 10 (+5 for 5/5), level every 500 XP,
  hints −5/−10/−15, solution after 3 failed attempts = 0 XP for that
  exercise. A day is complete when the challenge passes, the bug hunt is
  fixed and the quiz is 4/5 or better.
- `src/engine/streak.ts` — streaks over program days (Mon–Fri); buffer days
  count automatically, weekends never break a streak, one freeze banked per
  week.
- `src/engine/pyodide.ts` + `pyodide-worker.ts` — Python in a Web Worker.
  A run that hangs past 15 seconds is killed and reported as a timeout, so
  an infinite loop can never freeze the page.
- `src/progress/` — the `ProgressStore` interface (`store.ts`), the
  localStorage implementation (`localStore.ts`), JSON export/import
  (`exportImport.ts`), and the React provider (`ProgressContext.tsx`).
  Swapping in an API-backed store later means implementing the interface —
  components never touch localStorage directly.
- `src/components/` — sidebar, stat cards, the 100-day heatmap, the code
  runner (Monaco + Pyodide + hints + solution unlock), the quiz block.
- `src/pages/` — Dashboard, Days, Day view, Review, Settings (export /
  import / reset).

## Content verification

```bash
node scripts/verify-content.mjs           # all days
node scripts/verify-content.mjs day03     # one day
```

The harness extracts the Python from each day file and runs it under the
system Python: the solution must pass its tests, the starter must fail them,
and the same for the bug hunt (fixed code passes, buggy starter fails).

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
