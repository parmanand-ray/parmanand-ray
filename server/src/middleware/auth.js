/**
 * ============================================================
 *  middleware/auth.js — Admin routes ki "chowkidari"
 * ============================================================
 *  Middleware = ek function jo route se PEHLE chalta hai.
 *  `requireAuth` check karta hai ki request ke saath valid JWT token hai:
 *    Header:  Authorization: Bearer <token>
 *  Token sahi → req.adminId set karke aage jaane do (next())
 *  Token galat/missing → 401 Unauthorized
 * ============================================================
 */
import jwt from "jsonwebtoken";

// Login ke baad token banana (7 din valid)
export function signToken(adminId) {
  return jwt.sign({ sub: adminId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Login required" });
  }

  try {
    // verify: signature check + expiry check. Galat ho to error throw karta hai
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.adminId = payload.sub;
    next();
  } catch {
    return res.status(401).json({ message: "Session expired, please login again" });
  }
}
