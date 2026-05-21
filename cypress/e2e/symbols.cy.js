const { PREMIUM_API_KEY } = require('../support/apiConfig');
const { ACTIVE_ALL, ACTIVE_ALL_CODES } = require('../support/activeSymbols');
const { HTTP } = require('../support/expectedHttpStatus');
const { assertSymbolsError } = require('../support/symbolsHelpers');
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
        expect(Object.keys(symbols)).to.have.length(ACTIVE_ALL_CODES.length);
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
        Object.entries(symbols).forEach(([code, name]) => {
          expect(name, code).to.be.a('string').and.not.to.be.empty;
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
