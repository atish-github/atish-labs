import { defineConfig } from "@playwright/test";

const viewports = { phone: [360, 740], tablet: [768, 1024], desktop: [1280, 800] } as const;

/** Runs against the full stack from deploy/, started with deploy/e2e.env. */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: "http://localhost:8100", trace: "retain-on-failure" },
  projects: Object.entries(viewports).map(([name, [width, height]]) => ({
    name,
    use: {
      browserName: "chromium",
      viewport: { width, height },
      colorScheme: name === "tablet" ? "dark" : "light",
    },
  })),
});
