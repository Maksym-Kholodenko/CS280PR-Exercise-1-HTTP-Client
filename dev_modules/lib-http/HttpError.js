// A non-2xx response retains its status, headers and original body.
export class HttpError extends Error {
  constructor(response) {
    super(`HTTP ${response.getStatus()}`);
    this.name = "HttpError";
    this.status = response.getStatus();
    this.response = response;
  }
}
