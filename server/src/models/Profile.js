/**
 * ============================================================
 *  models/Profile.js — Site ki basic info (sirf EK document)
 * ============================================================
 *  Naam, roles, about, contact, socials, theme... sab kuch jo
 *  ek hi baar aata hai. Isliye ye ek "singleton" document hai —
 *  pure database me sirf ek Profile record rehta hai.
 * ============================================================
 */
import mongoose from "mongoose";

// Social link ka chhota sub-schema: { platform: "github", url: "https://..." }
const socialSchema = new mongoose.Schema(
  {
    platform: { type: String, required: true, trim: true, lowercase: true },
    url: { type: String, required: true, trim: true },
  },
  { _id: false }, // Sub-items ko alag _id ki zarurat nahi
);

// About section ke highlight cards
const highlightSchema = new mongoose.Schema(
  {
    icon: { type: String, default: "Code2" }, // lucide icon ka naam
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
  },
  { _id: false },
);

const profileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    logoText: { type: String, default: "PR", trim: true },
    roles: [{ type: String, trim: true }], // Hero typing effect wale roles
    heroTitle: { type: String, default: "" },
    heroHighlight: { type: String, default: "" },
    heroDescription: { type: String, default: "" },
    about: [{ type: String }], // Har item = ek paragraph
    quote: { type: String, default: "" },
    email: { type: String, default: "", trim: true },
    phone: { type: String, default: "", trim: true },
    location: { type: String, default: "", trim: true },
    resumeUrl: { type: String, default: "" },
    profileImage: { type: String, default: "" },
    available: { type: Boolean, default: true },
    availabilityText: { type: String, default: "" },
    careerStart: { type: String, default: "" }, // "YYYY-MM-DD" — experience years isi se
    projectsCompleted: { type: Number, default: 0, min: 0 },
    // Sirf yahi theme IDs allowed (frontend ki themes se match)
    defaultTheme: {
      type: String,
      enum: ["teal", "violet", "ocean", "sunset"],
      default: "teal",
    },
    // Naye visitor ka mode: system = unke phone/PC ki setting follow karo
    defaultMode: { type: String, enum: ["system", "dark", "light"], default: "system" },
    socials: [socialSchema],
    highlights: [highlightSchema],
  },
  { timestamps: true },
);

export default mongoose.model("Profile", profileSchema);
