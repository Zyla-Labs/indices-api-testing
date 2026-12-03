const { PREMIUM_API_KEY } = require('../../support/apiConfig');
const { formatUtcDate, lastBusinessDayUtc } = require('../../support/sessionDay');

describe('GET /intraday — último día hábil con velas', () => {
  const symbol = 'GSPC';
  const sessionDay = lastBusinessDayUtc();

  it('pide el último día hábil, no la fecha calendario de hoy', () => {
    const today = formatUtcDate(new Date());
    expect(sessionDay, 'a las 9:00 ART la sesión de EE.UU. todavía no abrió').to.not.eq(today);
    expect(new Date(`${sessionDay}T00:00:00Z`).getUTCDay()).to.be.oneOf([1, 2, 3, 4, 5]);
  });

  it('el último día hábil tiene velas de sesión (precios distintos, no un cierre repetido)', () => {
    cy.apiRequest('/intraday', {
      access_key: PREMIUM_API_KEY,
      symbol,
      base: 'USD',
      date: sessionDay,
      interval: '1h',
    }).then((response) => {
      expect(response.status).to.eq(200);
      const rates = response.body.rates || {};
      const timestamps = Object.keys(rates);
      expect(timestamps.length, `sin velas para ${sessionDay}`).to.be.greaterThan(0);
      expect(timestamps.every((ts) => ts.startsWith(sessionDay))).to.be.true;

      const prices = timestamps
        .map((ts) => {
          const candle = rates[ts];
          if (typeof candle[`USD${symbol}`] === 'number') return candle[`USD${symbol}`];
          return candle[symbol];
        })
        .filter((price) => typeof price === 'number');

      expect(prices.length).to.be.greaterThan(0);
      expect(
        new Set(prices).size,
        `${sessionDay} repite un solo precio: no hubo sesión, solo arrastre del cierre`,
      ).to.be.greaterThan(1);
    });
  });
});
