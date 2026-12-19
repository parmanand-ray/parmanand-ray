/**
 * ============================================================
 *  Experience.jsx — Kaam ka anubhav, timeline (line + dots) design me
 * ============================================================
 *  - Desktop: beech me line, cards baari-baari left aur right
 *  - Mobile: line left me, saare cards right me
 *  - `current: true` wali job ka dot "ping" animation karta hai
 *  - Pehle `border-primary-30` (galat class) aur `aminate-delay` (typo) the — fix
 * ============================================================
 */
import { Briefcase } from "lucide-react";
import SectionHeader from "@/components/SectionHeader";
import Reveal from "@/components/Reveal";
import { usePortfolio } from "@/context/PortfolioContext";

const Experience = () => {
  const { experiences } = usePortfolio();
  const list = [...experiences].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <section id="experience" className="relative overflow-hidden py-24 md:py-28">
      <div className="absolute left-1/4 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl" />

      <div className="container relative z-10 mx-auto px-6">
        <SectionHeader
          eyebrow="Career Journey"
          title="Experience that"
          highlight="speaks volumes."
          description="Building scalable web applications with clean code, responsive interfaces, secure backends and REST APIs."
        />

        <div className="relative mx-auto max-w-5xl">
          {/* Timeline ki vertical line */}
          <div className="absolute bottom-0 left-4 top-0 w-px bg-linear-to-b from-primary via-primary/40 to-transparent md:left-1/2" />

          <div className="space-y-12">
            {list.map((exp, index) => {
              const left = index % 2 === 0; // Desktop pe card left side ya right side
              return (
                <div key={exp._id || exp.role + exp.company} className="relative grid md:grid-cols-2 md:gap-16">
                  {/* Timeline dot (icon) */}
                  <div className="absolute left-4 top-6 z-10 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border border-primary/50 bg-background text-primary md:left-1/2">
                    {exp.current && (
                      <span className="absolute inset-0 animate-ping rounded-full bg-primary/40" />
                    )}
                    <Briefcase className="relative h-4 w-4" />
                  </div>

                  {/* Card */}
                  <Reveal
                    delay={index * 120}
                    className={`pl-12 md:pl-0 ${left ? "md:pr-4 md:text-right" : "md:col-start-2 md:pl-4"}`}
                  >
                    <div className="rounded-3xl glass p-6 md:p-7 card-hover">
                      {/* Period + "Current" badge */}
                      <div className={`flex flex-wrap items-center gap-2 ${left ? "md:justify-end" : ""}`}>
                        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                          {exp.period}
                        </span>
                        {exp.current && (
                          <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-500">
                            Current
                          </span>
                        )}
                      </div>
                      <h3 className="mt-4 text-xl font-semibold">{exp.role}</h3>
                      <p className="mt-1 font-medium text-primary/90">{exp.company}</p>
                      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{exp.description}</p>

                      {/* Technologies */}
                      <div className={`mt-5 flex flex-wrap gap-2 ${left ? "md:justify-end" : ""}`}>
                        {exp.technologies?.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted-foreground"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Reveal>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Experience;
