/**
 * ============================================================
 *  server/src/index.js — Backend server ka MAIN file
 * ============================================================
 *  Yahan se Express server start hota hai:
 *   1) Security middlewares (helmet, cors, JSON size limit)
 *   2) Saare API routes jodna
 *   3) MongoDB se connect
 *   4) Pehli baar chalne pe admin account banana (.env ke email/password se)
 *   5) Agar frontend build (../dist) maujood hai to use bhi serve karna
 *      → poori site ek hi server pe deploy ho sakti hai (optional)
 * ============================================================
 */
import express from "express";
import cors from "cors";
import helmet from "helmet";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

import { connectDB } from "./config/db.js";
import Admin from "./models/Admin.js";
import { Project, Experience, Education, Certification, Skill, Testimonial } from "./models/content.js";
import { createCrudRouter } from "./utils/crudRouter.js";
import authRoutes from "./routes/auth.js";
import portfolioRoutes from "./routes/portfolio.js";
import messageRoutes from "./routes/messages.js";
import uploadRoutes, { UPLOAD_DIR } from "./routes/upload.js";
import githubRoutes from "./routes/github.js";
import chatRoutes from "./routes/chat.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 5000;

// JWT_SECRET ke bina login kaam hi nahi karega — shuru me hi rok do
if (!process.env.JWT_SECRET) {
  console.error("❌ JWT_SECRET .env me set nahi hai. server/.env.example dekho.");
  process.exit(1);
}

export const app = express();

// Render/Railway jaise hosting proxy ke peeche hote hain — sahi visitor IP ke liye (rate limit)
app.set("trust proxy", 1);

// ---------- Security middlewares ----------
app.use(
  helmet({
    // Uploaded images doosre domain (frontend) pe bhi dikh sakein
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false, // CSP frontend host (Vercel) sambhalega
  }),
);

// CORS: kaunse websites is API ko call kar sakti hain
const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((s) => s.trim().replace(/\/$/, ""))
  .filter(Boolean);
app.use(
  cors({
    origin: (origin, cb) => {
      // origin nahi (Postman/curl/same-origin) ya list khali (dev) ya list me hai → allow
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) return cb(null, true);
      cb(Object.assign(new Error("Not allowed by CORS"), { status: 403 }));
    },
    // Chat ka "X-Chat-Source" header doosre domain (Vercel) ka JS bhi padh sake
    exposedHeaders: ["X-Chat-Source"],
  }),
);

app.use(express.json({ limit: "1mb" })); // JSON body parse (max 1MB — bade payload se bachav)

// ---------- Routes ----------
app.get("/api/health", (req, res) => res.json({ ok: true, time: new Date().toISOString() }));
app.use("/api/auth", authRoutes);
app.use("/api", portfolioRoutes); // /api/portfolio, /api/profile, /api/stats
app.use("/api/messages", messageRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/github", githubRoutes); // GitHub activity (30 min cache)
app.use("/api/chat", chatRoutes); // AI assistant (Ollama + RAG, fallback ke saath)

// Generic CRUD routes — har model ke liye ek line
app.use("/api/projects", createCrudRouter(Project));
app.use("/api/experiences", createCrudRouter(Experience));
app.use("/api/education", createCrudRouter(Education));
app.use("/api/certifications", createCrudRouter(Certification));
app.use("/api/skills", createCrudRouter(Skill));
app.use("/api/testimonials", createCrudRouter(Testimonial));

// Uploaded files ko public URL pe serve karo: /uploads/abc.png
app.use("/uploads", express.static(UPLOAD_DIR, { maxAge: "30d" }));

// Unknown /api route → 404 JSON
app.use("/api", notFound);

// ---------- (Optional) Frontend build serve karna ----------
// `npm run build` (root folder me) se ../dist banta hai. Wo mila to yahi server site bhi dikhayega.
const distDir = path.resolve(__dirname, "../../dist");
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  // React SPA: /admin jaise kisi bhi path pe index.html bhejo
  app.get("/{*splat}", (req, res) => res.sendFile(path.join(distDir, "index.html")));
}

app.use(errorHandler); // Sabse last me — saare errors yahan aate hain

/** Admin account nahi hai to .env ke ADMIN_EMAIL/ADMIN_PASSWORD se bana do */
async function ensureAdmin() {
  if ((await Admin.countDocuments()) > 0) return;
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.warn("⚠️  Koi admin nahi hai. .env me ADMIN_EMAIL aur ADMIN_PASSWORD set karke restart karo.");
    return;
  }
  await Admin.create({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
  console.log(`👤 Admin account bana: ${ADMIN_EMAIL}`);
}

// ---------- Start ----------
// (Test ke waqt import ho to auto-start na ho — isliye check)
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    await connectDB();
    await ensureAdmin();
    app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  } catch (err) {
    console.error("❌ Server start nahi hua:", err.message);
    process.exit(1);
  }
}

export { ensureAdmin };
