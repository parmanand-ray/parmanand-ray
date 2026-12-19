/**
 * ============================================================
 *  CodePlayground.jsx — NAYA section: "Developer Playground"
 * ============================================================
 *  Left: code editor (developer.js / skills.json / contact.sh) —
 *        code PORTFOLIO DATA se banta hai, yaani admin panel me naam/skills
 *        badlo to yahan ka code bhi apne aap badal jaata hai.
 *  Right: interactive terminal — visitor khud commands chala sakta hai.
 *  Editor ka ▶ Run dabao → wahi file terminal me "chalti" hai.
 *  Maqsad: visitor sirf padhe nahi, khele (engagement 🚀).
 * ============================================================
 */
import { useMemo, useRef } from "react";
import { Keyboard } from "lucide-react";
import SectionHeader from "@/components/SectionHeader";
import Reveal from "@/components/Reveal";
import CodeWindow from "@/components/code/CodeWindow";
import Terminal from "@/components/code/Terminal";
import { usePortfolio } from "@/context/PortfolioContext";

/** Portfolio data se editor ki teen files banana */
function buildFiles(data) {
  const { profile, skills, experiences } = data;
  const years = Math.max(1, Math.floor((Date.now() - new Date(profile.careerStart).getTime()) / 3.156e10)) || 1;
  const topStack = skills.slice(0, 6).map((s) => `"${s.name}"`).join(", ");
  const current = experiences.find((e) => e.current);

  // ---- developer.js ----
  const devJs = `// developer.js — hi there 👋
const developer = {
  name: "${profile.name}",
  role: "${profile.roles?.[0] || ""}",
  location: "${profile.location}",${current ? `\n  company: "${current.company}",` : ""}
  stack: [${topStack}],
  experience: ${years}, // years
  available: ${profile.available},
};

function hire(you) {
  return \`Let's build something great, \${you}!\`;
}

console.log(hire("recruiter"));
`;

  // ---- skills.json (category wise) ----
  const groups = {};
  skills.forEach((s) => (groups[s.category] ||= []).push(s.name));
  const skillsJson =
    JSON.stringify(
      Object.fromEntries(Object.entries(groups).map(([k, v]) => [k.toLowerCase().replace(/\W+/g, "_"), v])),
      null,
      2,
    ) + "\n";

  // ---- contact.sh ----
  const linkedin = profile.socials.find((s) => s.platform === "linkedin")?.url || "";
  const contactSh = `#!/bin/bash
# contact.sh — let's talk 🚀

EMAIL="${profile.email}"
PHONE="${profile.phone}"
LOCATION="${profile.location}"

echo "Say hi at $EMAIL"
${linkedin ? `open "${linkedin}"\n` : ""}`;

  return [
    { name: "developer.js", lang: "js", code: devJs, run: "node developer.js" },
    { name: "skills.json", lang: "json", code: skillsJson, run: "cat skills.json" },
    { name: "contact.sh", lang: "bash", code: contactSh, run: "bash contact.sh" },
  ];
}

const CodePlayground = () => {
  const data = usePortfolio();
  const terminalRef = useRef(null);
  const files = useMemo(() => buildFiles(data), [data]);

  return (
    <section id="playground" className="relative overflow-hidden py-24 md:py-28">
      <div className="absolute inset-0 bg-grid opacity-40" aria-hidden="true" />
      <div className="absolute right-0 top-1/3 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />

      <div className="container relative z-10 mx-auto px-6">
        <SectionHeader
          eyebrow="Developer Playground"
          title="Don't just read about it —"
          highlight="run it."
          description="Explore the code behind me, hit ▶ Run, or type your own commands in the terminal. Hint: there are a few hidden ones 🥚"
        />

        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal className="h-[460px] min-w-0">
            <CodeWindow files={files} onRun={(cmd) => terminalRef.current?.run(cmd)} />
          </Reveal>

          <Reveal delay={150} className="h-[460px] min-w-0">
            <div className="code-surface flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
              {/* Title bar */}
              <div className="flex items-center gap-4 border-b border-white/5 bg-white/[0.03] px-4 py-3.5">
                <div className="flex gap-1.5" aria-hidden="true">
                  <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                  <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                  <span className="h-3 w-3 rounded-full bg-[#28c840]" />
                </div>
                <span className="text-xs text-[#6b7c87]">visitor@portfolio — zsh</span>
              </div>
              <div className="min-h-0 flex-1">
                <Terminal ref={terminalRef} />
              </div>
            </div>
          </Reveal>
        </div>

        {/* Keyboard hint */}
        <Reveal className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Keyboard className="h-4 w-4" />
          Pro tip: press
          <kbd className="rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-xs text-foreground">Ctrl</kbd>
          +
          <kbd className="rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-xs text-foreground">K</kbd>
          anywhere to open the command palette.
        </Reveal>
      </div>
    </section>
  );
};

export default CodePlayground;
