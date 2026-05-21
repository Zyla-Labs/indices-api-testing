const { PLAN_LIMITS } = require('./planLimits');
const { getSymbolsParam } = require('./activeSymbols');
const { assertLatestSuccess, assertLatestError } = require('./latestHelpers');

function registerLatestPlanLimitTests(planId) {
  const plan = PLAN_LIMITS[planId];
  const max = plan.endpoints.latest.maxPerRequest;

  describe(`GET /latest — ${plan.displayName} (max ${max} symbols)`, () => {
    it(`accepts exactly ${max} symbols per request`, () => {
      cy.getLatest(plan.apiKey, {
        symbols: getSymbolsParam(max),
      }).then((result) => {
        assertLatestSuccess(result, { limitCheckOnly: true });
      });
    });

    // ⚠️ HTTP incorrecto: API → 431 | esperado → 400
    it(`rejects ${max + 1} symbols per request`, () => {
      cy.getLatest(plan.apiKey, {
        symbols: getSymbolsParam(max + 1),
      }).then((result) => {
        assertLatestError(result, 'max_symbols_exceeded');
      });
    });
  });
}
module.exports = {
  registerLatestPlanLimitTests,
};
