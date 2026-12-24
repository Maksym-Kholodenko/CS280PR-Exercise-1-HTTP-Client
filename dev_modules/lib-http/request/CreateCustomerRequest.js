import { CustomRequest } from "./CustomRequest.js";
import { CreateCustomerResponse } from "../response/CreateCustomerResponse.js";

export class CreateCustomerRequest extends CustomRequest {
  constructor(customer) {
    super("POST", "/customer/create");
    this.customer = null;
    if (customer !== undefined) this.setCustomer(customer);
  }

  getCustomer() { return this.customer; }

  setCustomer(customer) {
    this.customer = customer;
    return this.setBody(customer);
  }

  createResponse(status, headers, text) {
    return new CreateCustomerResponse(status, headers, text);
  }
}
