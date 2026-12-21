/**
 * Status HTTP esperados (correctos) vs los que devuelve la API hoy.
 * Los tests SOLO pasan si la API usa `expected` en HTTP y en error.code.
 * Si la API sigue devolviendo `current`, los tests fallan a propósito.
 */

const HTTP = {
  OK: 200,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  UNPROCESSABLE: 422,
};

/** Errores comunes a /latest y /{date} (historical). */
const RATES_ERRORS = {
  invalid_access_key: {
    expected: HTTP.UNAUTHORIZED,
    current: HTTP.UNAUTHORIZED,
    isCorrect: true,
  },
  symbols_not_string: {
    expected: HTTP.BAD_REQUEST,
    current: HTTP.BAD_REQUEST,
    isCorrect: true,
  },
  invalid_symbol: {
    expected: HTTP.BAD_REQUEST,
    current: 202,
    isCorrect: false,
    note: '202 Accepted no corresponde; es un error de parámetro del cliente.',
  },
  invalid_base: {
    expected: HTTP.BAD_REQUEST,
    current: 201,
    isCorrect: false,
    note: '201 Created no corresponde; no se crea ningún recurso.',
  },
  max_symbols_exceeded: {
    expected: HTTP.BAD_REQUEST,
    current: 431,
    isCorrect: false,
    note: '431 es "Request Header Fields Too Large" (RFC). Límite de plan/símbolos → 400 o 403.',
  },
};

const SYMBOLS_ERRORS = {
  invalid_access_key: {
    expected: HTTP.UNAUTHORIZED,
    current: HTTP.UNAUTHORIZED,
    isCorrect: true,
  },
};

/** @type {typeof RATES_ERRORS & Record<string, object>} */
const HISTORICAL_ERRORS = {
  ...RATES_ERRORS,
  invalid_date: {
    expected: HTTP.BAD_REQUEST,
    current: 302,
    isCorrect: false,
    note: '302 Found no corresponde; fecha inválida → 400 Bad Request.',
  },
  no_results: {
    expected: HTTP.BAD_REQUEST,
    current: HTTP.BAD_REQUEST,
    isCorrect: true,
    note: 'Sin datos para la fecha solicitada (futuro o anterior a disponibilidad).',
  },
};

const INCORRECT_RATES_STATUS = Object.values(RATES_ERRORS).filter(
  (e) => !e.isCorrect,
);

/** Errores incorrectos exclusivos de GET /{date} (no compartidos con /latest). */
const HISTORICAL_ONLY_ERRORS = {
  invalid_date: HISTORICAL_ERRORS.invalid_date,
};

/** Casos donde la API no devuelve error pero debería (solo historical). */
const HISTORICAL_BEHAVIOR_ISSUES = [
  {
    errorType: 'invalid_date_format',
    endpoint: 'GET /{date}',
    expected: HTTP.BAD_REQUEST,
    current: HTTP.OK,
    note: 'Fecha DD-MM-YYYY (ej. 09-10-2024) responde 200 en lugar de rechazar el formato.',
  },
];

const INCORRECT_HISTORICAL_STATUS = [
  ...Object.entries(HISTORICAL_ONLY_ERRORS)
    .filter(([, spec]) => !spec.isCorrect)
    .map(([errorType, spec]) => ({ errorType, ...spec })),
  ...HISTORICAL_BEHAVIOR_ISSUES,
];

/**
 * Status codes incorrectos solo del endpoint historical (GET /{date}).
 * @returns {Array<{ endpoint: string, errorType: string, expected: number, current: number, note: string }>}
 */
