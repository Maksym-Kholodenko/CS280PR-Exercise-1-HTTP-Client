import { CustomRequest } from "./CustomRequest.js";
import { UpdateCustomerResponse } from "../response/UpdateCustomerResponse.js";

export class UpdateCustomerRequest extends CustomRequest {
  constructor(customerId) {
    super("PATCH", `/customer/${encodeURIComponent(customerId)}`);
    this.customerId = customerId;
  }

  getCustomerId() { return this.customerId; }

  setCustomer(changes) {
    return this.setBody(changes);
  }

  createResponse(status, headers, text) {
    return new UpdateCustomerResponse(status, headers, text);
  }
}
