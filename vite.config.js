/**
 * ============================================================
 *  vite.config.js — Vite (frontend dev server + build tool) ki settings
 * ============================================================
 *  - react()       → JSX + fast refresh
 *  - tailwindcss() → Tailwind v4
 *  - alias "@"     → "@/components/Button" = "src/components/Button"
 *  - proxy         → dev me "/api" aur "/uploads" wali requests backend
 *                    (localhost:5000) pe chali jaati hain. Isse CORS ki
 *                    jhanjhat nahi hoti aur VITE_API_URL set karna zaroori nahi.
 * ============================================================
 */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BACKEND = "http://localhost:5000";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      "/api": BACKEND,
      "/uploads": BACKEND,
    },
  },
});
