import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Check } from "lucide-react";
import { useProgress } from "../progress/ProgressContext";
import { getDay, getDayMeta } from "../content";
import { dayXp, isDayComplete } from "../engine/rules";
import { renderMarkdown } from "../lib/markdown";
import { CodeRunner } from "../components/CodeRunner";
import { QuizBlock } from "../components/QuizBlock";
import { Card, Pill, ProgressRule } from "../components/ui";

export function DayView() {
  const params = useParams();
  const day = Number(params.day);
  const progress = useProgress();
  const meta = Number.isInteger(day) && day >= 1 && day <= 100 ? getDayMeta(day) : undefined;
  const content = meta ? getDay(day) : null;
  const dp = progress.state.days[String(day)];

  if (!meta) {
    return (
      <div className="rise-in">
        <h1 className="text-xl font-medium text-ink">Day not found</h1>
        <p className="mt-1 text-sm text-ink2">
          Days run from 1 to 100.
        </p>
        <Link to="/days" className="mt-4 inline-block text-sm text-accent hover:underline">
          Back to all days
        </Link>
      </div>
    );
  }

  const complete = isDayComplete(dp);
  const parts = [
    Boolean(dp?.challenge?.passed),
    Boolean(dp?.bugHunt?.passed),
    Boolean(dp?.quiz?.passed),
  ];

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
      {day < 100 ? (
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
            Day {meta.day} · Phase {meta.phase}
          </p>
          <h1 className="mt-1 text-xl font-medium text-ink">{meta.title}</h1>
          <p className="mt-1 text-sm text-ink2">{meta.concept}</p>
        </div>
        <Card className="p-5">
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
            {meta.kind === "buffer" && "This is a buffer day: catch-up and review, no new material."}
          </p>
        </Card>
        {nav}
      </div>
    );
  }

  return (
    <div className="rise-in space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs text-ink3">
            Day {content.day} · Phase {content.phase} · about {content.minutes} minutes
          </p>
          <Pill>{content.concept}</Pill>
        </div>
        <h1 className="mt-2 text-xl font-medium text-ink">{content.title}</h1>
        <div className="mt-4 w-72 max-w-full">
          <ProgressRule done={parts} />
          <p className="mt-2 text-xs text-ink3">
            Challenge · bug hunt · quiz
            {complete ? ` · day complete, ${dayXp(dp)} XP earned` : ""}
          </p>
        </div>
      </div>

      {complete && (
        <Card className="border-good/40 p-4">
          <p className="flex items-center gap-2 text-sm text-good">
            <Check size={16} strokeWidth={1.5} aria-hidden />
            Day complete — {dayXp(dp)} XP earned.
          </p>
        </Card>
      )}

      <section>
        <div className="lesson" dangerouslySetInnerHTML={{ __html: renderMarkdown(content.lesson) }} />
        <div className="mt-4">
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
      </section>

      {content.challenge && (
        <CodeRunner day={content.day} kind="challenge" exercise={content.challenge} />
      )}
      {content.bugHunt && (
        <CodeRunner day={content.day} kind="bugHunt" exercise={content.bugHunt} />
      )}
      {content.quiz && <QuizBlock day={content.day} quiz={content.quiz} />}

      {nav}
    </div>
  );
}
