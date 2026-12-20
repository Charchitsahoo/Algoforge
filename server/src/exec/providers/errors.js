// Everything a provider can go wrong with, reduced to a few kinds the API knows how to answer.
export class ProviderError extends Error {
  constructor(kind, message, { retryAfterSec = null, httpStatus = null } = {}) {
    super(message);
    this.name = 'ProviderError';
    this.kind = kind; // rate_limited | unavailable | auth | bad_request | timeout
    this.retryAfterSec = retryAfterSec;
    this.httpStatus = httpStatus;
  }
}
