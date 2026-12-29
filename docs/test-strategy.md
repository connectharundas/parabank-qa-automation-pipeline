# Test strategy

## Goal

Give fast, trustworthy feedback on the actions a bank customer relies on most:
getting in, seeing the right balance, and moving money correctly.

## What we are testing

ParaBank running in Docker, image `parasoft/parabank:latest`, explored on
28 December 2026 with this exact build:

`sha256:040054fe3fb1505020b8ab14313b9bd9032c24ada6eb1e3b096dc1288fe3b081`

`latest` can change at any time, so `compose.yaml` pins this build. A test failure
then points to a real change and not to a silently updated app.

## Flows confirmed in the app

| Flow | Page | REST API | Priority | Why |
| --- | --- | --- | --- | --- |
| Create a customer | Yes | No | High | Every other flow depends on it |
| Log in and log out | Yes | Login only | High | Protects customer data |
| Accounts overview | Yes | Yes | High | A wrong balance destroys trust |
| Transfer funds | Yes | Yes | High | Moves money |
| Bill payment | Yes | Yes | High | Moves money |
| Transaction history and search | Yes | Yes | High | Evidence of what happened |
| Open a new account | Yes | Yes | Medium | Also moves the opening deposit |

Out of scope for now: loans, profile updates, the admin page, stock positions,
the SOAP services, the contact form, and load testing.

## Approach

- **UI tests** cover what a customer sees: one main path per flow, plus the
  form messages.
- **API tests** cover balance arithmetic and many input values. They are faster
  and less fragile than repeating the same checks through a browser.
- **Manual exploration** comes first, so that automated checks are based on
  behaviour we have actually seen.

For money movements, a success message is not enough. The checks also compare
the balances before and after, and look for the matching transaction.

## Test data

- Every test creates its own fictional customer. Tests never share accounts.
- Names, addresses and numbers are obviously fake, such as `Testa Sample`,
  `Faketown`, `555-0100` and `000-00-0000`.
- With this build's default settings, a new customer has one checking account
  holding $515.50, and opening another account moves $100.00 into it.

## Running tests in parallel

ParaBank does not always cope with simultaneous sign-ups. In a trial of 40
sign-ups per setting, all succeeded with 1 and 2 at a time, and 3 failed with 4
at a time. The automated suite should therefore start with **one worker**.
This is a small sample, so 2 workers is not proven safe.

## How we judge results

ParaBank has no published requirements that we can test against. Expected
results in the test cases are therefore **our own assumptions** about sensible
banking behaviour. Where the app differs, we record it as an observation with
steps to reproduce. We do not call it a confirmed defect.

In the automated suite, these cases will be marked as **expected failures**
(Playwright's `test.fail()`). Each test checks the rule we assumed and names its
observation. The run stays green while the app differs from the rule, and turns
red if the app starts following it, which tells us to update the test and the
observation.

## Risks

| Risk | Response |
| --- | --- |
| The app image changes | The build is pinned in `compose.yaml` |
| Data left by one test affects another | One new customer per test |
| Simultaneous writes fail | Start with one worker |
| The app is up but its database is not set up | Load the home page first, then wait for the login form |
| Jenkins also uses port 8080 by default | Jenkins uses port 8090 and its own Docker engine |

## The test plan is done when

- The main flows are confirmed in a locally run app.
- Each has positive, negative and boundary cases, where they apply.
- Surprising behaviour is written down with steps to reproduce.
