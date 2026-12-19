/**
 * ============================================================
 *  utils/knowledge.js — AI assistant ka "dimaag" (RAG ka R = Retrieval)
 * ============================================================
 *  RAG = Retrieval-Augmented Generation. Simple bhasha me:
 *   1) Portfolio ka saara data (DB se) chhote-chhote "chunks" me todo
 *      → ek chunk = ek project / ek job / ek skill category / contact info...
 *   2) Visitor ka sawaal aaya → sirf USSE JUDE chunks dhoondho (retrieval)
 *   3) Wahi chunks LLM ko "context" ke roop me do → LLM unhi se jawab banaye
 *
 *  Poora data har baar kyun nahi bhejte? Local LLM (CPU pe) ke liye lamba prompt
 *  = bahut slow jawab. Sirf relevant 4-5 chunks → fast + kam galat jawab.
 *
 *  Retrieval yahan "keyword scoring" (BM25 jaisa) se hota hai — koi extra model,
 *  vector DB ya paid service nahi chahiye. Chhote portfolio data ke liye kaafi hai.
 *
 *  Bonus: LLM band ho (jaise free hosting pe Ollama nahi chalta) to `fallbackAnswer`
 *  isi data se seedha jawab bana deta hai — chatbot kabhi "dead" nahi dikhta.
 * ============================================================
 */
import Profile from "../models/Profile.js";
import { Project, Experience, Education, Certification, Skill } from "../models/content.js";

const visible = { visible: { $ne: false } };
const sort = { order: 1, createdAt: 1 };

// Ye shabd har sawaal me hote hain, inse matching ka koi fayda nahi
const STOP = new Set(
  "a an the is are was were be been of to in on for and or with what which who whom how does do did can could his her he she him its it me my you your about tell please give show list any some this that there their i we us at by from as".split(
    " ",
  ),
);

// Sawaal ke shabd → chunk ka "type". Jaise "tech" pucha to skills wale chunks bhi match hon
const SYNONYMS = {
  skills: ["skill", "skills", "tech", "technology", "technologies", "stack", "language", "languages", "framework", "frameworks", "know", "tools", "expertise", "proficient"],
  experience: ["experience", "work", "worked", "working", "job", "jobs", "company", "companies", "career", "role", "employment", "intern", "internship", "professional"],
  project: ["project", "projects", "built", "build", "made", "portfolio", "app", "apps", "website", "websites", "explain", "client"],
  contact: ["contact", "email", "mail", "reach", "hire", "phone", "call", "connect", "social", "linkedin", "github", "available", "availability", "freelance"],
  education: ["education", "study", "studied", "degree", "college", "university", "school", "qualification", "graduate", "btech", "bca", "mca"],
  certification: ["certificate", "certificates", "certification", "certifications", "course", "courses", "certified"],
  profile: ["who", "about", "yourself", "introduce", "summary", "background", "name", "location", "based", "years"],
};

/** "Talko — Real-Time Chat!" → ["talko", "real", "time", "chat"] */
const tokenize = (text = "") =>
  String(text)
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/[\s-]+/)
    .map((w) => w.replace(/^\.+|\.+$/g, ""))
    .filter((w) => w.length > 1 && !STOP.has(w));

/** Sawaal ke tokens + unke synonym types (query expansion) */
function expandQuery(text) {
  const tokens = tokenize(text);
  const types = new Set();
  for (const [type, words] of Object.entries(SYNONYMS)) {
    if (tokens.some((t) => words.includes(t))) types.add(type);
  }
  return { tokens, types };
}

// "July 2025" se ab tak kitne saal/mahine
function experienceSince(start) {
  const d = new Date(start);
  if (!start || Number.isNaN(d.getTime())) return "";
  const months = Math.max(0, (Date.now() - d.getTime()) / (1000 * 60 * 60 * 24 * 30.44));
  if (months < 12) return `${Math.max(1, Math.round(months))} months`;
  const years = Math.floor(months / 12);
  return `${years}+ year${years > 1 ? "s" : ""}`;
}

