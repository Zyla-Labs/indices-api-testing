const { PREMIUM_API_KEY } = require('../../support/apiConfig');
const {
  DOC_CONVERT,
  DOC_HISTORICAL_DATE,
  assertConvertSuccess,
  assertConvertError,
  assertConvertBehaviorIssue,
} = require('../../support/convertHelpers');

describe('GET /convert — Premium plan (general)', () => {
  describe('positive', () => {
    it('returns HTTP 200 with required parameters (doc example)', () => {
      cy.getConvert(PREMIUM_API_KEY, DOC_CONVERT).then((result) => {
        assertConvertSuccess(result, {
          ...DOC_CONVERT,
          historical: false,
        });
      });
    });

    it('converts between index codes', () => {
      cy.getConvert(PREMIUM_API_KEY, {
        from: 'USD',
        to: 'GSPC',
        amount: 100,
      }).then((result) => {
        assertConvertSuccess(result, {
          from: 'USD',
          to: 'GSPC',
          amount: 100,
          historical: false,
        });
      });
    });

    it('supports historical conversion with date parameter', () => {
      cy.getConvert(PREMIUM_API_KEY, {
        ...DOC_CONVERT,
        date: DOC_HISTORICAL_DATE,
      }).then((result) => {
        assertConvertSuccess(result, {
          ...DOC_CONVERT,
          historical: true,
          date: DOC_HISTORICAL_DATE,
        });
      });
    });

    it('returns query, info, date and result in the response', () => {
      cy.getConvert(PREMIUM_API_KEY, DOC_CONVERT).then(({ data }) => {
        expect(data.query).to.have.keys('from', 'to', 'amount');
        expect(data.info).to.have.keys('timestamp', 'rate');
        expect(data).to.have.property('historical');
        expect(data).to.have.property('date');
        expect(data).to.have.property('result');
      });
    });

    it('converts same currency with rate 1', () => {
      cy.getConvert(PREMIUM_API_KEY, {
        from: 'USD',
        to: 'USD',
        amount: 10,
      }).then((result) => {
        assertConvertSuccess(result, {
          from: 'USD',
          to: 'USD',
          amount: 10,
          historical: false,
        });
        expect(result.data.info.rate).to.eq(1);
        expect(result.data.result).to.eq(10);
      });
    });
  });

  describe('negative', () => {
    it('rejects requests without access_key', () => {
      cy.getConvert(undefined, DOC_CONVERT).then((result) => {
        assertConvertError(result, 'invalid_access_key');
      });
    });

    it('rejects an invalid access_key', () => {
      cy.getConvert('invalid_key_123', DOC_CONVERT).then((result) => {
        assertConvertError(result, 'invalid_access_key');
      });
    });

    it('rejects an empty access_key', () => {
      cy.getConvert('', DOC_CONVERT).then((result) => {
        assertConvertError(result, 'invalid_access_key');
      });
    });

    it('rejects requests without from parameter', () => {
      cy.getConvert(PREMIUM_API_KEY, {
        to: 'JPY',
        amount: 25,
      }).then((result) => {
        assertConvertError(result, 'invalid_symbol');
      });
    });

    it('rejects requests without to parameter', () => {
      cy.getConvert(PREMIUM_API_KEY, {
        from: 'GBP',
        amount: 25,
      }).then((result) => {
        assertConvertError(result, 'invalid_symbol');
      });
    });

    it('rejects an empty from parameter', () => {
      cy.getConvert(PREMIUM_API_KEY, {
        from: '',
        to: 'JPY',
        amount: 25,
      }).then((result) => {
        assertConvertError(result, 'invalid_symbol');
      });
    });

    it('rejects an invalid from currency', () => {
      cy.getConvert(PREMIUM_API_KEY, {
        from: 'INVALID999',
        to: 'JPY',
        amount: 25,
      }).then((result) => {
        assertConvertError(result, 'no_results_invalid_symbol');
      });
    });

    it('rejects an invalid to currency', () => {
      cy.getConvert(PREMIUM_API_KEY, {
        from: 'GBP',
        to: 'INVALID999',
        amount: 25,
      }).then((result) => {
        assertConvertError(result, 'no_results_invalid_symbol');
      });
    });

    // amount es opcional: sin amount la API convierte 1 unidad. Nadie depende de que falle
    // (revisado en las llamadas reales del 3 al 21/12/2026).
    it('defaults amount to 1 when it is missing', () => {
      cy.getConvert(PREMIUM_API_KEY, {
        from: 'GBP',
        to: 'JPY',
      }).then(({ response, success, data }) => {
        expect(response.status).to.eq(200);
        expect(success).to.be.true;
        expect(data.result).to.be.a('number').and.to.be.greaterThan(0);
      });
    });

    it('rejects a non-numeric amount', () => {
      cy.getConvert(PREMIUM_API_KEY, {
        from: 'GBP',
        to: 'JPY',
        amount: 'abc',
      }).then((result) => {
        assertConvertBehaviorIssue(result, 'invalid_amount');
      });
    });

    it('rejects an invalid calendar date', () => {
      cy.getConvert(PREMIUM_API_KEY, {
        ...DOC_CONVERT,
        date: '2024-13-40',
      }).then((result) => {
        assertConvertError(result, 'invalid_date');
      });
    });

    it('returns no_results for a future conversion date', () => {
      cy.getConvert(PREMIUM_API_KEY, {
        ...DOC_CONVERT,
        date: '2030-01-01',
      }).then((result) => {
        assertConvertError(result, 'no_results');
      });
    });

    it('does not return a conversion result on failure', () => {
      cy.getConvert(PREMIUM_API_KEY, {
        from: 'INVALID999',
        to: 'JPY',
        amount: 25,
      }).then(({ data }) => {
        expect(data).to.be.null;
      });
    });
  });
});
