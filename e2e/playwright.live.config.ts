import { defineConfig, devices } from "@playwright/test";

const liveUrl = process.env.LIVE_URL;
if (!liveUrl) {
  throw new Error("LIVE_URL is required for live Playwright tests");
}

export default defineConfig({
  testDir: "./tests",
  testMatch: "live.spec.ts",
  workers: 1,
  use: {
    baseURL: liveUrl,
    trace: "on-first-retry"
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] }
    }
  ]
});
