const { PLAN_LIMITS, PLAN_IDS } = require('./planLimits');

/** @type {Record<string, number>} */
const lastRequestAtByKey = {};

/** Límite de la API: 240 peticiones por minuto por access_key. */
const DEFAULT_REQUESTS_PER_MINUTE = 240;
const DEFAULT_BUFFER = 1.05;

/**
 * @param {string} accessKey
 * @returns {{ displayName: string } | null}
 */
function getPlanByAccessKey(accessKey) {
  if (!accessKey) {
    return null;
  }

  return (
    PLAN_IDS.map((planId) => PLAN_LIMITS[planId]).find(
      (plan) => plan.apiKey === accessKey,
    ) ?? null
  );
}

function isRateLimitEnabled() {
  if (Cypress.env('SKIP_RATE_LIMIT') === true) {
    return false;
  }
  return Cypress.env('RATE_LIMIT_ENABLED') !== false;
}

function getBufferMultiplier() {
  const buffer = Number(Cypress.env('RATE_LIMIT_BUFFER'));

  return Number.isFinite(buffer) && buffer >= 1 ? buffer : DEFAULT_BUFFER;
}

function getRequestsPerMinute() {
  const rpm = Number(Cypress.env('RATE_LIMIT_REQUESTS_PER_MINUTE'));

  return Number.isFinite(rpm) && rpm > 0 ? rpm : DEFAULT_REQUESTS_PER_MINUTE;
}

/**
 * Espaciado mínimo entre peticiones con la misma key (240 req/min → ~250 ms).
 * @returns {number}
 */
function getMinIntervalMs() {
  const override = Cypress.env('RATE_LIMIT_MIN_MS');
  if (Number.isFinite(override) && override >= 0) {
    return override;
  }

  const rpm = getRequestsPerMinute();
  return Math.ceil((60_000 / rpm) * getBufferMultiplier());
}

/**
 * @param {string} accessKey
 * @returns {{ waitMs: number, planName: string | null, minIntervalMs: number, requestsPerMinute: number }}
 */
function getRateLimitWait(accessKey) {
  if (!isRateLimitEnabled() || !accessKey) {
    return {
      waitMs: 0,
      planName: null,
      minIntervalMs: 0,
      requestsPerMinute: getRequestsPerMinute(),
    };
  }

  const plan = getPlanByAccessKey(accessKey);
  const minIntervalMs = getMinIntervalMs();
  const lastAt = lastRequestAtByKey[accessKey] ?? 0;
  const elapsed = Date.now() - lastAt;
  const waitMs = Math.max(0, minIntervalMs - elapsed);

  return {
    waitMs,
    planName: plan?.displayName ?? 'Unknown plan',
    minIntervalMs,
    requestsPerMinute: getRequestsPerMinute(),
  };
}

function markRequestSent(accessKey) {
  if (accessKey) {
    lastRequestAtByKey[accessKey] = Date.now();
  }
}

function registerRateLimitCommand() {
  Cypress.Commands.add('waitForRateLimit', (accessKey) => {
    const { waitMs, planName, minIntervalMs, requestsPerMinute } =
      getRateLimitWait(accessKey);

    if (waitMs <= 0) {
      return cy.wrap({ waited: 0, planName, minIntervalMs, requestsPerMinute });
    }

    const waitSec = (waitMs / 1000).toFixed(2);
    Cypress.log({
      name: 'rateLimit',
      displayName: 'Rate limit',
      message: `${planName ?? 'API'}: wait ${waitSec}s (${requestsPerMinute} req/min, min ${minIntervalMs}ms)`,
    });

    return cy
      .wait(waitMs)
      .then(() => ({ waited: waitMs, planName, minIntervalMs, requestsPerMinute }));
  });
}

module.exports = {
  DEFAULT_REQUESTS_PER_MINUTE,
  getPlanByAccessKey,
  getRequestsPerMinute,
  getMinIntervalMs,
  getRateLimitWait,
  markRequestSent,
  registerRateLimitCommand,
};
