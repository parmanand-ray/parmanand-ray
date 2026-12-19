/**
 * ============================================================
 *  terminalCommands.jsx — Interactive terminal ke saare commands
 * ============================================================
 *  Har command ek object hai:
 *    desc → `help` me dikhne wala chhota description
 *    run(args, ctx) → output return karta hai (string ya JSX ki list)
 *
 *  `ctx` me Terminal component ye cheezein deta hai:
 *    data (portfolio ka saara data), setTheme, setMode, mode, themes,
 *    clear(), history, goto(sectionId), open(url)
 *
 *  Naya command jodna ho? Bas `commands` object me ek entry aur likho!
 *  (Output/description English me hain kyunki ye website visitors ko dikhte hain.)
 * ============================================================
 */

import { Accent, Dim, Hl, Link } from "./TerminalText";

// Portfolio ke sections jinpe `goto` ja sakta hai
export const SECTIONS = ["about", "skills", "projects", "professional-projects", "github", "experience", "education", "testimonials", "contact", "playground"];

// "Virtual files" — `ls` aur `cat` ke liye. cat karne pe ye command chalta hai
const FILES = {
  "about.txt": "about",
  "skills.json": "skills",
  "projects.md": "projects",
  "experience.log": "experience",
  "contact.sh": "contact",
};

/** Projects list ek jagah se — `projects` aur `open <n>` dono isi ko use karte hain */
const projectList = (data) => [
  ...data.projects.filter((p) => p.category !== "professional"),
  ...data.projects.filter((p) => p.category === "professional"),
];

