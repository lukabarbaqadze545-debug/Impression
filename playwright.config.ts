import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3180";
export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 2,
  timeout: 35000,
  use: {
    baseURL,
    viewport: { width: 1440, height: 900 },
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
    },
  },
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3180",
    url: baseURL,
    env: { RESEND_API_KEY: "", INQUIRY_FROM: "", INQUIRY_TO: "" },
    reuseExistingServer: false,
    timeout: 30000,
  },
});
