import path from "path";
import { defineConfig, devices } from "@playwright/test";
import { env } from "./config/env";

export const AUTH_FILE = path.resolve(__dirname, ".auth/user.json");

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 1 : undefined,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: env.BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  // webServer: {
  //   command: "npm run start --workspace=apps/web",
  //   cwd: path.resolve(__dirname, "../.."),
  //   url: env.BASE_URL,
  //   reuseExistingServer: !process.env.CI,
  //   timeout: 120_000,
  // },
  webServer: {
    // Run Next.js directly instead of wrapping through npm workspaces to avoid Windows child-process hangs
    command: 'npx next start -p 3000',
    cwd: '../../apps/web',
    url: env.BASE_URL,
    reuseExistingServer: !process.env.CI,
    stdout: 'ignore',
    stderr: 'pipe',
    timeout: 120 * 1000,
  },
  projects: [
    {
      name: "setup",
      testMatch: /tests\/auth\.setup\.ts/,
      use: {
        ...devices["Desktop Chrome"],
      },
    },
    {
      name: "db",
      testMatch: /tests\/db\/.*\.db\.spec\.ts/,
    },
    {
      name: "api",
      testMatch: /tests\/api\/.*\.api\.spec\.ts/,
    },
    {
      name: "ui-guest",
      testMatch: /tests\/ui\/.*\.guest\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        storageState: { cookies: [], origins: [] },
      },
    },
    {
      name: "ui-auth",
      testMatch: /tests\/ui\/.*\.auth\.spec\.ts/,
      dependencies: ["setup"],
      use: {
        ...devices["Desktop Chrome"],
        storageState: AUTH_FILE,
      },
    },
  ],
});
