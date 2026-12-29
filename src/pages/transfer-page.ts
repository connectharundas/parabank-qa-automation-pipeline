import type { Locator, Page } from '@playwright/test';
import { waitForOutcome, type FormOutcome } from './form-outcome';

export class TransferPage {
  readonly result: Locator;

  constructor(private readonly page: Page) {
    this.result = page.locator('#showResult');
  }

  async goto(): Promise<void> {
    await this.page.goto('transfer.htm');
  }

  async transfer(amount: string, fromAccountId: number, toAccountId: number): Promise<void> {
    await this.page.locator('#amount').fill(amount);
    await this.page.locator('#fromAccountId').selectOption(String(fromAccountId));
    await this.page.locator('#toAccountId').selectOption(String(toAccountId));
    await this.page.getByRole('button', { name: 'Transfer' }).click();
  }

  outcome(): Promise<FormOutcome> {
    return waitForOutcome({
      success: this.result,
      fieldMessage: this.page.locator('#showForm .error').filter({ visible: true }),
      errorPage: this.page.locator('#showError'),
    });
  }
}
