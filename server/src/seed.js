/**
 * ============================================================
 *  seed.js — MongoDB me shuruati (default) data daalna
 * ============================================================
 *  Chalane ka tareeka (server folder me):
 *    npm run seed            → sirf KHALI collections me data daalega (safe)
 *    npm run seed -- --force → PURANA DATA DELETE karke dobara daalega ⚠️
 *
 *  Data `src/data/defaultData.js` (frontend wali file) se aata hai —
 *  yaani jo content abhi website pe hai, wahi database me chala jaayega.
 *  Uske baad sab kuch admin panel se edit karo.
 * ============================================================
 */
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import Profile from "./models/Profile.js";
import { Project, Experience, Education, Certification, Skill, Testimonial } from "./models/content.js";
import {
  defaultProfile,
  defaultProjects,
  defaultExperiences,
  defaultEducation,
  defaultCertifications,
  defaultSkills,
  defaultTestimonials,
} from "../../src/data/defaultData.js";

const force = process.argv.includes("--force");

// [Model, data, naam] — har collection ke liye
const jobs = [
  [Project, defaultProjects, "projects"],
  [Experience, defaultExperiences, "experiences"],
  [Education, defaultEducation, "education"],
  [Certification, defaultCertifications, "certifications"],
  [Skill, defaultSkills, "skills"],
  [Testimonial, defaultTestimonials, "testimonials"],
];

try {
  await connectDB();

  // Profile (single document)
  if (force) await Profile.deleteMany({});
  if ((await Profile.countDocuments()) === 0) {
    await Profile.create(defaultProfile);
    console.log("✔ profile added");
  } else {
    console.log("• profile already exists — skipped");
  }

  // Baaki collections
  for (const [Model, data, name] of jobs) {
    if (force) await Model.deleteMany({});
    if ((await Model.countDocuments()) === 0) {
      await Model.insertMany(data);
      console.log(`✔ ${name}: ${data.length} added`);
    } else {
      console.log(`• ${name} already has data — skipped (use --force to replace)`);
    }
  }

  console.log("\n🌱 Seeding complete!");
} catch (err) {
  console.error("❌ Seed failed:", err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
