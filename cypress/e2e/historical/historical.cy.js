const { PREMIUM_API_KEY } = require('../../support/apiConfig');
const { getSymbolsParam } = require('../../support/activeSymbols');
const { parseSymbolsList } = require('../../support/latestHelpers');
const {
  DOC_HISTORICAL_DATE,
  DOC_EXAMPLE_SYMBOLS,
  getPreviousBusinessDay,
  assertHistoricalSuccess,
  assertHistoricalError,
} = require('../../support/historicalHelpers');

const DOC_MULTI_SYMBOLS = 'NYA,EGX-30,GSPC';

describe('GET /{date} — Premium plan (general)', () => {
  describe('positive', () => {
    it('returns HTTP 200 with required parameters', () => {
      cy.getHistorical(PREMIUM_API_KEY, DOC_HISTORICAL_DATE, {
        base: 'USD',
        symbols: DOC_EXAMPLE_SYMBOLS,
      }).then((result) => {
        assertHistoricalSuccess(result, {
          date: DOC_HISTORICAL_DATE,
          symbols: DOC_EXAMPLE_SYMBOLS,
          base: 'USD',
        });
      });
    });

    it('returns historical rates for the documentation example', () => {
      cy.getHistorical(PREMIUM_API_KEY, DOC_HISTORICAL_DATE, {
        symbols: DOC_EXAMPLE_SYMBOLS,
      }).then(({ data }) => {
        expect(data.historical).to.be.true;
        expect(data.date).to.eq(DOC_HISTORICAL_DATE);
        expect(data.rates.NYA).to.be.a('number');
        expect(data.rates.USD).to.eq(1);
      });
    });

    it('returns rates for multiple symbols', () => {
      cy.getHistorical(PREMIUM_API_KEY, DOC_HISTORICAL_DATE, {
        symbols: DOC_MULTI_SYMBOLS,
      }).then((result) => {
        assertHistoricalSuccess(result, {
          date: DOC_HISTORICAL_DATE,
          symbols: DOC_MULTI_SYMBOLS,
        });
        const codes = parseSymbolsList(DOC_MULTI_SYMBOLS);
        codes.forEach((code) => {
          expect(result.data.rates[code]).to.be.a('number');
        });
      });
    });

    it('defaults base to USD when base is omitted', () => {
      cy.getHistorical(PREMIUM_API_KEY, DOC_HISTORICAL_DATE, {
        symbols: 'GSPC',
      }).then((result) => {
        assertHistoricalSuccess(result, {
          date: DOC_HISTORICAL_DATE,
          symbols: 'GSPC',
          base: 'USD',
        });
        expect(result.data.rates.USD).to.eq(1);
      });
    });

    it('supports a custom base currency', () => {
      cy.getHistorical(PREMIUM_API_KEY, DOC_HISTORICAL_DATE, {
        base: 'EUR',
        symbols: 'GSPC',
      }).then((result) => {
        assertHistoricalSuccess(result, {
          date: DOC_HISTORICAL_DATE,
          symbols: 'GSPC',
          base: 'EUR',
        });
      });
    });

    it('returns numeric rates for every requested symbol', () => {
      cy.getHistorical(PREMIUM_API_KEY, DOC_HISTORICAL_DATE, {
        symbols: 'BTC,EUR,GSPC',
      }).then(({ data }) => {
        ['BTC', 'EUR', 'GSPC'].forEach((code) => {
          expect(data.rates[code]).to.be.a('number');
        });
      });
    });

    it('returns data for the previous business day (Mon → Fri)', () => {
      const previousBusinessDay = getPreviousBusinessDay();
      const todayDow = new Date().getDay();
      const prevDate = new Date(`${previousBusinessDay}T12:00:00`);

      if (todayDow === 1) {
        expect(prevDate.getDay(), 'Monday should request Friday').to.eq(5);
      } else if (todayDow === 0 || todayDow === 6) {
        expect(prevDate.getDay(), 'weekend should request Friday').to.eq(5);
      }

      cy.getHistorical(PREMIUM_API_KEY, previousBusinessDay, {
        symbols: 'GSPC',
      }).then((result) => {
        assertHistoricalSuccess(result, {
          date: previousBusinessDay,
          symbols: 'GSPC',
        });
      });
    });

    it('accepts up to 20 symbols (premium limit)', () => {
      const symbols = getSymbolsParam(20);
      cy.getHistorical(PREMIUM_API_KEY, DOC_HISTORICAL_DATE, {
        symbols,
      }).then((result) => {
        assertHistoricalSuccess(result, {
          date: DOC_HISTORICAL_DATE,
          symbols,
          requireAllSymbolRates: false,
        });
      });
    });
  });

  describe('negative', () => {
    it('rejects requests without access_key', () => {
      cy.getHistorical(undefined, DOC_HISTORICAL_DATE, {
        symbols: 'NYA',
      }).then((result) => {
        assertHistoricalError(result, 'invalid_access_key');
      });
    });

    it('rejects an invalid access_key', () => {
      cy.getHistorical('invalid_key_123', DOC_HISTORICAL_DATE, {
        symbols: 'NYA',
      }).then((result) => {
        assertHistoricalError(result, 'invalid_access_key');
      });
    });

    it('rejects an empty access_key', () => {
      cy.getHistorical('', DOC_HISTORICAL_DATE, { symbols: 'NYA' }).then(
        (result) => {
          assertHistoricalError(result, 'invalid_access_key');
        },
      );
    });

    it('rejects requests without symbols parameter', () => {
      cy.getHistorical(PREMIUM_API_KEY, DOC_HISTORICAL_DATE).then((result) => {
        assertHistoricalError(result, 'symbols_not_string');
      });
    });

    it('rejects an empty symbols parameter', () => {
      cy.getHistorical(PREMIUM_API_KEY, DOC_HISTORICAL_DATE, {
        symbols: '',
      }).then((result) => {
        assertHistoricalError(result, 'symbols_not_string');
      });
    });

    it('rejects invalid symbols', () => {
      cy.getHistorical(PREMIUM_API_KEY, DOC_HISTORICAL_DATE, {
        symbols: 'INVALID999',
      }).then((result) => {
        assertHistoricalError(result, 'invalid_symbol');
      });
    });

    it('rejects an invalid base currency', () => {
      cy.getHistorical(PREMIUM_API_KEY, DOC_HISTORICAL_DATE, {
        symbols: 'NYA',
        base: 'INVALID999',
      }).then((result) => {
        assertHistoricalError(result, 'invalid_base');
      });
    });

    it('rejects more than 20 symbols', () => {
      cy.getHistorical(PREMIUM_API_KEY, DOC_HISTORICAL_DATE, {
        symbols: getSymbolsParam(21),
      }).then((result) => {
        assertHistoricalError(result, 'max_symbols_exceeded');
      });
    });

    it('rejects an invalid calendar date', () => {
      cy.getHistorical(PREMIUM_API_KEY, '2024-13-40', {
        symbols: 'NYA',
      }).then((result) => {
        assertHistoricalError(result, 'invalid_date');
      });
    });

    it('rejects a date that is not YYYY-MM-DD', () => {
      cy.getHistorical(PREMIUM_API_KEY, '09-10-2024', {
        symbols: 'NYA',
      }).then((result) => {
        assertHistoricalError(result, 'invalid_date');
      });
    });

    it('returns no_results for a future date', () => {
      cy.getHistorical(PREMIUM_API_KEY, '2030-01-01', {
        symbols: 'NYA',
      }).then((result) => {
        assertHistoricalError(result, 'no_results');
      });
    });

    it('returns no_results for a date before data availability', () => {
      cy.getHistorical(PREMIUM_API_KEY, '2024-09-01', {
        symbols: 'NYA',
      }).then((result) => {
        assertHistoricalError(result, 'no_results');
      });
    });

    it('does not return rates on failure', () => {
      cy.getHistorical(PREMIUM_API_KEY, DOC_HISTORICAL_DATE, {
        symbols: 'NOTREAL',
      }).then(({ data }) => {
        expect(data).to.be.null;
      });
    });
  });
});
