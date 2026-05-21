/**
 * Normaliza la respuesta del endpoint /convert.
 * Éxito: { data: { success, query, info, historical, date, result } }.
 */
function parseConvertResponse(body) {
  if (body?.success === false || body?.error) {
    return {
      success: false,
      data: null,
      error: body.error,
    };
  }

  const payload = body?.data ?? body;

  if (payload?.query && payload?.result !== undefined) {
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
  parseConvertResponse,
};
