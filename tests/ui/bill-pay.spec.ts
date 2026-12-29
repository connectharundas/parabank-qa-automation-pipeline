import { test, expect } from '../../src/fixtures';
import { buildPayee } from '../../src/data/payee';
import { differsFromOurRule } from '../../src/observation';

test.describe('Bill payment', () => {
  test.beforeEach(async ({ signedIn, billPayPage }) => billPayPage.goto());

  test('BIL-01 a payment is confirmed, charged and recorded', async ({ billPayPage, api, customer }) => {
    const payee = buildPayee();
    await billPayPage.fill(payee, '40.25', customer.checkingId);
    await billPayPage.submit();

    await expect(billPayPage.result).toContainText(
      `Bill Payment to ${payee.name} in the amount of $40.25 from account ${customer.checkingId} was successful.`,
    );
    expect(await api.balanceInCents(customer.checkingId)).toBe(475_25);
    expect(await api.transactions(customer.checkingId)).toEqual([
      expect.objectContaining({ type: 'Debit', amount: 40.25 }),
    ]);
  });

  test('BIL-02 an empty form explains every required field', async ({ billPayPage }) => {
    await billPayPage.submit();
    await expect(billPayPage.fieldMessages).toHaveText([
      'Payee name is required.',
      'Address is required.',
      'City is required.',
      'State is required.',
      'Zip Code is required.',
      'Phone number is required.',
      'Account number is required.',
      'Account number is required.',
      'The amount cannot be empty.',
    ]);
  });

  test('BIL-03 different payee account numbers are refused', async ({ billPayPage, api, customer }) => {
    await billPayPage.fill(buildPayee(), '10', customer.checkingId, '99999');
    await billPayPage.submit();
    await expect(billPayPage.fieldMessages).toHaveText(['The account numbers do not match.']);
    expect(await api.balanceInCents(customer.checkingId)).toBe(515_50);
  });

  test('BIL-04 an amount made of letters is refused', async ({ billPayPage, api, customer }) => {
    await billPayPage.fill(buildPayee(), 'abc', customer.checkingId);
    await billPayPage.submit();
    await expect(billPayPage.fieldMessages).toHaveText(['Please enter a valid amount.']);
    expect(await api.balanceInCents(customer.checkingId)).toBe(515_50);
  });

  test('BIL-05 an amount with letters after the digits is explained beside the field', async ({ billPayPage, api, customer }) => {
    await billPayPage.fill(buildPayee(), '12abc', customer.checkingId);
    await billPayPage.submit();
    const outcome = await billPayPage.outcome();
    expect(await api.balanceInCents(customer.checkingId)).toBe(515_50);

    differsFromOurRule('OBS-06', 'an invalid amount is explained beside the field');
    expect(outcome).toBe('field message');
  });
});
