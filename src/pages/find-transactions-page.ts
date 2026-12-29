import type { Locator, Page } from '@playwright/test';

export class FindTransactionsPage {
  readonly results: Locator;
  readonly rows: Locator;
  readonly dateError: Locator;
  readonly amountError: Locator;

  constructor(private readonly page: Page) {
    this.results = page.getByRole('heading', { name: 'Transaction Results' });
    this.rows = page.locator('#transactionBody tr');
    this.dateError = page.locator('#transactionDateError');
    this.amountError = page.locator('#amountError');
  }

  async goto(): Promise<void> {
    await this.page.goto('findtrans.htm');
  }

  async byId(transactionId: number): Promise<void> {
    await this.page.locator('#transactionId').fill(String(transactionId));
    await this.page.locator('#findById').click();
  }

  /** Dates use ParaBank's format, MM-DD-YYYY. */
  async byDate(date: string): Promise<void> {
    await this.page.locator('#transactionDate').fill(date);
    await this.page.locator('#findByDate').click();
  }

  async byDateRange(from: string, to: string): Promise<void> {
    await this.page.locator('#fromDate').fill(from);
    await this.page.locator('#toDate').fill(to);
    await this.page.locator('#findByDateRange').click();
  }

  async byAmount(amount: string): Promise<void> {
    await this.page.locator('#amount').fill(amount);
    await this.page.locator('#findByAmount').click();
  }
}
