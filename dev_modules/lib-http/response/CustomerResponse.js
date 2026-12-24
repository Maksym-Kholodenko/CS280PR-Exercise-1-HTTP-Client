import { CustomResponse } from "./CustomResponse.js";

// All three successful customer endpoints return the same record shape.
export class CustomerResponse extends CustomResponse {
  getCustomer() {
    if (this.parseError) throw this.parseError;
    return this.getBody();
  }

  getCustomerId() {
    return this.getCustomer()?.customerId;
  }
}
