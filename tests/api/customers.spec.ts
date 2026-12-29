import { request } from '@playwright/test';
import { test, expect } from '../../src/fixtures';
import { ParaBankApi } from '../../src/api/parabank-api';
import { baseURL } from '../../src/environment';
import { differsFromOurRule } from '../../src/observation';

test.describe('Customers and accounts', () => {
  test('API-01 logging in returns the matching customer', async ({ api, customer }) => {
    const found = await api.json(await api.login(customer.username, customer.password));
    expect(found).toMatchObject({ id: customer.id, firstName: 'Testa', lastName: 'Sample' });
  });

  test('API-02 a wrong password is refused', async ({ api, customer }) => {
    const response = await api.login(customer.username, 'Wrong-pass1');
    expect(response.status()).toBe(400);
    expect(await response.text()).toBe('Invalid username and/or password');
  });

  test('API-03 a new customer has one funded checking account', async ({ api, customer }) => {
    expect(await api.accounts(customer.id)).toEqual([
      { id: customer.checkingId, customerId: customer.id, type: 'CHECKING', balance: 515.5 },
    ]);
  });

  test('API-04 an unknown account is reported clearly', async ({ api }) => {
    const response = await api.account(99_999_999);
    expect(response.status()).toBe(400);
    expect(await response.text()).toBe('Could not find account #99999999');
  });

  test('API-05 customer details need a login', async ({ customer }) => {
    // A separate context with no cookies: a caller who never logged in.
    const anonymous = await request.newContext({ baseURL });
    const response = await new ParaBankApi(anonymous).customer(customer.id);
    const accepted = response.ok();
    await anonymous.dispose();

    differsFromOurRule('OBS-09', 'customer details are only given to a logged-in caller');
    expect(accepted, 'ParaBank answered an anonymous caller').toBe(false);
  });
});
