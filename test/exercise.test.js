import test from "node:test";
import assert from "node:assert/strict";
import { fork } from "node:child_process";
import { once } from "node:events";
import { HttpClient, HttpError, UpdateCustomerRequest, GetCustomerRequest } from "lib-http";

test("built server and client", { timeout: 15000 }, async t => {
  // Port zero lets the OS choose a free port even if the demo is running.
  const server = fork("./dist/app.cjs", [], { env: { ...process.env, PORT: "0" } });
  t.after(() => server.kill());
  const [url] = await once(server, "message");

  const demo = fork("./dist/index.cjs", [], { env: { ...process.env, CUSTOMER_URL: url } });
  t.after(() => { if (demo.exitCode === null) demo.kill(); });
  const [code] = await once(demo, "exit");
  assert.equal(code, 0, "The six client checks must pass");

  // The demo created one record. A rejected update must leave it intact.
  const client = new HttpClient(url);
  const changeId = new UpdateCustomerRequest(1).setCustomer({ customerId: 2, email: "other@example.com" });
  await assert.rejects(client.send(changeId), error => error instanceof HttpError && error.status === 400);
  const saved = await client.send(new GetCustomerRequest(1));
  assert.equal(saved.getCustomerId(), 1);
  assert.equal(saved.getCustomer().email, "ada.lovelace@example.com");
});
