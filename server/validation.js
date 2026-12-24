// POST requires all three fields. PATCH accepts any nonempty subset.
export const EDITABLE_FIELDS = ["firstName", "lastName", "email"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseCustomerId(raw) {
  if (!/^\d+$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

// Validation finishes before the route changes the stored record.
export function validateCustomerBody(body, { partial }) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "Request body must be a JSON object";
  }
  if (Object.hasOwn(body, "customerId")) return "customerId is assigned by the server";

  const keys = Object.keys(body);
  if (!keys.length) return "Request body must contain at least one field";

  for (const key of keys) {
    if (!EDITABLE_FIELDS.includes(key)) return `Unknown field: ${key}`;
    if (typeof body[key] !== "string" || !body[key].trim()) {
      return `${key} must be a non-empty string`;
    }
  }

  if (Object.hasOwn(body, "email") && !EMAIL_PATTERN.test(body.email.trim())) {
    return "email must be a valid email address";
  }

  if (!partial) {
    const missing = EDITABLE_FIELDS.filter(field => !Object.hasOwn(body, field));
    if (missing.length) return `Missing required field(s): ${missing.join(", ")}`;
  }
  return null;
}
