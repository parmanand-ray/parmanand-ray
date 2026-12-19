/**
 * ============================================================
 *  models/Admin.js — Admin user (jo admin panel me login karta hai)
 * ============================================================
 *  Password kabhi plain text me save nahi hota — bcrypt se "hash" hota hai.
 *  Hash ek tarfa hota hai: hash se wapas password nahi nikal sakte.
 *  Login ke time bcrypt.compare() check karta hai ki password match hua ya nahi.
 * ============================================================
 */
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const adminSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // select: false → normal query me password field aata hi nahi (galti se leak na ho)
    password: { type: String, required: true, minlength: 8, select: false },
    // Forgot password: token ka sirf HASH save hota hai (DB leak ho to bhi link kaam na aaye)
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
  },
  { timestamps: true }, // createdAt / updatedAt apne aap
);

// Save hone se PEHLE: agar password badla hai to use hash kar do
adminSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12); // 12 = salt rounds (zyada = zyada secure, thoda slow)
});

// Login ke waqt password check karne ka method
adminSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

export default mongoose.model("Admin", adminSchema);
