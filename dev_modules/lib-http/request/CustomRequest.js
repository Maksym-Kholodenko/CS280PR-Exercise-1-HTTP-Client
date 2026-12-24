import { CustomResponse } from "../response/CustomResponse.js";

// A reusable description of a request, independent of the server address.
export class CustomRequest {
  constructor(method, path) {
    this.method = method.toUpperCase();
    this.path = path;
    this.headers = new Headers();
    this.body = null;
  }

  getMethod() { return this.method; }
  getPath() { return this.path; }
  getHeaders() { return this.headers; }
  getBody() { return this.body; }

  setPath(path) {
    this.path = path;
    return this;
  }

  setHeaders(headers) {
    this.headers = new Headers(headers);
    return this;
  }

  setHeader(name, value) {
    this.headers.set(name, value);
    return this;
  }

  // A JSON string is already serialized. Objects need one conversion.
  setBody(body) {
    if (body == null) this.body = null;
    else this.body = typeof body === "string" ? body : JSON.stringify(body);
    return this;
  }

  toRequest(baseUrl) {
    const headers = new Headers(this.headers);
    const init = { method: this.method, headers };
    if (this.body !== null && this.method !== "GET" && this.method !== "HEAD") {
      if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
      init.body = this.body;
    }
    return new Request(new URL(this.path, baseUrl), init);
  }

  // Subclasses choose the matching response without changing HttpClient.
  createResponse(status, headers, text) {
    return new CustomResponse(status, headers, text);
  }
}
