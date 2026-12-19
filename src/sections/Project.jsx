/**
 * ============================================================
 *  Project.jsx — Personal projects ("Featured Work") section
 * ============================================================
 *  - Sirf `category: "personal"` wale projects dikhte hain
 *  - Upar filter buttons: technology (tag) ke hisaab se projects filter
 *  - `featured: true` wale project pe "Featured" badge lagta hai
 *  - Pehle "View All" me <a> ke andar <button> tha (invalid HTML) — ab fix
 *  - Pehle `aspect-vedio` (spelling galat) tha, isliye image ka size bigadta tha — ab fix
 *  - `architecture` data wale project pe "Explore architecture" button → ArchitectureViewer modal
 * ============================================================
 */
import { useMemo, useState } from "react";
import { ArrowUpRight, Network } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import { AnimatedBorderButton } from "@/components/AnimatedBorderButton";
import SectionHeader from "@/components/SectionHeader";
import Reveal from "@/components/Reveal";
import { usePortfolio } from "@/context/PortfolioContext";
import { resolveImage } from "@/api/client";
import ArchitectureViewer from "@/components/architecture/ArchitectureViewer";

// Filter buttons me in technologies ko pehle dikhana hai (agar projects me hain)
const PREFERRED_FILTERS = ["React", "Node.js", "MongoDB", "Gemini API", "Socket.io"];

const Project = () => {
  const { projects, profile } = usePortfolio();
  const [filter, setFilter] = useState("All");
  const [archProject, setArchProject] = useState(null); // jis project ka architecture modal khula hai

  // Sirf personal projects, order ke hisaab se
  const personal = useMemo(
    () =>
      projects
        .filter((p) => p.category !== "professional")
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [projects],
  );

  // Filter list: "All" + preferred tags jo sach me kisi project me hain
  const filters = useMemo(() => {
    const allTags = new Set(personal.flatMap((p) => p.tags || []));
    return ["All", ...PREFERRED_FILTERS.filter((t) => allTags.has(t))];
  }, [personal]);

  const visible = filter === "All" ? personal : personal.filter((p) => p.tags?.includes(filter));

  // GitHub profile link (View All button ke liye)
  const githubUrl = profile.socials.find((s) => s.platform === "github")?.url;

  return (
    <section id="projects" className="relative overflow-hidden py-24 md:py-28">
      <div className="absolute right-0 top-1/4 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute bottom-1/4 left-0 h-72 w-72 rounded-full bg-highlight/5 blur-3xl" />

      <div className="container relative z-10 mx-auto px-6">
        <SectionHeader
          eyebrow="Featured Work"
          title="Projects &"
          highlight="creations."
          description="Things I've designed and built end-to-end — from real-time chat to AI-powered tools."
        />

        {/* ---------- Filter buttons ---------- */}
        {filters.length > 2 && (
          <Reveal className="mb-10 flex flex-wrap justify-center gap-2">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-full px-5 py-2 text-sm font-medium transition-all duration-300 ${
                  filter === f
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                    : "glass text-muted-foreground hover:text-foreground"
                }`}
              >
                {f}
              </button>
            ))}
          </Reveal>
        )}

        {/* ---------- Projects grid ---------- */}
        {/* 4 ya kam projects → 2 column (2x2 balanced), zyada → 3 column */}
        <div className={`grid gap-6 md:grid-cols-2 ${visible.length > 4 ? "lg:grid-cols-3" : "mx-auto max-w-5xl"}`}>
          {visible.map((project, index) => {
            return (
              <Reveal
                key={project._id || project.title}
                delay={(index % 3) * 100}
              >
                <article className="group flex h-full flex-col overflow-hidden rounded-3xl glass card-hover">
                  {/* Image */}
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={resolveImage(project.image)}
                      alt={project.title}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    />
                    {/* Neeche se dark gradient taaki image ke upar ka content padha ja sake */}
                    <div className="absolute inset-0 bg-linear-to-t from-card via-card/20 to-transparent" />

                    {project.featured && (
                      <span className="absolute left-4 top-4 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                        Featured
                      </span>
                    )}

                    {/* Hover pe links (desktop) */}
                    <div className="absolute right-4 top-4 flex gap-2 opacity-0 transition-all duration-300 group-hover:opacity-100 md:translate-y-2 md:group-hover:translate-y-0">
                      {project.github && (
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} source code`}
                          className="flex h-10 w-10 items-center justify-center rounded-full glass hover:bg-primary hover:text-primary-foreground"
                        >
                          <FaGithub className="h-4 w-4" />
                        </a>
                      )}
                      {project.link && (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} live demo`}
                          className="flex h-10 w-10 items-center justify-center rounded-full glass hover:bg-primary hover:text-primary-foreground"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-xl font-semibold transition-colors group-hover:text-primary">
                      {project.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {project.description}
                    </p>

                    {/* Tags */}
                    <div className="mt-5 flex flex-wrap gap-2">
                      {project.tags?.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Architecture viewer (sirf jis project ka data ho) */}
                    {project.architecture && (
                      <button
                        type="button"
                        onClick={() => setArchProject(project)}
                        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-primary/50 bg-primary/5 px-4 py-2.5 font-mono text-sm text-primary transition-colors hover:border-primary hover:bg-primary/10"
                      >
                        <Network className="h-4 w-4" /> explore architecture →
                      </button>
                    )}

                    {/* Links — har screen pe dikhte hain (mobile pe hover nahi hota) */}
                    <div className={`mt-auto flex gap-3 ${project.architecture ? "pt-3" : "pt-6"}`}>
                      {project.link && (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:brightness-110"
                        >
                          Live Demo <ArrowUpRight className="h-4 w-4" />
                        </a>
                      )}
                      {project.github && (
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:border-primary/50 hover:text-primary"
                        >
                          <FaGithub className="h-4 w-4" /> Code
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* View all → GitHub */}
        {githubUrl && (
          <Reveal className="mt-14 text-center">
            <AnimatedBorderButton href={githubUrl} target="_blank" rel="noopener noreferrer">
              View all on GitHub <ArrowUpRight className="h-5 w-5" />
            </AnimatedBorderButton>
          </Reveal>
        )}
      </div>

      {/* Modal — "explore architecture" click karne pe */}
      {archProject && <ArchitectureViewer project={archProject} onClose={() => setArchProject(null)} />}
    </section>
  );
};

export default Project;
