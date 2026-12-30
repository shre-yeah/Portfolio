import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative base so the same build works on GitHub Pages project sites
// (user.github.io/repo), Cloudflare Pages, and a custom domain — no reconfig.
export default defineConfig({
  base: "./",
  plugins: [react()],
});
