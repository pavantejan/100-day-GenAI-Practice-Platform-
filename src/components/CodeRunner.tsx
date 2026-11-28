import { useEffect, useMemo, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import { Check, Eye, Lightbulb, Play, RotateCcw, X } from "lucide-react";
import type { Exercise } from "../content/types";
import { useProgress } from "../progress/ProgressContext";
import type { ExerciseKind } from "../progress/ProgressContext";
import { pyodideRunner } from "../engine/pyodide";
import type { PyodideStatus, RunResult } from "../engine/pyodide";
import { HINT_COSTS, exerciseXp } from "../engine/rules";
import { renderMarkdown } from "../lib/markdown";

interface TestRow {
  name: string;
  passed: boolean;
  reason?: string;
}

function parseTestOutput(output: string[]): { rows: TestRow[]; total: number; passed: number } {
  const rows: TestRow[] = [];
  let total = 0;
  let passed = 0;
  for (const line of output) {
    if (line.startsWith("PASS: ")) {
      rows.push({ name: line.slice(6), passed: true });
    } else if (line.startsWith("FAIL: ")) {
      const rest = line.slice(6);
      const sep = rest.indexOf(" — ");
      rows.push({
        name: sep >= 0 ? rest.slice(0, sep) : rest,
        passed: false,
        reason: sep >= 0 ? rest.slice(sep + 3) : undefined,
      });
    } else {
      const m = /RESULT: (\d+)\/(\d+) passed/.exec(line);
      if (m) {
        passed = Number(m[1]);
        total = Number(m[2]);
      }
    }
  }
  if (total === 0) {
    total = rows.length;
    passed = rows.filter((r) => r.passed).length;
  }
  return { rows, total, passed };
}

export function CodeRunner({
  day,
  kind,
  exercise,
}: {
  day: number;
  kind: ExerciseKind;
  exercise: Exercise;
}) {
  const progress = useProgress();
  const dp = progress.days[String(day)];
  const ex = kind === "challenge" ? dp?.challenge : dp?.bugHunt;
  const attempts = ex?.attempts ?? 0;
  const hintsUsed = ex?.hintsUsed ?? 0;
  const solutionViewed = ex?.solutionViewed ?? false;
  const passed = ex?.passed ?? false;

  const draftKey = `${day}:${kind === "challenge" ? "challenge" : "bughunt"}`;
  const [code, setCode] = useState<string>(
    () => progress.drafts[draftKey] ?? exercise.starter,
  );
  const [output, setOutput] = useState<string[]>([]);
  const [runError, setRunError] = useState<string | null>(null);
  const [testRows, setTestRows] = useState<TestRow[] | null>(null);
  const [testSummary, setTestSummary] = useState<{ passed: number; total: number } | null>(null);
  const [running, setRunning] = useState(false);
  const [runningTests, setRunningTests] = useState(false);
  const [status, setStatus] = useState<PyodideStatus>(pyodideRunner.status);
  const [showSolution, setShowSolution] = useState(false);
  const saveTimer = useRef<number | null>(null);

  const needsNumpy = useMemo(
    () =>
      exercise.starter.includes("numpy") ||
      exercise.starter.includes("import np") ||
      exercise.tests.includes("numpy"),
    [exercise],
  );

  // Start loading Python when the runner mounts, so it is ready by the
  // time the learner clicks Run. Loading is lazy and idempotent.
  useEffect(() => {
    const unsub = pyodideRunner.subscribeStatus(setStatus);
    pyodideRunner.ensureReady().catch(() => {
      // Status is reported through the subscription; nothing to do here.
    });
    return unsub;
  }, []);

  // Reset local state when the exercise changes (day navigation).
  useEffect(() => {
    setCode(progress.drafts[draftKey] ?? exercise.starter);
    setOutput([]);
    setRunError(null);
    setTestRows(null);
    setTestSummary(null);
    setShowSolution(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day, kind, progress.activeTrack]);

  const handleCodeChange = (value: string | undefined) => {
    const next = value ?? "";
    setCode(next);
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      progress.saveDraft(draftKey, next);
    }, 500);
  };

  const runCode = async (withTests: boolean) => {
    if (withTests) setRunningTests(true);
    else setRunning(true);
    setRunError(null);
    setTestRows(null);
    setTestSummary(null);
    let result: RunResult;
    try {
      const source = withTests ? `${code}\n\n${exercise.tests}` : code;
      result = await pyodideRunner.run(source, needsNumpy);
    } catch (e) {
      result = {
        output: [],
        error: e instanceof Error ? e.message : "Python failed to run.",
        timedOut: false,
      };
    }
    if (result.timedOut) {
      setRunError("The run timed out — check for an infinite loop, or tap Run to try again (big downloads can be slow on mobile data).");
      setOutput(result.output);
    } else if (result.error) {
      setRunError(result.error);
      setOutput(result.output);
    } else {
      setOutput(result.output);
    }
    if (withTests) {
      const parsed = parseTestOutput(result.output);
      setTestRows(parsed.rows);
      setTestSummary({ passed: parsed.passed, total: parsed.total });
      const allPassed =
        !result.timedOut && !result.error && parsed.total > 0 && parsed.passed === parsed.total;
      progress.recordAttempt(day, kind, allPassed);
    }
    if (withTests) setRunningTests(false);
    else setRunning(false);
  };

  const xp = exerciseXp(ex);
  const solutionUnlocked = attempts >= 3;

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-card">
      <div className="border-b border-line px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-medium text-ink">{exercise.title}</h3>
          <span className="text-xs text-ink3">
            {passed ? `${xp} XP earned` : "20 XP · +10 first try"}
          </span>
        </div>
        <div
          className="mt-2 text-sm text-ink2 [&_p]:m-0 [&_code]:rounded [&_code]:border [&_code]:border-line [&_code]:bg-raised [&_code]:px-1 [&_code]:font-mono [&_code]:text-[13px]"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(exercise.prompt) }}
        />
      </div>

      <div className="border-b border-line">
        <Editor
          height="320px"
          language="python"
          theme="vs-dark"
          value={code}
          onChange={handleCodeChange}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            fontFamily: "'JetBrains Mono', monospace",
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 12 },
            lineNumbersMinChars: 3,
          }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
        <button
          type="button"
          onClick={() => void runCode(false)}
          disabled={running || runningTests}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <Play size={16} strokeWidth={1.5} aria-hidden />
          {running ? "Running…" : "Run"}
        </button>
        <button
          type="button"
          onClick={() => void runCode(true)}
          disabled={running || runningTests}
          className="inline-flex items-center gap-2 rounded-lg border border-line bg-raised px-3 py-1.5 text-sm text-ink transition-colors hover:bg-card disabled:opacity-50"
        >
          <Check size={16} strokeWidth={1.5} aria-hidden />
          {runningTests ? "Running tests…" : "Run tests"}
        </button>
        <button
          type="button"
          onClick={() => {
            setCode(exercise.starter);
            progress.saveDraft(draftKey, exercise.starter);
            setOutput([]);
            setTestRows(null);
            setTestSummary(null);
          }}
          className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-ink3 transition-colors hover:text-ink"
        >
          <RotateCcw size={16} strokeWidth={1.5} aria-hidden />
          Reset to starter
        </button>
        <span className="ml-auto text-xs text-ink3">
          {status === "loading" && "Python loading… (one-time ~15 MB download, then cached)"}
          {status === "ready" && "Python ready"}
          {status === "error" && "Python failed to load — tap Run to try again"}
          {status === "idle" && "Python not started yet"}
          {attempts > 0 && ` · ${attempts} test ${attempts === 1 ? "attempt" : "attempts"}`}
        </span>
      </div>

      {(output.length > 0 || runError) && (
        <div className="border-b border-line bg-sidebar px-4 py-3">
          <p className="mb-2 text-xs text-ink3">Output</p>
          {output.length > 0 && (
            <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-[13px] leading-relaxed text-ink2">
              {output.join("\n")}
            </pre>
          )}
          {runError && <p className="mt-1 font-mono text-[13px] text-bad">{runError}</p>}
        </div>
      )}

      {testSummary && (
        <div className="border-b border-line px-4 py-3">
          <p className="text-sm text-ink">
            {testSummary.passed === testSummary.total ? (
              <span className="text-good">
                All {testSummary.total} tests passed
                {attempts <= 1 ? " — first try, +10 XP" : ""}
              </span>
            ) : (
              <span>
                {testSummary.passed}/{testSummary.total} tests passed
              </span>
            )}
          </p>
          {testRows && testRows.length > 0 && (
            <ul className="mt-2 space-y-1">
              {testRows.map((row) => (
                <li key={row.name} className="flex items-start gap-2 text-sm">
                  {row.passed ? (
                    <Check size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-good" aria-hidden />
                  ) : (
                    <X size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-bad" aria-hidden />
                  )}
                  <span className="text-ink2">
                    {row.name}
                    {row.reason ? <span className="text-ink3"> — {row.reason}</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="px-4 py-3">
        <p className="text-xs text-ink3">
          Hints cost XP from this exercise: −5, then −10, then −15.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {exercise.hints.map((hint, i) => {
            const revealed = i < hintsUsed;
            return (
              <div key={i} className="w-full">
                {revealed ? (
                  <p className="rounded-lg border border-line bg-raised px-3 py-2 text-sm text-ink2">
                    <span className="text-ink3">Hint {i + 1} (−{HINT_COSTS[i]} XP): </span>
                    {hint}
                  </p>
                ) : (
                  <button
                    type="button"
                    disabled={i !== hintsUsed}
                    onClick={() => progress.useHint(day, kind)}
                    className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-sm text-ink2 transition-colors hover:bg-raised disabled:opacity-40"
                  >
                    <Lightbulb size={16} strokeWidth={1.5} aria-hidden />
                    Show hint {i + 1} (−{HINT_COSTS[i]} XP)
                  </button>
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-3">
          {solutionViewed || showSolution ? (
            <div>
              <p className="flex items-center gap-2 text-xs text-ink3">
                <Eye size={16} strokeWidth={1.5} aria-hidden />
                Reference solution — viewing it means 0 XP for this exercise, but the day can
                still complete.
              </p>
              <pre className="mt-2 max-h-80 overflow-auto rounded-lg border border-line bg-sidebar p-4 font-mono text-[13px] leading-relaxed text-ink2">
                {exercise.solution}
              </pre>
            </div>
          ) : solutionUnlocked ? (
            <button
              type="button"
              onClick={() => {
                progress.viewSolution(day, kind);
                setShowSolution(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-sm text-ink2 transition-colors hover:bg-raised"
            >
              <Eye size={16} strokeWidth={1.5} aria-hidden />
              View solution (0 XP for this exercise)
            </button>
          ) : (
            <p className="text-xs text-ink3">
              The solution unlocks after 3 failed test attempts ({attempts}/3 so far).
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
