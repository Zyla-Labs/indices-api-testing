const { PREMIUM_API_KEY } = require('../../support/apiConfig');
const {
  DOC_TIMESERIES,
  getTimeseriesEndDate,
  buildTimeseriesRange,
  assertTimeseriesSuccess,
  assertTimeseriesError,
  assertTimeseriesBehaviorIssue,
  buildRangeOverLimit,
} = require('../../support/timeseriesHelpers');
const { formatDateISO } = require('../../support/historicalHelpers');

describe('GET /timeseries — Premium plan (general)', () => {
  const endDate = getTimeseriesEndDate();
  const shortRange = buildTimeseriesRange(6, endDate);

  describe('positive', () => {
    it('returns HTTP 200 with required parameters (doc example)', () => {
      cy.getTimeseries(PREMIUM_API_KEY, {
        ...DOC_TIMESERIES,
      }).then((result) => {
        assertTimeseriesSuccess(result, DOC_TIMESERIES);
      });
    });

    it('returns rates when start_date and end_date are the same day (same base and symbol)', () => {
      const sameDay = DOC_TIMESERIES.end_date;

      cy.getTimeseries(PREMIUM_API_KEY, {
        start_date: sameDay,
        end_date: sameDay,
        base: 'USD',
        symbols: 'NYA',
      }).then((result) => {
        assertTimeseriesSuccess(result, {
          start_date: sameDay,
          end_date: sameDay,
          symbols: 'NYA',
          base: 'USD',
        });
        expect(result.data.start_date).to.eq(result.data.end_date);
        expect(Object.keys(result.data.rates)).to.have.length(1);
        expect(result.data.rates[sameDay]).to.include.keys('NYA', 'USD');
        expect(result.data.rates[sameDay].NYA).to.be.a('number');
        expect(result.data.rates[sameDay].USD).to.eq(1);
      });
    });

    it('returns daily rates for each day in the range', () => {
      // symbols es obligatorio en timeseries (sin symbols la API responde 400 symbols_not_string).
      cy.getTimeseries(PREMIUM_API_KEY, { ...shortRange, symbols: 'NYA' }).then(({ data }) => {
        expect(data.timeseries).to.be.true;
        Object.entries(data.rates).forEach(([day, rates]) => {
          expect(day).to.match(/^\d{4}-\d{2}-\d{2}$/);
          expect(rates.NYA).to.be.a('number');
        });
      });
    });

    it('uses end_date as yesterday (not today)', () => {
      cy.getTimeseries(PREMIUM_API_KEY, {
        ...shortRange,
        symbols: 'NYA',
      }).then(({ data }) => {
        const today = formatDateISO(new Date());
        expect(data.end_date).to.not.eq(today);
        expect(data.end_date).to.eq(endDate);
      });
    });

    it('supports order=asc', () => {
      cy.getTimeseries(PREMIUM_API_KEY, {
        ...DOC_TIMESERIES,
        order: 'asc',
      }).then((result) => {
        assertTimeseriesSuccess(result, DOC_TIMESERIES);
        const dates = Object.keys(result.data.rates);
        const sorted = [...dates].sort();
        expect(dates).to.deep.equal(sorted);
      });
    });

    it('accepts up to 90 days (premium limit)', () => {
      const range = buildTimeseriesRange(90, endDate);
      cy.getTimeseries(PREMIUM_API_KEY, {
        symbols: 'NYA',
        ...range,
      }).then((result) => {
        assertTimeseriesSuccess(result, { ...range, symbols: 'NYA' });
      });
    });
  });

  describe('negative', () => {
    it('rejects requests without access_key', () => {
      cy.getTimeseries(undefined, { ...shortRange, symbols: 'NYA' }).then(
        (result) => {
          assertTimeseriesError(result, 'invalid_access_key');
        },
      );
    });

    it('rejects an invalid access_key', () => {
      cy.getTimeseries('invalid_key_123', {
        ...shortRange,
        symbols: 'NYA',
      }).then((result) => {
        assertTimeseriesError(result, 'invalid_access_key');
      });
    });

    it('rejects requests without start_date', () => {
      cy.getTimeseries(PREMIUM_API_KEY, {
        end_date: endDate,
        symbols: 'NYA',
      }).then((result) => {
        assertTimeseriesError(result, 'invalid_timeframe');
      });
    });

    it('rejects requests without end_date', () => {
      cy.getTimeseries(PREMIUM_API_KEY, {
        start_date: shortRange.start_date,
        symbols: 'NYA',
      }).then((result) => {
        assertTimeseriesError(result, 'invalid_timeframe');
      });
    });

    it('rejects requests without symbols parameter', () => {
      cy.getTimeseries(PREMIUM_API_KEY, {
        start_date: shortRange.start_date,
        end_date: endDate,
      }).then((result) => {
        assertTimeseriesError(result, 'symbols_not_string');
      });
    });

    it('rejects more than one symbol', () => {
      cy.getTimeseries(PREMIUM_API_KEY, {
        ...shortRange,
        symbols: 'NYA,GSPC',
      }).then((result) => {
        assertTimeseriesError(result, 'invalid_timeframe');
      });
    });

    it('rejects an invalid symbol', () => {
      cy.getTimeseries(PREMIUM_API_KEY, {
        ...shortRange,
        symbols: 'INVALID999',
      }).then((result) => {
        assertTimeseriesError(result, 'invalid_symbol');
      });
    });

    it('rejects a range longer than 90 days', () => {
      const range = buildRangeOverLimit(90, endDate);
      cy.getTimeseries(PREMIUM_API_KEY, {
        symbols: 'NYA',
        ...range,
      }).then((result) => {
        if (result.success) {
          assertTimeseriesBehaviorIssue(result, 'timeframe_over_plan_limit');
        } else {
          assertTimeseriesError(result, 'timeframe_too_long');
        }
      });
    });

    it('rejects when start_date is after end_date', () => {
      cy.getTimeseries(PREMIUM_API_KEY, {
        start_date: endDate,
        end_date: shortRange.start_date,
        symbols: 'NYA',
      }).then((result) => {
        assertTimeseriesError(result, 'no_results');
      });
    });

    // Clientes usan end_date = hoy (revisado en las llamadas reales del 3 al 21/12/2026): se acepta.
    it('accepts end_date as today', () => {
      const today = formatDateISO(new Date());
      const range = { start_date: buildTimeseriesRange(6, today).start_date, end_date: today };
      cy.getTimeseries(PREMIUM_API_KEY, { ...range, symbols: 'NYA' }).then((result) => {
        assertTimeseriesSuccess(result, { ...range, limitCheckOnly: true });
      });
    });

    it('does not return timeseries rates on failure', () => {
      cy.getTimeseries(PREMIUM_API_KEY, {
        ...shortRange,
        symbols: 'INVALID999',
      }).then(({ data }) => {
        expect(data).to.be.null;
      });
    });
  });
});
