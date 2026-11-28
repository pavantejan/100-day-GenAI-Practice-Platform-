// Copies the Pyodide runtime into dist/pyodide/ at build time, so the app
// serves Python from the same origin (GitHub Pages) instead of a third-party
// CDN. The numpy wheel is NOT in the npm package, so it is downloaded from
// the CDN once per build, using the exact filename from pyodide-lock.json.
// Runs automatically as `postbuild` (npm runs it after `npm run build`,
// both locally and in the GitHub deploy workflow). It must be postbuild,
// not prebuild: Vite empties dist/ when the build starts, which would
// delete files copied beforehand. Fails loudly if anything is missing, so
// a deploy never ships with a broken Run button.
import { cp, mkdir, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "node_modules", "pyodide");
const out = path.join(root, "dist", "pyodide");
const VERSION = "v0.26.4";

// Core runtime: the only files loadPyodide needs to boot.
const CORE_FILES = [
  "pyodide.js",
  "pyodide.asm.js",
  "pyodide.asm.wasm",
  "python_stdlib.zip",
  "pyodide-lock.json",
];

const CDNS = [
  `https://cdn.jsdelivr.net/pyodide/${VERSION}/full/`,
  `https://cdn.pyodide.org/${VERSION}/full/`,
];
// NOTE: unpkg is NOT in this list — it serves the npm package, which has no
// .whl files, so the wheel URL 404s there. jsDelivr and pyodide.org serve
// the full distribution including wheels.

// Downloads with curl, not Node fetch: Node's fetch ignores the sandbox
// proxy env vars and hangs/fails, while curl honours them (and exists on
// the GitHub Actions runners too). Fails fast: 60s max per attempt.
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

async function download(url, dest) {
  await execFileAsync("curl", [
    "--fail",
    "--silent",
    "--show-error",
    "--location",
    "--retry",
    "2",
    "--max-time",
    "60",
    "--output",
    dest,
    url,
  ]);
  const { size } = await import("node:fs/promises").then((fs) => fs.stat(dest));
  return size;
}

async function main() {
  if (!existsSync(path.join(src, "pyodide.js"))) {
    throw new Error("node_modules/pyodide is missing — run `npm ci` first.");
  }
  await mkdir(out, { recursive: true });
  for (const file of CORE_FILES) {
    await cp(path.join(src, file), path.join(out, file));
  }
  const lock = JSON.parse(
    await readFile(path.join(src, "pyodide-lock.json"), "utf8"),
  );
  const wheel = lock.packages?.numpy?.file_name;
  if (!wheel) throw new Error("numpy wheel not found in pyodide-lock.json");
  const dest = path.join(out, wheel);
  let downloaded = false;
  for (const base of CDNS) {
    try {
      const bytes = await download(base + wheel, dest);
      console.log(`[pyodide] numpy wheel ${(bytes / 1e6).toFixed(1)} MB from ${base}`);
      downloaded = true;
      break;
    } catch (err) {
      console.warn(`[pyodide] ${base} failed: ${err.message}`);
    }
  }
  if (!downloaded) throw new Error(`Could not download ${wheel} from any CDN`);
  console.log(`[pyodide] self-hosted runtime ready in dist/pyodide/ (${CORE_FILES.length} core files + ${wheel})`);
}

main().catch((err) => {
  console.error("[pyodide]", err.message);
  process.exit(1);
});
