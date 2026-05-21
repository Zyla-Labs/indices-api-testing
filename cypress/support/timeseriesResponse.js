/**
 * Normaliza la respuesta del endpoint /timeseries.
 */
function parseTimeseriesResponse(body) {
  if (body?.success === false || body?.error) {
    return {
      success: false,
      data: null,
      error: body.error,
    };
  }

  const payload = body?.data ?? body;

  if (payload?.rates && payload?.timeseries === true) {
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
  parseTimeseriesResponse,
};