const CONVERT_ERRORS = {
  invalid_access_key: {
    expected: HTTP.UNAUTHORIZED,
    current: HTTP.UNAUTHORIZED,
    isCorrect: true,
  },
  invalid_symbol: {
    expected: HTTP.BAD_REQUEST,
    current: 202,
    isCorrect: false,
    note: 'from/to faltante o vacío devuelve 202; debería ser 400.',
  },
  no_results: {
    expected: HTTP.BAD_REQUEST,
    current: HTTP.BAD_REQUEST,
    isCorrect: true,
    note: 'Sin datos para la fecha solicitada.',
  },
  no_results_invalid_symbol: {
    expected: HTTP.BAD_REQUEST,
    current: HTTP.NOT_FOUND,
    isCorrect: false,
    apiErrorType: 'no_results',
    note: 'from/to inexistente devuelve 404 no_results; debería ser 400.',
  },
  invalid_date: {
    expected: HTTP.BAD_REQUEST,
    current: HTTP.NOT_FOUND,
    isCorrect: false,
    apiErrorType: 'no_results',
    note: 'Fecha inválida devuelve 404 no_results; debería ser 400 invalid_date.',
  },
};

const CONVERT_BEHAVIOR_ISSUES = [
  {
    errorType: 'missing_amount',
    endpoint: 'GET /convert',
    expected: HTTP.BAD_REQUEST,
    current: HTTP.OK,
    note: 'Sin amount responde 200 usando amount=1 por defecto.',
  },
  {
    errorType: 'invalid_amount',
    endpoint: 'GET /convert',
    expected: HTTP.BAD_REQUEST,
    current: HTTP.OK,
    note: 'amount no numérico responde 200 con result=0.',
  },
];

function getIncorrectConvertStatusCodesReport() {
  const errorRows = Object.entries(CONVERT_ERRORS)
    .filter(([, spec]) => !spec.isCorrect)
    .map(([errorType, spec]) => ({
      endpoint: 'GET /convert',
      errorType: spec.apiErrorType ?? errorType,
      expected: spec.expected,
      current: spec.current,
      note: spec.note || '',
    }));

  const behaviorRows = CONVERT_BEHAVIOR_ISSUES.map((row) => ({
    endpoint: row.endpoint,
    errorType: row.errorType,
    expected: row.expected,
    current: row.current,
    note: row.note,
  }));

  return [...errorRows, ...behaviorRows];
}

const TIMESERIES_ERRORS = {
  invalid_access_key: {
    expected: HTTP.UNAUTHORIZED,
    current: HTTP.UNAUTHORIZED,
    isCorrect: true,
  },
  symbols_not_string: {
    expected: HTTP.BAD_REQUEST,
    current: HTTP.BAD_REQUEST,
    isCorrect: true,
  },
  invalid_timeframe: {
    expected: HTTP.BAD_REQUEST,
    current: HTTP.UNAUTHORIZED,
    isCorrect: false,
    note: 'Parámetros de timeframe inválidos o múltiples symbols; API usa 401.',
  },
  invalid_symbol: {
    expected: HTTP.BAD_REQUEST,
    current: 202,
    isCorrect: false,
    note: '202 Accepted no corresponde; símbolo inválido → 400.',
  },
  timeframe_too_long: {
    expected: HTTP.BAD_REQUEST,
    current: 405,
    isCorrect: false,
    note: '405 Method Not Allowed no corresponde; rango > límite del plan → 400.',
  },
  no_results: {
    expected: HTTP.BAD_REQUEST,
    current: HTTP.BAD_REQUEST,
    isCorrect: true,
    note: 'start_date posterior a end_date o sin datos.',
  },
};

const TIMESERIES_BEHAVIOR_ISSUES = [
  {
    errorType: 'end_date_is_today',
    endpoint: 'GET /timeseries',
    expected: HTTP.BAD_REQUEST,
    current: HTTP.OK,
    note: 'La documentación indica no usar la fecha actual como end_date.',
  },
  {
    errorType: 'timeframe_over_plan_limit',
    endpoint: 'GET /timeseries',
    expected: HTTP.BAD_REQUEST,
    current: HTTP.OK,
    note: 'Rango mayor al límite del plan responde 200 en lugar de timeframe_too_long.',
  },
];

