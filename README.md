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
| 2 | Playwright UI and API tests in TypeScript | Not started |
| 3 | Docker Compose for the app and the test runner | Not started |
| 4 | Jenkins pipeline with a published test report | Not started |
| 5 | Cloud VM plan, only after everything works locally | Not started |

## Stage 1 documents

- [Test strategy](docs/test-strategy.md): what is tested, why, and how
- [Manual test cases](docs/test-cases.md): positive, negative and boundary cases
- [Observations](docs/observations.md): surprising behaviour, with steps to reproduce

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
