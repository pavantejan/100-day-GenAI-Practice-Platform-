import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// base './' keeps asset links relative, so the built site works under any
// subpath — a GitHub Pages project site, a custom domain, or a local preview.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  worker: {
    format: "es",
  },
});
