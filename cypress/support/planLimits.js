/**
 * Limitaciones por plan de Indices API.
 * Las API keys se cargan en cypress.config.js → Cypress.env (no commitear keys).
 */

const { ENV_KEY_BY_PLAN } = require('./loadPlanApiKeys');

const OVERAGE_PRICE_PER_CALL = 0.064987;

const ENDPOINT_KEYS = {
  LATEST: 'latest',
  HISTORICAL: 'historical',
  CONVERSION: 'conversion',
  TIME_SERIES: 'timeSeries',
  FLUCTUATION: 'fluctuation',
  OHLC: 'ohlc',
};

function getPlanApiKey(planId) {
  const envName = ENV_KEY_BY_PLAN[planId];
  const key = Cypress.env(envName);

  if (!key) {
    throw new Error(
      `Missing API key for plan "${planId}" (${envName}). ` +
        'Configure planApiKeys.js or cypress.env.json locally, or GitHub secrets in CI.',
    );
  }

  return key;
}

const PLAN_LIMITS = {
  pro: {
    displayName: 'Pro',
    get apiKey() {
      return getPlanApiKey('pro');
    },
    monthlyApiCalls: 1_000,
    overagePricePerCall: OVERAGE_PRICE_PER_CALL,
    endpoints: {
      latest: { maxPerRequest: 5, unit: 'symbols' },
      historical: { maxPerRequest: 5, unit: 'symbols' },
      conversion: { enabled: true },
      timeSeries: { maxPerRequest: 30 },
      fluctuation: { maxPerRequest: 30 },
      ohlc: { enabled: true },
    },
    updateInterval: { value: 10, unit: 'minutes' },
  },

  proPlus: {
    displayName: 'Pro Plus',
    get apiKey() {
      return getPlanApiKey('proPlus');
    },
    monthlyApiCalls: 10_000,
    overagePricePerCall: OVERAGE_PRICE_PER_CALL,
    endpoints: {
      latest: { maxPerRequest: 5, unit: 'symbols' },
      historical: { maxPerRequest: 5, unit: 'symbols' },
      conversion: { enabled: true },
      timeSeries: { maxPerRequest: 30 },
      fluctuation: { maxPerRequest: 30 },
      ohlc: { enabled: true },
    },
    updateInterval: { value: 10, unit: 'minutes' },
  },

  professionalAdvanced: {
    displayName: 'Professional Advanced',
    get apiKey() {
      return getPlanApiKey('professionalAdvanced');
    },
    monthlyApiCalls: 20_000,
    overagePricePerCall: OVERAGE_PRICE_PER_CALL,
    endpoints: {
      latest: { maxPerRequest: 10, unit: 'indices' },
      historical: { maxPerRequest: 10, unit: 'indices' },
      conversion: { enabled: true },
      timeSeries: { maxPerRequest: 60 },
      fluctuation: { maxPerRequest: 60 },
      ohlc: { enabled: true },
    },
    updateInterval: { value: 60, unit: 'seconds' },
  },

  plus: {
    displayName: 'Plus',
    get apiKey() {
      return getPlanApiKey('plus');
    },
    monthlyApiCalls: 50_000,
    overagePricePerCall: OVERAGE_PRICE_PER_CALL,
    endpoints: {
      latest: { maxPerRequest: 20, unit: 'symbols' },
      historical: { maxPerRequest: 20, unit: 'symbols' },
      conversion: { enabled: true },
      timeSeries: { maxPerRequest: 90 },
      fluctuation: { maxPerRequest: 90 },
      ohlc: { enabled: true },
    },
    updateInterval: { value: 60, unit: 'seconds' },
  },

  elite: {
    displayName: 'Elite',
    get apiKey() {
      return getPlanApiKey('elite');
    },
    monthlyApiCalls: 100_000,
    overagePricePerCall: OVERAGE_PRICE_PER_CALL,
    endpoints: {
      latest: { maxPerRequest: 20, unit: 'symbols' },
      historical: { maxPerRequest: 20, unit: 'symbols' },
      conversion: { enabled: true },
      timeSeries: { maxPerRequest: 90 },
      fluctuation: { maxPerRequest: 90 },
      ohlc: { enabled: true },
    },
    updateInterval: { value: 60, unit: 'seconds' },
  },

  elitePlus: {
    displayName: 'Elite Plus',
    get apiKey() {
      return getPlanApiKey('elitePlus');
    },
    monthlyApiCalls: 500_000,
    overagePricePerCall: OVERAGE_PRICE_PER_CALL,
    endpoints: {
      latest: { maxPerRequest: 20, unit: 'symbols' },
      historical: { maxPerRequest: 20, unit: 'symbols' },
      conversion: { enabled: true },
      timeSeries: { maxPerRequest: 90 },
      fluctuation: { maxPerRequest: 90 },
      ohlc: { enabled: true },
    },
    updateInterval: { value: 60, unit: 'seconds' },
  },

  premium: {
    displayName: 'Premium',
    get apiKey() {
      return getPlanApiKey('premium');
    },
    monthlyApiCalls: 1_000_000,
    overagePricePerCall: OVERAGE_PRICE_PER_CALL,
    endpoints: {
      latest: { maxPerRequest: 20, unit: 'symbols' },
      historical: { maxPerRequest: 20, unit: 'symbols' },
      conversion: { enabled: true },
      timeSeries: { maxPerRequest: 90 },
      fluctuation: { maxPerRequest: 90 },
      ohlc: { enabled: true },
    },
    updateInterval: { value: 60, unit: 'seconds' },
  },
};

const PLAN_IDS = Object.keys(PLAN_LIMITS);

module.exports = {
  PLAN_LIMITS,
  PLAN_IDS,
  ENDPOINT_KEYS,
  OVERAGE_PRICE_PER_CALL,
  getPlanApiKey,
};
