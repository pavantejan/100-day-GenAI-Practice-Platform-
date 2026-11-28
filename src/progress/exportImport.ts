import { emptyProgress } from "./types";
import { validateProgress } from "./localStore";
import type { ProgressState } from "./types";

/** File name for a progress backup, dated so old backups stay distinct. */
export function backupFileName(date = new Date()): string {
  const stamp = date.toISOString().slice(0, 10);
  return `100-day-progress-${stamp}.json`;
}

export function serializeProgress(state: ProgressState): string {
  return JSON.stringify({ ...state, exportedAt: new Date().toISOString() }, null, 2);
}

/** Downloads the current progress as a JSON backup. */
export function downloadProgress(state: ProgressState): void {
  const blob = new Blob([serializeProgress(state)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = backupFileName();
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export type ImportResult =
  | { ok: true; state: ProgressState }
  | { ok: false; error: string };

/** Parses an imported backup file. Invalid files are rejected with a plain reason. */
export function parseImportedProgress(text: string): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: "That file is not valid JSON." };
  }
  if (typeof parsed !== "object" || parsed === null) {
    return { ok: false, error: "That file is not a progress backup." };
  }
  const state = validateProgress(parsed);
  if (!state) {
    return {
      ok: false,
      error:
        "That file is not a 100-day progress backup (version 1 or 2). Check you picked the right file.",
    };
  }
  return { ok: true, state };
}

/** A safe empty state for a failed or cancelled import. */
export function emptyImportState(): ProgressState {
  return emptyProgress();
}
