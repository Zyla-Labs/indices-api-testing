const { HTTP, RATES_ERRORS } = require('./expectedHttpStatus');
const { assertRatesError } = require('./httpStatusAssert');

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const DOC_EXAMPLE_SYMBOLS = 'NYA,EGX-30,GSPC';

function parseSymbolsList(symbols) {
  return symbols.split(',').map((s) => s.trim()).filter(Boolean);
}

function assertLatestSuccess({ response, success, data }, expected = {}) {
  expect(response.status, 'success response').to.eq(HTTP.OK);
  expect(success).to.be.true;
  expect(data).to.be.an('object');
  expect(data.success).to.be.true;
  expect(data.timestamp).to.be.a('number').and.be.greaterThan(0);
  expect(data.date).to.match(DATE_REGEX);
  expect(data.rates).to.be.an('object').and.not.to.be.empty;

  if (expected.base) {
    expect(data.base).to.eq(expected.base);
  }

  if (expected.limitCheckOnly) return;

  if (expected.symbols) {
    const codes = parseSymbolsList(expected.symbols);
    codes.forEach((code) => {
      expect(data.rates, `rate for ${code}`).to.have.property(code);
      expect(data.rates[code]).to.be.a('number');
    });
  }
}

function assertLatestError(result, errorType) {
  assertRatesError(result, errorType, RATES_ERRORS);
}

module.exports = {
  DOC_EXAMPLE_SYMBOLS,
  DATE_REGEX,
  parseSymbolsList,
  assertLatestSuccess,
  assertLatestError,
};
