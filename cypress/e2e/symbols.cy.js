const { PREMIUM_API_KEY } = require('../support/apiConfig');
const { ACTIVE_ALL, ACTIVE_ALL_CODES } = require('../support/activeSymbols');
const { HTTP } = require('../support/expectedHttpStatus');
const { assertSymbolsError } = require('../support/symbolsHelpers');
// Junto a los símbolos, la respuesta trae dos claves de metadatos (SymbolListing::withCoverage):
// available_from (código → fecha) y currency (código → moneda nativa).
const COVERAGE_KEY = 'available_from';
const CURRENCY_KEY = 'currency';
const META_KEYS = [COVERAGE_KEY, CURRENCY_KEY];
const symbolEntries = (symbols) =>
  Object.entries(symbols).filter(([code]) => !META_KEYS.includes(code));

const SAMPLE_SYMBOLS = [
  { code: '000001', name: 'SSE Composite' },
  { code: 'GSPC', name: 'S&P 500' },
  { code: 'USD', name: 'United States Dollar' },
  { code: 'BTC', name: 'Bitcoin' },
  { code: 'DX-Y', name: 'US Dollar' },
];

describe('GET /symbols — Premium plan', () => {
  describe('positive', () => {
    it('returns HTTP 200 with a valid access_key', () => {
      cy.getSymbols(PREMIUM_API_KEY).then(({ response, success }) => {
        expect(response.status).to.eq(HTTP.OK);        expect(success).to.be.true;
      });
    });

    it('returns the full list of supported symbols', () => {
      cy.getSymbols(PREMIUM_API_KEY).then(({ symbols }) => {
        expect(symbols).to.be.an('object');
        // El catálogo crece: exigimos al menos los del catálogo local (los faltantes los marca el test siguiente).
        expect(symbolEntries(symbols).length).to.be.at.least(ACTIVE_ALL_CODES.length);
      });
    });

    it('includes every symbol from the local catalog', () => {
      cy.getSymbols(PREMIUM_API_KEY).then(({ symbols }) => {
        ACTIVE_ALL_CODES.forEach((code) => {
          expect(symbols, `missing symbol ${code}`).to.have.property(code);
        });
      });
    });

    it('returns the correct name for sample symbols', () => {
      cy.getSymbols(PREMIUM_API_KEY).then(({ symbols }) => {
        SAMPLE_SYMBOLS.forEach(({ code, name }) => {
          expect(symbols[code], code).to.eq(name);
          expect(symbols[code]).to.eq(ACTIVE_ALL[code]);
        });
      });
    });

    it('returns non-empty string names for all symbols', () => {
      cy.getSymbols(PREMIUM_API_KEY).then(({ symbols }) => {
        symbolEntries(symbols).forEach(([code, name]) => {
          expect(name, code).to.be.a('string').and.not.to.be.empty;
        });
      });
    });

    it('returns the native currency for each symbol', () => {
      cy.getSymbols(PREMIUM_API_KEY).then(({ symbols }) => {
        const currencies = symbols[CURRENCY_KEY];
        expect(currencies, CURRENCY_KEY).to.be.an('object');
        ACTIVE_ALL_CODES.forEach((code) => {
          const currency = currencies[code];
          if (currency !== null && currency !== undefined) {
            expect(currency, `${CURRENCY_KEY}.${code}`).to.be.a('string').and.not.to.be.empty;
          }
        });
      });
    });

    it('returns available_from as a date for each symbol', () => {
      cy.getSymbols(PREMIUM_API_KEY).then(({ symbols }) => {
        const coverage = symbols[COVERAGE_KEY];
        expect(coverage, COVERAGE_KEY).to.be.an('object');
        ACTIVE_ALL_CODES.forEach((code) => {
          const from = coverage[code];
          if (from !== null && from !== undefined) {
            expect(from, `${COVERAGE_KEY}.${code}`).to.match(/^\d{4}-\d{2}-\d{2}/);
          }
        });
      });
    });
  });

  describe('negative', () => {
    it('rejects requests without access_key', () => {
      cy.getSymbols().then((result) => {
        assertSymbolsError(result, 'invalid_access_key');
        expect(result.error.info).to.match(/API Key/i);
      });
    });

    it('rejects an invalid access_key', () => {
      cy.getSymbols('invalid_key_123').then((result) => {
        assertSymbolsError(result, 'invalid_access_key');
      });
    });

    it('rejects an empty access_key', () => {
      cy.getSymbols('').then((result) => {
        assertSymbolsError(result, 'invalid_access_key');
      });
    });
    it('does not return a symbols payload on authentication failure', () => {
      cy.getSymbols('not-a-real-key').then(({ symbols, error }) => {
        expect(symbols).to.be.null;
        expect(error).to.exist;
      });
    });
  });
});
