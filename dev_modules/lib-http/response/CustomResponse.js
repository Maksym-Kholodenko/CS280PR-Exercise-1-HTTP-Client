// The raw text remains available even when JSON parsing fails.
export class CustomResponse {
  constructor(status, headers, text) {
    this.status = status;
    this.headers = headers;
    this.text = text;
    this.json = undefined;
    this.parseError = null;

    if (text !== "") {
      try {
        this.json = JSON.parse(text);
      } catch (error) {
        this.parseError = error;
      }
    }
  }

  getStatus() { return this.status; }
  getHeaders() { return this.headers; }
  getText() { return this.text; }
  isOk() { return this.status >= 200 && this.status < 300; }
  getBody() { return this.parseError ? this.text : this.json; }
  getError() { return this.json?.error; }
}
