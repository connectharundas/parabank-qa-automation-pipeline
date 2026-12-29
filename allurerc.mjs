import { defineConfig } from 'allure';

// How many runs the trend charts show. With one run a day, 30 runs is about a month.
const runs = 30;

export default defineConfig({
  // Jenkins gives every build a number. It names the run in the charts.
  name: process.env.BUILD_NUMBER ? `Build ${process.env.BUILD_NUMBER}` : 'ParaBank tests',
  output: 'allure-report',

  // One line is added here for each run. The trends are drawn from this file.
  historyPath: 'allure-history/history.jsonl',
  historyLimit: 90,

  categories: [
    {
      // Allure counts an expected failure as passed. A passed test with an error message
      // is one of those, so this group keeps them visible. See docs/observations.md.
      name: 'Known ParaBank differences (expected failures)',
      matchers: [({ status, message }) => status === 'passed' && Boolean(message)],
    },
  ],

  plugins: {
    awesome: {
      options: {
        reportName: 'ParaBank tests',
        groupBy: ['parentSuite', 'subSuite'],
        charts: [
          { type: 'currentStatus', title: 'This run' },
          { type: 'statusDynamics', title: 'Results of the last runs', limit: runs },
          { type: 'categoriesTrend', title: 'Known differences and failures', limit: runs },
          { type: 'durationTrend', title: 'Run time', limit: runs },
          { type: 'statusTransitions', title: 'Tests that broke or were fixed', limit: runs },
          { type: 'stabilityDistribution', title: 'Stability by area', groupBy: 'label-name:subSuite', limit: runs },
          { type: 'durations', title: 'How long tests take', groupBy: 'none' },
        ],
      },
    },
  },
});
