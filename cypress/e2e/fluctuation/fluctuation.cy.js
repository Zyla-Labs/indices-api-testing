const { PREMIUM_API_KEY } = require('../../support/apiConfig');
const {
  DOC_FLUCTUATION,
  DOC_FLUCTUATION_EUR_BASE,
  getFluctuationEndDate,
  buildFluctuationRange,
  assertFluctuationSuccess,
  assertFluctuationError,
  assertFluctuationBehaviorIssue,
  assertFluctuationRateShape,
  buildRangeOverLimit,
} = require('../../support/fluctuationHelpers');
const { formatDateISO } = require('../../support/historicalHelpers');
const { formatUtcDate, lastBusinessDayUtc } = require('../../support/sessionDay');

describe('GET /fluctuation — Premium plan (general)', () => {
  const endDate = getFluctuationEndDate();
  const shortRange = buildFluctuationRange(6, endDate);

  describe('positive', () => {
    it('returns HTTP 200 with required parameters (doc example)', () => {
      cy.getFluctuation(PREMIUM_API_KEY, {
        ...DOC_FLUCTUATION,
      }).then((result) => {
        assertFluctuationSuccess(result, DOC_FLUCTUATION);
      });
    });

    it('returns fluctuation metrics for the requested symbol', () => {
      cy.getFluctuation(PREMIUM_API_KEY, {
        ...DOC_FLUCTUATION,
      }).then(({ data }) => {
        expect(data.fluctuation).to.be.true;
        assertFluctuationRateShape(data.rates.NYA, 'NYA');
      });
    });

    it('supports optional base parameter (EUR)', () => {
      cy.getFluctuation(PREMIUM_API_KEY, {
        ...DOC_FLUCTUATION_EUR_BASE,
      }).then((result) => {
        assertFluctuationSuccess(result, DOC_FLUCTUATION_EUR_BASE);
      });
    });

    it('returns rates when start_date and end_date are the same day', () => {
      const sameDay = DOC_FLUCTUATION.end_date;

      cy.getFluctuation(PREMIUM_API_KEY, {
        start_date: sameDay,
        end_date: sameDay,
        symbols: 'NYA',
        base: 'USD',
      }).then((result) => {
        assertFluctuationSuccess(result, {
          start_date: sameDay,
          end_date: sameDay,
          symbols: 'NYA',
          base: 'USD',
        });
        expect(result.data.start_date).to.eq(result.data.end_date);
        assertFluctuationRateShape(result.data.rates.NYA, 'NYA');
      });
    });

    it('uses the last business day with a session, not calendar today', () => {
      const sessionDay = lastBusinessDayUtc();
      const today = formatUtcDate(new Date());
      expect(sessionDay).to.not.eq(today);

      const range = buildFluctuationRange(5, sessionDay);
      cy.getFluctuation(PREMIUM_API_KEY, {
        ...range,
        symbols: 'NYA',
        base: 'USD',
      }).then((result) => {
        assertFluctuationSuccess(result, { ...range, symbols: 'NYA', base: 'USD' });
      });
    });

    it('uses end_date as yesterday (not today)', () => {
      cy.getFluctuation(PREMIUM_API_KEY, {
        ...shortRange,
        symbols: 'NYA',
      }).then(({ data }) => {
        const today = formatDateISO(new Date());
        expect(data.end_date).to.not.eq(today);
        expect(data.end_date).to.eq(endDate);
      });
    });

    it('accepts up to 90 days (premium limit)', () => {
      const range = buildFluctuationRange(90, endDate);
      cy.getFluctuation(PREMIUM_API_KEY, {
        symbols: 'NYA',
        ...range,
      }).then((result) => {
        assertFluctuationSuccess(result, { ...range, symbols: 'NYA', limitCheckOnly: true });
      });
    });
  });

  describe('negative', () => {
    it('rejects requests without access_key', () => {
      cy.getFluctuation(undefined, { ...shortRange, symbols: 'NYA' }).then(
        (result) => {
          assertFluctuationError(result, 'invalid_access_key');
        },
      );
    });

    it('rejects an invalid access_key', () => {
      cy.getFluctuation('invalid_key_123', {
        ...shortRange,
        symbols: 'NYA',
      }).then((result) => {
        assertFluctuationError(result, 'invalid_access_key');
      });
    });

    it('rejects requests without start_date', () => {
      cy.getFluctuation(PREMIUM_API_KEY, {
        end_date: endDate,
        symbols: 'NYA',
      }).then((result) => {
        assertFluctuationError(result, 'invalid_timeframe');
      });
    });

    it('rejects requests without end_date', () => {
      cy.getFluctuation(PREMIUM_API_KEY, {
        start_date: shortRange.start_date,
        symbols: 'NYA',
      }).then((result) => {
        assertFluctuationError(result, 'invalid_timeframe');
      });
    });

    it('rejects requests without symbols parameter', () => {
      cy.getFluctuation(PREMIUM_API_KEY, {
        start_date: shortRange.start_date,
        end_date: endDate,
      }).then((result) => {
        assertFluctuationError(result, 'symbols_not_string');
      });
    });

    it('rejects more than one symbol', () => {
      cy.getFluctuation(PREMIUM_API_KEY, {
        ...shortRange,
        symbols: 'NYA,GSPC',
      }).then((result) => {
        assertFluctuationError(result, 'invalid_timeframe');
      });
    });

    it('rejects an invalid symbol', () => {
      cy.getFluctuation(PREMIUM_API_KEY, {
        ...shortRange,
        symbols: 'INVALID999',
      }).then((result) => {
        assertFluctuationError(result, 'invalid_symbol');
      });
    });

    it('rejects a range longer than 90 days', () => {
      const range = buildRangeOverLimit(90, endDate);
      cy.getFluctuation(PREMIUM_API_KEY, {
        symbols: 'NYA',
        ...range,
      }).then((result) => {
        if (result.success) {
          assertFluctuationBehaviorIssue(result, 'timeframe_over_plan_limit');
        } else {
          assertFluctuationError(result, 'timeframe_too_long');
        }
      });
    });

    it('rejects when start_date is after end_date', () => {
      cy.getFluctuation(PREMIUM_API_KEY, {
        start_date: endDate,
        end_date: shortRange.start_date,
        symbols: 'NYA',
      }).then((result) => {
        assertFluctuationError(result, 'no_results');
      });
    });

    // Clientes usan end_date = hoy (revisado en las llamadas reales del 3 al 21/12/2026): se acepta.
    it('accepts end_date as today', () => {
      const today = formatDateISO(new Date());
      const range = { start_date: buildFluctuationRange(6, today).start_date, end_date: today };
      cy.getFluctuation(PREMIUM_API_KEY, { ...range, symbols: 'NYA' }).then((result) => {
        assertFluctuationSuccess(result, { ...range, limitCheckOnly: true });
      });
    });

    it('does not return fluctuation rates on failure', () => {
      cy.getFluctuation(PREMIUM_API_KEY, {
        ...shortRange,
        symbols: 'INVALID999',
      }).then(({ data }) => {
        expect(data).to.be.null;
      });
    });
  });
});
