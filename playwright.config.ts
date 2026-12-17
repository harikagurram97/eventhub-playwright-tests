import { defineConfig } from "@playwright/test";

/**
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: "./tests",
  timeout: 60 * 1000,
  expect: {
    timeout: 10 * 1000,
  },
  workers: 2,
  retries: 1,
  reporter: "html",
  use: {
    baseURL: "https://eventhub.rahulshettyacademy.com",
    headless: true,
  },
  projects: [
    {
      name: "chromium",
    },
    {
      name: "firefox",
    },
  ],
});
