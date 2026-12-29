# ParaBank QA Automation Pipeline

An independent portfolio project showing how I test a realistic banking
application and run automated checks through a CI pipeline.

The application under test is [ParaBank](https://github.com/parasoft/parabank),
a public demo app made by Parasoft. This project is not affiliated with,
commissioned by, or endorsed by Parasoft. It uses fictional data only, and it
tests a private copy running in Docker, never Parasoft's hosted demo.

**Built with:** Playwright, TypeScript, Docker Compose, Jenkins, Allure Report.

![Playwright report with all 55 tests listed as passed](docs/images/playwright-report.png)

## What I tested and why

I put the actions a bank customer relies on most first: getting in, seeing the
right balance, and moving money correctly.

| Area | Tests | Why it matters |
| --- | --- | --- |
| Create a customer | 10 | Every other action depends on it |
| Log in and log out | 8 | Protects customer data |
| Balances and new accounts | 3 | A wrong balance destroys trust |
| Transfer funds | 11 | Moves money |
| Bill payment | 8 | Moves money |
| Transaction history and search | 10 | Shows what really happened |
| Customers and accounts through the API | 5 | Other systems rely on it |

The cases include normal use, invalid entries and exact limits, such as one cent
more than the balance. For money movements, the tests check the balances and not
just the success message.

While exploring, I recorded ten [surprising behaviours](docs/observations.md) with
steps to reproduce them. For example, a transfer can take an account below zero, and
a transfer of less than one cent stops the customer's accounts from loading.
ParaBank is a demo app without published requirements, so I do not call these
confirmed defects.

## Documents

- [Test strategy](docs/test-strategy.md): what is tested, why, and how
- [Manual test cases](docs/test-cases.md): positive, negative and boundary cases
- [Observations](docs/observations.md): surprising behaviour, with steps to reproduce
- [Automation guide](docs/automation-guide.md): how the tests are organised and why
- [Docker guide](docs/docker-guide.md): how the containers work, and troubleshooting
- [Jenkins guide](docs/jenkins-guide.md): how to run the pipeline, and troubleshooting
- [Allure guide](docs/allure-guide.md): the charts, and how results are kept over time

## Architecture

```
 GitHub ──► Jenkins (in Docker, on your computer)
               │  runs the Jenkinsfile
               ▼
            Docker Compose
               ├─ parabank   the app under test
               └─ tests      Playwright, calls http://parabank:8080
                     │
                     ▼
            Test results, Playwright report and Allure trends, shown in Jenkins
```

## Run the app and tests

You only need [Docker](https://docs.docker.com/desktop/) and Git.

```sh
git clone https://github.com/connectharundas/parabank-qa-automation-pipeline.git
cd parabank-qa-automation-pipeline
```

Then, in the project folder:

```sh
docker compose up --build --attach tests --exit-code-from tests   # run everything
docker compose cp tests:/app/playwright-report .                  # copy the report out
docker compose down                                               # clean up
```

Then open `playwright-report/index.html`. The [Docker guide](docs/docker-guide.md)
explains each step and lists common problems.

To explore ParaBank by hand, start only the app and open
<http://localhost:8080/parabank/index.htm>:

```sh
docker compose up -d --wait parabank
```

Always start from that page, because the first visit sets up the demo database.

The image name and port come from Parasoft's
[Docker Hub page](https://hub.docker.com/r/parasoft/parabank).

## Run the tests without a test container

This is handy while writing tests. Start the app as above, and install
[Node.js](https://nodejs.org) 22 or 24.

```sh
npm ci                            # install the exact package versions
npx playwright install chromium   # download the test browser, first time only
npm test                          # run everything
npm run report                    # open the HTML report
```

`npm run test:api` and `npm run test:ui` run one group. `npm run typecheck`
checks the TypeScript without running anything.

If ParaBank uses another address, set `BASE_URL`:

```sh
BASE_URL=http://localhost:8085/parabank/ npm test
```

## The CI pipeline

For each build, Jenkins gets the code from GitHub, starts a fresh ParaBank, runs
every test, publishes the results and two reports, and cleans up. A failing test turns
the build red. It also runs once a day, while Jenkins is running.

- The **Playwright report** shows why a test failed, with a screenshot and a trace.
- The **Allure report** shows trends over the last 30 runs: results, run time and
  stability. The [Allure guide](docs/allure-guide.md) explains the charts.

The [Jenkins guide](docs/jenkins-guide.md) shows how to run it on your own computer.

## Latest results

Run on 29 December 2026 with the app and the tests in Docker
containers, using Chromium. The same tests also passed in Jenkins on a Mac:

| Result | Tests |
| --- | --- |
| Passed | 38 |
| Expected failures: the app differs from a rule we assumed | 17 |
| Unexpected failures | 0 |
| **Total** | **55** |

Playwright reports this as "55 passed" and shows a ✘ beside the expected
failures. The [automation guide](docs/automation-guide.md#expected-failures) explains why.

## Known limitations

- The expected banking rules are our own assumptions, because ParaBank publishes none.
- Tests run in Chromium only, one at a time.
- Loans, profile updates, the admin page and the SOAP services are not covered.
- Simultaneous sign-ups sometimes fail in ParaBank, so this is recorded but not automated.
- Jenkins runs on one computer and is not shared with a team. The project has not been
  deployed to the cloud.
