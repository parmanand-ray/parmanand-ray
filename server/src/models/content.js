/**
 * ============================================================
 *  models/content.js — Portfolio ke "list" wale saare models
 * ============================================================
 *  Project, Experience, Education, Certification, Skill, Testimonial.
 *  Sab me do common fields hain:
 *    order   → list me kis number pe dikhe (chhota number = pehle)
 *    visible → false karo to website pe nahi dikhega (delete kiye bina chhupana)
 *  Ek hi file me rakhe hain kyunki sab chhote aur ek jaise hain.
 * ============================================================
 */
import mongoose from "mongoose";

// Har model me lagne wale common fields
const common = {
  order: { type: Number, default: 0 },
  visible: { type: Boolean, default: true },
};
const opts = { timestamps: true };

// ---------- Project (personal + professional dono) ----------
const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title zaroori hai"], trim: true, maxlength: 150 },
    description: { type: String, default: "", maxlength: 2000 },
    image: { type: String, default: "" },
    tags: [{ type: String, trim: true }],
    link: { type: String, default: "", trim: true }, // Live demo / website
    github: { type: String, default: "", trim: true }, // Source code
    // personal = apna project, professional = client ka kaam (slider me dikhta hai)
    category: { type: String, enum: ["personal", "professional"], default: "personal" },
    company: { type: String, default: "", trim: true }, // Sirf professional ke liye
    duration: { type: String, default: "", trim: true },
    featured: { type: Boolean, default: false }, // "Featured" badge lagega
    // Architecture Viewer ka data (sirf personal projects): diagram, API flow, DB schema,
    // auth flow, tech decisions. Mixed = koi bhi JSON object (shape: src/data/defaultData.js dekho)
    architecture: { type: mongoose.Schema.Types.Mixed, default: null },
    ...common,
  },
  opts,
);

// ---------- Experience (job/internship) ----------
const experienceSchema = new mongoose.Schema(
  {
    role: { type: String, required: [true, "Role zaroori hai"], trim: true },
    company: { type: String, required: [true, "Company zaroori hai"], trim: true },
    period: { type: String, default: "", trim: true }, // "July 2025 — Present"
    description: { type: String, default: "", maxlength: 3000 },
    technologies: [{ type: String, trim: true }],
    current: { type: Boolean, default: false }, // Abhi yahin kaam kar rahe ho?
    ...common,
  },
  opts,
);

// ---------- Education ----------
const educationSchema = new mongoose.Schema(
  {
    degree: { type: String, required: [true, "Degree zaroori hai"], trim: true },
    institution: { type: String, default: "", trim: true },
    period: { type: String, default: "", trim: true },
    score: { type: String, default: "", trim: true }, // "CGPA: 8.4"
    ...common,
  },
  opts,
);

// ---------- Certification ----------
const certificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title zaroori hai"], trim: true },
    issuer: { type: String, default: "", trim: true },
    year: { type: String, default: "", trim: true },
    note: { type: String, default: "", trim: true },
    link: { type: String, default: "", trim: true }, // Certificate ka URL
    ...common,
  },
  opts,
);

// ---------- Skill ----------
const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Skill ka naam zaroori hai"], trim: true },
    category: { type: String, default: "Frontend", trim: true }, // Isi se group hota hai
    ...common,
  },
  opts,
);

// ---------- Testimonial ----------
const testimonialSchema = new mongoose.Schema(
  {
    quote: { type: String, required: [true, "Quote zaroori hai"], maxlength: 1500 },
    author: { type: String, required: [true, "Author zaroori hai"], trim: true },
    role: { type: String, default: "", trim: true },
    avatar: { type: String, default: "" },
    ...common,
  },
  opts,
);

export const Project = mongoose.model("Project", projectSchema);
export const Experience = mongoose.model("Experience", experienceSchema);
export const Education = mongoose.model("Education", educationSchema);
export const Certification = mongoose.model("Certification", certificationSchema);
export const Skill = mongoose.model("Skill", skillSchema);
export const Testimonial = mongoose.model("Testimonial", testimonialSchema);
