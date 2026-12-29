import type { Locator, Page } from '@playwright/test';

export class LoginPanel {
  readonly username: Locator;
  readonly password: Locator;
  readonly error: Locator;
  readonly logOutLink: Locator;

  constructor(private readonly page: Page) {
    this.username = page.locator('input[name="username"]');
    this.password = page.locator('input[name="password"]');
    this.error = page.locator('#rightPanel .error');
    this.logOutLink = page.getByRole('link', { name: 'Log Out' });
  }

  async goto(): Promise<void> {
    await this.page.goto('index.htm');
  }

  async logIn(username: string, password: string): Promise<void> {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.page.getByRole('button', { name: 'Log In' }).click();
  }
}
