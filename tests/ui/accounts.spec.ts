import { test, expect } from '../../src/fixtures';

test.describe('Accounts overview and new accounts', () => {
  test('ACC-01 the overview shows each balance and the correct total', async ({ overviewPage, customer, savingsId, signedIn }) => {
    await overviewPage.goto();
    await expect(overviewPage.balance(customer.checkingId)).toHaveText('$415.50');
    await expect(overviewPage.balance(savingsId)).toHaveText('$100.00');
    await expect(overviewPage.balance('Total')).toHaveText('$515.50');
  });

  test('ACC-02 opening a savings account moves the opening deposit', async ({ openAccountPage, api, customer, signedIn }) => {
    await openAccountPage.goto();
    await openAccountPage.open('SAVINGS', customer.checkingId);
    await expect(openAccountPage.confirmation).toBeVisible();
    await expect(openAccountPage.newAccountLink).toHaveText(/^\d+$/);

    const newId = Number(await openAccountPage.newAccountLink.innerText());
    const accounts = await api.accounts(customer.id);
    expect(accounts.find((account) => account.id === newId)?.type).toBe('SAVINGS');
    expect(await api.balanceInCents(newId)).toBe(100_00);
    expect(await api.balanceInCents(customer.checkingId)).toBe(415_50);
  });
});
