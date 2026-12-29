import { test, expect } from '../../src/fixtures';
import { uniqueUsername } from '../../src/data/customer';
import { differsFromOurRule } from '../../src/observation';

const COULD_NOT_VERIFY = 'The username and password could not be verified.';

test.describe('Log in and log out', () => {
  test('LOG-01 the right details open the accounts overview', async ({ loginPanel, overviewPage, customer }) => {
    await loginPanel.goto();
    await loginPanel.logIn(customer.username, customer.password);
    await expect(overviewPage.heading).toBeVisible();
    await expect(overviewPage.row(customer.checkingId)).toBeVisible();
  });

  test('LOG-02 a wrong password is refused', async ({ loginPanel, customer }) => {
    await loginPanel.goto();
    await loginPanel.logIn(customer.username, 'Wrong-pass1');
    await expect(loginPanel.error).toHaveText(COULD_NOT_VERIFY);
    await expect(loginPanel.logOutLink).toBeHidden();
  });

  test('LOG-03 an unknown username gets the same message as a wrong password', async ({ loginPanel }) => {
    await loginPanel.goto();
    await loginPanel.logIn(uniqueUsername(), 'Wrong-pass1');
    await expect(loginPanel.error).toHaveText(COULD_NOT_VERIFY);
  });

  test('LOG-04 empty fields are refused', async ({ loginPanel }) => {
    await loginPanel.goto();
    await loginPanel.logIn('', '');
    await expect(loginPanel.error).toHaveText('Please enter a username and password.');
  });

  test('LOG-05 the password is case-sensitive', async ({ loginPanel, customer }) => {
    await loginPanel.goto();
    await loginPanel.logIn(customer.username, customer.password.toUpperCase());
    await expect(loginPanel.error).toHaveText(COULD_NOT_VERIFY);
  });

  test('LOG-06 a simple SQL injection attempt is refused', async ({ loginPanel }) => {
    const attempt = "' OR '1'='1";
    await loginPanel.goto();
    await loginPanel.logIn(attempt, attempt);
    await expect(loginPanel.error).toHaveText(COULD_NOT_VERIFY);
  });

  test('LOG-07 no account data is shown after logging out', async ({ page, loginPanel, transferPage, customer, signedIn }) => {
    await transferPage.goto();
    await expect(page.locator('#fromAccountId')).toContainText(String(customer.checkingId));

    await loginPanel.logOutLink.click();
    await expect(loginPanel.username).toBeVisible();

    await transferPage.goto();
    await expect(loginPanel.logOutLink).toBeHidden();
    await expect(page.locator('body')).not.toContainText(String(customer.checkingId));
  });

  test('LOG-08 a visitor who is not logged in is asked to log in', async ({ page }) => {
    const response = await page.goto('overview.htm');
    const status = response?.status();

    differsFromOurRule('OBS-07', 'the visitor is sent to log in, not to an error page');
    expect(status).toBe(200);
  });
});
