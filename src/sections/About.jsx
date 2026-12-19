/**
 * ============================================================
 *  About.jsx — "About Me" section
 * ============================================================
 *  Left: heading, about paragraphs, quote card, chhote stats
 *  Right: highlight cards (icon + title + description)
 *  Sab kuch admin panel ke Profile page se edit hota hai.
 * ============================================================
 */
import { Quote } from "lucide-react";
import SectionHeader from "@/components/SectionHeader";
import Reveal from "@/components/Reveal";
import { usePortfolio } from "@/context/PortfolioContext";
import { getFeatureIcon } from "@/utils/icons";

const About = () => {
  const { profile, projects, skills, experiences } = usePortfolio();

  // Chhote stats — counts apne aap data se nikalte hain
  const stats = [
    { value: `${profile.projectsCompleted}+`, label: "Projects" },
    { value: `${skills.length}+`, label: "Technologies" },
    { value: `${experiences.length}`, label: "Companies" },
    { value: `${projects.filter((p) => p.category === "professional").length}+`, label: "Clients" },
  ];

  return (
    <section id="about" className="relative overflow-hidden py-24 md:py-28">
      <div className="container relative z-10 mx-auto px-6">
        <div className="grid items-start gap-14 lg:grid-cols-2">
          {/* ---------- Left column ---------- */}
          <div>
            <SectionHeader
              align="left"
              eyebrow="About Me"
              title="Building modern web apps,"
              highlight="one component at a time."
            />

            {/* Paragraphs */}
            <Reveal className="space-y-4 text-muted-foreground leading-relaxed">
              {profile.about.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </Reveal>

            {/* Quote card */}
            <Reveal delay={150} className="relative mt-8 rounded-2xl glass p-6 pl-14 glow-border">
              <Quote className="absolute left-5 top-6 h-6 w-6 text-primary" />
              <p className="text-lg font-medium italic leading-relaxed">“{profile.quote}”</p>
            </Reveal>

            {/* Stats grid */}
            <Reveal delay={250} className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="rounded-2xl glass p-4 text-center">
                  <div className="font-display text-3xl font-bold text-gradient">{s.value}</div>
                  <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">
                    {s.label}
                  </div>
                </div>
              ))}
            </Reveal>
          </div>

          {/* ---------- Right column: highlight cards ---------- */}
          <div className="grid gap-5 sm:grid-cols-2 lg:mt-24">
            {profile.highlights.map((item, index) => {
              const Icon = getFeatureIcon(item.icon); // "Code2" → <Code2 /> icon
              return (
                // Reveal (scroll animation) bahar, card (hover effect) andar — dono ki transitions alag rahein
                <Reveal
                  key={item.title}
                  delay={index * 100}
                  // Har doosra card thoda neeche — staggered (seedhi line nahi) look
                  className={index % 2 === 1 ? "sm:mt-8" : ""}
                >
                 <div className="group h-full rounded-2xl glass p-6 card-hover">
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                 </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
