/**
 * ============================================================
 *  Education.jsx — Padhai (Education) + Certifications
 * ============================================================
 *  Pehle is section ka naam "Certifications.jsx" tha aur isme Experience
 *  dobara (duplicate) likha tha — jo upar Experience section me already hai.
 *  Ab: Left me Education timeline, Right me Certifications cards.
 *  Dono admin panel se manage hote hain.
 * ============================================================
 */
import { Award, ExternalLink, GraduationCap } from "lucide-react";
import SectionHeader from "@/components/SectionHeader";
import Reveal from "@/components/Reveal";
import { usePortfolio } from "@/context/PortfolioContext";

const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0);

const Education = () => {
  const { education, certifications } = usePortfolio();

  return (
    <section id="education" className="relative overflow-hidden py-24 md:py-28">
      <div className="container relative z-10 mx-auto px-6">
        <SectionHeader
          eyebrow="Education & Certifications"
          title="Learning that"
          highlight="builds expertise."
          description="My education and certifications reflect a commitment to continuous learning and staying current with industry standards."
        />

        <div className="grid gap-10 lg:grid-cols-2">
          {/* ---------- Education ---------- */}
          <div>
            <Reveal className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <GraduationCap className="h-5 w-5" />
              </div>
              <h3 className="text-2xl font-semibold">Education</h3>
            </Reveal>

            {/* Chhoti timeline — left border line */}
            <div className="relative space-y-5 border-l border-border pl-6">
              {[...education].sort(byOrder).map((edu, i) => (
                <Reveal key={edu._id || edu.degree} delay={i * 100} className="relative">
                  {/* Line pe dot */}
                  <span className="absolute -left-[31px] top-6 h-3 w-3 rounded-full border-2 border-primary bg-background" />
                  <div className="rounded-2xl glass p-5 card-hover">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h4 className="text-lg font-semibold">{edu.degree}</h4>
                      <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                        {edu.period}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{edu.institution}</p>
                    {edu.score && <p className="mt-2 text-sm font-medium text-foreground">{edu.score}</p>}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* ---------- Certifications ---------- */}
          <div>
            <Reveal className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Award className="h-5 w-5" />
              </div>
              <h3 className="text-2xl font-semibold">Certifications</h3>
            </Reveal>

            <div className="grid gap-5 sm:grid-cols-2">
              {[...certifications].sort(byOrder).map((cert, i) => (
                <Reveal key={cert._id || cert.title} delay={i * 100}>
                  <div className="group flex h-full flex-col rounded-2xl glass p-5 card-hover">
                    <div className="mb-3 flex items-center justify-between">
                      <Award className="h-6 w-6 text-primary" />
                      <span className="text-xs text-muted-foreground">{cert.year}</span>
                    </div>
                    <h4 className="font-semibold leading-snug">{cert.title}</h4>
                    <p className="mt-1 text-sm text-primary/90">{cert.issuer}</p>
                    {cert.note && <p className="mt-2 text-xs text-muted-foreground">{cert.note}</p>}
                    {/* Certificate ka link (agar admin ne daala ho) */}
                    {cert.link && (
                      <a
                        href={cert.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold text-primary hover:underline"
                      >
                        View certificate <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Education;
