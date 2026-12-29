import type { Locator, Page } from '@playwright/test';
import type { Payee } from '../data/payee';
import { waitForOutcome, type FormOutcome } from './form-outcome';

export class BillPayPage {
  readonly result: Locator;
  readonly fieldMessages: Locator;

  constructor(private readonly page: Page) {
    this.result = page.locator('#billpayResult');
    this.fieldMessages = page.locator('#billpayForm .error').filter({ visible: true });
  }

  async goto(): Promise<void> {
    await this.page.goto('billpay.htm');
  }

  async fill(payee: Payee, amount: string, fromAccountId: number, verifyAccount = payee.accountNumber): Promise<void> {
    // ParaBank gives the phone field a new random id on every visit, so we use names.
    const values: Record<string, string> = {
      'payee.name': payee.name,
      'payee.address.street': payee.address.street,
      'payee.address.city': payee.address.city,
      'payee.address.state': payee.address.state,
      'payee.address.zipCode': payee.address.zipCode,
      'payee.phoneNumber': payee.phoneNumber,
      'payee.accountNumber': payee.accountNumber,
      verifyAccount,
      amount,
    };
    for (const [name, value] of Object.entries(values)) {
      await this.page.locator(`input[name="${name}"]`).fill(value);
    }
    await this.page.locator('select[name="fromAccountId"]').selectOption(String(fromAccountId));
  }

  async submit(): Promise<void> {
    await this.page.getByRole('button', { name: 'Send Payment' }).click();
  }

  outcome(): Promise<FormOutcome> {
    return waitForOutcome({
      success: this.result,
      fieldMessage: this.fieldMessages,
      errorPage: this.page.locator('#billpayError'),
    });
  }
}
