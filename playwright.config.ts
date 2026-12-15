import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  workers: 2,
  use: {
    baseURL: "http://127.0.0.1:3101",
    channel: process.env.CHROME_CHANNEL || "chrome",
    reducedMotion: "reduce",
    screenshot: "only-on-failure",
  },
  webServer: [
    {
      command: "npm run start -- --port 3101",
      url: "http://127.0.0.1:3101",
      env: { NEXT_TELEMETRY_DISABLED: "1" },
    },
    {
      command: "npm run dev -- --port 3102",
      url: "http://127.0.0.1:3102",
      env: {
        NEXT_TELEMETRY_DISABLED: "1",
        NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_local_test_only",
      },
    },
  ],
});
