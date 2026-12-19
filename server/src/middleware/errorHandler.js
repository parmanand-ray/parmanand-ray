/**
 * ============================================================
 *  middleware/errorHandler.js — Saare errors ek jagah handle
 * ============================================================
 *  Express 5 me async route me error aaye to wo apne aap yahan aa jaata hai.
 *  Yahan hum error ko samajhkar user ko saaf message bhejte hain
 *  (aur server crash nahi hota).
 * ============================================================
 */

// Koi route match nahi hua → 404
export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Mongoose validation error (jaise required field khali) → 400 + saare messages
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors).map((e) => e.message).join(", ");
    return res.status(400).json({ message });
  }
  // Galat ID format (jaise /api/projects/abc) → 400
  if (err.name === "CastError") {
    return res.status(400).json({ message: `Invalid ${err.path}` });
  }
  // Duplicate unique field (jaise same email) → 409
  if (err.code === 11000) {
    return res.status(409).json({ message: "Already exists" });
  }
  // Multer (file upload) errors — jaise file bahut badi
  if (err.name === "MulterError") {
    return res.status(400).json({ message: err.code === "LIMIT_FILE_SIZE" ? "File too large (max 5MB)" : err.message });
  }

  // Baaki sab → 500. Error terminal me print, user ko generic message
  const status = err.status || 500;
  if (status >= 500) console.error("💥", err);
  res.status(status).json({ message: status >= 500 ? "Something went wrong on the server" : err.message });
}
