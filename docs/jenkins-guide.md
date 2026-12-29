# Jenkins guide

Jenkins is a program that runs your tests for you and keeps the results. Here it
runs in Docker on your own computer.

## Start Jenkins

You need Docker Desktop open. The first start and the first build download several
gigabytes, so allow time and about 10 GB of free disk space.

**Step 1.** Open the `jenkins` folder:

```sh
cd jenkins
```

**Step 2.** Choose a password. Replace `choose-your-own` with your own:

```sh
echo "JENKINS_ADMIN_PASSWORD=choose-your-own" > .env
```

Git ignores the `.env` file, so your password is never uploaded.

**Step 3.** Start Jenkins and wait until the command finishes:

```sh
docker compose up -d --build --wait
```

**Step 4.** Open <http://localhost:8090>. Log in as `admin` with your password.

## Run the tests

1. Click **parabank-tests**.
2. Click **Build Now**.
3. Wait for a green tick (passed) or a red cross (failed) beside the build number.
4. Click **Playwright report** to see every test, or **Allure report** for charts over
   many runs. The [Allure guide](allure-guide.md) explains the charts.

After the first build, Jenkins also looks for new commits about every 15 minutes, and
runs the tests once a day between 18:00 and 19:00 India time. Both only work while
Jenkins is running.

## What the pipeline does

The steps are in the [`Jenkinsfile`](../Jenkinsfile):

| Stage | What happens |
| --- | --- |
| Checkout | Gets the latest code from GitHub |
| Build test image | Prepares the container that holds the tests |
| Start ParaBank | Starts a fresh ParaBank and waits until it is ready |
| Run tests | Runs every Playwright test |
| Afterwards, always | Saves the results and both reports, then removes the containers |

If a test fails, the build turns red and the report is still published.

## Stop Jenkins

Run these in the `jenkins` folder.

```sh
docker compose down             # stop, but keep the build history
docker compose down --volumes   # stop and delete everything
```

## If something goes wrong

| You see | Try this |
| --- | --- |
| `JENKINS_ADMIN_PASSWORD` is missing or not set | Do step 2 again, inside the `jenkins` folder |
| `port is already allocated` | Use another port: `JENKINS_PORT=8091 docker compose up -d --build --wait`, then open `localhost:8091` |
| Your password is refused | Run `docker compose up -d --wait --force-recreate` after changing `.env` |
| `Unable to find Jenkinsfile` | The branch has no `Jenkinsfile`. Jenkins uses `master` unless you set `PIPELINE_BRANCH` |
| The Playwright report is blank | Open Jenkins at `localhost`, not `127.0.0.1` |
| `no space left on device` | Free some disk space, or run `docker compose down --volumes` to start again |
| A red dot on the gear icon | Jenkins has suggestions, such as using a separate build machine. They are not errors, and the tests still run |
| The build is yellow (unstable) | The Allure report could not be built. The end of **Console Output** says why |
| There is no **Allure report** link | Jenkins is using an older branch. In the `jenkins` folder, run `git switch master`, `git pull` and `docker compose up -d --build --wait`, then **Build Now** |
| Anything else | Open the build, click **Console Output**, and read upwards from the end |

## Design choices

- **Jenkins has its own Docker**, in a second container, as the
  [Jenkins documentation](https://www.jenkins.io/doc/book/installing/docker/) suggests.
  Builds cannot touch your other containers, and port 8080 can be used twice. That
  container needs extra rights (`privileged`), so this setup is for your own
  computer only.
- **Settings are in a file**, `jenkins/jenkins.yaml`. Anyone can recreate the same
  Jenkins without clicking through setup pages.
- **The password is a Docker secret.** It is not in the repository, and it is not an
  environment variable, which builds could print by accident.
- **Only your computer can open Jenkins** (`127.0.0.1`), and it always asks for a login.
- **Versions are pinned** for Jenkins, Docker and the main plugins. Update them from
  time to time, because old versions stop getting security fixes.
- **Reports open from a second address**, `127.0.0.1`. Jenkins blocks scripts in
  reports on its main address, which would leave the Playwright report blank.
