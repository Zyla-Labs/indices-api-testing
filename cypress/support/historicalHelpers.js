const { HTTP, HISTORICAL_ERRORS } = require('./expectedHttpStatus');
const { assertRatesError } = require('./httpStatusAssert');
const { parseSymbolsList } = require('./latestHelpers');

/** Fecha del ejemplo de documentación (disponible desde Oct 2024). */
const DOC_HISTORICAL_DATE = '2024-10-09';

const DOC_EXAMPLE_SYMBOLS = 'NYA';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Formato YYYY-MM-DD en hora local.
 * @param {Date} date
 * @returns {string}
 */
function formatDateISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Día hábil anterior: lun → vie, sáb/dom → vie, resto → ayer.
 * @param {Date} [from=new Date()]
 * @returns {string}
 */
function getPreviousBusinessDay(from = new Date()) {
  const date = new Date(from);
  date.setHours(12, 0, 0, 0);

  const dow = date.getDay();
  let daysBack = 1;

  if (dow === 0) daysBack = 2;
  else if (dow === 1) daysBack = 3;
  else if (dow === 6) daysBack = 1;

  date.setDate(date.getDate() - daysBack);
  return formatDateISO(date);
}
function assertHistoricalSuccess(
  { response, success, data },
  {
    date,
    symbols,
    base = 'USD',
    requireAllSymbolRates = true,
    limitCheckOnly = false,
  } = {},
) {
  expect(response.status, 'success response').to.eq(HTTP.OK);
  expect(success).to.be.true;
  expect(data).to.be.an('object');
  expect(data.success).to.be.true;
  expect(data.historical).to.be.true;
  expect(data.date).to.match(DATE_REGEX);

  if (date) {
    expect(data.date).to.eq(date);
  }

  if (base) {
    expect(data.base).to.eq(base);
  }

  expect(data.rates).to.be.an('object').and.not.to.be.empty;

  if (limitCheckOnly) return;

  if (symbols) {
    const codes = parseSymbolsList(symbols);

    if (requireAllSymbolRates) {
      codes.forEach((code) => {
        expect(data.rates, `rate for ${code}`).to.have.property(code);
        expect(data.rates[code]).to.be.a('number');
      });
    } else {
      const returned = codes.filter((code) => code in data.rates);
      expect(
        returned.length,
        'at least one requested symbol must return a rate',
      ).to.be.greaterThan(0);
      returned.forEach((code) => {
        expect(data.rates[code]).to.be.a('number');
      });
    }
  }
}

function assertHistoricalError(result, errorType) {
  assertRatesError(result, errorType, HISTORICAL_ERRORS);
}

module.exports = {
  DOC_HISTORICAL_DATE,
  DOC_EXAMPLE_SYMBOLS,
  DATE_REGEX,
  formatDateISO,
  getPreviousBusinessDay,
  assertHistoricalSuccess,
  assertHistoricalError,
};