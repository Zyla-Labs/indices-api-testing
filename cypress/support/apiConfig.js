const { PLAN_LIMITS } = require('./planLimits');

const API_BASE_URL = 'https://indices-api.com/api';
const PREMIUM_API_KEY = PLAN_LIMITS.premium.apiKey;

module.exports = {
  API_BASE_URL,
  PREMIUM_API_KEY,
};
