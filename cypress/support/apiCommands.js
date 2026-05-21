const { API_BASE_URL } = require('./apiConfig');
const { trackLastRequestUrl } = require('./requestUrl');
const { markRequestSent } = require('./rateLimit');
const { parseConvertResponse } = require('./convertResponse');
const { parseTimeseriesResponse } = require('./timeseriesResponse');
const { parseFluctuationResponse } = require('./fluctuationResponse');
const { parseOhlcResponse } = require('./ohlcResponse');
const { parseHistoricalResponse } = require('./historicalResponse');
const { parseLatestResponse } = require('./latestResponse');
const { parseSymbolsResponse } = require('./symbolsResponse');
function registerApiCommands() {
  Cypress.Commands.add('apiRequest', (path, qs = {}, options = {}) => {
    const accessKey = qs.access_key;
    const requestUrl = trackLastRequestUrl(path, qs);

    const throttle = accessKey ? cy.waitForRateLimit(accessKey) : cy.wrap(null);

    return throttle.then(() => {
      markRequestSent(accessKey);

      return cy.request({
        method: options.method || 'GET',
        url: `${API_BASE_URL}${path}`,
        qs,
        failOnStatusCode: false,
        ...options,
      });
    }).then((response) => {
      response.requestUrl = requestUrl;
      return response;
    });
  });

  Cypress.Commands.add('getSymbols', (accessKey) => {
    const qs = accessKey === undefined ? {} : { access_key: accessKey };

    return cy.apiRequest('/symbols', qs).then((response) => {
      const parsed = parseSymbolsResponse(response.body);

      return {
        response,
        requestUrl: response.requestUrl,
        ...parsed,
      };
    });
  });

  Cypress.Commands.add('getLatest', (accessKey, params = {}) => {
    const qs = { ...params };
    if (accessKey !== undefined) {
      qs.access_key = accessKey;
    }

    return cy.apiRequest('/latest', qs).then((response) => {
      const parsed = parseLatestResponse(response.body);

      return {
        response,
        requestUrl: response.requestUrl,
        ...parsed,
      };
    });
  });

  Cypress.Commands.add('getHistorical', (accessKey, date, params = {}) => {
    const qs = { ...params };
    if (accessKey !== undefined) {
      qs.access_key = accessKey;
    }

    return cy.apiRequest(`/${date}`, qs).then((response) => {
      const parsed = parseHistoricalResponse(response.body);

      return {
        response,
        requestUrl: response.requestUrl,
        ...parsed,
      };
    });
  });

  Cypress.Commands.add('getTimeseries', (accessKey, params = {}) => {
    const qs = { ...params };
    if (accessKey !== undefined) {
      qs.access_key = accessKey;
    }

    return cy.apiRequest('/timeseries', qs).then((response) => {
      const parsed = parseTimeseriesResponse(response.body);

      return {
        response,
        requestUrl: response.requestUrl,
        ...parsed,
      };
    });
  });

  Cypress.Commands.add('getFluctuation', (accessKey, params = {}) => {
    const qs = { ...params };
    if (accessKey !== undefined) {
      qs.access_key = accessKey;
    }

    return cy.apiRequest('/fluctuation', qs).then((response) => {
      const parsed = parseFluctuationResponse(response.body);

      return {
        response,
        requestUrl: response.requestUrl,
        ...parsed,
      };
    });
  });

  Cypress.Commands.add('getOhlc', (accessKey, date, params = {}) => {
    const qs = { ...params };
    if (accessKey !== undefined) {
      qs.access_key = accessKey;
    }

    return cy.apiRequest(`/open-high-low-close/${date}`, qs).then((response) => {
      const parsed = parseOhlcResponse(response.body);

      return {
        response,
        requestUrl: response.requestUrl,
        ...parsed,
      };
    });
  });

  Cypress.Commands.add('getConvert', (accessKey, params = {}) => {
    const qs = { ...params };
    if (accessKey !== undefined) {
      qs.access_key = accessKey;
    }

    return cy.apiRequest('/convert', qs).then((response) => {
      const parsed = parseConvertResponse(response.body);

      return {
        response,
        requestUrl: response.requestUrl,
        ...parsed,
      };
    });
  });
}
module.exports = {
  registerApiCommands,
};
