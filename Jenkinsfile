// Runs the Playwright tests against a fresh ParaBank and publishes the report.
pipeline {
    agent any

    options {
        // The Checkout stage below does this, so it is visible as its own step.
        skipDefaultCheckout()
        disableConcurrentBuilds()
        timeout(time: 30, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '20'))
        timestamps()
    }

    triggers {
        // Look for new commits about every 15 minutes. GitHub cannot call a private Jenkins.
        pollSCM('H/15 * * * *')
    }

    stages {
        stage('Checkout') {
            steps {
                // Start clean, so an old report can never be mistaken for a new one.
                deleteDir()
                checkout scm
            }
        }

        stage('Build test image') {
            steps {
                sh 'docker compose build tests'
            }
        }

        stage('Start ParaBank') {
            steps {
                // Remove anything an interrupted build left behind, then wait until the app is healthy.
                sh 'docker compose down --volumes --remove-orphans'
                sh 'docker compose up --detach --wait parabank'
            }
        }

        stage('Run tests') {
            steps {
                sh 'docker compose up --no-log-prefix --attach tests --exit-code-from tests tests'
            }
        }
    }

    post {
        always {
            // "|| true": if the tests never started, there is no report to copy.
            sh 'docker compose cp tests:/app/playwright-report . || true'
            sh 'docker compose cp tests:/app/test-results . || true'
            junit testResults: 'test-results/junit.xml', allowEmptyResults: true
            publishHTML(target: [
                reportName: 'Playwright report',
                reportDir: 'playwright-report',
                reportFiles: 'index.html',
                keepAll: true,
                alwaysLinkToLastBuild: true,
                allowMissing: true
            ])
        }
        failure {
            sh 'docker compose logs --no-color --tail 200 parabank || true'
        }
        cleanup {
            sh 'docker compose down --volumes --remove-orphans'
        }
    }
}
