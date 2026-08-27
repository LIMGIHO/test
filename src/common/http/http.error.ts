export class HttpTimeoutError extends Error {}
export class HttpNetworkError extends Error {}
export class HttpResponseError extends Error {
  constructor(public readonly status: number) {
    super(`HTTP request failed with status ${status}`);
  }
}
