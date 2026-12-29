import type { Locator, Page } from '@playwright/test';
import type { CustomerDetails } from '../data/customer';

export class RegisterPage {
  readonly welcome: Locator;
  readonly errors: Locator;

  constructor(private readonly page: Page) {
    this.welcome = page.getByText('Your account was created successfully. You are now logged in.');
    this.errors = page.locator('#rightPanel .error');
  }

  async goto(): Promise<void> {
    await this.page.goto('register.htm');
  }

  /** The message beside one field, such as "username" or "firstName". */
  errorFor(field: keyof CustomerDetails): Locator {
    return this.page.locator(`[id="customer.${field}.errors"]`);
  }

  async fill(details: CustomerDetails, repeatedPassword = details.password): Promise<void> {
    const values: Record<string, string> = {
      'customer.firstName': details.firstName,
      'customer.lastName': details.lastName,
      'customer.address.street': details.street,
      'customer.address.city': details.city,
      'customer.address.state': details.state,
      'customer.address.zipCode': details.zipCode,
      'customer.phoneNumber': details.phoneNumber,
      'customer.ssn': details.ssn,
      'customer.username': details.username,
      'customer.password': details.password,
      repeatedPassword,
    };
    for (const [name, value] of Object.entries(values)) {
      await this.page.locator(`input[name="${name}"]`).fill(value);
    }
  }

  async submit(): Promise<void> {
    await this.page.getByRole('button', { name: 'Register' }).click();
  }

  /** Waits for the answer to a submitted form and says whether a customer was created. */
  async wasAccepted(): Promise<boolean> {
    await this.welcome.or(this.errors).first().waitFor();
    return this.welcome.isVisible();
  }
}
