import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  use: {
    headless: true,
    launchOptions: {
      executablePath:
        process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
        (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
      args: ["--no-sandbox"],
    },
    screenshot: "only-on-failure",
  },
  reporter: "list",
  // User journeys exercise the deployable production build; isolated direct
  // module tests still use Vite's source server on a separate port.
  projects: [
    {
      name: "app",
      testMatch: "app.spec.ts",
      use: { baseURL: "http://127.0.0.1:3000" },
    },
    {
      name: "runtimes",
      testMatch: "runtimes.spec.ts",
      use: { baseURL: "http://127.0.0.1:3001" },
    },
  ],
  webServer: [
    {
      command: "npm run preview -- --host 127.0.0.1 --port 3000 --strictPort",
      url: "http://127.0.0.1:3000",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "npm run dev -- --host 127.0.0.1 --port 3001 --strictPort",
      url: "http://127.0.0.1:3001",
      reuseExistingServer: !process.env.CI,
    },
  ],
});
