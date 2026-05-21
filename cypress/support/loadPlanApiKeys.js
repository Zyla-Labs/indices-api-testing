const fs = require('fs');
const path = require('path');

const ENV_KEY_BY_PLAN = {
  pro: 'API_KEY_PRO',
  proPlus: 'API_KEY_PRO_PLUS',
  professionalAdvanced: 'API_KEY_PROFESSIONAL_ADVANCED',
  plus: 'API_KEY_PLUS',
  elite: 'API_KEY_ELITE',
  elitePlus: 'API_KEY_ELITE_PLUS',
  premium: 'API_KEY_PREMIUM',
};

const CYPRESS_ENV_PATH = path.join(__dirname, '../../cypress.env.json');

function readCypressEnvFile() {
  if (!fs.existsSync(CYPRESS_ENV_PATH)) {
    return {};
  }

  return JSON.parse(fs.readFileSync(CYPRESS_ENV_PATH, 'utf8'));
}

/**
 * Extrae las API keys de plan desde cypress.env.json.
 * @param {Record<string, unknown>} env
 * @returns {Record<string, string>}
 */
function extractPlanApiKeys(env = readCypressEnvFile()) {
  const keys = {};

  Object.entries(ENV_KEY_BY_PLAN).forEach(([planId, envName]) => {
    const value = env[envName];
    if (typeof value === 'string' && value.length > 0) {
      keys[planId] = value;
    }
  });

  return keys;
}

function assertPlanApiKeysConfigured(keys) {
  const missing = Object.keys(ENV_KEY_BY_PLAN).filter((planId) => !keys[planId]);

  if (missing.length === 0) {
    return;
  }

  throw new Error(
    [
      'Faltan API keys en cypress.env.json.',
      `Planes sin key: ${missing.join(', ')}`,
      'Local: cp cypress.env.example.json cypress.env.json y completá las keys.',
      'CI: configurá el secret CYPRESS_ENV_JSON con el JSON completo.',
    ].join(' '),
  );
}

module.exports = {
  ENV_KEY_BY_PLAN,
  CYPRESS_ENV_PATH,
  readCypressEnvFile,
  extractPlanApiKeys,
  assertPlanApiKeysConfigured,
};
