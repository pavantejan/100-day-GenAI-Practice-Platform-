import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// base './' keeps asset links relative, so the built site works under any
// subpath — a GitHub Pages project site, a custom domain, or a local preview.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  worker: {
    // Classic worker (iife), NOT a module worker: pyodide-worker.ts loads
    // Pyodide with importScripts, which does not exist in module workers.
    // With format "es" every init attempt threw "importScripts is not
    // defined" and Run never worked in any browser — the CDN was never the
    // problem. Do not change this back without also rewriting the worker
    // to use dynamic import() of the ESM Pyodide build.
    format: "iife",
  },
});
