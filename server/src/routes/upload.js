/**
 * ============================================================
 *  routes/upload.js — Image / PDF upload (admin only)
 * ============================================================
 *  POST /api/upload  (form-data, field ka naam: "file")
 *  → { url: "..." } wapas milta hai, jise project image / profile photo /
 *    resume field me daal sakte ho.
 *
 *  Do tareeke:
 *   1) Cloudinary keys .env me hain → file Cloudinary pe (free hosting ke liye best)
 *   2) Nahi hain → file server/uploads/ folder me save, URL "/uploads/xyz.png"
 * ============================================================
 */
import { Router } from "express";
import multer from "multer";
import path from "node:path";
import fs from "node:fs/promises";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { v2 as cloudinary } from "cloudinary";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_DIR = path.resolve(__dirname, "../../uploads");

// Sirf ye file types allowed (security: .exe, .html jaisi files nahi)
const ALLOWED = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
};

// memoryStorage → file pehle RAM me aati hai, phir hum decide karte hain kahan save karni hai
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // Max 5 MB
  fileFilter: (req, file, cb) => {
    if (ALLOWED[file.mimetype]) cb(null, true);
    else cb(Object.assign(new Error("Only PNG, JPG, WEBP, GIF or PDF allowed"), { status: 400 }));
  },
});

const useCloudinary = () =>
  process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET;

// Buffer (RAM wali file) ko Cloudinary pe stream karke bhejna
function uploadToCloudinary(file) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "portfolio", resource_type: "auto" }, // auto → image aur pdf dono
      (err, result) => (err ? reject(err) : resolve(result.secure_url)),
    );
    stream.end(file.buffer);
  });
}

router.post("/", requireAuth, upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded (field name: file)" });

  if (useCloudinary()) {
    const url = await uploadToCloudinary(req.file);
    return res.status(201).json({ url });
  }

  // Local save: random naam (taaki do files ka naam takraye nahi + koi path trick na chale)
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ALLOWED[req.file.mimetype]}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, filename), req.file.buffer);
  res.status(201).json({ url: `/uploads/${filename}` });
});

export default router;
