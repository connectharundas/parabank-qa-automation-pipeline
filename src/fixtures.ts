import { test as base, expect } from '@playwright/test';
import { ParaBankApi, type Account } from './api/parabank-api';
import { buildCustomer, type CustomerDetails } from './data/customer';
import { BillPayPage } from './pages/bill-pay-page';
import { ActivityPage } from './pages/activity-page';
import { FindTransactionsPage } from './pages/find-transactions-page';
import { LoginPanel } from './pages/login-panel';
import { OpenAccountPage } from './pages/open-account-page';
import { OverviewPage } from './pages/overview-page';
import { RegisterPage } from './pages/register-page';
import { TransferPage } from './pages/transfer-page';

export interface Customer extends CustomerDetails {
  id: number;
  /** The checking account every new customer receives. */
  checkingId: number;
}

interface Fixtures {
  api: ParaBankApi;
  /** A new customer with one checking account, created only for this test. */
  customer: Customer;
  /** A second account for the same customer. Opening it moves $100.00 out of checking. */
  savingsId: number;
  /** Logs the browser in as `customer`. */
  signedIn: void;
  loginPanel: LoginPanel;
  registerPage: RegisterPage;
  overviewPage: OverviewPage;
  openAccountPage: OpenAccountPage;
  transferPage: TransferPage;
  billPayPage: BillPayPage;
  activityPage: ActivityPage;
  findTransactionsPage: FindTransactionsPage;
}

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => use(new ParaBankApi(request)),

  customer: async ({ api }, use) => {
    const details = buildCustomer();
    await api.register(details);
    const { id } = await api.json<{ id: number }>(await api.login(details.username, details.password));
    const [checking] = await api.accounts(id);
    await use({ ...details, id, checkingId: checking.id });
  },

  savingsId: async ({ api, customer }, use) => {
    const account = await api.json<Account>(await api.openAccount(customer.id, 'SAVINGS', customer.checkingId));
    await use(account.id);
  },

  signedIn: async ({ page, customer }, use) => {
    // page.request shares cookies with the browser, so this skips the login form.
    const form = { username: customer.username, password: customer.password };
    const response = await page.request.post('login.htm', { form });
    expect(response.url(), 'login should open the overview').toContain('overview.htm');
    await use();
  },

  loginPanel: async ({ page }, use) => use(new LoginPanel(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  overviewPage: async ({ page }, use) => use(new OverviewPage(page)),
  openAccountPage: async ({ page }, use) => use(new OpenAccountPage(page)),
  transferPage: async ({ page }, use) => use(new TransferPage(page)),
  billPayPage: async ({ page }, use) => use(new BillPayPage(page)),
  activityPage: async ({ page }, use) => use(new ActivityPage(page)),
  findTransactionsPage: async ({ page }, use) => use(new FindTransactionsPage(page)),
});

export { expect };
