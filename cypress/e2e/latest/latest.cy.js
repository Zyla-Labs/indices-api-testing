const { PREMIUM_API_KEY } = require('../../support/apiConfig');
const { getSymbolsParam } = require('../../support/activeSymbols');
const {
  DOC_EXAMPLE_SYMBOLS,
  parseSymbolsList,
  assertLatestSuccess,
  assertLatestError,
} = require('../../support/latestHelpers');

describe('GET /latest — Premium plan (general)', () => {
  describe('positive', () => {
    it('returns HTTP 200 with required parameters', () => {
      cy.getLatest(PREMIUM_API_KEY, {
        symbols: DOC_EXAMPLE_SYMBOLS,
      }).then((result) => {
        assertLatestSuccess(result, {
          base: 'USD',
          symbols: DOC_EXAMPLE_SYMBOLS,
        });
      });
    });

    it('returns rates for the documentation example symbols', () => {
      cy.getLatest(PREMIUM_API_KEY, {
        base: 'USD',
        symbols: DOC_EXAMPLE_SYMBOLS,
      }).then(({ data }) => {
        const codes = parseSymbolsList(DOC_EXAMPLE_SYMBOLS);
        codes.forEach((code) => {
          expect(data.rates[code]).to.be.a('number');
        });
        expect(data.rates.USD).to.eq(1);
        codes.forEach((code) => {
          expect(data.rates).to.have.property(`USD${code}`);
        });
      });
    });

    it('defaults base to USD when base is omitted', () => {
      cy.getLatest(PREMIUM_API_KEY, {
        symbols: 'GSPC',
      }).then((result) => {
        assertLatestSuccess(result, { base: 'USD', symbols: 'GSPC' });
        expect(result.data.rates.USD).to.eq(1);
      });
    });

    it('supports a custom base currency', () => {
      cy.getLatest(PREMIUM_API_KEY, {
        base: 'EUR',
        symbols: 'GSPC',
      }).then((result) => {
        assertLatestSuccess(result, { base: 'EUR', symbols: 'GSPC' });
      });
    });

    it('returns numeric rates for every requested symbol', () => {
      cy.getLatest(PREMIUM_API_KEY, {
        symbols: 'BTC,EUR,GSPC',
      }).then(({ data }) => {
        ['BTC', 'EUR', 'GSPC'].forEach((code) => {
          expect(data.rates[code]).to.be.a('number');
        });
      });
    });

    it('accepts up to 20 symbols (premium limit)', () => {
      const symbols = getSymbolsParam(20);
      cy.getLatest(PREMIUM_API_KEY, { symbols }).then((result) => {
        assertLatestSuccess(result, { symbols });
      });
    });
  });

  describe('negative', () => {
    it('rejects requests without access_key', () => {
      cy.getLatest(undefined, { symbols: 'GSPC' }).then((result) => {
        assertLatestError(result, 'invalid_access_key');
      });
    });

    it('rejects an invalid access_key', () => {
      cy.getLatest('invalid_key_123', { symbols: 'GSPC' }).then((result) => {
        assertLatestError(result, 'invalid_access_key');
      });
    });

    it('rejects an empty access_key', () => {
      cy.getLatest('', { symbols: 'GSPC' }).then((result) => {
        assertLatestError(result, 'invalid_access_key');
      });
    });

    it('rejects requests without symbols parameter', () => {
      cy.getLatest(PREMIUM_API_KEY).then((result) => {
        assertLatestError(result, 'symbols_not_string');
      });
    });

    it('rejects an empty symbols parameter', () => {
      cy.getLatest(PREMIUM_API_KEY, { symbols: '' }).then((result) => {
        assertLatestError(result, 'symbols_not_string');
      });
    });

    // ⚠️ HTTP incorrecto: API → 202 | esperado → 400 (ver LATEST_ERRORS.invalid_symbol)
    it('rejects invalid symbols', () => {
      cy.getLatest(PREMIUM_API_KEY, { symbols: 'INVALID999' }).then(
        (result) => {
          assertLatestError(result, 'invalid_symbol');
        },
      );
    });

    // ⚠️ HTTP incorrecto: API → 201 | esperado → 400 (ver LATEST_ERRORS.invalid_base)
    it('rejects an invalid base currency', () => {
      cy.getLatest(PREMIUM_API_KEY, {
        symbols: 'GSPC',
        base: 'INVALID999',
      }).then((result) => {
        assertLatestError(result, 'invalid_base');
      });
    });

    // ⚠️ HTTP incorrecto: API → 431 | esperado → 400 (ver LATEST_ERRORS.max_symbols_exceeded)
    it('rejects more than 20 symbols', () => {
      cy.getLatest(PREMIUM_API_KEY, {
        symbols: getSymbolsParam(21),
      }).then((result) => {
        assertLatestError(result, 'max_symbols_exceeded');
      });
    });

    it('does not return rates on failure', () => {
      cy.getLatest(PREMIUM_API_KEY, { symbols: 'NOTREAL' }).then(
        ({ data }) => {
          expect(data).to.be.null;
        },
      );
    });
  });
});
