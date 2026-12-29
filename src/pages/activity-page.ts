import type { Locator, Page } from '@playwright/test';

export class ActivityPage {
  readonly balance: Locator;
  readonly rows: Locator;
  readonly noTransactions: Locator;

  constructor(private readonly page: Page) {
    this.balance = page.locator('#balance');
    this.rows = page.locator('#transactionTable tbody tr');
    this.noTransactions = page.getByText('No transactions found.');
  }

  async goto(accountId: number): Promise<void> {
    await this.page.goto(`activity.htm?id=${accountId}`);
  }

  async filter(options: { month?: string; type?: 'All' | 'Credit' | 'Debit' }): Promise<void> {
    await this.page.locator('#month').selectOption(options.month ?? 'All');
    await this.page.locator('#transactionType').selectOption(options.type ?? 'All');
    await this.page.getByRole('button', { name: 'Go' }).click();
  }
}
