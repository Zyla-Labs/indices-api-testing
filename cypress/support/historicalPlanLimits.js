const { PLAN_LIMITS } = require('./planLimits');
const { getSymbolsParam } = require('./activeSymbols');
const {
  DOC_HISTORICAL_DATE,
  assertHistoricalSuccess,
  assertHistoricalError,
} = require('./historicalHelpers');

function registerHistoricalPlanLimitTests(planId) {
  const plan = PLAN_LIMITS[planId];
  const max = plan.endpoints.historical.maxPerRequest;

  describe(`GET /{date} — ${plan.displayName} (max ${max} symbols)`, () => {
    it(`accepts exactly ${max} symbols per request`, () => {
      cy.getHistorical(plan.apiKey, DOC_HISTORICAL_DATE, {
        symbols: getSymbolsParam(max),
      }).then((result) => {
        assertHistoricalSuccess(result, {
          date: DOC_HISTORICAL_DATE,
          limitCheckOnly: true,
        });
      });
    });

    it(`rejects ${max + 1} symbols per request`, () => {
      cy.getHistorical(plan.apiKey, DOC_HISTORICAL_DATE, {
        symbols: getSymbolsParam(max + 1),
      }).then((result) => {
        assertHistoricalError(result, 'max_symbols_exceeded');
      });
    });
  });
}

module.exports = {
  registerHistoricalPlanLimitTests,
};
