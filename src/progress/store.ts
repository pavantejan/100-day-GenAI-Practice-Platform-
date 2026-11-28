import type { ProgressState } from "./types";

/**
 * ProgressStore — the one seam between the app and where progress lives.
 * Solo v1 ships the localStorage implementation. Scale-out ships an API
 * implementation against FastAPI; components never change, because they
 * only talk to this interface through ProgressContext.
 */
export interface ProgressStore {
  load(): ProgressState;
  save(state: ProgressState): void;
  reset(): void;
}
