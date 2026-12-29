# Allure guide

[Allure Report](https://allurereport.org) turns the results of many test runs into
charts. Use it to answer "is quality getting better or worse?". To find out why one
test failed, the Playwright report is still the better place, because it holds the
screenshot and the trace.

## Open the report

1. Open Jenkins at <http://localhost:8090> and click **parabank-tests**.
2. Click **Allure report** in the menu on the left.
3. Click **Report** at the top left and choose **Graphs**.

Each build also keeps its own copy, on the page of that build.

## What the charts show

| Chart | Question it answers |
| --- | --- |
| This run | How many tests passed this time? |
| Results of the last runs | Are more tests failing than before? |
| Known differences and failures | How many expected failures and real failures were there? |
| Run time | Are the tests getting slower? |
| Tests that broke or were fixed | In which run did something change? |
| Stability by area | Which area has tests that keep changing between pass and fail? |
| How long tests take | Are most tests fast, with only a few slow ones? |

The charts over time show the last 30 runs. **Stability by area** stays empty until
there are enough runs to judge.

## 100% passed does not mean ParaBank has no problems

Allure counts an [expected failure](automation-guide.md#expected-failures) as passed,
as Playwright does. On its own, "55 passed" would hide the 17 checks where ParaBank
differs from the rules we assumed.

So the report puts them in their own group. On the report's first page, click the
**Categories** tab to see **Known ParaBank differences (expected failures)**. The third
chart counts the same group in each run.

## One month of results

Jenkins runs the tests once a day, between 18:00 and 19:00 India time, and after new
commits. One run a day fills the charts in about a month.

- The daily run starts to work after the first build that contains it.
- Jenkins can only run while your computer is awake and Docker Desktop is open. A
  missed day is skipped, and nothing is filled in later. Click **Build Now** if you
  want a run for that day.
- The charts count runs, not days. Extra builds on one day also take a place.
- Only real runs are shown. A build that was stopped halfway is left out.

To change the time, edit `cron` in the [`Jenkinsfile`](../Jenkinsfile).

## How it works

1. Playwright writes the results to `allure-results`.
2. `jenkins/allure-report.sh` copies them into a new container of the test image,
   together with the history of earlier runs.
3. Allure builds the report and adds one line for this run to the history file.
4. Jenkins publishes the report and keeps the history file for the next build.

The settings are in `allurerc.mjs`.

**The history is in Jenkins' own storage**, in `allure-history`. It survives a restart
of Jenkins. `docker compose down --volumes` deletes it, together with all builds.

**Allure is installed in the test image.** Jenkins needs no extra plugin, and everyone
gets the same version from `package-lock.json`.

**A report problem does not look like a test failure.** If Allure cannot build the
report, the build turns yellow (unstable) and not red.

**Google Analytics is removed.** Allure adds it to every report page and has no setting
to switch it off, so the script deletes that line.
