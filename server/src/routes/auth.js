/**
 * ============================================================
 *  routes/auth.js — Admin login / logout / password change
 * ============================================================
 *  POST /api/auth/login     → email + password → JWT token
 *  GET  /api/auth/me        → token valid hai? admin ka email
 *  PUT  /api/auth/password  → password badlo (purana password zaroori)
 *  POST /api/auth/forgot    → email pe password reset link bhejo
 *  POST /api/auth/reset     → link ke token + naya password → password badlo
 * ============================================================
 */
import crypto from "node:crypto";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import Admin from "../models/Admin.js";
import { requireAuth, signToken } from "../middleware/auth.js";
import { mailConfigured, sendMail } from "../utils/mailer.js";

const RESET_TTL_MS = 30 * 60 * 1000; // reset link 30 minute tak hi chalega
const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");

// Forgot pe limit: 15 minute me 5 email (inbox spam se bachav)
const forgotLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: { message: "Too many requests. Try again in 15 minutes." },
});
// Reset pe alag limit: 15 minute me 10 try (token guessing se bachav, par galat password type karne ki gunjaish)
const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { message: "Too many attempts. Try again in 15 minutes." },
});

// Website ka public URL (reset link isi se banta hai). APP_URL nahi hai to CLIENT_URL ka pehla URL
const appUrl = () =>
  (process.env.APP_URL || (process.env.CLIENT_URL || "").split(",")[0] || "http://localhost:5173").trim().replace(/\/$/, "");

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

// Har case me YAHI jawab — taaki koi ye pata na kar sake ki kaunsa email admin ka hai
const GENERIC_FORGOT = { message: "If that email belongs to the admin, a reset link has been sent." };

router.post("/forgot", forgotLimiter, async (req, res) => {
  const email = String(req.body?.email || "").toLowerCase().trim();
  if (!email) return res.status(400).json({ message: "Email is required" });

  const admin = await Admin.findOne({ email });
  if (!admin) return res.json(GENERIC_FORGOT);

  // Random token banao; user ko asli token jaata hai, DB me sirf uska hash
  const token = crypto.randomBytes(32).toString("hex");
  admin.resetTokenHash = sha256(token);
  admin.resetTokenExpires = new Date(Date.now() + RESET_TTL_MS); // naya request purane link ko bekaar kar deta hai
  await admin.save();

  const link = `${appUrl()}/admin/reset-password?token=${token}`;

  if (!mailConfigured()) {
    // SMTP nahi hai: local pe link console me dikhao (test ke liye); production me token kabhi log nahi
    if (process.env.NODE_ENV !== "production") console.log(`🔑 Password reset link (dev only): ${link}`);
    else console.warn("⚠️  Password reset maanga gaya, par SMTP set nahi hai — email nahi gaya.");
    return res.json(GENERIC_FORGOT);
  }

  try {
    await sendMail({
      to: admin.email,
      subject: "Reset your portfolio admin password",
      text: `Someone asked to reset the admin password.\n\nOpen this link within 30 minutes to set a new password:\n${link}\n\nIf this wasn't you, ignore this email — your password stays the same.`,
      html: `<div style="font-family:system-ui,sans-serif;max-width:480px;margin:auto;padding:24px;color:#0f172a">
        <h2 style="margin:0 0 12px">Reset your admin password</h2>
        <p>Someone asked to reset the portfolio admin password. This link works for <b>30 minutes</b>.</p>
        <p style="margin:24px 0"><a href="${link}" style="background:#0d9488;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;display:inline-block">Set a new password</a></p>
        <p style="font-size:13px;color:#64748b">If this wasn't you, ignore this email — your password stays the same.</p></div>`,
    });
  } catch (err) {
    // Email fail hua to bhi user ko generic jawab; asli wajah sirf server log me
    console.error("Reset email failed:", err.message);
  }
  res.json(GENERIC_FORGOT);
});

router.post("/reset", resetLimiter, async (req, res) => {
  const { token, password } = req.body || {};
  if (!token || typeof token !== "string") return res.status(400).json({ message: "Reset link is invalid" });
  if (!password || String(password).length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters" });
  }

  // Token ka hash match + expiry abhi baaki ho
  const admin = await Admin.findOne({
    resetTokenHash: sha256(token),
    resetTokenExpires: { $gt: new Date() },
  });
  if (!admin) return res.status(400).json({ message: "This reset link is invalid or has expired. Request a new one." });

  admin.password = String(password); // pre("save") hook hash karega
  admin.resetTokenHash = undefined; // ek baar use ho gaya → link khatam
  admin.resetTokenExpires = undefined;
  await admin.save();
  res.json({ message: "Password updated. You can log in now." });
});

export default router;
