const { assertRatesError } = require('./httpStatusAssert');
const { SYMBOLS_ERRORS } = require('./expectedHttpStatus');

function assertSymbolsError(result, errorType) {
  assertRatesError(result, errorType, SYMBOLS_ERRORS);
}

module.exports = {
  assertSymbolsError,
  SYMBOLS_ERRORS,
};
