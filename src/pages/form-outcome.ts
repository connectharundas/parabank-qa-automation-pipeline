import type { Locator } from '@playwright/test';

/** What the customer sees after submitting a form. */
export type FormOutcome = 'success' | 'field message' | 'error page';

/** Waits until one of the three possible results is visible, and says which. */
export async function waitForOutcome(parts: {
  success: Locator;
  fieldMessage: Locator;
  errorPage: Locator;
}): Promise<FormOutcome> {
  const { success, fieldMessage, errorPage } = parts;
  await success.or(fieldMessage).or(errorPage).filter({ visible: true }).first().waitFor();
  if (await success.isVisible()) return 'success';
  if (await errorPage.isVisible()) return 'error page';
  return 'field message';
}
