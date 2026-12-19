/**
 * ============================================================
 *  Skills.jsx — NAYA section: skills category ke hisaab se
 * ============================================================
 *  Pehle skills sirf marquee aur ek chhoti list me the.
 *  Ab har category (Frontend, Backend, Database, Tools) ka alag card hai.
 *  Skills admin panel → "Skills" page se add/edit/delete hoti hain,
 *  aur `category` field se apne aap group ho jaati hain.
 * ============================================================
 */
import { Code2, Database, Server, Wrench } from "lucide-react";
import SectionHeader from "@/components/SectionHeader";
import Reveal from "@/components/Reveal";
import { usePortfolio } from "@/context/PortfolioContext";

// Category name → icon (nayi category bani to Wrench icon)
const categoryIcons = {
  Frontend: Code2,
  Backend: Server,
  Database: Database,
};

const Skills = () => {
  const { skills } = usePortfolio();

  // Skills ko category ke hisaab se group karo: { Frontend: [...], Backend: [...] }
  const groups = skills.reduce((acc, skill) => {
    const cat = skill.category || "Other";
    (acc[cat] ||= []).push(skill);
    return acc;
  }, {});

  // Har group ke andar `order` ke hisaab se sort
  Object.values(groups).forEach((list) => list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));

  return (
    <section id="skills" className="relative overflow-hidden py-24 md:py-28">
      <div className="absolute left-1/2 top-1/2 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl" />

      <div className="container relative z-10 mx-auto px-6">
        <SectionHeader
          eyebrow="My Toolkit"
          title="Skills &"
          highlight="technologies."
          description="The languages, frameworks and tools I use to take products from idea to production."
        />

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {Object.entries(groups).map(([category, list], i) => {
            const Icon = categoryIcons[category] || Wrench;
            return (
              <Reveal key={category} delay={i * 100}>
                <div className="group h-full rounded-3xl glass p-6 card-hover">
                  {/* Card header */}
                  <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">{category}</h3>
                      <p className="text-xs text-muted-foreground">{list.length} skills</p>
                    </div>
                  </div>

                  {/* Skill chips */}
                  <div className="flex flex-wrap gap-2">
                    {list.map((skill) => (
                      <span
                        key={skill._id || skill.name}
                        className="rounded-full border border-border bg-surface px-3 py-1.5 text-sm text-muted-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:text-primary"
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Skills;
