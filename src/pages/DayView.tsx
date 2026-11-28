import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Check, Laptop } from "lucide-react";
import { useProgress } from "../progress/ProgressContext";
import { getDay, getDayMeta } from "../content";
import { TRACKS } from "../content/tracks";
import { dayXp, isDayComplete } from "../engine/rules";
import { renderMarkdown } from "../lib/markdown";
import { CodeRunner } from "../components/CodeRunner";
import { QuizBlock } from "../components/QuizBlock";
import { TryIt } from "../components/TryIt";
import { Card, Pill, ProgressRule } from "../components/ui";

function scrollToSection(index: number) {
  document.getElementById(`section-${index}`)?.scrollIntoView({ behavior: "smooth" });
}

export function DayView() {
  const params = useParams();
  const day = Number(params.day);
  const progress = useProgress();
  const track = progress.activeTrack;
  const totalDays = TRACKS[track].days.length;
  const meta = Number.isInteger(day) && day >= 1 && day <= totalDays ? getDayMeta(track, day) : undefined;
  const content = meta ? getDay(track, day) : null;
  const dp = progress.days[String(day)];

  if (!meta) {
    return (
      <div className="rise-in">
        <h1 className="text-xl font-medium text-ink">Day not found</h1>
        <p className="mt-1 text-sm text-ink2">
          Days run from 1 to {totalDays}.
        </p>
        <Link to="/days" className="mt-4 inline-block text-sm text-accent hover:underline">
          Back to all days
        </Link>
      </div>
    );
  }

  const complete = isDayComplete(dp, meta.kind);
  const parts =
    meta.kind === "exam"
      ? [Boolean(dp?.quiz?.passed)]
      : meta.kind === "capstone"
        ? [Boolean(dp?.capstoneDone)]
        : [
            Boolean(dp?.challenge?.passed),
            Boolean(dp?.bugHunt?.passed),
            Boolean(dp?.quiz?.passed),
          ];
  const partsLabel =
    meta.kind === "exam"
      ? "Quiz"
      : meta.kind === "capstone"
        ? "Capstone build"
        : "Challenge · bug hunt · quiz";
  const exercisesLabel =
    meta.kind === "exam"
      ? "Exam"
      : meta.kind === "capstone"
        ? "Complete the capstone"
        : "Exercises";

  const nav = (
    <div className="flex items-center justify-between border-t border-line pt-4">
      {day > 1 ? (
        <Link
          to={`/days/${day - 1}`}
          className="inline-flex items-center gap-2 text-sm text-ink2 transition-colors hover:text-ink"
        >
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
          Day {day - 1}
        </Link>
      ) : (
        <span />
      )}
      {day < totalDays ? (
        <Link
          to={`/days/${day + 1}`}
          className="inline-flex items-center gap-2 text-sm text-ink2 transition-colors hover:text-ink"
        >
          Day {day + 1}
          <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
        </Link>
      ) : (
        <span />
      )}
    </div>
  );

  if (!content) {
    return (
      <div className="rise-in space-y-6">
        <div>
          <p className="text-xs text-ink3">
            Day {meta.day} · Phase {meta.phase} · {TRACKS[track].name}
          </p>
          <h1 className="mt-1 text-xl font-medium text-ink">{meta.title}</h1>
          <p className="mt-1 text-sm text-ink2">{meta.concept}</p>
        </div>
        <Card className="p-5">
          {meta.kind === "buffer" ? (
            <p className="text-sm text-ink">
              Buffer day — catch-up and review, no new material. Use it to finish
              anything you missed this phase, or demo your capstone.
            </p>
          ) : (
            <>
              <p className="text-sm text-ink">
                Full content for this day is not written yet.
              </p>
              <p className="mt-2 text-sm text-ink2">
                The title and concept above come from the curriculum outline. Content is
                written one week ahead of the cohort, so this day opens when its week
                arrives. You can read the outline now — completion unlocks in order.
              </p>
              <p className="mt-2 text-sm text-ink2">
                {meta.kind === "exam" && "This is a phase exam day: it tests the previous 16 days."}
                {meta.kind === "capstone" && "This is a capstone day: a two-day build that closes the phase."}
              </p>
            </>
          )}
        </Card>
        {nav}
      </div>
    );
  }

  const sections = content.sections;

  return (
    <div className="rise-in space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs text-ink3">
            Day {content.day} · Phase {content.phase} · {TRACKS[track].name} · about {content.minutes} minutes
          </p>
          <Pill>{content.concept}</Pill>
        </div>
        <h1 className="mt-2 text-xl font-medium text-ink">{content.title}</h1>
        <div className="mt-4 w-72 max-w-full">
          <ProgressRule done={parts} />
          <p className="mt-2 text-xs text-ink3">
            {partsLabel}
            {complete ? ` · day complete, ${dayXp(dp, meta.kind)} XP earned` : ""}
          </p>
        </div>
      </div>

      {complete && (
        <Card className="border-good/40 p-4">
          <p className="flex items-center gap-2 text-sm text-good">
            <Check size={16} strokeWidth={1.5} aria-hidden />
            Day complete — {dayXp(dp, meta.kind)} XP earned.
          </p>
        </Card>
      )}

      {content.brief && (
        <Card className="p-5">
          <p className="text-xs font-medium text-ink3" style={{ letterSpacing: "0.04em" }}>
            Capstone brief
          </p>
          <div
            className="lesson mt-2"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(content.brief) }}
          />
        </Card>
      )}

      {/* Section index — one idea per line, jump to any section. */}
      <nav aria-label="In this day" className="rounded-xl border border-line bg-card px-4 py-3">
        <p className="text-xs font-medium text-ink3" style={{ letterSpacing: "0.04em" }}>
          In this day
        </p>
        <ol className="mt-2 space-y-1">
          {sections.map((s, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => scrollToSection(i)}
                className="flex items-baseline gap-2 text-left text-sm text-ink2 transition-colors hover:text-accent"
              >
                <span className="font-mono text-xs tabular-nums text-ink3">{i + 1}.</span>
                {s.heading}
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => scrollToSection(sections.length)}
              className="flex items-baseline gap-2 text-left text-sm text-ink2 transition-colors hover:text-accent"
            >
              <span className="font-mono text-xs tabular-nums text-ink3">{sections.length + 1}.</span>
              {exercisesLabel}
            </button>
          </li>
        </ol>
      </nav>

      {sections.map((section, i) => (
        <section key={i} id={`section-${i}`} className="scroll-mt-4 space-y-4">
          <h2 className="text-lg font-medium leading-snug text-ink">{section.heading}</h2>
          <div
            className="lesson"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(section.text) }}
          />
          {section.examples.map((example, j) => (
            <TryIt key={j} example={example} />
          ))}
          <div className="flex items-center justify-between pt-1">
            {i > 0 ? (
              <button
                type="button"
                onClick={() => scrollToSection(i - 1)}
                className="inline-flex items-center gap-2 text-sm text-ink2 transition-colors hover:text-ink"
              >
                <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
                {sections[i - 1].heading}
              </button>
            ) : (
              <span />
            )}
            {i < sections.length - 1 ? (
              <button
                type="button"
                onClick={() => scrollToSection(i + 1)}
                className="inline-flex items-center gap-2 text-sm text-ink2 transition-colors hover:text-ink"
              >
                {sections[i + 1].heading}
                <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => scrollToSection(sections.length)}
                className="inline-flex items-center gap-2 text-sm text-ink2 transition-colors hover:text-ink"
              >
                Exercises
                <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
              </button>
            )}
          </div>
        </section>
      ))}

      <section id={`section-${sections.length}`} className="scroll-mt-4 space-y-6">
        <div>
          <h2 className="text-lg font-medium leading-snug text-ink">{exercisesLabel}</h2>
          <p className="mt-1 text-sm text-ink2">
            {meta.kind === "exam"
              ? "The exam: 5 questions on the last 16 days. 4 or more correct passes — 80%, the phase gate."
              : meta.kind === "capstone"
                ? "The build: work through the brief above, get it running with its tests passing, then mark the capstone complete below."
                : "The graded part of the day: a coding challenge, a bug hunt, then the quiz."}
            {dp?.lessonDone ? null : " Mark the lesson as read below for 10 XP."}
          </p>
        </div>

        <div>
          {dp?.lessonDone ? (
            <p className="flex items-center gap-2 text-sm text-good">
              <Check size={16} strokeWidth={1.5} aria-hidden />
              Lesson read · 10 XP
            </p>
          ) : (
            <button
              type="button"
              onClick={() => progress.markLessonDone(content.day)}
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-raised px-3 py-1.5 text-sm text-ink transition-colors hover:bg-card"
            >
              <BookOpen size={16} strokeWidth={1.5} aria-hidden />
              Mark lesson as read (10 XP)
            </button>
          )}
        </div>

        {meta.kind === "capstone" && (
          <div>
            {dp?.capstoneDone ? (
              <p className="flex items-center gap-2 text-sm text-good">
                <Check size={16} strokeWidth={1.5} aria-hidden />
                Capstone complete · 100 XP
              </p>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => progress.markCapstoneDone(content.day)}
                  className="inline-flex items-center gap-2 rounded-lg border border-line bg-raised px-3 py-1.5 text-sm text-ink transition-colors hover:bg-card"
                >
                  <Check size={16} strokeWidth={1.5} aria-hidden />
                  Mark capstone complete (100 XP)
                </button>
                <p className="mt-2 text-xs text-ink3">
                  Only mark it complete when the build runs and its tests pass.
                </p>
              </>
            )}
          </div>
        )}

        {content.challenge && (
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs text-ink3 md:hidden">
              <Laptop size={14} strokeWidth={1.5} aria-hidden />
              Best on a laptop — the editor works here, but a real keyboard helps.
            </p>
            <CodeRunner day={content.day} kind="challenge" exercise={content.challenge} />
          </div>
        )}
        {content.bugHunt && (
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs text-ink3 md:hidden">
              <Laptop size={14} strokeWidth={1.5} aria-hidden />
              Best on a laptop — the editor works here, but a real keyboard helps.
            </p>
            <CodeRunner day={content.day} kind="bugHunt" exercise={content.bugHunt} />
          </div>
        )}
        {content.quiz && <QuizBlock day={content.day} quiz={content.quiz} />}
      </section>

      {nav}
    </div>
  );
}
