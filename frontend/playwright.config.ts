// SPDX-License-Identifier: MIT
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: ["e2e/**/*.spec.ts", "a11y/**/*.spec.ts"],
  use: { baseURL: "http://localhost:5173" },
  reporter: [
    ["list"],
    ["json", { outputFile: "a11y-report/results.json" }],
    ["html", { outputFolder: "a11y-report/html", open: "never" }],
  ],
  outputDir: "a11y-report/test-results",
});