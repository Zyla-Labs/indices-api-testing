const { API_BASE_URL } = require('./apiConfig');

/**
 * Construye la URL completa de la petición (para depuración en reportes).
 * @param {string} path
 * @param {Record<string, string | number | undefined>} qs
 */
function buildApiRequestUrl(path, qs = {}) {
  const params = new URLSearchParams();

  Object.entries(qs).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      params.append(key, String(value));
    }
  });

  const query = params.toString();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  return query
    ? `${API_BASE_URL}${normalizedPath}?${query}`
    : `${API_BASE_URL}${normalizedPath}`;
}

/** Oculta el valor de access_key en URLs del reporte. */
function redactAccessKey(url) {
  return url.replace(/access_key=[^&]+/gi, 'access_key=REDACTED');
}

function trackLastRequestUrl(path, qs) {
  const url = redactAccessKey(buildApiRequestUrl(path, qs));
  Cypress.env('lastApiRequestUrl', url);
  return url;
}

function appendRequestUrl(message) {
  const url = Cypress.env('lastApiRequestUrl');
  if (!url || String(message).includes('Request URL:')) {
    return message;
  }
  return `${message}\n\nRequest URL: ${url}`;
}

module.exports = {
  buildApiRequestUrl,
  redactAccessKey,
  trackLastRequestUrl,
  appendRequestUrl,
};
