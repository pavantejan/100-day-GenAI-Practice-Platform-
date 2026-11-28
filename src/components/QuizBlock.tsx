import { useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import type { QuizQuestion } from "../content/types";
import { useProgress } from "../progress/ProgressContext";

/**
 * MCQ quiz. 4/5 passes the day's quiz; 5/5 adds +5 XP.
 * Best score is kept; re-attempts are free.
 */
export function QuizBlock({ day, quiz }: { day: number; quiz: QuizQuestion[] }) {
  const progress = useProgress();
  const saved = progress.state.days[String(day)]?.quiz;
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  const allAnswered = quiz.every((_, i) => answers[i] !== undefined);

  const submit = () => {
    if (!allAnswered) return;
    const correct = quiz.filter((q, i) => answers[i] === q.answer).length;
    setScore(correct);
    setSubmitted(true);
    progress.recordQuiz(day, correct);
  };

  const retry = () => {
    setAnswers({});
    setSubmitted(false);
    setScore(null);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-card">
      <div className="border-b border-line px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-medium text-ink">Quiz</h3>
          <span className="text-xs text-ink3">
            10 XP on pass · +5 for 5/5
            {saved ? ` · best so far ${saved.best}/5` : ""}
          </span>
        </div>
        <p className="mt-1 text-sm text-ink2">
          {quiz.length} questions. 4 or more correct passes the day.
        </p>
      </div>

      <div className="space-y-6 px-4 py-4">
        {quiz.map((q, qi) => {
          const picked = answers[qi];
          const isCorrect = submitted && picked === q.answer;
          return (
            <div key={qi}>
              <p className="text-sm font-medium text-ink">
                {qi + 1}. {q.question}
              </p>
              <div className="mt-2 space-y-2">
                {q.options.map((opt, oi) => {
                  const selected = picked === oi;
                  const isAnswer = q.answer === oi;
                  let cls = "border-line bg-raised text-ink2 hover:bg-card";
                  if (submitted) {
                    if (isAnswer) cls = "border-good bg-accent-soft text-ink";
                    else if (selected) cls = "border-bad bg-card text-ink2";
                    else cls = "border-line bg-raised text-ink3";
                  } else if (selected) {
                    cls = "border-accent bg-accent-soft text-ink";
                  }
                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [qi]: oi }))}
                      className={`flex w-full items-start gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors disabled:cursor-default ${cls}`}
                    >
                      {submitted && isAnswer ? (
                        <Check size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-good" aria-hidden />
                      ) : submitted && selected && !isAnswer ? (
                        <X size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-bad" aria-hidden />
                      ) : (
                        <span className="mt-0.5 shrink-0 font-mono text-xs text-ink3">
                          {String.fromCharCode(65 + oi)}
                        </span>
                      )}
                      {opt}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <p className="mt-2 text-sm text-ink2">
                  {isCorrect ? "Correct. " : "Not quite. "}
                  {q.explain}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-line px-4 py-3">
        {submitted && score !== null ? (
          <>
            <p className="text-sm text-ink">
              {score >= 4 ? (
                <span className="text-good">
                  {score}/{quiz.length} — quiz passed
                  {score === quiz.length ? " · perfect, +5 XP" : ""}
                </span>
              ) : (
                <span>
                  {score}/{quiz.length} — 4 or more to pass the day
                </span>
              )}
            </p>
            <button
              type="button"
              onClick={retry}
              className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-sm text-ink2 transition-colors hover:bg-raised"
            >
              <RotateCcw size={16} strokeWidth={1.5} aria-hidden />
              Try again
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={submit}
              disabled={!allAnswered}
              className="rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              Check answers
            </button>
            {!allAnswered && (
              <p className="text-xs text-ink3">
                Answer all {quiz.length} questions to check.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
