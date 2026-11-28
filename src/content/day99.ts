import type { DayContent } from "./types";

export const day99: DayContent = {
  day: 99,
  phase: 5,
  kind: "capstone",
  title: "Capstone 5 — GenAI platform in a box",
  concept: "Architecture document and recorded demo",
  minutes: 80,
  brief: `# Capstone 5 — GenAI Platform in a Box (finish and demo)

Finish the platform, write the architecture document, and record the demo. The architecture document covers the goal and non-goals, components and data model, acceptance criteria and risks with mitigations. The recorded demo walks through the acceptance checklist live: deploy, auth, per-user filtering, cache, queue, observability, cost dashboard, and the eval gate blocking a bad deploy.

Acceptance: architecture document complete and reviewed; recorded demo covers every acceptance item; the platform is live at a public URL; this is portfolio artifact #5 and the strongest interview asset of the program.`,
  sections: [
    {
      heading: "Finish the platform",
      text: `# Capstone 5 — GenAI Platform in a Box (finish and demo)

Finish the platform, write the architecture document, and record the demo. The architecture document covers the goal and non-goals, components and data model, acceptance criteria and risks with mitigations. The recorded demo walks through the acceptance checklist live: deploy, auth, per-user filtering, cache, queue, observability, cost dashboard, and the eval gate blocking a bad deploy.

Acceptance: architecture document complete and reviewed; recorded demo covers every acceptance item; the platform is live at a public URL; this is portfolio artifact #5 and the strongest interview asset of the program.

Close out any open milestone from Day 98 first: the platform must be live, auth proven, and the dashboards showing real traffic before the demo is recorded. A demo of a half-built system is a progress report, not a capstone — finish, then film.`,
      examples: [
        {
          title: "Demo script: eight steps",
          code: String.raw`demo = ["deploy", "auth", "per-user filtering", "cache", "queue", "observability", "cost dashboard", "eval gate"]
for i, step in enumerate(demo, 1):
    print(f"{i}. {step}")
print("demo steps:", len(demo))`,
          expectedOutput: "1. deploy\n2. auth\n3. per-user filtering\n4. cache\n5. queue\n6. observability\n7. cost dashboard\n8. eval gate\ndemo steps: 8",
        },
      ],
    },
    {
      heading: "The architecture document",
      text: `Write the document from Day 96's shape: goal and non-goals, components and how they connect, the data model (conversations, vectors, evals), measurable acceptance criteria, and risks with mitigations. Include the numbers: cost per 1,000 requests by model mix, p50/p95 latency from the dashboard, cache hit rate. A reviewer should be able to rebuild the system from this document alone.`,
      examples: [
      ],
    },
    {
      heading: "Record the demo",
      text: `Record a walkthrough of the acceptance checklist against the live URL: deploy, auth, per-user filtering proven live, cache hit, queue job completing, latency and cost dashboards, and the eval gate blocking a deliberately bad deploy. Keep it under ten minutes and narrate the trade-offs, not just the features — the demo is the interview asset, and interviewers remember decisions, not dashboards.`,
      examples: [
      ],
    },
  ],
};
