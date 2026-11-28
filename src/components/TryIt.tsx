import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import { Play, RotateCcw } from "lucide-react";
import type { TryItExample } from "../content/types";
import { pyodideRunner } from "../engine/pyodide";
import type { PyodideStatus } from "../engine/pyodide";

/**
 * W3Schools-style "Try it Yourself" block: a small editable example,
 * a Run button, and the output beside it (stacked on mobile).
 *
 * This is practice, not a graded exercise: running code here records
 * no attempt, costs no XP and changes no progress.
 */
export function TryIt({ example }: { example: TryItExample }) {
  const [code, setCode] = useState(example.code);
  const [output, setOutput] = useState<string[]>([]);
  const [runError, setRunError] = useState<string | null>(null);
  const [ran, setRan] = useState(false);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState<PyodideStatus>(pyodideRunner.status);

  // Start loading Python when the block mounts, so it is ready by the
  // time the learner clicks Run. Loading is lazy and idempotent.
  useEffect(() => {
    const unsub = pyodideRunner.subscribeStatus(setStatus);
    pyodideRunner.ensureReady().catch(() => {
      // Status is reported through the subscription; nothing to do here.
    });
    return unsub;
  }, []);

  // Reset local state when the example changes (day navigation).
  useEffect(() => {
    setCode(example.code);
    setOutput([]);
    setRunError(null);
    setRan(false);
  }, [example]);

  const needsNumpy = code.includes("numpy");

  const runCode = async () => {
    setRunning(true);
    setRunError(null);
    setOutput([]);
    let result;
    try {
      result = await pyodideRunner.run(code, needsNumpy);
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
    setRan(true);
    setRunning(false);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <p className="text-xs font-medium text-ink3" style={{ letterSpacing: "0.04em" }}>
          Example — {example.title}
        </p>
        <span className="text-xs text-ink3">
          {status === "loading" && "Python loading… (one-time ~15 MB download, then cached)"}
          {status === "ready" && "Python ready"}
          {status === "error" && "Python failed to load — tap Run to try again"}
          {status === "idle" && "Python not started yet"}
        </span>
      </div>

      <div className="grid gap-0 md:grid-cols-2">
        <div className="min-w-0 border-b border-line md:border-b-0 md:border-r">
          <Editor
            height="200px"
            language="python"
            theme="vs-dark"
            value={code}
            onChange={(value) => setCode(value ?? "")}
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

        <div className="min-w-0 bg-sidebar px-4 py-3">
          <p className="mb-2 text-xs text-ink3">Expected output</p>
          <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-[13px] leading-relaxed text-ink3">
            {example.expectedOutput}
          </pre>
          {(ran || runError) && (
            <div className="mt-3 border-t border-line pt-3">
              <p className="mb-2 text-xs text-ink3">Your output</p>
              {output.length > 0 && (
                <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-[13px] leading-relaxed text-ink2">
                  {output.join("\n")}
                </pre>
              )}
              {runError && (
                <p className="mt-1 font-mono text-[13px] text-bad">{runError}</p>
              )}
              {!runError && output.length === 0 && (
                <p className="font-mono text-[13px] text-ink3">(no output)</p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-2.5">
        <button
          type="button"
          onClick={() => void runCode()}
          disabled={running}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <Play size={16} strokeWidth={1.5} aria-hidden />
          {running ? "Running…" : "Run"}
        </button>
        <button
          type="button"
          onClick={() => {
            setCode(example.code);
            setOutput([]);
            setRunError(null);
            setRan(false);
          }}
          className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-ink3 transition-colors hover:text-ink"
        >
          <RotateCcw size={16} strokeWidth={1.5} aria-hidden />
          Reset
        </button>
        <span className="ml-auto text-xs text-ink3">Try it — change the code and run it again.</span>
      </div>
    </div>
  );
}
