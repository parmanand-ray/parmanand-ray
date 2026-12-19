/**
 * ============================================================
 *  routes/messages.js — Contact form messages
 * ============================================================
 *  POST   /api/messages      (PUBLIC) → website visitor message bhejta hai
 *  GET    /api/messages      (ADMIN)  → saare messages (naye pehle)
 *  PATCH  /api/messages/:id  (ADMIN)  → read / unread mark karo
 *  DELETE /api/messages/:id  (ADMIN)  → delete
 * ============================================================
 */
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import Message from "../models/Message.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// Spam se bachav: ek IP se 10 minute me max 5 messages
const contactLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  message: { message: "Too many messages. Please try again later." },
});

router.post("/", contactLimiter, async (req, res) => {
  // Sirf yahi 4 fields lo — `read` jaisa field visitor set na kar paaye
  const { name, email, subject, message } = req.body || {};
  const saved = await Message.create({ name, email, subject, message });
  res.status(201).json({ message: "Message received", id: saved._id });
});

router.get("/", requireAuth, async (req, res) => {
  res.json(await Message.find().sort({ createdAt: -1 }));
});

router.patch("/:id", requireAuth, async (req, res) => {
  const msg = await Message.findByIdAndUpdate(
    req.params.id,
    { read: Boolean(req.body?.read) },
    { returnDocument: "after" },
  );
  if (!msg) return res.status(404).json({ message: "Message not found" });
  res.json(msg);
});

router.delete("/:id", requireAuth, async (req, res) => {
  const msg = await Message.findByIdAndDelete(req.params.id);
  if (!msg) return res.status(404).json({ message: "Message not found" });
  res.json({ message: "Deleted" });
});

export default router;
