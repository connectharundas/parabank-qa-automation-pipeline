import { request } from '@playwright/test';
import { baseURL } from './environment';

const TIMEOUT_MS = 60_000;

/**
 * Runs once before all tests. The first visit to the home page makes ParaBank
 * create its demo database, so we wait until the login form really appears.
 */
export default async function globalSetup(): Promise<void> {
  const context = await request.newContext({ baseURL });
  const deadline = Date.now() + TIMEOUT_MS;
  let lastProblem = '';

  try {
    while (Date.now() < deadline) {
      try {
        const response = await context.get('index.htm', { timeout: 10_000 });
        if (response.ok() && (await response.text()).includes('Customer Login')) return;
        lastProblem = `status ${response.status()}, but no login form`;
      } catch (error) {
        lastProblem = String(error).split('\n')[0];
      }
      await new Promise((resolve) => setTimeout(resolve, 1_000));
    }
  } finally {
    await context.dispose();
  }

  throw new Error(`ParaBank is not ready at ${baseURL} (${lastProblem}). Is the container running?`);
}
