import type { Locator, Page } from '@playwright/test';

export class OverviewPage {
  readonly heading: Locator;
  readonly rows: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Accounts Overview' });
    this.rows = page.locator('#accountTable tbody tr');
  }

  async goto(): Promise<void> {
    await this.page.goto('overview.htm');
  }

  row(accountId: number | 'Total'): Locator {
    return this.rows.filter({ hasText: String(accountId) });
  }

  /** The balance column of one account, or of the total. */
  balance(accountId: number | 'Total'): Locator {
    return this.row(accountId).getByRole('cell').nth(1);
  }
}
