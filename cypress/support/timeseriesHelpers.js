const {
  HTTP,
  TIMESERIES_ERRORS,
  TIMESERIES_BEHAVIOR_ISSUES,
} = require('./expectedHttpStatus');
const { assertRatesError } = require('./httpStatusAssert');
const { formatDateISO } = require('./historicalHelpers');

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const DOC_TIMESERIES = {
  start_date: '2024-10-04',
  end_date: '2024-10-09',
  symbols: 'NYA',
};

/**
 * end_date recomendado: ayer (no usar la fecha actual).
 */
function getTimeseriesEndDate(from = new Date()) {
  const date = new Date(from);
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - 1);
  return formatDateISO(date);
}

/**
 * Rango inclusivo de N días terminando en endDate.
 * @param {number} dayCount
 * @param {string} endDate YYYY-MM-DD
 */
function buildTimeseriesRange(dayCount, endDate) {
  const end = new Date(`${endDate}T12:00:00`);
  const start = new Date(end);
  start.setDate(start.getDate() - (dayCount - 1));

  return {
    start_date: formatDateISO(start),
    end_date: endDate,
  };
}

/**
 * Rango que supera el tope del plan por un día. La API rechaza cuando
 * end_date - start_date > maxDays (diffInDays), así que el rango inclusivo
 * de maxDays + 1 días todavía se acepta: hacen falta maxDays + 2.
 * @param {number} maxDays
 * @param {string} endDate YYYY-MM-DD
 */
function buildRangeOverLimit(maxDays, endDate) {
  return buildTimeseriesRange(maxDays + 2, endDate);
}

function countDaysInRange(startDate, endDate) {
  const start = new Date(`${startDate}T12:00:00`);
  const end = new Date(`${endDate}T12:00:00`);
  return Math.round((end - start) / 86400000) + 1;
}

function assertTimeseriesSuccess(
  { response, success, data },
  { start_date, end_date, symbols, base = 'USD', limitCheckOnly = false } = {},
) {
  expect(response.status, 'success response').to.eq(HTTP.OK);
  expect(success).to.be.true;
  expect(data).to.be.an('object');
  expect(data.success).to.be.true;
  expect(data.timeseries).to.be.true;
  expect(data.start_date).to.match(DATE_REGEX);
  expect(data.end_date).to.match(DATE_REGEX);
  expect(data.rates).to.be.an('object').and.not.to.be.empty;

  if (start_date) expect(data.start_date).to.eq(start_date);
  if (end_date) expect(data.end_date).to.eq(end_date);
  if (base) expect(data.base).to.eq(base);

  if (limitCheckOnly) return;

  if (symbols) {
    Object.values(data.rates).forEach((dayRates, index) => {
      expect(dayRates, `rates for day index ${index}`).to.have.property(symbols);
      expect(dayRates[symbols]).to.be.a('number');
    });
  }

  if (start_date && end_date) {
    expect(Object.keys(data.rates).length).to.be.at.most(
      countDaysInRange(start_date, end_date),
    );
  }
}

function assertTimeseriesError(result, errorType) {
  assertRatesError(result, errorType, TIMESERIES_ERRORS);
}

function assertTimeseriesBehaviorIssue(result, issueKey) {
  const issue = TIMESERIES_BEHAVIOR_ISSUES.find((i) => i.errorType === issueKey);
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
  DOC_TIMESERIES,
  DATE_REGEX,
  getTimeseriesEndDate,
  buildTimeseriesRange,
  buildRangeOverLimit,
  countDaysInRange,
  assertTimeseriesSuccess,
  assertTimeseriesError,
  assertTimeseriesBehaviorIssue,
};
