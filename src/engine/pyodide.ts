import PyodideWorker from "./pyodide-worker.ts?worker";

/**
 * Runs Python in a Web Worker. Pyodide is self-hosted (dist/pyodide/,
 * same origin as the site) with the CDNs as fallback — never bundled into
 * the JS. A run that hangs past the timeout kills the worker and reports a
 * timeout, so an infinite loop can never freeze the page.
 */

export interface RunResult {
  output: string[];
  error: string | null;
  timedOut: boolean;
}

export type PyodideStatus = "idle" | "loading" | "ready" | "error";

const TIMEOUT_MS = 15_000;
// Runs that need numpy download it on first use (~10 MB), so they get
// longer before the run is killed as a timeout.
const NUMPY_TIMEOUT_MS = 60_000;

type WorkerResponse =
  | { type: "ready" }
  | { type: "init-error"; error: string }
  | { type: "result"; id: number; output: string[]; error: string | null };

interface PendingRun {
  resolve: (result: RunResult) => void;
  timer: number;
}

class PyodideRunner {
  private worker: Worker | null = null;
  private nextId = 1;
  private pending = new Map<number, PendingRun>();
  private readyWaiters: Array<{ resolve: () => void; reject: (err: Error) => void }> = [];
  private state: "idle" | "loading" | "ready" | "error" = "idle";
  private statusListeners = new Set<(status: PyodideStatus) => void>();

  get status(): PyodideStatus {
    return this.state;
  }

  subscribeStatus(fn: (status: PyodideStatus) => void): () => void {
    this.statusListeners.add(fn);
    return () => {
      this.statusListeners.delete(fn);
    };
  }

  private setState(next: "idle" | "loading" | "ready" | "error"): void {
    this.state = next;
    for (const fn of this.statusListeners) fn(next);
  }

  private spawn(): Worker {
    const worker = new PyodideWorker();
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => this.onMessage(event.data);
    worker.onerror = () => this.onWorkerError();
    this.worker = worker;
    return worker;
  }

  private onMessage(data: WorkerResponse): void {
    if (data.type === "ready") {
      this.setState("ready");
      const waiters = this.readyWaiters;
      this.readyWaiters = [];
      waiters.forEach((w) => w.resolve());
      return;
    }
    if (data.type === "init-error") {
      console.warn("Pyodide init failed:", data.error);
      this.worker = null;
      this.setState("error");
      const waiters = this.readyWaiters;
      this.readyWaiters = [];
      waiters.forEach((w) =>
        w.reject(new Error("Python failed to load. Tap Run to try again.")),
      );
      return;
    }
    const run = this.pending.get(data.id);
    if (!run) return;
    this.pending.delete(data.id);
    window.clearTimeout(run.timer);
    run.resolve({ output: data.output, error: data.error, timedOut: false });
  }

  private onWorkerError(): void {
    this.worker = null;
    this.setState("error");
    const waiters = this.readyWaiters;
    this.readyWaiters = [];
    waiters.forEach((w) =>
      w.reject(new Error("Python failed to load. Tap Run to try again.")),
    );
    for (const [, run] of this.pending) {
      window.clearTimeout(run.timer);
      run.resolve({ output: [], error: "The Python worker failed.", timedOut: false });
    }
    this.pending.clear();
  }

  ensureReady(): Promise<void> {
    if (this.state === "ready") return Promise.resolve();
    if (this.state === "error") {
      // A failed load is recoverable: drop the dead worker and start over.
      // On a flaky mobile connection the next attempt often succeeds.
      try {
        this.worker?.terminate();
      } catch {
        // already gone
      }
      this.worker = null;
      this.setState("idle");
    }
    if (this.state === "loading") {
      return new Promise((resolve, reject) => {
        this.readyWaiters.push({ resolve, reject });
      });
    }
    this.setState("loading");
    const worker = this.spawn();
    // Same-origin URL of the self-hosted Pyodide copy (dist/pyodide/).
    // Resolves against the page URL, so it works under any subpath.
    const pyodideBase = new URL("pyodide/", document.baseURI).href;
    worker.postMessage({ type: "init", pyodideBase });
    return new Promise((resolve, reject) => {
      this.readyWaiters.push({ resolve, reject });
    });
  }

  async run(code: string, needsNumpy: boolean): Promise<RunResult> {
    await this.ensureReady();
    const worker = this.worker;
    if (!worker) {
      return { output: [], error: "Python is not available.", timedOut: false };
    }
    const id = this.nextId;
    this.nextId += 1;
    const timeoutMs = needsNumpy ? NUMPY_TIMEOUT_MS : TIMEOUT_MS;
    return new Promise((resolve) => {
      const timer = window.setTimeout(() => {
        this.pending.delete(id);
        try {
          worker.terminate();
        } catch {
          // already gone
        }
        this.worker = null;
        this.setState("idle");
        resolve({ output: [], error: null, timedOut: true });
      }, timeoutMs);
      this.pending.set(id, { resolve, timer });
      worker.postMessage({ type: "run", id, code, needsNumpy });
    });
  }
}

export const pyodideRunner = new PyodideRunner();
