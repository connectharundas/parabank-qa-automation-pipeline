import { test } from '@playwright/test';

/**
 * Marks the rest of the current test as an expected failure, because ParaBank
 * behaves differently from the rule we assumed. See docs/observations.md.
 *
 * Call it just before the final check, after all setup and actions. Anything
 * that breaks earlier is then still reported as a real failure.
 */
export function differsFromOurRule(observation: `OBS-${number}`, rule: string): void {
  test.fail(true, `${observation}: our assumed rule is "${rule}". See docs/observations.md`);
}
