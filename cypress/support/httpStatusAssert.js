const { appendRequestUrl } = require('./requestUrl');

function statusFailureMessage(errorType, spec) {
  const lines = [`error.type=${errorType}`, `HTTP esperado: ${spec.expected}`];

  if (!spec.isCorrect) {
    lines.push(`HTTP actual de la API: ${spec.current}`);
    if (spec.note) lines.push(spec.note);
  }

  return appendRequestUrl(lines.join(' | '));
}

function assertRatesError(result, errorType, errorsMap) {
  const spec = errorsMap[errorType];
  const { response, success, data, error } = result;
  const msg = statusFailureMessage(errorType, spec);

  expect(spec, `unknown error type: ${errorType}`).to.exist;
  expect(success).to.be.false;
  expect(data).to.be.null;
  const apiErrorType = spec.apiErrorType ?? errorType;
  expect(error.type).to.eq(apiErrorType);
  expect(response.status, msg).to.eq(spec.expected);
  expect(error.code, `${msg} (error.code en body)`).to.eq(spec.expected);
}

module.exports = {
  statusFailureMessage,
  assertRatesError,
};
