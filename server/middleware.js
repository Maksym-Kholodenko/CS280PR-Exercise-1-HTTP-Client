// Logging starts before JSON parsing so malformed requests also have a status.
export function logRequest(req, res, next) {
  console.log(`[server] request ${req.method} ${req.originalUrl}`);
  res.on("finish", () => {
    console.log(`[server] response ${req.method} ${req.originalUrl} status=${res.statusCode}`);
  });
  next();
}

// Express identifies error middleware by its four parameters.
export function handleError(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Malformed JSON body" });
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: "Invalid request body" });
  }
  console.error("[server] unhandled error", err.message);
  res.status(500).json({ error: "Internal server error" });
}