const FLUCTUATION_ERRORS = {
  invalid_access_key: {
    expected: HTTP.UNAUTHORIZED,
    current: HTTP.UNAUTHORIZED,
    isCorrect: true,
  },
  symbols_not_string: {
    expected: HTTP.BAD_REQUEST,
    current: HTTP.BAD_REQUEST,
    isCorrect: true,
  },
  invalid_timeframe: {
    expected: HTTP.BAD_REQUEST,
    current: HTTP.UNAUTHORIZED,
    isCorrect: false,
    note: 'Parámetros de timeframe inválidos o múltiples symbols; API usa 401.',
  },
  invalid_symbol: {
    expected: HTTP.BAD_REQUEST,
    current: 202,
    isCorrect: false,
    note: '202 Accepted no corresponde; símbolo inválido → 400.',
  },
  timeframe_too_long: {
    expected: HTTP.BAD_REQUEST,
    current: 405,
    isCorrect: false,
    note: '405 Method Not Allowed no corresponde; rango > límite del plan → 400.',
  },
  no_results: {
    expected: HTTP.BAD_REQUEST,
    current: HTTP.BAD_REQUEST,
    isCorrect: true,
    note: 'start_date posterior a end_date o sin datos.',
  },
};

const FLUCTUATION_BEHAVIOR_ISSUES = [
  {
    errorType: 'end_date_is_today',
    endpoint: 'GET /fluctuation',
    expected: HTTP.BAD_REQUEST,
    current: HTTP.OK,
    note: 'La documentación indica no usar la fecha actual como end_date.',
  },
  {
    errorType: 'timeframe_over_plan_limit',
    endpoint: 'GET /fluctuation',
    expected: HTTP.BAD_REQUEST,
    current: HTTP.OK,
    note: 'Rango mayor al límite del plan responde 200 en lugar de timeframe_too_long.',
  },
];

const OHLC_ERRORS = {
  invalid_access_key: {
    expected: HTTP.UNAUTHORIZED,
    current: HTTP.UNAUTHORIZED,
    isCorrect: true,
  },
  symbols_not_string: {
    expected: HTTP.BAD_REQUEST,
    current: HTTP.BAD_REQUEST,
    isCorrect: true,
  },
  invalid_symbol: {
    expected: HTTP.BAD_REQUEST,
    current: 202,
    isCorrect: false,
    note: '202 Accepted no corresponde; símbolo inválido → 400.',
  },
  invalid_base: {
    expected: HTTP.BAD_REQUEST,
    current: 201,
    isCorrect: false,
    note: '201 Created no corresponde; base inválida → 400.',
  },
  invalid_symbols_lowest_highest: {
    expected: HTTP.BAD_REQUEST,
    current: HTTP.UNAUTHORIZED,
    isCorrect: false,
    note: 'Más de un symbol; API usa 401 invalid_symbols_lowest_highest → 400.',
  },
  invalid_date: {
    expected: HTTP.BAD_REQUEST,
    current: 302,
    isCorrect: false,
    note: '302 Found no corresponde; fecha inválida → 400 Bad Request.',
  },
  no_results: {
    expected: HTTP.BAD_REQUEST,
    current: HTTP.BAD_REQUEST,
    isCorrect: true,
    note: 'Fecha futura o sin datos OHLC disponibles.',
  },
};

const OHLC_BEHAVIOR_ISSUES = [
  {
    errorType: 'missing_base',
    endpoint: 'GET /open-high-low-close/{date}',
    expected: HTTP.BAD_REQUEST,
    current: HTTP.OK,
    note: 'La documentación marca base como requerido; sin base responde 200 (default implícito).',
  },
  {
    errorType: 'invalid_date_format',
    endpoint: 'GET /open-high-low-close/{date}',
    expected: HTTP.BAD_REQUEST,
    current: HTTP.OK,
    note: 'Fecha DD-MM-YYYY (ej. 09-10-2024) responde 200 en lugar de rechazar el formato.',
  },
];

