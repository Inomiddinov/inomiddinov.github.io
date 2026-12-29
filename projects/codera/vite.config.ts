import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  base: "./",
  // Pre-bundle the dynamically used SQLite dependency in dev mode. Screenshots
  // and test output are not application source and must not trigger reloads.
  optimizeDeps: { include: ["sql.js"] },
  server: {
    watch: {
      ignored: [
        "**/artifacts/**",
        "**/test-results/**",
        "**/playwright-report/**",
      ],
    },
  },
});
