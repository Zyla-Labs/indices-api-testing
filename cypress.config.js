const { defineConfig } = require('cypress');
const {
  readCypressEnvFile,
  extractPlanApiKeys,
  assertPlanApiKeysConfigured,
} = require('./cypress/support/loadPlanApiKeys');

const cypressEnv = readCypressEnvFile();
assertPlanApiKeysConfigured(extractPlanApiKeys(cypressEnv));

module.exports = defineConfig({
  env: {
    RATE_LIMIT_ENABLED: true,
    RATE_LIMIT_REQUESTS_PER_MINUTE: 240,
    RATE_LIMIT_BUFFER: 1.05,
    ...cypressEnv,
  },
  e2e: {
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    video: false,
    screenshotOnRunFailure: true,
    defaultCommandTimeout: 30000,
    requestTimeout: 60000,
    responseTimeout: 60000,
  },
});
