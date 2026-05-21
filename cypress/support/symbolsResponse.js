/**
 * Normaliza la respuesta del endpoint /symbols.
 * Éxito: objeto plano { CODE: "Name", ... } (comportamiento actual de la API).
 * Error: { success: false, error: { code, type, info } }.
 */
function parseSymbolsResponse(body) {
  if (body?.success === false || body?.error) {
    return {
      success: false,
      data: null,
      symbols: null,
      error: body.error,
    };
  }

  if (body?.symbols && typeof body.symbols === 'object') {
    return {
      success: body.success ?? true,
      symbols: body.symbols,
      error: null,
    };
  }

  return {
    success: true,
    symbols: body,
    error: null,
  };
}

module.exports = {
  parseSymbolsResponse,
};
