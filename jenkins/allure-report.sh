#!/bin/sh
# Turns the test results into an Allure report with trends. The Jenkinsfile runs this.
set -eu

# This folder is in Jenkins' own storage, so cleaning the workspace never deletes the history.
history="$JENKINS_HOME/allure-history/$JOB_NAME"
mkdir -p "$history"

# Allure is already installed in the test image, so Jenkins needs nothing extra.
container=$(docker create --user root --env BUILD_NUMBER parabank-qa-tests \
  npx allure generate --clean allure-results)
trap 'docker rm --force "$container" >/dev/null' EXIT

# Copy in the new results and the history of earlier runs, then build the report.
docker cp allure-results "$container:/app/"
docker cp "$history" "$container:/app/allure-history"
docker start --attach "$container"

# Copy out the report and the history, which now includes this run.
docker cp "$container:/app/allure-report" .
docker cp "$container:/app/allure-history/history.jsonl" "$history/history.new"
mv "$history/history.new" "$history/history.jsonl"

# Allure adds Google Analytics to its report page. Remove it, to keep the report private.
sed -i '/googletagmanager\.com/d' allure-report/index.html