export const commands = {
  help: {
    desc: "List all commands",
    run: () => [
      <span key="h">Available commands <Dim>(Tab = autocomplete, ↑/↓ = history)</Dim></span>,
      ...Object.entries(commands)
        .filter(([, c]) => !c.hidden)
        .map(([name, c]) => (
          <span key={name}>
            {"  "}
            <Accent>{name.padEnd(12)}</Accent>
            <Dim>{c.desc}</Dim>
          </span>
        )),
    ],
  },

  whoami: {
    desc: "Who am I?",
    run: (_, { data }) => [
      <span key="n">
        <Hl>{data.profile.name}</Hl> — {data.profile.roles?.[0]}
      </span>,
      <Dim key="l">📍 {data.profile.location} {data.profile.available ? "· 🟢 available for work" : ""}</Dim>,
    ],
  },

  about: {
    desc: "About me",
    run: (_, { data }) => data.profile.about.slice(0, 2),
  },

  skills: {
    desc: "Tech stack by category",
    run: (_, { data }) => {
      const groups = {};
      data.skills.forEach((s) => (groups[s.category] ||= []).push(s.name));
      return Object.entries(groups).map(([cat, list]) => (
        <span key={cat}>
          <Accent>{cat.padEnd(15)}</Accent>
          {list.join(", ")}
        </span>
      ));
    },
  },

  projects: {
    desc: "List projects",
    run: (_, { data }) => [
      ...projectList(data).map((p, i) => (
        <span key={p._id || p.title}>
          <Dim>[{String(i + 1).padStart(2)}]</Dim> <Accent>{p.title}</Accent>{" "}
          <Dim>{p.category === "professional" ? `· client: ${p.company}` : `· ${(p.tags || []).slice(0, 3).join(", ")}`}</Dim>
        </span>
      )),
      <Dim key="tip">Tip: type "open 1" to launch a project</Dim>,
    ],
  },

  open: {
    desc: "open <n> — launch a project",
    run: (args, { data, open }) => {
      const p = projectList(data)[Number(args[0]) - 1];
      if (!p) return [`Usage: open <number>  (see "projects" for numbers)`];
      if (!p.link) return [`"${p.title}" has no live link.`];
      open(p.link);
      return [<span key="o">Opening <Accent>{p.title}</Accent> → <Link href={p.link}>{p.link}</Link></span>];
    },
  },

  experience: {
    desc: "Work experience",
    run: (_, { data }) =>
      data.experiences.map((e) => (
        <span key={e._id || e.role}>
          <Accent>{e.role}</Accent> @ {e.company} <Dim>({e.period})</Dim>
        </span>
      )),
  },

  education: {
    desc: "Education",
    run: (_, { data }) =>
      data.education.map((e) => (
        <span key={e._id || e.degree}>
          <Accent>{e.degree}</Accent> — {e.institution} <Dim>{e.period}</Dim>
        </span>
      )),
  },

  contact: {
    desc: "How to reach me",
    run: (_, { data }) => [
      <span key="e">📧 <Link href={`mailto:${data.profile.email}`}>{data.profile.email}</Link></span>,
      <span key="p">📞 {data.profile.phone}</span>,
      <span key="l">📍 {data.profile.location}</span>,
      <Dim key="t">Or type "goto contact" to open the form</Dim>,
    ],
  },

  socials: {
    desc: "Social profiles",
    run: (_, { data }) =>
      data.profile.socials.map((s) => (
        <span key={s.platform}>
          <Accent>{s.platform.padEnd(10)}</Accent> <Link href={s.url}>{s.url}</Link>
        </span>
      )),
  },

  resume: {
    desc: "Open my CV",
    run: (_, { data, open }) => {
      open(data.profile.resumeUrl);
      return ["Opening resume in a new tab... 📄"];
    },
  },

  theme: {
    desc: "theme <teal|violet|ocean|sunset>",
    run: (args, { setTheme, themes }) => {
      const t = themes.find((x) => x.id === args[0]);
      if (!t) return [`Usage: theme <${themes.map((x) => x.id).join("|")}>`];
      setTheme(t.id);
      return [<span key="t">Accent color → <Accent>{t.name}</Accent> ✨</span>];
    },
  },

  mode: {
    desc: "mode <dark|light>",
    run: (args, { setMode, mode }) => {
      const next = args[0] === "dark" || args[0] === "light" ? args[0] : mode === "dark" ? "light" : "dark";
      setMode(next);
      return [`Switched to ${next} mode ${next === "dark" ? "🌙" : "☀️"}`];
    },
  },

  // AI assistant ko sawaal bhejo — chat window khulti hai aur jawab wahan aata hai
  ask: {
    desc: "ask <question> — ask my AI assistant",
    run: (args) => {
      const question = args.join(" ").trim();
      window.dispatchEvent(new CustomEvent("chat:open", { detail: question ? { question } : {} }));
      return question
        ? [<span key="a">✨ Asking the AI assistant: <Hl>{question}</Hl></span>, <Dim key="d">Answer is opening in the chat window ↘</Dim>]
        : [<span key="a">✨ AI assistant opened. Try: <Accent>ask what is his experience?</Accent></span>];
    },
  },

  github: {
    desc: "Live GitHub stats & contribution graph",
    run: (_, { data, goto }) => {
      goto("github");
      const gh = data.profile.socials.find((s) => s.platform === "github")?.url;
      return [
        <span key="g">Scrolling to #github... 📊</span>,
        ...(gh ? [<span key="u">Profile: <Link href={gh}>{gh.replace("https://", "")}</Link></span>] : []),
      ];
    },
  },

  goto: {
    desc: "goto <section> — scroll there",
    run: (args, { goto }) => {
      if (!SECTIONS.includes(args[0])) return [`Sections: ${SECTIONS.join(", ")}`];
      goto(args[0]);
      return [`Scrolling to #${args[0]}...`];
    },
  },

  ls: {
    desc: "List files",
    run: () => [Object.keys(FILES).map((f) => f).join("   ")],
  },

  cat: {
    desc: "cat <file> — read a file",
    run: (args, ctx) => {
      const cmd = FILES[args[0]];
      if (!cmd) return [`cat: ${args[0] || ""}: No such file. Try "ls"`];
      return commands[cmd].run([], ctx);
    },
  },

  history: {
    desc: "Command history",
    run: (_, { history }) => history.map((h, i) => `${String(i + 1).padStart(3)}  ${h}`),
  },

  date: { desc: "Current date & time", run: () => [new Date().toString()] },

  echo: { desc: "echo <text>", run: (args) => [args.join(" ")] },

  clear: { desc: "Clear the screen", run: (_, { clear }) => (clear(), []) },

  // ---- Hidden / fun commands (help me nahi dikhte — easter eggs 🥚) ----
  sudo: {
    hidden: true,
    run: (args, { goto }) => {
      if (args.join(" ") === "hire-me" || args[0] === "hire") {
        goto("contact");
        return ["🔓 Permission granted! Redirecting you to the contact form... 🚀"];
      }
      if (args.join(" ").startsWith("rm -rf")) return ["Nice try 😄 — this portfolio is protected by good vibes."];
      return ["[sudo] password for visitor: ******** ... just kidding. Try: sudo hire-me"];
    },
  },
  hire: { hidden: true, run: (a, ctx) => commands.sudo.run(["hire-me"], ctx) },
  node: {
    hidden: true,
    run: (args, ctx) =>
      args[0] === "developer.js" ? commands.whoami.run([], ctx).concat(commands.skills.run([], ctx).slice(0, 2)) : ["Usage: node developer.js"],
  },
  bash: {
    hidden: true,
    run: (args, ctx) => (args[0] === "contact.sh" ? commands.contact.run([], ctx) : ["Usage: bash contact.sh"]),
  },
  coffee: { hidden: true, run: () => ["☕ Brewing... fuel for the next feature is ready!"] },
  exit: { hidden: true, run: () => ["You can check out any time you like, but you can never leave 😄 — try 'goto contact'."] },
};

/** Tab autocomplete: adhoore word se match karne wala command/argument */
export function autocomplete(input, themes) {
  const parts = input.split(" ");
  if (parts.length === 1) {
    const matches = Object.keys(commands).filter((c) => !commands[c].hidden && c.startsWith(parts[0]));
    return matches.length === 1 ? matches[0] + " " : null;
  }
  // Doosre word ke suggestions command ke hisaab se
  const options = {
    goto: SECTIONS,
    theme: themes.map((t) => t.id),
    mode: ["dark", "light"],
    cat: Object.keys(FILES),
  }[parts[0]];
  if (!options) return null;
  const matches = options.filter((o) => o.startsWith(parts[1]));
  return matches.length === 1 ? `${parts[0]} ${matches[0]}` : null;
}
