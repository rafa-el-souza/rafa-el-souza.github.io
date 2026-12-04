import { defineConfig, devices } from "@playwright/test";

// The build is served the way a static host would serve it (vite preview, an
// unknown path answered with 404.html as on GitHub Pages), and every journey
// runs in the three engines of the major browsers (docs/design.md, NFR-03).
// axe's run (NFR-04) is Chromium's alone: in Firefox and WebKit it found
// the same and added more than two minutes to the suite.
const URL = "http://127.0.0.1:4173/";

/** The specs that run in Chromium alone. */
const CHROMIUM_ONLY = "accessibility.spec.ts";

export default defineConfig({
  testDir: "e2e",
  // diagnostic branch only: Back from the demo, three times in each engine
  testMatch: "back-diag.spec.ts",
  repeatEach: 3,
  forbidOnly: Boolean(process.env.CI),
  // One test at a time on every machine (decision 36). Left to Playwright,
  // the number of workers is half the cores: one on a two-core machine, two
  // on CI's runner, where WebKit's tests of the entrance, the first frame
  // and the scroll restored by Back failed with the second worker.
  workers: 1,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: { baseURL: URL },
  webServer: {
    command: "npm run build && npm run preview",
    url: URL,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
      testIgnore: CHROMIUM_ONLY,
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
      testIgnore: CHROMIUM_ONLY,
    },
  ],
});
