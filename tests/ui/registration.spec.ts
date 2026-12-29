import { test, expect } from '../../src/fixtures';
import { buildCustomer, uniqueUsername } from '../../src/data/customer';
import { differsFromOurRule } from '../../src/observation';

test.describe('Create a customer', () => {
  test.beforeEach(async ({ registerPage }) => registerPage.goto());

  test('REG-01 a new customer is welcomed and gets a funded account', async ({ registerPage, overviewPage }) => {
    await registerPage.fill(buildCustomer());
    await registerPage.submit();
    await expect(registerPage.welcome).toBeVisible();

    await overviewPage.goto();
    await expect(overviewPage.balance('Total')).toHaveText('$515.50');
    await expect(overviewPage.rows).toHaveCount(2); // one account and the total
  });

  test('REG-02 an empty form explains every required field', async ({ registerPage }) => {
    await registerPage.submit();
    await expect(registerPage.errors).toHaveText([
      'First name is required.',
      'Last name is required.',
      'Address is required.',
      'City is required.',
      'State is required.',
      'Zip Code is required.',
      'Social Security Number is required.',
      'Username is required.',
      'Password is required.',
      'Password confirmation is required.',
    ]);
  });

  test('REG-03 two different passwords are refused', async ({ registerPage }) => {
    await registerPage.fill(buildCustomer(), 'Something-else1');
    await registerPage.submit();
    await expect(registerPage.errors).toHaveText(['Passwords did not match.']);
  });

  test('REG-04 a username can only be used once', async ({ registerPage, customer }) => {
    await registerPage.fill(buildCustomer({ username: customer.username }));
    await registerPage.submit();
    await expect(registerPage.errorFor('username')).toHaveText('This username already exists.');
  });

  const longestAllowed = [
    { id: 'REG-05', name: 'a 20-character username', details: () => ({ username: uniqueUsername().padEnd(20, 'z') }) },
    { id: 'REG-07', name: 'a 30-character first name', details: () => ({ firstName: 'x'.repeat(30) }) },
  ];
  for (const { id, name, details } of longestAllowed) {
    test(`${id} ${name} is accepted`, async ({ registerPage }) => {
      await registerPage.fill(buildCustomer(details()));
      await registerPage.submit();
      await expect(registerPage.welcome).toBeVisible();
    });
  }

  const tooLong = [
    { id: 'REG-06', name: 'a 21-character username', details: () => ({ username: uniqueUsername().padEnd(21, 'z') }) },
    { id: 'REG-08', name: 'a 31-character first name', details: () => ({ firstName: 'x'.repeat(31) }) },
  ];
  for (const { id, name, details } of tooLong) {
    test(`${id} ${name} is refused with a message about its length`, async ({ registerPage }) => {
      await registerPage.fill(buildCustomer(details()));
      await registerPage.submit();
      expect(await registerPage.wasAccepted()).toBe(false);
      const messages = (await registerPage.errors.allInnerTexts()).join(' ');

      differsFromOurRule('OBS-05', 'the message says the text is too long');
      expect(messages).toMatch(/long|length|characters/i);
    });
  }

  const weakEntries = [
    { id: 'REG-09', name: 'a first name made only of spaces', details: { firstName: '   ' } },
    { id: 'REG-10', name: 'a one-character password', details: { password: 'a' } },
  ];
  for (const { id, name, details } of weakEntries) {
    test(`${id} ${name} is refused`, async ({ registerPage }) => {
      await registerPage.fill(buildCustomer(details));
      await registerPage.submit();
      const accepted = await registerPage.wasAccepted();

      differsFromOurRule('OBS-08', `${name} is refused`);
      expect(accepted).toBe(false);
    });
  }
});