/** DB ka data → chunks ki list. 60 sec cache (har sawaal pe DB hit na ho) */
let kbCache = { at: 0, kb: null };
export async function getKnowledge() {
  if (kbCache.kb && Date.now() - kbCache.at < 60 * 1000) return kbCache.kb;

  const [profile, projects, experiences, education, certifications, skills] = await Promise.all([
    Profile.findOne().lean(),
    Project.find(visible).sort(sort).lean(),
    Experience.find(visible).sort(sort).lean(),
    Education.find(visible).sort(sort).lean(),
    Certification.find(visible).sort(sort).lean(),
    Skill.find(visible).sort(sort).lean(),
  ]);

  const p = profile || { name: "the developer", socials: [], about: [], roles: [] };
  const name = p.name;
  const chunks = [];
  const add = (type, title, text) => chunks.push({ type, title, text, tokens: tokenize(`${type} ${title} ${text}`) });

  // 1) Profile summary
  const exp = experienceSince(p.careerStart);
  add(
    "profile",
    name,
    [
      `${name} is a ${(p.roles || []).join(", ")}.`,
      p.location && `Based in ${p.location}.`,
      exp && `Professional experience: ${exp} (working since ${p.careerStart}).`,
      p.projectsCompleted && `Projects completed: ${p.projectsCompleted}+.`,
      p.available && (p.availabilityText || "Currently open to new opportunities."),
      (p.about || []).join(" ").slice(0, 700),
    ]
      .filter(Boolean)
      .join(" "),
  );

  // 2) Contact
  add(
    "contact",
    "Contact details",
    [
      p.email && `Email: ${p.email}.`,
      p.phone && `Phone: ${p.phone}.`,
      p.location && `Location: ${p.location}.`,
      ...(p.socials || []).map((s) => `${s.platform}: ${s.url}.`),
      p.available ? "Available for work and freelance projects." : "",
      "Visitors can also use the contact form on this website.",
    ]
      .filter(Boolean)
      .join(" "),
  );

  // 3) Skills — har category ka ek chunk
  // Frontend → Backend → Database pehle, baaki categories baad me
  const ORDER = ["Frontend", "Backend", "Database"];
  const groups = {};
  [...skills]
    .sort((a, b) => ((ORDER.indexOf(a.category) + 1 || 99) - (ORDER.indexOf(b.category) + 1 || 99)))
    .forEach((s) => (groups[s.category || "Other"] ||= []).push(s.name));
  Object.entries(groups).forEach(([cat, list]) => add("skills", `${cat} skills`, `${cat}: ${list.join(", ")}.`));

  // 4) Projects
  projects.forEach((pr) => {
    const kind = pr.category === "professional" ? `Client project${pr.company ? ` for ${pr.company}` : ""}` : "Personal project";
    add(
      "project",
      pr.title,
      [
        `${kind}: ${pr.title}.`,
        pr.duration && `Duration: ${pr.duration}.`,
        pr.description,
        pr.tags?.length && `Tech used: ${pr.tags.join(", ")}.`,
        pr.link && `Live: ${pr.link}.`,
        pr.github && `Source code: ${pr.github}.`,
      ]
        .filter(Boolean)
        .join(" "),
    );
  });

  // 5) Experience
  experiences.forEach((e) =>
    add(
      "experience",
      `${e.role} at ${e.company}`,
      [
        `${e.role} at ${e.company}${e.period ? ` (${e.period})` : ""}${e.current ? ", current job" : ""}.`,
        e.description,
        e.technologies?.length && `Technologies: ${e.technologies.join(", ")}.`,
      ]
        .filter(Boolean)
        .join(" "),
    ),
  );

  // 6) Education + certifications
  education.forEach((e) =>
    add("education", e.degree, [`${e.degree}`, e.institution && `at ${e.institution}`, e.period && `(${e.period})`, e.score && `— ${e.score}`].filter(Boolean).join(" ") + "."),
  );
  certifications.forEach((c) =>
    add("certification", c.title, [`Certification: ${c.title}`, c.issuer && `by ${c.issuer}`, c.year && `(${c.year})`, c.note && `— ${c.note}`].filter(Boolean).join(" ") + "."),
  );

  // IDF (BM25 ke liye): jo shabd kam chunks me hai wo zyada "keemti" hai
  const df = {};
  chunks.forEach((c) => new Set(c.tokens).forEach((t) => (df[t] = (df[t] || 0) + 1)));
  const avgLen = chunks.reduce((s, c) => s + c.tokens.length, 0) / (chunks.length || 1);

  const kb = { profile: p, name, chunks, df, avgLen, data: { projects, experiences, education, certifications, groups } };
  kbCache = { at: Date.now(), kb };
  return kb;
}

/** Sawaal se sabse relevant chunks (BM25 score + type boost) */
export function retrieve(kb, question, limit = 5) {
  const { tokens, types } = expandQuery(question);
  const N = kb.chunks.length;
  const k1 = 1.4;
  const b = 0.75;

  const scored = kb.chunks.map((c) => {
    let score = 0;
    for (const t of new Set(tokens)) {
      const tf = c.tokens.filter((x) => x === t).length;
      if (!tf) continue;
      const idf = Math.log(1 + (N - kb.df[t] + 0.5) / (kb.df[t] + 0.5));
      score += idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * c.tokens.length) / kb.avgLen)));
    }
    if (types.has(c.type)) score += 2.5; // "tech" pucha → skills chunks upar
    return { c, score };
  });

  const top = scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.c);

  // Profile chunk hamesha (naam/role ke bina LLM confuse hota hai)
  const profile = kb.chunks.find((c) => c.type === "profile");
  return [profile, ...top.filter((c) => c !== profile)].slice(0, limit + 1);
}

