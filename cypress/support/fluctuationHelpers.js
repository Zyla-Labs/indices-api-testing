const {
  HTTP,
  FLUCTUATION_ERRORS,
  FLUCTUATION_BEHAVIOR_ISSUES,
} = require('./expectedHttpStatus');
const { assertRatesError } = require('./httpStatusAssert');
const {
  getTimeseriesEndDate,
  buildTimeseriesRange,
  buildRangeOverLimit,
} = require('./timeseriesHelpers');

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const DOC_FLUCTUATION = {
  start_date: '2024-10-04',
  end_date: '2024-10-08',
  symbols: 'NYA',
  base: 'USD',
};

const DOC_FLUCTUATION_EUR_BASE = {
  start_date: '2024-10-04',
  end_date: '2024-10-08',
  symbols: 'NYA',
  base: 'EUR',
};

const FLUCTUATION_RATE_KEYS = ['start_rate', 'end_rate', 'change', 'change_pct'];

function assertFluctuationRateShape(rate, symbol) {
  expect(rate, `rates.${symbol}`).to.include.keys(...FLUCTUATION_RATE_KEYS);
  expect(rate.start_rate).to.be.a('number');
  expect(rate.end_rate).to.be.a('number');
  expect(rate.change).to.be.a('number');
  expect(rate.change_pct).to.be.a('number');
}

function assertFluctuationSuccess(
  { response, success, data },
  { start_date, end_date, symbols, base = 'USD', limitCheckOnly = false } = {},
) {
  expect(response.status, 'success response').to.eq(HTTP.OK);
  expect(success).to.be.true;
  expect(data).to.be.an('object');
  expect(data.success).to.be.true;
  expect(data.fluctuation).to.be.true;
  expect(data.start_date).to.match(DATE_REGEX);
  expect(data.end_date).to.match(DATE_REGEX);
  expect(data.rates).to.be.an('object').and.not.to.be.empty;

  if (start_date) expect(data.start_date).to.eq(start_date);
  if (end_date) expect(data.end_date).to.eq(end_date);
  if (base) expect(data.base).to.eq(base);

  if (limitCheckOnly) return;

  if (symbols) {
    expect(data.rates, `rates.${symbols}`).to.have.property(symbols);
    assertFluctuationRateShape(data.rates[symbols], symbols);
  }
}

function assertFluctuationError(result, errorType) {
  assertRatesError(result, errorType, FLUCTUATION_ERRORS);
}

function assertFluctuationBehaviorIssue(result, issueKey) {
  const issue = FLUCTUATION_BEHAVIOR_ISSUES.find((i) => i.errorType === issueKey);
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
  DOC_FLUCTUATION,
  DOC_FLUCTUATION_EUR_BASE,
  DATE_REGEX,
  FLUCTUATION_RATE_KEYS,
  getFluctuationEndDate: getTimeseriesEndDate,
  buildFluctuationRange: buildTimeseriesRange,
  buildRangeOverLimit,
  assertFluctuationRateShape,
  assertFluctuationSuccess,
  assertFluctuationError,
  assertFluctuationBehaviorIssue,
};
