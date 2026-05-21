/**
 * Normaliza la respuesta del endpoint /open-high-low-close/{date}.
 */
function parseOhlcResponse(body) {
  if (body?.success === false || body?.error) {
    return {
      success: false,
      data: null,
      error: body.error,
    };
  }

  const payload = body?.data ?? body;
  const rates = payload?.rates;

  if (
    rates &&
    typeof rates.open === 'number' &&
    typeof rates.high === 'number' &&
    typeof rates.low === 'number' &&
    typeof rates.close === 'number'
  ) {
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
  parseOhlcResponse,
};
