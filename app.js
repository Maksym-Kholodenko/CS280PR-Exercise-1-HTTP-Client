// Customer API with in-memory storage for one server session.
import express from "express";
import { logRequest, handleError } from "./server/middleware.js";
import { EDITABLE_FIELDS, parseCustomerId, validateCustomerBody } from "./server/validation.js";

const PORT = Number(process.env.PORT ?? 3000);
const app = express();
const customers = new Map();
let nextCustomerId = 1;

app.use(logRequest);
app.use(express.json());

app.post("/customer/create", (req, res) => {
  const error = validateCustomerBody(req.body, { partial: false });
  if (error) return res.status(400).json({ error });

  const customer = {
    customerId: nextCustomerId++,
    firstName: req.body.firstName.trim(),
    lastName: req.body.lastName.trim(),
    email: req.body.email.trim(),
  };
  customers.set(customer.customerId, customer);
  res.status(201).json(customer);
});

// GET and PATCH share the same ID check and lookup.
function findCustomer(req, res, next) {
  const id = parseCustomerId(req.params.customerId);
  if (id === null) return res.status(400).json({ error: "customerId must be a positive integer" });

  const customer = customers.get(id);
  if (!customer) return res.status(404).json({ error: `Customer ${id} not found` });

  req.customer = customer;
  next();
}

app.get("/customer/:customerId", findCustomer, (req, res) => {
  res.json(req.customer);
});

app.patch("/customer/:customerId", findCustomer, (req, res) => {
  const error = validateCustomerBody(req.body, { partial: true });
  if (error) return res.status(400).json({ error });

  // The Map holds this same object. Omitted fields keep their original values.
  for (const field of EDITABLE_FIELDS) {
    if (Object.hasOwn(req.body, field)) req.customer[field] = req.body[field].trim();
  }
  res.json(req.customer);
});

app.use(handleError);
const server = app.listen(PORT, () => {
  const url = `http://localhost:${server.address().port}`;
  console.log(`[server] listening on ${url}`);
  // A parent test process can use a free port without hard-coding its number.
  process.send?.(url);
});
