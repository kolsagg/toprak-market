import {defineConfig, devices} from '@playwright/test';

/**
 * E2E config for the Folia storefront.
 * Runs against the Hydrogen dev server (port 3000). If a dev server is already
 * running it is reused; otherwise Playwright starts one.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // One shared dev server backs all workers; retry transient load flakes and
  // cap concurrency so the dev server isn't overwhelmed.
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 2 : 4,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    {name: 'desktop', use: {...devices['Desktop Chrome']}},
    {name: 'mobile', use: {...devices['Pixel 7']}},
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
