/**
 * ============================================================
 *  admin/resources.js — Admin panel ke har content type ki "config"
 * ============================================================
 *  Har resource (Projects, Skills...) ke liye batate hain:
 *    endpoint → backend ka API path
 *    fields   → form me kaunse inputs aayenge (aur kis type ke)
 *    title / subtitle → list me har item ka naam kaise dikhe
 *
 *  Ek hi generic page (ResourceManager) is config ko padhkar poora
 *  CRUD UI bana deta hai. Naya field chahiye? Bas yahan ek line jodo
 *  (aur backend model me bhi wo field jodna mat bhoolna).
 *
 *  Field types: text | textarea | number | boolean | select | tags | lines | image | date | list
 *   - tags  → comma se alag (React, Node.js) → array
 *   - lines → har line ek item → array
 *   - list  → repeat hone wale chhote objects (jaise social links)
 * ============================================================
 */
import {
  Award,
  Briefcase,
  FolderKanban,
  GraduationCap,
  MessageSquareQuote,
  Wrench,
} from "lucide-react";

// Do common fields jo har resource me hain
const orderField = { name: "order", label: "Order (chhota number pehle)", type: "number", half: true };
const visibleField = { name: "visible", label: "Website pe dikhao", type: "boolean", default: true, half: true };

export const resources = {
  projects: {
    label: "Projects",
    singular: "Project",
    icon: FolderKanban,
    endpoint: "/api/projects",
    title: (p) => p.title,
    subtitle: (p) => (p.category === "professional" ? `Client • ${p.company || ""}` : "Personal"),
    image: (p) => p.image,
    // List ke upar filter tabs
    filter: { field: "category", options: ["personal", "professional"] },
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "category", label: "Category", type: "select", options: ["personal", "professional"], default: "personal", half: true },
      { name: "featured", label: "Featured (badge lagega)", type: "boolean", half: true },
      { name: "description", label: "Description", type: "textarea", rows: 4 },
      { name: "image", label: "Image", type: "image" },
      { name: "tags", label: "Tags / Technologies (comma se alag)", type: "tags" },
      { name: "link", label: "Live URL", type: "text", half: true, placeholder: "https://" },
      { name: "github", label: "GitHub URL", type: "text", half: true, placeholder: "https://github.com/..." },
      { name: "company", label: "Company (client projects ke liye)", type: "text", half: true },
      { name: "duration", label: "Duration", type: "text", half: true, placeholder: "2025 — Present" },
      {
        name: "architecture",
        label: "Architecture Viewer data (JSON — sirf personal projects ke liye, khali = button nahi dikhega)",
        type: "json",
        rows: 14,
      },
      orderField,
      visibleField,
    ],
  },

  experiences: {
    label: "Experience",
    singular: "Experience",
    icon: Briefcase,
    endpoint: "/api/experiences",
    title: (e) => e.role,
    subtitle: (e) => `${e.company} • ${e.period}`,
    fields: [
      { name: "role", label: "Role / Designation", type: "text", required: true, half: true },
      { name: "company", label: "Company", type: "text", required: true, half: true },
      { name: "period", label: "Period", type: "text", half: true, placeholder: "July 2025 — Present" },
      { name: "current", label: "Abhi yahin kaam kar rahe ho?", type: "boolean", half: true },
      { name: "description", label: "Description", type: "textarea", rows: 5 },
      { name: "technologies", label: "Technologies (comma se alag)", type: "tags" },
      orderField,
      visibleField,
    ],
  },

  skills: {
    label: "Skills",
    singular: "Skill",
    icon: Wrench,
    endpoint: "/api/skills",
    title: (s) => s.name,
    subtitle: (s) => s.category,
    filter: { field: "category", options: ["Frontend", "Backend", "Database", "Tools & Others"] },
    fields: [
      { name: "name", label: "Skill name", type: "text", required: true, half: true },
      {
        name: "category",
        label: "Category",
        type: "text",
        half: true,
        default: "Frontend",
        // datalist → suggestions dikhte hain, par naya category bhi likh sakte ho
        suggestions: ["Frontend", "Backend", "Database", "Tools & Others"],
      },
      orderField,
      visibleField,
    ],
  },

  education: {
    label: "Education",
    singular: "Education",
    icon: GraduationCap,
    endpoint: "/api/education",
    title: (e) => e.degree,
    subtitle: (e) => `${e.institution} • ${e.period}`,
    fields: [
      { name: "degree", label: "Degree / Class", type: "text", required: true },
      { name: "institution", label: "Institution", type: "text" },
      { name: "period", label: "Period", type: "text", half: true, placeholder: "2021 — 2025" },
      { name: "score", label: "Score", type: "text", half: true, placeholder: "CGPA: 8.4" },
      orderField,
      visibleField,
    ],
  },

  certifications: {
    label: "Certifications",
    singular: "Certification",
    icon: Award,
    endpoint: "/api/certifications",
    title: (c) => c.title,
    subtitle: (c) => `${c.issuer} • ${c.year}`,
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "issuer", label: "Issuer", type: "text", half: true },
      { name: "year", label: "Year", type: "text", half: true },
      { name: "note", label: "Note (optional)", type: "text", placeholder: "Scored 91% — Top Performer" },
      { name: "link", label: "Certificate URL (optional)", type: "text", placeholder: "https://" },
      orderField,
      visibleField,
    ],
  },

  testimonials: {
    label: "Testimonials",
    singular: "Testimonial",
    icon: MessageSquareQuote,
    endpoint: "/api/testimonials",
    title: (t) => t.author,
    subtitle: (t) => t.role,
    image: (t) => t.avatar,
    fields: [
      { name: "author", label: "Author name", type: "text", required: true, half: true },
      { name: "role", label: "Role / Company", type: "text", half: true },
      { name: "quote", label: "Quote", type: "textarea", rows: 4, required: true },
      { name: "avatar", label: "Avatar (optional — warna naam ka pehla akshar)", type: "image" },
      orderField,
      visibleField,
    ],
  },
};

