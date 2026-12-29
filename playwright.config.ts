import { defineConfig, devices } from '@playwright/test';
import { baseURL } from './src/environment';

export default defineConfig({
  testDir: './tests',
  globalSetup: './src/global-setup.ts',

  // ParaBank sometimes rejects simultaneous sign-ups (OBS-10), so tests run one at a time.
  workers: 1,

  // A retry could hide an unreliable test, so a failure is always shown.
  retries: 0,

  // Fail the pipeline if someone leaves test.only in the code.
  forbidOnly: !!process.env.CI,

  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['allure-playwright', { resultsDir: 'allure-results' }],
    // Jenkins reads this file to show results and trends.
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],

  use: {
    baseURL,
    // The ParaBank container runs in UTC. Matching it keeps dates the same on every computer.
    timezoneId: 'UTC',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },

  projects: [
    { name: 'api', testDir: './tests/api' },
    { name: 'ui', testDir: './tests/ui', use: { ...devices['Desktop Chrome'] } },
  ],
});
