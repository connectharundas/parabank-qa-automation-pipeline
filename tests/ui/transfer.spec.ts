import { test, expect } from '../../src/fixtures';
import { differsFromOurRule } from '../../src/observation';

test.describe('Transfer funds', () => {
  test('TRF-01 a transfer is confirmed and both balances change', async ({ transferPage, api, customer, savingsId, signedIn }) => {
    await transferPage.goto();
    await transferPage.transfer('25.50', customer.checkingId, savingsId);

    await expect(transferPage.result).toContainText(
      `$25.50 has been transferred from account #${customer.checkingId} to account #${savingsId}.`,
    );
    expect(await api.balanceInCents(customer.checkingId)).toBe(390_00);
    expect(await api.balanceInCents(savingsId)).toBe(125_50);
  });

  const invalidAmounts = [
    { id: 'TRF-07', name: 'an empty amount', amount: '' },
    { id: 'TRF-08', name: 'an amount made of letters', amount: 'abc' },
  ];
  for (const { id, name, amount } of invalidAmounts) {
    test(`${id} ${name} is explained beside the field`, async ({ transferPage, api, customer, savingsId, signedIn }) => {
      await transferPage.goto();
      await transferPage.transfer(amount, customer.checkingId, savingsId);
      const outcome = await transferPage.outcome();
      // This part must hold whatever message is shown.
      expect(await api.balanceInCents(customer.checkingId)).toBe(415_50);
      expect(await api.balanceInCents(savingsId)).toBe(100_00);

      differsFromOurRule('OBS-06', 'an invalid amount is explained beside the field');
      expect(outcome).toBe('field message');
    });
  }
});
