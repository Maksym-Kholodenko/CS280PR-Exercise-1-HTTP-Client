import { CustomRequest } from "./request/CustomRequest.js";
import { HttpError } from "./HttpError.js";

// Shared transport for every request type. The application selects the server.
export class HttpClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  async send(request) {
    if (!(request instanceof CustomRequest)) {
      throw new TypeError("send() expects a CustomRequest instance");
    }

    const httpRequest = request.toRequest(this.baseUrl);
    console.log(`[client] request ${httpRequest.method} ${httpRequest.url}`);

    let response;
    let text;
    try {
      response = await fetch(httpRequest);
      text = await response.text();
    } catch (cause) {
      throw new Error(`Network failure for ${httpRequest.url}`, { cause });
    }

    // A completed network transfer can still carry an HTTP error.
    const result = request.createResponse(response.status, response.headers, text);
    console.log(`[client] response ${httpRequest.method} ${httpRequest.url} status=${result.getStatus()}`);
    if (!result.isOk()) throw new HttpError(result);
    return result;
  }
}
