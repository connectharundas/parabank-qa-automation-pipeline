import { test as base, expect } from '../../src/fixtures';
import type { Transaction } from '../../src/api/parabank-api';

/** Adds one deposit and one withdrawal to a new account before each test. */
const test = base.extend<{ history: { deposit: Transaction; withdrawal: Transaction; date: string } }>({
  history: async ({ api, customer }, use) => {
    expect((await api.deposit(customer.checkingId, '33.33')).ok()).toBe(true);
    expect((await api.withdraw(customer.checkingId, '11.11')).ok()).toBe(true);
    const transactions = await api.transactions(customer.checkingId);
    const deposit = transactions.find((item) => item.type === 'Credit')!;
    const withdrawal = transactions.find((item) => item.type === 'Debit')!;
    // Use the date ParaBank recorded, so the test also works around midnight.
    const [year, month, day] = new Date(deposit.date).toISOString().slice(0, 10).split('-');
    await use({ deposit, withdrawal, date: `${month}-${day}-${year}` });
  },
});

const DEPOSIT = /Deposit via Web Service/;
const WITHDRAWAL = /Withdraw via Web Service/;

test.describe('Account activity', () => {
  test('HIS-01 activity shows credits and debits in the right columns', async ({ activityPage, customer, history, signedIn }) => {
    await activityPage.goto(customer.checkingId);
    await expect(activityPage.balance).toHaveText('$537.72');
    await expect(activityPage.rows).toHaveCount(2);
    // Columns: date, description, debit, credit
    await expect(activityPage.rows.filter({ hasText: DEPOSIT }).getByRole('cell')).toHaveText([
      history.date, DEPOSIT, '', '$33.33',
    ]);
    await expect(activityPage.rows.filter({ hasText: WITHDRAWAL }).getByRole('cell')).toHaveText([
      history.date, WITHDRAWAL, '$11.11', '',
    ]);
  });

  test('HIS-02 one transaction can be opened to see its details', async ({ page, activityPage, customer, history, signedIn }) => {
    await activityPage.goto(customer.checkingId);
    await page.getByRole('link', { name: 'Deposit via Web Service' }).click();
    const details = page.locator('#rightPanel');
    await expect(details).toContainText('Transaction Details');
    for (const value of [String(history.deposit.id), history.date, 'Deposit via Web Service', 'Credit', '$33.33']) {
      await expect(details).toContainText(value);
    }
  });

  test('HIS-10 activity can be filtered by type and month', async ({ activityPage, customer, history, signedIn }) => {
    await activityPage.goto(customer.checkingId);
    await expect(activityPage.rows).toHaveCount(2);

    await activityPage.filter({ type: 'Credit' });
    await expect(activityPage.rows).toHaveText([DEPOSIT]);
    await activityPage.filter({ type: 'Debit' });
    await expect(activityPage.rows).toHaveText([WITHDRAWAL]);

    const recorded = new Date(history.deposit.date);
    const monthName = (offset: number) =>
      new Date(Date.UTC(2000, recorded.getUTCMonth() + offset, 1)).toLocaleString('en-US', { month: 'long', timeZone: 'UTC' });
    await activityPage.filter({ month: monthName(6) });
    await expect(activityPage.noTransactions).toBeVisible();
    await activityPage.filter({ month: monthName(0) });
    await expect(activityPage.rows).toHaveCount(2);
  });
});

test.describe('Find transactions', () => {
  test.beforeEach(async ({ history: _history, signedIn, findTransactionsPage }) => findTransactionsPage.goto());

  test('HIS-03 by transaction ID', async ({ findTransactionsPage, history }) => {
    await findTransactionsPage.byId(history.deposit.id);
    await expect(findTransactionsPage.rows).toHaveText([DEPOSIT]);
  });

  test('HIS-04 by date', async ({ findTransactionsPage, history }) => {
    await findTransactionsPage.byDate(history.date);
    await expect(findTransactionsPage.rows).toHaveText([DEPOSIT, WITHDRAWAL]);
  });

  test('HIS-05 by a date range that starts and ends on the same day', async ({ findTransactionsPage, history }) => {
    await findTransactionsPage.byDateRange(history.date, history.date);
    await expect(findTransactionsPage.rows).toHaveText([DEPOSIT, WITHDRAWAL]);
  });

  test('HIS-06 by amount', async ({ findTransactionsPage }) => {
    await findTransactionsPage.byAmount('33.33');
    await expect(findTransactionsPage.rows).toHaveText([DEPOSIT]);
  });

  test('HIS-07 an amount or ID that does not exist gives empty results', async ({ findTransactionsPage }) => {
    await findTransactionsPage.byAmount('77.77');
    await expect(findTransactionsPage.results).toBeVisible();
    await expect(findTransactionsPage.rows).toHaveCount(0);

    await findTransactionsPage.goto();
    await findTransactionsPage.byId(99_999_999);
    await expect(findTransactionsPage.results).toBeVisible();
    await expect(findTransactionsPage.rows).toHaveCount(0);
  });

  test('HIS-08 a date in the wrong format is refused', async ({ findTransactionsPage }) => {
    await findTransactionsPage.byDate('2026-12-28');
    await expect(findTransactionsPage.dateError).toHaveText('Invalid date format');
  });

  test('HIS-09 an empty amount is refused', async ({ findTransactionsPage }) => {
    await findTransactionsPage.byAmount('');
    await expect(findTransactionsPage.amountError).toHaveText('Invalid amount');
  });
});