// ---------------- LLM ke bina jawab (fallback) ----------------

// "github" → "GitHub" (dikhne me achha)
const PRETTY = { github: "GitHub", linkedin: "LinkedIn", leetcode: "LeetCode", youtube: "YouTube" };
const pretty = (p) => PRETTY[p] || p.charAt(0).toUpperCase() + p.slice(1);

const bullet = (items) => items.map((i) => `- ${i}`).join("\n");

/**
 * Ollama band hai → data se seedha jawab. Sawaal ka "intent" (skills / projects / ...)
 * pehchaan ke us hisaab ka jawab banata hai. Markdown me (frontend bullets/bold dikhata hai).
 */
export function fallbackAnswer(kb, question) {
  const { tokens, types } = expandQuery(question);
  const { profile: p, name, data } = kb;
  const first = name.split(" ")[0];

  // Kisi project ka naam liya? ("explain talko") → us project ki detail
  const project = data.projects.find((pr) => {
    const words = tokenize(pr.title).filter((w) => w.length > 3);
    return words.some((w) => tokens.includes(w));
  });
  if (project) {
    return [
      `**${project.title}**${project.category === "professional" && project.company ? ` (client work for ${project.company})` : ""}`,
      project.description,
      project.tags?.length ? `**Tech:** ${project.tags.join(", ")}` : "",
      [project.link && `[Live demo](${project.link})`, project.github && `[Source code](${project.github})`].filter(Boolean).join(" · "),
    ]
      .filter(Boolean)
      .join("\n\n");
  }

  if (/^(hi|hello|hey|hii|namaste|yo)\b/i.test(question.trim()) && tokens.length <= 2) {
    return `Hi! 👋 I'm ${first}'s portfolio assistant. Ask me about his skills, projects, work experience or how to contact him.`;
  }

  if (types.has("contact")) {
    const socials = (p.socials || []).map((s) => `[${pretty(s.platform)}](${s.url})`).join(" · ");
    return [
      `You can reach ${first} here:`,
      bullet([p.email && `**Email:** ${p.email}`, p.phone && `**Phone:** ${p.phone}`, p.location && `**Location:** ${p.location}`].filter(Boolean)),
      socials && `**Socials:** ${socials}`,
      p.available ? `🟢 ${p.availabilityText || "He's currently open to new opportunities."}` : "",
      "Or just use the contact form at the bottom of this page.",
    ]
      .filter(Boolean)
      .join("\n\n");
  }

  if (types.has("skills")) {
    return [
      `${first} works across the full stack:`,
      bullet(Object.entries(data.groups).map(([cat, list]) => `**${cat}:** ${list.join(", ")}`)),
    ].join("\n\n");
  }

  if (types.has("experience")) {
    const exp = experienceSince(p.careerStart);
    return [
      `${first} has ${exp ? `**${exp}**` : "hands-on"} of professional experience:`,
      bullet(
        data.experiences.map(
          (e) => `**${e.role}** at ${e.company}${e.period ? ` (${e.period})` : ""} — ${(e.description || "").split(". ")[0].replace(/\.$/, "")}.`,
        ),
      ),
    ].join("\n\n");
  }

  if (types.has("certification") && data.certifications.length) {
    return [`${first}'s certifications:`, bullet(data.certifications.map((c) => `**${c.title}**${c.issuer ? ` — ${c.issuer}` : ""}${c.year ? ` (${c.year})` : ""}`))].join("\n\n");
  }

  if (types.has("education")) {
    return [`${first}'s education:`, bullet(data.education.map((e) => `**${e.degree}**${e.institution ? `, ${e.institution}` : ""}${e.period ? ` (${e.period})` : ""}`))].join("\n\n");
  }

  if (types.has("project")) {
    const personal = data.projects.filter((x) => x.category !== "professional");
    const client = data.projects.filter((x) => x.category === "professional");
    return [
      `Here are some of ${first}'s projects:`,
      bullet(personal.slice(0, 5).map((x) => `**${x.title}** — ${(x.description || "").split(". ")[0].replace(/\.$/, "")}.`)),
      client.length ? `He has also delivered **${client.length} client websites**, including ${client.slice(0, 3).map((x) => x.title).join(", ")}.` : "",
      `Ask me about any project by name for more details!`,
    ]
      .filter(Boolean)
      .join("\n\n");
  }

  if (types.has("profile")) {
    return [`**${name}** — ${(p.roles || []).join(" · ")}`, (p.about || [])[0], p.location ? `📍 ${p.location}` : ""].filter(Boolean).join("\n\n");
  }

  // Kuch samajh nahi aaya → sabse milta-julta chunk dikha do
  const best = retrieve(kb, question, 1)[1];
  if (best) return `Here's what I found:\n\n${best.text}`;
  return `I can only answer questions about ${first} — try asking about his **skills**, **projects**, **experience** or **how to contact him**.`;
}
