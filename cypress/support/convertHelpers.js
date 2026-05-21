const {
  HTTP,
  CONVERT_ERRORS,
  CONVERT_BEHAVIOR_ISSUES,
} = require('./expectedHttpStatus');
const { assertRatesError } = require('./httpStatusAssert');

const DOC_CONVERT = {
  from: 'GBP',
  to: 'JPY',
  amount: 25,
};

const DOC_HISTORICAL_DATE = '2024-10-09';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function toNumber(value) {
  return typeof value === 'number' ? value : Number(value);
}

function assertConvertSuccess({ response, success, data }, expected = {}) {
  expect(response.status, 'success response').to.eq(HTTP.OK);
  expect(success).to.be.true;
  expect(data).to.be.an('object');
  expect(data.success).to.be.true;
  expect(data.query).to.deep.include({
    from: expected.from,
    to: expected.to,
  });
  expect(toNumber(data.query.amount)).to.eq(expected.amount);
  expect(data.info).to.be.an('object');
  expect(data.info.rate).to.be.a('number').and.be.greaterThan(0);
  expect(data.info.timestamp).to.be.a('number').and.be.greaterThan(0);
  expect(data.result).to.be.a('number');
  expect(data.date).to.match(DATE_REGEX);

  if (expected.historical !== undefined) {
    expect(data.historical ?? false).to.eq(expected.historical);
    if (expected.historical === true) {
      expect(data.date).to.eq(expected.date);
    }
  }

  if (expected.resultGreaterThanZero !== false) {
    expect(data.result).to.be.greaterThan(0);
    const amount = toNumber(data.query.amount);
    expect(data.result).to.be.closeTo(
      amount * data.info.rate,
      Math.max(amount * data.info.rate * 0.001, 0.0001),
    );
  }
}

function assertConvertError(result, errorType) {
  assertRatesError(result, errorType, CONVERT_ERRORS);
}

function assertConvertBehaviorIssue(result, issueKey) {
  const issue = CONVERT_BEHAVIOR_ISSUES.find((i) => i.errorType === issueKey);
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
  DOC_CONVERT,
  DOC_HISTORICAL_DATE,
  DATE_REGEX,
  assertConvertSuccess,
  assertConvertError,
  assertConvertBehaviorIssue,
};
