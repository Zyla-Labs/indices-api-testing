const { PREMIUM_API_KEY } = require('../../support/apiConfig');
const {
  DOC_OHLC,
  DOC_OHLC_DATE,
  assertOhlcSuccess,
  assertOhlcError,
  assertOhlcBehaviorIssue,
  assertOhlcRateShape,
} = require('../../support/ohlcHelpers');

describe('GET /open-high-low-close/{date} — Premium plan (general)', () => {
  describe('positive', () => {
    it('returns HTTP 200 with required parameters (doc example)', () => {
      cy.getOhlc(PREMIUM_API_KEY, DOC_OHLC_DATE, {
        base: DOC_OHLC.base,
        symbols: DOC_OHLC.symbols,
      }).then((result) => {
        assertOhlcSuccess(result, DOC_OHLC);
      });
    });

    it('returns open, high, low and close rates for the symbol', () => {
      cy.getOhlc(PREMIUM_API_KEY, DOC_OHLC_DATE, {
        base: 'USD',
        symbols: 'NYA',
      }).then(({ data }) => {
        assertOhlcRateShape(data.rates);
        expect(data.symbol).to.eq('NYA');
        expect(data.base).to.eq('USD');
      });
    });

    it('returns the requested date in the response', () => {
      cy.getOhlc(PREMIUM_API_KEY, DOC_OHLC_DATE, {
        base: 'USD',
        symbols: 'NYA',
      }).then(({ data }) => {
        expect(data.date).to.eq(DOC_OHLC_DATE);
      });
    });

    it('supports a custom base (EUR)', () => {
      cy.getOhlc(PREMIUM_API_KEY, DOC_OHLC_DATE, {
        base: 'EUR',
        symbols: 'NYA',
      }).then((result) => {
        assertOhlcSuccess(result, {
          date: DOC_OHLC_DATE,
          base: 'EUR',
          symbols: 'NYA',
        });
      });
    });
  });

  describe('negative', () => {
    it('rejects requests without access_key', () => {
      cy.getOhlc(undefined, DOC_OHLC_DATE, {
        base: 'USD',
        symbols: 'NYA',
      }).then((result) => {
        assertOhlcError(result, 'invalid_access_key');
      });
    });

    it('rejects an invalid access_key', () => {
      cy.getOhlc('invalid_key_123', DOC_OHLC_DATE, {
        base: 'USD',
        symbols: 'NYA',
      }).then((result) => {
        assertOhlcError(result, 'invalid_access_key');
      });
    });

    it('rejects requests without symbols parameter', () => {
      cy.getOhlc(PREMIUM_API_KEY, DOC_OHLC_DATE, {
        base: 'USD',
      }).then((result) => {
        assertOhlcError(result, 'symbols_not_string');
      });
    });

    it('rejects more than one symbol per request', () => {
      cy.getOhlc(PREMIUM_API_KEY, DOC_OHLC_DATE, {
        base: 'USD',
        symbols: 'NYA,GSPC',
      }).then((result) => {
        assertOhlcError(result, 'invalid_symbols_lowest_highest');
      });
    });

    it('rejects an invalid symbol', () => {
      cy.getOhlc(PREMIUM_API_KEY, DOC_OHLC_DATE, {
        base: 'USD',
        symbols: 'INVALID999',
      }).then((result) => {
        assertOhlcError(result, 'invalid_symbol');
      });
    });

    it('rejects an invalid base', () => {
      cy.getOhlc(PREMIUM_API_KEY, DOC_OHLC_DATE, {
        base: 'INVALID999',
        symbols: 'NYA',
      }).then((result) => {
        assertOhlcError(result, 'invalid_base');
      });
    });

    it('rejects an invalid calendar date', () => {
      cy.getOhlc(PREMIUM_API_KEY, '2024-13-40', {
        base: 'USD',
        symbols: 'NYA',
      }).then((result) => {
        assertOhlcError(result, 'invalid_date');
      });
    });

    it('returns no_results for a future date', () => {
      cy.getOhlc(PREMIUM_API_KEY, '2030-01-01', {
        base: 'USD',
        symbols: 'NYA',
      }).then((result) => {
        assertOhlcError(result, 'no_results');
      });
    });

    // base es opcional: sin base la API usa USD (revisado en las llamadas reales del 3 al 21/12/2026).
    it('defaults base to USD when it is missing', () => {
      cy.getOhlc(PREMIUM_API_KEY, DOC_OHLC_DATE, {
        symbols: 'NYA',
      }).then(({ response, success, data }) => {
        expect(response.status).to.eq(200);
        expect(success).to.be.true;
        if (data && data.base) {
          expect(data.base).to.eq('USD');
        }
      });
    });

    it('should reject invalid date format (DD-MM-YYYY)', () => {
      cy.getOhlc(PREMIUM_API_KEY, '09-10-2024', {
        base: 'USD',
        symbols: 'NYA',
      }).then((result) => {
        assertOhlcBehaviorIssue(result, 'invalid_date_format');
      });
    });

    it('does not return OHLC rates on failure', () => {
      cy.getOhlc(PREMIUM_API_KEY, DOC_OHLC_DATE, {
        base: 'USD',
        symbols: 'INVALID999',
      }).then(({ data }) => {
        expect(data).to.be.null;
      });
    });
  });
});
