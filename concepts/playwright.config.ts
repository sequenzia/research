import { defineConfig } from "@playwright/test";
import site from "../playwright.config";

const baseURL = "http://127.0.0.1:" + (process.env.PORT || "3030");

// Exercise the site's reading contract against the actual Synapse build.
export default defineConfig({
  testDir: "..",
  testMatch: ["**/tests/reading.spec.ts", "**/concepts/synapse.spec.ts"],
  outputDir: "../.local/synapse-test-results",
  workers: 2,
  use: { ...site.use, baseURL, launchOptions: { args: ["--enable-unsafe-swiftshader"] } },
  webServer: { command: "node preview.mjs", url: baseURL, reuseExistingServer: true },
});
