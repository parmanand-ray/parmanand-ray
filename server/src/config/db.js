/**
 * ============================================================
 *  config/db.js — MongoDB se connection
 * ============================================================
 *  Mongoose library MongoDB se baat karne ko aasaan banati hai.
 *  MONGODB_URI .env file se aata hai (Atlas free cluster ka URL).
 * ============================================================
 */
import mongoose from "mongoose";

export async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri) {
    // URI hi nahi diya — saaf error, taaki samajh aaye kya karna hai
    throw new Error("MONGODB_URI .env me set nahi hai. server/.env.example dekho.");
  }

  // Connection ke events — terminal me status dikhta rahe
  mongoose.connection.on("connected", () => console.log("✅ MongoDB connected"));
  mongoose.connection.on("error", (err) => console.error("❌ MongoDB error:", err.message));
  mongoose.connection.on("disconnected", () => console.warn("⚠️  MongoDB disconnected"));

  // serverSelectionTimeoutMS: 10 sec me connect na ho to error (hamesha wait na kare)
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  return mongoose.connection;
}
