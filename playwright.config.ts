import { defineConfig, devices } from "@playwright/test";

// Both sites run as production builds on their own ports, linked to each other
// through the NEXT_PUBLIC_* addresses, so a journey can cross from the show to
// the directory. The catalogue comes from DATABASE_URL (the development branch
// locally). The ports sit away from 3101/3102 so a running dev server is left alone.
const MADE_PORT = Number(process.env.E2E_MADE_PORT ?? 3711);

const SHOW_PORT = Number(process.env.E2E_SHOW_PORT ?? 3712);

const MADE_URL = `http://localhost:${MADE_PORT}`;

const SHOW_URL = `http://localhost:${SHOW_PORT}`;

const env = { NEXT_PUBLIC_MADE_URL: MADE_URL, NEXT_PUBLIC_SHOW_URL: SHOW_URL };

export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  retries: 0,
  reporter: [["list"]],
  use: { trace: "retain-on-failure" },
  projects: [
    { name: "made", testMatch: "directory.spec.ts", use: { ...devices["Desktop Chrome"], baseURL: MADE_URL } },
    { name: "show", testMatch: "show.spec.ts", use: { ...devices["Desktop Chrome"], baseURL: SHOW_URL } },
  ],
  webServer: [
    {
      command: `pnpm --filter @rattle/made exec next build && pnpm --filter @rattle/made exec next start --port ${MADE_PORT}`,
      url: MADE_URL,
      env,
      timeout: 240_000,
      reuseExistingServer: false,
    },
    {
      command: `pnpm --filter @rattle/show exec next build && pnpm --filter @rattle/show exec next start --port ${SHOW_PORT}`,
      url: SHOW_URL,
      env,
      timeout: 240_000,
      reuseExistingServer: false,
    },
  ],
});
