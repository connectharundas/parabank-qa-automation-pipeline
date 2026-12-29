import { test, expect } from '../../src/fixtures';
import { buildPayee } from '../../src/data/payee';
import { differsFromOurRule } from '../../src/observation';

// Every new customer has $515.50. Opening the savings account leaves $415.50 in checking.

test.describe('Transfers', () => {
  const validAmounts = [
    { id: 'TRF-02', name: 'one cent', amount: '0.01', checking: 415_49, savings: 100_01 },
    { id: 'TRF-10', name: 'the whole balance', amount: '415.50', checking: 0, savings: 515_50 },
  ];
  for (const { id, name, amount, checking, savings } of validAmounts) {
    test(`${id} ${name} can be transferred`, async ({ api, customer, savingsId }) => {
      const response = await api.transfer(customer.checkingId, savingsId, amount);
      expect(response.status()).toBe(200);
      expect(await api.balanceInCents(customer.checkingId)).toBe(checking);
      expect(await api.balanceInCents(savingsId)).toBe(savings);
    });
  }

  test('TRF-11 a transfer is recorded in both accounts', async ({ api, customer, savingsId }) => {
    expect((await api.transfer(customer.checkingId, savingsId, '25.50')).status()).toBe(200);
    expect(await api.transactions(customer.checkingId)).toContainEqual(
      expect.objectContaining({ type: 'Debit', amount: 25.5, description: 'Funds Transfer Sent' }),
    );
    expect(await api.transactions(savingsId)).toContainEqual(
      expect.objectContaining({ type: 'Credit', amount: 25.5, description: 'Funds Transfer Received' }),
    );
  });

  test('TRF-09 a transfer to an unknown account is refused', async ({ api, customer }) => {
    const response = await api.transfer(customer.checkingId, 99_999_999, '5');
    expect(response.status()).toBe(400);
    expect(await response.text()).toContain('Could not find account number');
    expect(await api.balanceInCents(customer.checkingId)).toBe(515_50);
  });

  const shouldBeRefused = [
    { id: 'TRF-03', name: 'zero', amount: '0', observation: 'OBS-04' },
    { id: 'TRF-04', name: 'a negative amount', amount: '-10', observation: 'OBS-02' },
    { id: 'TRF-05', name: 'one cent more than the balance', amount: '415.51', observation: 'OBS-01' },
  ] as const;
  for (const { id, name, amount, observation } of shouldBeRefused) {
    test(`${id} transferring ${name} is refused`, async ({ api, customer, savingsId }) => {
      const response = await api.transfer(customer.checkingId, savingsId, amount);

      differsFromOurRule(observation, `transferring ${name} is refused`);
      expect(response.ok(), 'ParaBank accepted the request').toBe(false);
    });
  }

  test('TRF-06 accounts still load after a transfer of less than one cent', async ({ api, customer, savingsId }) => {
    await api.transfer(customer.checkingId, savingsId, '0.001');
    const accounts = await api.accountsResponse(customer.id);

    differsFromOurRule('OBS-03', 'accounts still load after any transfer');
    expect(accounts.status()).toBe(200);
  });
});

test.describe('Bill payments', () => {
  const shouldBeRefused = [
    { id: 'BIL-06', name: 'zero', amount: '0', observation: 'OBS-04' },
    { id: 'BIL-07', name: 'a negative amount', amount: '-5', observation: 'OBS-02' },
    { id: 'BIL-08', name: 'one cent more than the balance', amount: '515.51', observation: 'OBS-01' },
  ] as const;
  for (const { id, name, amount, observation } of shouldBeRefused) {
    test(`${id} paying ${name} is refused`, async ({ api, customer }) => {
      const response = await api.payBill(customer.checkingId, amount, buildPayee());

      differsFromOurRule(observation, `paying ${name} is refused`);
      expect(response.ok(), 'ParaBank accepted the request').toBe(false);
    });
  }
});

test.describe('New accounts', () => {
  test('ACC-03 an account cannot be opened without enough money', async ({ api, customer }) => {
    // Leave $99.99, one cent less than the opening deposit.
    expect((await api.withdraw(customer.checkingId, '415.51')).status()).toBe(200);
    expect(await api.balanceInCents(customer.checkingId)).toBe(99_99);
    const response = await api.openAccount(customer.id, 'SAVINGS', customer.checkingId);

    differsFromOurRule('OBS-01', 'opening an account needs the full opening deposit');
    expect(response.ok(), 'ParaBank accepted the request').toBe(false);
  });
});