function getIncorrectOhlcStatusCodesReport() {
  const errorRows = Object.entries(OHLC_ERRORS)
    .filter(([, spec]) => !spec.isCorrect)
    .map(([errorType, spec]) => ({
      endpoint: 'GET /open-high-low-close/{date}',
      errorType,
      expected: spec.expected,
      current: spec.current,
      note: spec.note || '',
    }));

  const behaviorRows = OHLC_BEHAVIOR_ISSUES.map((row) => ({
    endpoint: row.endpoint,
    errorType: row.errorType,
    expected: row.expected,
    current: row.current,
    note: row.note,
  }));

  return [...errorRows, ...behaviorRows];
}

function getIncorrectFluctuationStatusCodesReport() {
  const errorRows = Object.entries(FLUCTUATION_ERRORS)
    .filter(([, spec]) => !spec.isCorrect)
    .map(([errorType, spec]) => ({
      endpoint: 'GET /fluctuation',
      errorType,
      expected: spec.expected,
      current: spec.current,
      note: spec.note || '',
    }));

  const behaviorRows = FLUCTUATION_BEHAVIOR_ISSUES.map((row) => ({
    endpoint: row.endpoint,
    errorType: row.errorType,
    expected: row.expected,
    current: row.current,
    note: row.note,
  }));

  return [...errorRows, ...behaviorRows];
}

function getIncorrectTimeseriesStatusCodesReport() {
  const errorRows = Object.entries(TIMESERIES_ERRORS)
    .filter(([, spec]) => !spec.isCorrect)
    .map(([errorType, spec]) => ({
      endpoint: 'GET /timeseries',
      errorType,
      expected: spec.expected,
      current: spec.current,
      note: spec.note || '',
    }));

  const behaviorRows = TIMESERIES_BEHAVIOR_ISSUES.map((row) => ({
    endpoint: row.endpoint,
    errorType: row.errorType,
    expected: row.expected,
    current: row.current,
    note: row.note,
  }));

  return [...errorRows, ...behaviorRows];
}

function getIncorrectHistoricalStatusCodesReport() {
  const errorRows = Object.entries(HISTORICAL_ONLY_ERRORS)
    .filter(([, spec]) => !spec.isCorrect)
    .map(([errorType, spec]) => ({
      endpoint: 'GET /{date}',
      errorType,
      expected: spec.expected,
      current: spec.current,
      note: spec.note || '',
    }));

  const behaviorRows = HISTORICAL_BEHAVIOR_ISSUES.map((row) => ({
    endpoint: row.endpoint,
    errorType: row.errorType,
    expected: row.expected,
    current: row.current,
    note: row.note,
  }));

  return [...errorRows, ...behaviorRows];
}

module.exports = {
  HTTP,
  SYMBOLS_ERRORS,
  RATES_ERRORS,
  LATEST_ERRORS: RATES_ERRORS,
  HISTORICAL_ERRORS,
  HISTORICAL_ONLY_ERRORS,
  HISTORICAL_BEHAVIOR_ISSUES,
  INCORRECT_RATES_STATUS,
  INCORRECT_HISTORICAL_STATUS,
  CONVERT_ERRORS,
  CONVERT_BEHAVIOR_ISSUES,
  TIMESERIES_ERRORS,
  TIMESERIES_BEHAVIOR_ISSUES,
  FLUCTUATION_ERRORS,
  FLUCTUATION_BEHAVIOR_ISSUES,
  OHLC_ERRORS,
  OHLC_BEHAVIOR_ISSUES,
  getIncorrectConvertStatusCodesReport,
  getIncorrectTimeseriesStatusCodesReport,
  getIncorrectFluctuationStatusCodesReport,
  getIncorrectOhlcStatusCodesReport,
  getIncorrectHistoricalStatusCodesReport,
};
