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
| 1 | Test strategy and manual test cases | In review |
| 2 | Playwright UI and API tests in TypeScript | In review |
| 3 | Docker Compose for the app and the test runner | Not started |
| 4 | Jenkins pipeline with a published test report | Not started |
| 5 | Cloud VM plan, only after everything works locally | Not started |

## Documents

- [Test strategy](docs/test-strategy.md): what is tested, why, and how
- [Manual test cases](docs/test-cases.md): positive, negative and boundary cases
- [Observations](docs/observations.md): surprising behaviour, with steps to reproduce
- [Automation guide](docs/automation-guide.md): how the tests are organised and why

## Run ParaBank locally

You need Docker. ParaBank will be available on your own computer only.

```sh
docker run -d --name parabank -p 127.0.0.1:8080:8080 parasoft/parabank:latest
```

Wait about 10 seconds, then open <http://localhost:8080/parabank/index.htm>.
The first visit sets up the demo database, so always start from that page.

To remove the container and all its data:

```sh
docker rm -f parabank
```

The image name and port come from Parasoft's
[Docker Hub page](https://hub.docker.com/r/parasoft/parabank). That page also
lists ports 61616 (messaging) and 9001 (database), which this project does not need.

## Run the tests

You need ParaBank running as shown above, and [Node.js](https://nodejs.org) 22.

```sh
npm ci                            # install the exact package versions
npx playwright install chromium   # download the test browser, first time only
npm test                          # run everything
npm run report                    # open the HTML report
```

`npm run test:api` and `npm run test:ui` run one group. `npm run typecheck`
checks the TypeScript without running anything.

If ParaBank runs at another address, set `BASE_URL`:

```sh
BASE_URL=http://localhost:9090/parabank/ npm test
```

## Latest results

Run on 29 December 2026 against ParaBank in Docker, using Chromium:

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
