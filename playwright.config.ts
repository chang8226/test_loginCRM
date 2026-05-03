import { defineConfig, devices } from '@playwright/test';
import { envConfig } from './src/utils/env.config';

/**
 * playwright.config.ts — central configuration for the CRM test suite.
 * Reads all environment-sensitive values from envConfig (backed by .env).
 * See https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  // Root directory where Playwright discovers test files
  testDir: './src/tests',

  // Run tests in files in parallel
  fullyParallel: true,

  // Fail the build on CI if test.only was accidentally committed
  forbidOnly: !!process.env['CI'],

  // Retry failed tests: 2 retries on CI, none locally
  retries: process.env['CI'] ? 2 : 0,

  // CI: single worker to avoid resource contention; locally: 50% of CPUs
  workers: process.env['CI'] ? 1 : undefined,

  // Reporters: HTML report saved to playwright-report/, list in terminal
  reporter: [
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['list'],
  ],

  use: {
    // All relative URLs will be resolved against this base
    baseURL: envConfig.baseUrl,

    // Headless by default; override with --headed for local debugging
    headless: true,

    // Standard desktop viewport
    viewport: { width: 1920, height: 1080 },

    // Timeout for individual actions (click, fill, etc.)
    actionTimeout: 15_000,

    // Timeout for page.goto() and waitForURL()
    navigationTimeout: 30_000,

    // Capture screenshot and video only when a test fails — keeps storage lean
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',

    // Full trace on first retry so failures are diagnosable without re-running
    trace: 'on-first-retry',
  },

  // ── Browser projects ────────────────────────────────────────────────────────
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],

  // Per-test timeout (all steps combined)
  timeout: 60_000,

  // Global expect timeout
  expect: {
    timeout: 10_000,
  },

  // Output folder for test artifacts (screenshots, videos, traces)
  outputDir: 'test-results',
});
