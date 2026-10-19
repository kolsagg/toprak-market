import {defineConfig, devices} from '@playwright/test';

/**
 * E2E config for the Folia storefront.
 * Runs against the Hydrogen dev server (port 3000). If a dev server is already
 * running it is reused; otherwise Playwright starts one.
 */
const PORT = Number(process.env.E2E_PORT ?? 3000);
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // One shared dev server backs all workers; retry transient load flakes and
  // cap concurrency so the dev server isn't overwhelmed.
  retries: process.env.CI ? 2 : 1,
  workers: 2,
  reporter: 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
  },
  projects: [
    {name: 'desktop', use: {...devices['Desktop Chrome']}},
    {name: 'mobile', use: {...devices['Pixel 7']}},
  ],
  webServer: {
    command: PORT === 3000 ? 'npm run dev' : `npx shopify hydrogen dev --codegen --port ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
