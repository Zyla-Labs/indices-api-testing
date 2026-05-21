/**
 * Ejecuta aserciones síncronas sobre el subject (sin .then() — chai ahí no falla el test).
 */
function registerAssertApiResultCommand() {
  Cypress.Commands.add('assertApiResult', { prevSubject: true }, (subject, ...args) => {
    const assertFn = args[0];

    if (typeof assertFn !== 'function') {
      throw new Error(
        `assertApiResult: se esperaba una función, recibió ${typeof assertFn}`,
      );
    }

    assertFn(subject);
    return subject;
  });
}

module.exports = {
  registerAssertApiResultCommand,
};
