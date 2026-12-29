import type { Locator, Page } from '@playwright/test';

export class OpenAccountPage {
  readonly confirmation: Locator;
  readonly newAccountLink: Locator;

  constructor(private readonly page: Page) {
    this.confirmation = page.getByText('Congratulations, your account is now open.');
    this.newAccountLink = page.locator('#newAccountId');
  }

  async goto(): Promise<void> {
    await this.page.goto('openaccount.htm');
  }

  async open(type: 'CHECKING' | 'SAVINGS', fromAccountId: number): Promise<void> {
    await this.page.locator('#type').selectOption({ label: type });
    await this.page.locator('#fromAccountId').selectOption(String(fromAccountId));
    await this.page.getByRole('button', { name: 'Open New Account' }).click();
  }
}
