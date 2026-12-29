# Docker guide

Docker runs a program in a **container**: a sealed box that already holds
everything the program needs. Docker Compose starts several containers together
from one file, `compose.yaml`.

## What runs

```
 Your computer
 ├─ your browser ── http://localhost:8080 ──┐
 │                                          │
 └─ Docker network                          ▼
      ┌─────────┐  http://parabank:8080  ┌──────────┐
      │  tests  │ ─────────────────────► │ parabank │
      └─────────┘                        └──────────┘
```

**Why two addresses?** Inside a container, `localhost` means that container
itself. The test container therefore uses the service name, `parabank`, which
Docker turns into the right address. Your own browser is outside Docker, so it uses
`localhost`.

## Before you start

Install [Docker Desktop](https://docs.docker.com/desktop/) and open it, then check
that both commands print a version:

```sh
docker version
docker compose version
```

If you started ParaBank earlier with `docker run`, remove it first with
`docker rm -f parabank`. Both would use port 8080.

The two images take about 4 GB of disk space, mostly for the browsers. The first run
downloads them, and later runs reuse them.

## Run everything

From the project folder:

```sh
docker compose up --build --attach tests --exit-code-from tests
```

This builds the test container, starts ParaBank, waits until it answers, runs the
tests, and stops both. The last lines should include `55 passed`.

Then copy the report out of the container, and open `playwright-report/index.html`:

```sh
docker compose cp tests:/app/playwright-report .
```

## Clean up

```sh
docker compose down
```

This removes the containers, their network and all ParaBank data. To also remove
the downloaded images and free the disk space, use `docker compose down --rmi all`.

## Only start the app

Useful for exploring by hand, or while writing tests:

```sh
docker compose up -d --wait parabank
```

Open <http://localhost:8080/parabank/index.htm>. With the app running, you can run
some of the tests in a container:

```sh
docker compose run --build --rm tests npx playwright test -g "TRF-01"
```

or use `npm test` if you have Node.js installed.

## Design choices

- **ParaBank is pinned to one exact build** by its `sha256` code. If a test starts
  failing, we know the app did not change by itself.
- **A health check decides when ParaBank is ready.** The tests start only after it
  answers, with no guessed waiting time.
- **The app is only open to your own computer** (`127.0.0.1`). ParaBank's API does
  not check who is calling, so it should not be open to a network.
- **The report is copied out, not shared as a folder.** This avoids file permission
  problems, and it also works in Jenkins.
- **The tests do not run as the administrator user** inside the container.

## If something goes wrong

| You see | Try this |
| --- | --- |
| `Cannot connect to the Docker daemon` | Open Docker Desktop and wait until it is running |
| `port is already allocated` or `address already in use` | An older ParaBank may still be running: `docker rm -f parabank`. Otherwise use another port: `PARABANK_PORT=8085 docker compose up ...`, then open `localhost:8085` |
| `parabank` is `unhealthy` | Read its log: `docker compose logs parabank` |
| `ParaBank is not ready at ...` | Check that `BASE_URL` in `compose.yaml` uses `parabank`, not `localhost` |
| Your test changes have no effect | Add `--build`, so the test container is rebuilt |
| `Executable doesn't exist` for the browser | The versions in `Dockerfile` and `package.json` must match |
