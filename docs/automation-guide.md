# Automation guide

How the Playwright project is organised, and why.

## Layout

| Path | What it holds |
| --- | --- |
| `playwright.config.ts` | How tests run: one worker, no retries, the reports |
| `allurerc.mjs` | The charts and groups in the [Allure report](allure-guide.md) |
| `src/environment.ts` | The address of the app, and a block on Parasoft's hosted demo |
| `src/global-setup.ts` | Waits until ParaBank and its database are ready |
| `src/fixtures.ts` | Reusable setup, such as a new customer for each test |
| `src/data/` | Fictional customers and payees |
| `src/api/` | A small wrapper around the REST API |
| `src/pages/` | One class per page, holding its selectors and actions |
| `src/observation.ts` | Marks a check as an expected failure |
| `tests/api/`, `tests/ui/` | The tests |

Each test title starts with its ID from the [manual test cases](test-cases.md).

## Design choices

**Each test creates its own customer.** A test asks for `customer` and gets a new
one. No test depends on another, so they can run in any order.

**Setup goes through the API, checks go through the page.** Creating a customer
by filling in the form takes longer and can fail for unrelated reasons. Only the
registration tests use the registration form.

**UI tests also check balances through the API.** A success message alone does not
prove that money moved.

**Page objects hold the selectors.** If a page changes, one file needs an update.
Buttons, links and headings are found by the text a customer sees. ParaBank's form
fields have no linked labels, so those are found by their `name` or `id`. The
phone field on the bill payment page gets a new random `id` on every visit,
which is why that page uses names.

**No fixed waits.** Playwright waits for the thing it needs, which is faster and
more reliable than pausing for a set time.

**No retries.** A test that only passes on the second try should be looked at.

**The browser uses UTC**, like the ParaBank container. Dates then match on every computer.

## Expected failures

Some tests check a banking rule that ParaBank does not follow, such as refusing a
transfer larger than the balance. These rules are our assumptions. The behaviour
is described in the [observations](observations.md).

The mark is set after all setup and just before the final check:

```ts
const response = await api.transfer(customer.checkingId, savingsId, '-10');

differsFromOurRule('OBS-02', 'transferring a negative amount is refused');
expect(response.ok()).toBe(false);
```

- If the app still accepts the transfer, the check fails as expected and the run
  stays green.
- If the app starts refusing it, the run turns red with "Expected to fail, but passed".
- If the setup breaks, the mark is not set yet, so it is a normal failure.

In the terminal, an expected failure shows a **✘ but still counts as passed**.
Look at the last line for the real result.

## Not automated

[OBS-10](observations.md#obs-10), simultaneous sign-ups, only fails sometimes. A
test that fails at random would make the results harder to trust.
