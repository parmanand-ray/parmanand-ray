/**
 * ============================================================
 *  routes/auth.js — Admin login / logout / password change
 * ============================================================
 *  POST /api/auth/login     → email + password → JWT token
 *  GET  /api/auth/me        → token valid hai? admin ka email
 *  PUT  /api/auth/password  → password badlo (purana password zaroori)
 * ============================================================
 */
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import Admin from "../models/Admin.js";
import { requireAuth, signToken } from "../middleware/auth.js";

const router = Router();

// Brute-force se bachav: 15 minute me sirf 10 login try
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { message: "Too many login attempts. Try again in 15 minutes." },
});

router.post("/login", loginLimiter, async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  // `+password` → normally password select nahi hota (select:false), yahan chahiye
  const admin = await Admin.findOne({ email: String(email).toLowerCase().trim() }).select("+password");

  // Email galat ho ya password — dono me SAME message (attacker ko hint na mile)
  if (!admin || !(await admin.comparePassword(String(password)))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  res.json({ token: signToken(admin._id.toString()), email: admin.email });
});

router.get("/me", requireAuth, async (req, res) => {
  const admin = await Admin.findById(req.adminId);
  if (!admin) return res.status(401).json({ message: "Admin not found" });
  res.json({ email: admin.email });
});

router.put("/password", requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ message: "New password kam se kam 8 characters ka hona chahiye" });
  }
  const admin = await Admin.findById(req.adminId).select("+password");
  if (!admin || !(await admin.comparePassword(String(currentPassword || "")))) {
    return res.status(401).json({ message: "Current password galat hai" });
  }
  admin.password = String(newPassword); // pre("save") hook ise hash karega
  await admin.save();
  res.json({ message: "Password updated" });
});

export default router;
