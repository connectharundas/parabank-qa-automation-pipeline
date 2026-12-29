# ParaBank QA Automation Pipeline

An independent portfolio project showing how I test a realistic banking
application and run automated checks through a CI pipeline.

The application under test is [ParaBank](https://github.com/parasoft/parabank),
a public demo app made by Parasoft. This project is not affiliated with,
commissioned by, or endorsed by Parasoft. It uses fictional data only, and it
tests a private copy running in Docker, never Parasoft's hosted demo.

## Progress

| Stage | What it adds | Status |
| --- | --- | --- |
| 1 | Test strategy and manual test cases | Done |
| 2 | Playwright UI and API tests in TypeScript | Done |
| 3 | Docker Compose for the app and the test runner | Done |
| 4 | Jenkins pipeline with a published test report | In review |
| 5 | Cloud VM plan, only after everything works locally | Not started |

## Documents

- [Test strategy](docs/test-strategy.md): what is tested, why, and how
- [Manual test cases](docs/test-cases.md): positive, negative and boundary cases
- [Observations](docs/observations.md): surprising behaviour, with steps to reproduce
- [Automation guide](docs/automation-guide.md): how the tests are organised and why
- [Docker guide](docs/docker-guide.md): how the containers work, and troubleshooting
- [Jenkins guide](docs/jenkins-guide.md): how to run the pipeline, and troubleshooting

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
            Test results and HTML report, shown in Jenkins
```

## Run the app and tests

You only need [Docker](https://docs.docker.com/desktop/). From the project folder:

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
every test, publishes the results and the Playwright report, and cleans up. A failing
test turns the build red. The [Jenkins guide](docs/jenkins-guide.md) shows how to
run it on your own computer.

## Latest results

Run on 29 December 2026 with the app and the tests in Docker
containers, using Chromium:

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
