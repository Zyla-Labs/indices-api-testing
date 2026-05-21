const {
  HTTP,
  OHLC_ERRORS,
  OHLC_BEHAVIOR_ISSUES,
} = require('./expectedHttpStatus');
const { assertRatesError } = require('./httpStatusAssert');

const DOC_OHLC_DATE = '2024-10-09';

const DOC_OHLC = {
  date: DOC_OHLC_DATE,
  base: 'USD',
  symbols: 'NYA',
};

const OHLC_RATE_KEYS = ['open', 'high', 'low', 'close'];

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function assertOhlcRateShape(rates) {
  expect(rates, 'rates').to.include.keys(...OHLC_RATE_KEYS);
  OHLC_RATE_KEYS.forEach((key) => {
    expect(rates[key], `rates.${key}`).to.be.a('number');
  });
}

function assertOhlcSuccess(
  { response, success, data },
  { date, base, symbols } = {},
) {
  expect(response.status, 'success response').to.eq(HTTP.OK);
  expect(success).to.be.true;
  expect(data).to.be.an('object');
  expect(data.success).to.be.true;
  expect(data.timestamp).to.be.a('number').and.be.greaterThan(0);
  expect(data.date).to.match(DATE_REGEX);
  expect(data.base).to.be.a('string').and.not.to.be.empty;
  expect(data.symbol).to.be.a('string').and.not.to.be.empty;
  assertOhlcRateShape(data.rates);

  if (date) expect(data.date).to.eq(date);
  if (base) expect(data.base).to.eq(base);
  if (symbols) expect(data.symbol).to.eq(symbols);
}

function assertOhlcError(result, errorType) {
  assertRatesError(result, errorType, OHLC_ERRORS);
}

function assertOhlcBehaviorIssue(result, issueKey) {
  const issue = OHLC_BEHAVIOR_ISSUES.find((i) => i.errorType === issueKey);
  const msg = [
    `behavior: ${issueKey}`,
    `HTTP esperado: ${issue.expected}`,
    `HTTP actual de la API: ${issue.current}`,
    issue.note,
  ].join(' | ');

  expect(issue, `unknown behavior issue: ${issueKey}`).to.exist;
  expect(result.response.status, msg).to.eq(issue.expected);
}

module.exports = {
  DOC_OHLC_DATE,
  DOC_OHLC,
  OHLC_RATE_KEYS,
  DATE_REGEX,
  assertOhlcRateShape,
  assertOhlcSuccess,
  assertOhlcError,
  assertOhlcBehaviorIssue,
};
