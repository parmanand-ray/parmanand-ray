/**
 * ============================================================
 *  models/Message.js — Contact form se aaye messages
 * ============================================================
 *  Website ke contact form se jo bhi message aata hai wo yahan save hota hai.
 *  (Validation messages English me hain kyunki ye website visitor ko dikhte hain.)
 *  Admin panel ke "Messages" page me dikhte hain; `read` se pata chalta hai
 *  ki admin ne padha ya nahi (unread count dashboard pe dikhta hai).
 * ============================================================
 */
import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true, maxlength: 100 },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      maxlength: 150,
      // Simple email format check
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email"],
    },
    subject: { type: String, required: [true, "Subject is required"], trim: true, maxlength: 200 },
    message: { type: String, required: [true, "Message is required"], trim: true, maxlength: 5000 },
    read: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export default mongoose.model("Message", messageSchema);
