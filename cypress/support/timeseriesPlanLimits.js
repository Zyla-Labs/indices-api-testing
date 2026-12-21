const { PLAN_LIMITS } = require('./planLimits');
const {
  getTimeseriesEndDate,
  buildTimeseriesRange,
  assertTimeseriesSuccess,
  assertTimeseriesError,
  assertTimeseriesBehaviorIssue,
  buildRangeOverLimit,
} = require('./timeseriesHelpers');

function registerTimeseriesPlanLimitTests(planId) {
  const plan = PLAN_LIMITS[planId];
  const maxDays = plan.endpoints.timeSeries.maxPerRequest;
  const endDate = getTimeseriesEndDate();

  describe(`GET /timeseries — ${plan.displayName} (max ${maxDays} days)`, () => {
    it(`accepts a range of exactly ${maxDays} days`, () => {
      const range = buildTimeseriesRange(maxDays, endDate);

      cy.getTimeseries(plan.apiKey, {
        symbols: 'NYA',
        ...range,
      }).then((result) => {
        assertTimeseriesSuccess(result, {
          ...range,
          limitCheckOnly: true,
        });
      });
    });

    it(`rejects a range of ${maxDays + 1} days`, () => {
      const range = buildRangeOverLimit(maxDays, endDate);

      cy.getTimeseries(plan.apiKey, {
        symbols: 'NYA',
        ...range,
      }).then((result) => {
        if (result.success) {
          assertTimeseriesBehaviorIssue(result, 'timeframe_over_plan_limit');
        } else {
          assertTimeseriesError(result, 'timeframe_too_long');
        }
      });
    });
  });
}

module.exports = {
  registerTimeseriesPlanLimitTests,
};
