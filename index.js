// Customer workflow and expected outcomes for the local API.
import assert from "node:assert/strict";
import {
  HttpClient,
  HttpError,
  CreateCustomerRequest,
  GetCustomerRequest,
  UpdateCustomerRequest,
} from "lib-http";

async function main() {
  const client = new HttpClient(process.env.CUSTOMER_URL || "http://localhost:3000");
  const ada = { firstName: "Ada", lastName: "Lovelace", email: "ada@example.com" };

  // Only the server assigns an ID. Each later operation uses that same ID.
  const created = await client.send(new CreateCustomerRequest(ada));
  assert.equal(created.getStatus(), 201);
  const id = created.getCustomerId();
  assert.ok(Number.isSafeInteger(id) && id > 0);
  console.log("[client] created customerId", id);

  const original = await client.send(new GetCustomerRequest(id));
  assert.equal(original.getStatus(), 200);
  assert.deepEqual(original.getCustomer(), { customerId: id, ...ada });

  const email = "ada.lovelace@example.com";
  const update = new UpdateCustomerRequest(id).setCustomer({ email });
  const updated = await client.send(update);
  assert.equal(updated.getStatus(), 200);
  assert.equal(updated.getCustomer().email, email);

  // A separate read verifies persistence and checks that both names survived.
  const saved = await client.send(new GetCustomerRequest(id));
  assert.equal(saved.getStatus(), 200);
  assert.deepEqual(saved.getCustomer(), { customerId: id, ...ada, email });
  console.log("[client] saved email", saved.getCustomer().email);

  // The server issues sequential IDs, so this ID has not been assigned yet.
  await assert.rejects(
    client.send(new GetCustomerRequest(id + 1000)),
    error => error instanceof HttpError && error.status === 404
  );

  const invalid = { firstName: "Grace", lastName: "Hopper", email: "not-an-email" };
  await assert.rejects(
    client.send(new CreateCustomerRequest(invalid)),
    error => error instanceof HttpError && error.status === 400
  );

  console.log("[client] all checks passed");
}

main().catch(error => {
  console.error("[client] fatal", error);
  process.exitCode = 1;
});
