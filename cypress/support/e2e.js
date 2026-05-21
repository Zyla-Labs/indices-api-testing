const { registerApiCommands } = require('./apiCommands');
const { registerAssertApiResultCommand } = require('./assertApiResult');
const { registerRateLimitCommand } = require('./rateLimit');
const { appendRequestUrl } = require('./requestUrl');

registerRateLimitCommand();
registerApiCommands();
registerAssertApiResultCommand();

Cypress.on('fail', (error) => {
  error.message = appendRequestUrl(error.message);
  throw error;
});
