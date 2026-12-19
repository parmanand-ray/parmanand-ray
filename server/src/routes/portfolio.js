/**
 * ============================================================
 *  routes/portfolio.js — Public data (website ke liye) + Profile + Stats
 * ============================================================
 *  GET /api/portfolio  (PUBLIC)  → website ka poora data ek hi call me
 *                                   (sirf visible: true wale items)
 *  GET /api/profile    (ADMIN)   → profile edit karne ke liye
 *  PUT /api/profile    (ADMIN)   → profile save (nahi hai to bana do — upsert)
 *  GET /api/stats      (ADMIN)   → dashboard ke counts + recent messages
 * ============================================================
 */
import { Router } from "express";
import Profile from "../models/Profile.js";
import Message from "../models/Message.js";
import { Project, Experience, Education, Certification, Skill, Testimonial } from "../models/content.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const sort = { order: 1, createdAt: 1 };
const visibleOnly = { visible: { $ne: false } }; // visible false wale chhod do

router.get("/portfolio", async (req, res) => {
  // Promise.all → saari queries ek saath (parallel) chalti hain = fast
  // .lean() → plain JS object (mongoose document se halka/fast)
  const [profile, projects, experiences, education, certifications, skills, testimonials] =
    await Promise.all([
      Profile.findOne().lean(),
      Project.find(visibleOnly).sort(sort).lean(),
      Experience.find(visibleOnly).sort(sort).lean(),
      Education.find(visibleOnly).sort(sort).lean(),
      Certification.find(visibleOnly).sort(sort).lean(),
      Skill.find(visibleOnly).sort(sort).lean(),
      Testimonial.find(visibleOnly).sort(sort).lean(),
    ]);

  // Browser/CDN 60 sec tak cache kare — baar baar DB hit na ho
  res.set("Cache-Control", "public, max-age=60");
  res.json({ profile, projects, experiences, education, certifications, skills, testimonials });
});

router.get("/profile", requireAuth, async (req, res) => {
  res.json(await Profile.findOne());
});

router.put("/profile", requireAuth, async (req, res) => {
  const { _id, __v, createdAt, updatedAt, ...data } = req.body || {}; // eslint-disable-line no-unused-vars
  // upsert: true → document nahi mila to naya bana do
  const profile = await Profile.findOneAndUpdate({}, data, {
    returnDocument: "after", // update ke baad wala (naya) document wapas do
    upsert: true,
    runValidators: true,
    setDefaultsOnInsert: true,
  });
  res.json(profile);
});

router.get("/stats", requireAuth, async (req, res) => {
  const [projects, skills, experiences, testimonials, messages, unread, recentMessages] =
    await Promise.all([
      Project.countDocuments(),
      Skill.countDocuments(),
      Experience.countDocuments(),
      Testimonial.countDocuments(),
      Message.countDocuments(),
      Message.countDocuments({ read: false }),
      Message.find().sort({ createdAt: -1 }).limit(5).lean(),
    ]);
  res.json({ projects, skills, experiences, testimonials, messages, unread, recentMessages });
});

export default router;
