import { CustomRequest } from "./CustomRequest.js";
import { GetCustomerResponse } from "../response/GetCustomerResponse.js";

export class GetCustomerRequest extends CustomRequest {
  constructor(customerId) {
    super("GET", `/customer/${encodeURIComponent(customerId)}`);
    this.customerId = customerId;
  }

  getCustomerId() { return this.customerId; }

  createResponse(status, headers, text) {
    return new GetCustomerResponse(status, headers, text);
  }
}
