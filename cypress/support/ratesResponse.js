/**
 * Normaliza respuestas de endpoints con rates (/latest, /{date}).
 * Éxito: { data: { success, rates, ... } } o payload en raíz.
 * Error: { success: false, error: { code, type, info } }.
 */
function parseRatesResponse(body) {
  if (body?.success === false || body?.error) {
    return {
      success: false,
      data: null,
      error: body.error,
    };
  }

  const payload = body?.data ?? body;

  if (payload?.rates && typeof payload.rates === 'object') {
    return {
      success: payload.success ?? true,
      data: payload,
      error: null,
    };
  }

  return {
    success: false,
    data: null,
    error: body?.error ?? null,
  };
}

module.exports = {
  parseRatesResponse,
};
