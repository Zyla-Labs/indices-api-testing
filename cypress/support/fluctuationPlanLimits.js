const { PLAN_LIMITS } = require('./planLimits');
const {
  getFluctuationEndDate,
  buildFluctuationRange,
  assertFluctuationSuccess,
  assertFluctuationError,
  assertFluctuationBehaviorIssue,
  buildRangeOverLimit,
} = require('./fluctuationHelpers');

function registerFluctuationPlanLimitTests(planId) {
  const plan = PLAN_LIMITS[planId];
  const maxDays = plan.endpoints.fluctuation.maxPerRequest;
  const endDate = getFluctuationEndDate();

  describe(`GET /fluctuation — ${plan.displayName} (max ${maxDays} days)`, () => {
    it(`accepts a range of exactly ${maxDays} days`, () => {
      const range = buildFluctuationRange(maxDays, endDate);

      cy.getFluctuation(plan.apiKey, {
        symbols: 'NYA',
        ...range,
      }).then((result) => {
        assertFluctuationSuccess(result, {
          ...range,
          limitCheckOnly: true,
        });
      });
    });

    it(`rejects a range of ${maxDays + 1} days`, () => {
      const range = buildRangeOverLimit(maxDays, endDate);

      cy.getFluctuation(plan.apiKey, {
        symbols: 'NYA',
        ...range,
      }).then((result) => {
        if (result.success) {
          assertFluctuationBehaviorIssue(result, 'timeframe_over_plan_limit');
        } else {
          assertFluctuationError(result, 'timeframe_too_long');
        }
      });
    });
  });
}

module.exports = {
  registerFluctuationPlanLimitTests,
};