// ---------- Profile page ke fields (single document) ----------
// `section` se form me groups (cards) bante hain
export const profileFields = [
  { section: "Basic Info", name: "name", label: "Full name", type: "text", required: true, half: true },
  { section: "Basic Info", name: "logoText", label: "Logo text", type: "text", half: true },
  { section: "Basic Info", name: "profileImage", label: "Profile photo", type: "image" },
  { section: "Basic Info", name: "resumeUrl", label: "Resume (PDF upload ya URL)", type: "image", accept: "application/pdf,image/*" },

  { section: "Hero Section", name: "roles", label: "Roles (har line me ek — typing effect)", type: "lines", rows: 4 },
  { section: "Hero Section", name: "heroTitle", label: "Heading", type: "text" },
  { section: "Hero Section", name: "heroHighlight", label: "Heading ka highlighted hissa", type: "text" },
  { section: "Hero Section", name: "heroDescription", label: "Description", type: "textarea", rows: 3 },
  { section: "Hero Section", name: "careerStart", label: "Career start date (experience years)", type: "date", half: true },
  { section: "Hero Section", name: "projectsCompleted", label: "Projects completed", type: "number", half: true },

  { section: "About Section", name: "about", label: "About paragraphs (har paragraph ke beech khali line)", type: "paragraphs", rows: 10 },
  { section: "About Section", name: "quote", label: "Quote", type: "textarea", rows: 2 },
  {
    section: "About Section",
    name: "highlights",
    label: "Highlight cards",
    type: "list",
    itemLabel: "Card",
    subfields: [
      {
        name: "icon",
        label: "Icon",
        type: "select",
        options: ["Code2", "Database", "Rocket", "Brain", "ShieldCheck", "Layers", "Palette", "Server", "Smartphone", "Zap", "Globe", "Cpu"],
      },
      { name: "title", label: "Title", type: "text" },
      { name: "description", label: "Description", type: "textarea", rows: 2 },
    ],
  },

  { section: "Contact", name: "email", label: "Email", type: "text", half: true },
  { section: "Contact", name: "phone", label: "Phone", type: "text", half: true },
  { section: "Contact", name: "location", label: "Location", type: "text", half: true },
  { section: "Contact", name: "available", label: "Available for work badge dikhao", type: "boolean", half: true },
  { section: "Contact", name: "availabilityText", label: "Availability text", type: "textarea", rows: 2 },
  {
    section: "Contact",
    name: "socials",
    label: "Social links",
    type: "list",
    itemLabel: "Link",
    subfields: [
      {
        name: "platform",
        label: "Platform",
        type: "select",
        options: ["github", "linkedin", "leetcode", "instagram", "twitter", "youtube", "facebook", "dribbble", "medium", "hashnode", "devto", "website"],
      },
      { name: "url", label: "URL", type: "text" },
    ],
  },

  {
    section: "Appearance",
    name: "defaultTheme",
    label: "Default accent color (naye visitors ke liye)",
    type: "select",
    half: true,
    options: ["teal", "violet", "ocean", "sunset"],
  },
  {
    section: "Appearance",
    name: "defaultMode",
    label: "Default mode (system = visitor ki device setting)",
    type: "select",
    half: true,
    options: ["system", "dark", "light"],
  },
];
