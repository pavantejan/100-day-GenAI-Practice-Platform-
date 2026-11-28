/**
 * Classic Web Worker: loads Pyodide, runs Python, reports output.
 * No imports — Vite bundles this as an IIFE worker (see vite.config.ts:
 * worker.format must stay "iife", because this file uses importScripts,
 * which does not exist in module workers). Running in a worker means a
 * hung run (infinite loop) can be killed by terminating the worker, which
 * is not possible on the main thread without cross-origin isolation.
 */

declare function importScripts(...urls: string[]): void;

interface PyodideApi {
  loadPackage: (name: string) => Promise<void>;
  setStdout: (opts: { batched: (line: string) => void }) => void;
  setStderr: (opts: { batched: (line: string) => void }) => void;
  runPythonAsync: (code: string, options?: { globals?: unknown }) => Promise<unknown>;
  globals: { get: (name: string) => () => unknown };
}

declare const loadPyodide: (options: { indexURL: string }) => Promise<PyodideApi>;

type WorkerRequest =
  | { type: "init"; pyodideBase?: string }
  | { type: "run"; id: number; code: string; needsNumpy: boolean };

type WorkerResponse =
  | { type: "ready" }
  | { type: "init-error"; error: string }
  | { type: "result"; id: number; output: string[]; error: string | null };

interface WorkerScope {
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null;
  postMessage: (message: WorkerResponse) => void;
}

const PYODIDE_VERSION = "v0.26.4";
// Tried in order. First is the self-hosted copy served from the same origin
// (dist/pyodide/, put there at build time by scripts/copy-pyodide.mjs) —
// same fast edge as the site itself, no third-party CDN in the hot path.
// The three CDNs stay as fallbacks. A stalled source fails fast (30s) so a
// slow connection moves on instead of hanging the whole chain.
const CDNS = [
  `https://cdn.jsdelivr.net/pyodide/${PYODIDE_VERSION}/full/`,
  `https://unpkg.com/pyodide@${PYODIDE_VERSION}/full/`,
  `https://cdn.pyodide.org/${PYODIDE_VERSION}/full/`,
];

const ctx = self as unknown as WorkerScope;

let pyodide: PyodideApi | null = null;
let numpyLoaded = false;
// Set from the main thread's init message (a same-origin URL).
let selfHostedBase: string | null = null;

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`Timed out loading Pyodide from ${label}`)),
      ms,
    );
  });
  return Promise.race([promise, timeout]).finally(() => {
    if (timer !== undefined) clearTimeout(timer);
  });
}

async function init(): Promise<void> {
  if (pyodide) return;
  const bases = [...(selfHostedBase ? [selfHostedBase] : []), ...CDNS];
  let lastError: unknown = null;
  for (const base of bases) {
    try {
      importScripts(`${base}pyodide.js`);
      pyodide = await withTimeout(loadPyodide({ indexURL: base }), 30_000, base);
      return;
    } catch (err) {
      lastError = err;
      pyodide = null;
    }
  }
  throw lastError ?? new Error("Pyodide failed to load from every source.");
}

ctx.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data;

  if (msg.type === "init") {
    if (msg.pyodideBase) selfHostedBase = msg.pyodideBase;
    try {
      await init();
      ctx.postMessage({ type: "ready" });
    } catch (err) {
      ctx.postMessage({ type: "init-error", error: String(err) });
    }
    return;
  }

  const lines: string[] = [];
  try {
    if (!pyodide) await init();
    const api = pyodide as PyodideApi;
    if (msg.needsNumpy && !numpyLoaded) {
      await api.loadPackage("numpy");
      numpyLoaded = true;
    }
    api.setStdout({
      batched: (line: string) => {
        lines.push(line);
      },
    });
    api.setStderr({
      batched: (line: string) => {
        lines.push(line);
      },
    });
    // A fresh namespace per run, so one run never leaks state into the next.
    const freshGlobals = api.globals.get("dict")();
    await api.runPythonAsync(msg.code, { globals: freshGlobals });
    ctx.postMessage({ type: "result", id: msg.id, output: lines, error: null });
  } catch (err) {
    ctx.postMessage({ type: "result", id: msg.id, output: lines, error: String(err) });
  }
};
