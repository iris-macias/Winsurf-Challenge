import { defineConfig, devices } from "@playwright/test";
import * as dotenv from "dotenv";

dotenv.config();

export default defineConfig({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  workers: process.env.CI ? 2 : undefined,
  retries: process.env.CI ? 2 : 1,
  reporter: process.env.CI
    ? [
        ["blob", { outputDir: "blob-report" }],
        ["allure-playwright", { resultsDir: "allure-results" }],
        ["json", { outputFile: "playwright-report/results.json" }],
        ["./src/reporters/metrics.reporter.ts", { outputDir: "test-metrics" }],
        ["./src/reporters/otel.reporter.ts"],
      ]
    : [
        ["html", { open: "never" }],
        ["allure-playwright", { resultsDir: "allure-results" }],
        ["json", { outputFile: "playwright-report/results.json" }],
        ["./src/reporters/metrics.reporter.ts", { outputDir: "test-metrics" }],
        ["./src/reporters/otel.reporter.ts"],
      ],

  use: {
    baseURL: process.env.UI_BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },

  projects: [
    {
      name: "ui",
      testDir: "./tests/ui",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "api",
      testDir: "./tests/api",
      use: {
        baseURL: process.env.API_BASE_URL?.replace(/\/?$/, "/"),
        httpCredentials: {
          username: process.env.ADMIN_USER ?? "",
          password: process.env.ADMIN_PASSWORD ?? "",
        },
      },
    },
  ],
});
