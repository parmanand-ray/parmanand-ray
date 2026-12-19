/**
 * ============================================================
 *  ProfessionalProjects.jsx — Client work ka slider (carousel)
 * ============================================================
 *  - `category: "professional"` wale projects Swiper slider me dikhte hain
 *  - Autoplay hota hai, mouse upar rakhne pe ruk jaata hai
 *  - Left/right arrow buttons + neeche dots (pagination)
 *  - Pehle arrows sirf "‹ ›" text the — ab proper icons
 * ============================================================
 */
import { ArrowUpRight, Building2, Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import SectionHeader from "@/components/SectionHeader";
import Reveal from "@/components/Reveal";
import { usePortfolio } from "@/context/PortfolioContext";
import { resolveImage } from "@/api/client";

// Swiper ki apni CSS (slider ke basic styles)
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

const ProfessionalProjects = () => {
  const { projects } = usePortfolio();
  const professional = projects
    .filter((p) => p.category === "professional")
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  // Koi client project nahi to section hi mat dikhao
  if (!professional.length) return null;

  return (
    <section id="professional-projects" className="relative overflow-hidden py-24 md:py-28">
      <div className="absolute left-0 top-1/4 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />

      <div className="container relative z-10 mx-auto px-6">
        <SectionHeader
          eyebrow="Professional Work"
          title="Client"
          highlight="work & projects."
          description="Real-world websites built for companies — scalable, SEO-friendly and shipped to production."
        />

        <Reveal className="relative mx-auto max-w-7xl">
          <Swiper
            modules={[Autoplay, Navigation, Pagination]}
            // loop tabhi jab slides kaafi hon (warna Swiper warning deta hai)
            loop={professional.length > 3}
            speed={800}
            spaceBetween={24}
            grabCursor
            autoplay={{ delay: 3000, disableOnInteraction: false, pauseOnMouseEnter: true }}
            navigation={{ nextEl: ".pro-next", prevEl: ".pro-prev" }}
            pagination={{ clickable: true, el: ".professional-projects-pagination" }}
            // Screen size ke hisaab se ek baar me kitni slides dikhein
            breakpoints={{
              0: { slidesPerView: 1, spaceBetween: 16 },
              640: { slidesPerView: 1.3, spaceBetween: 18 },
              768: { slidesPerView: 2, spaceBetween: 20 },
              1280: { slidesPerView: 3, spaceBetween: 24 },
            }}
            className="professional-projects-swiper pb-4!"
          >
            {professional.map((project) => (
              <SwiperSlide key={project._id || project.title}>
                <article className="group flex h-full flex-col overflow-hidden rounded-3xl glass transition-colors duration-300 hover:border-primary/40">
                  {/* Image */}
                  <div className="relative h-56 overflow-hidden bg-surface">
                    <img
                      src={resolveImage(project.image)}
                      alt={project.title}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-[1.5s] group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-card via-transparent to-transparent" />
                    <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                      <Building2 className="h-3.5 w-3.5" />
                      {project.company || "Client"}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="flex flex-1 flex-col p-6">
                    {project.duration && (
                      <p className="mb-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" /> {project.duration}
                      </p>
                    )}
                    <h3 className="text-xl font-semibold leading-tight line-clamp-2">{project.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground line-clamp-3">
                      {project.description}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {project.tags?.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {project.link && (
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-primary"
                      >
                        Visit website
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </a>
                    )}
                  </div>
                </article>
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Controls: prev — dots — next */}
          <div className="mt-8 flex items-center justify-center gap-6">
            <button
              type="button"
              className="pro-prev flex h-11 w-11 items-center justify-center rounded-full glass transition-all hover:bg-primary hover:text-primary-foreground"
              aria-label="Previous project"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            {/* `w-auto!` — Swiper is div pe apni width lagata hai, use override */}
            <div className="professional-projects-pagination flex w-auto! items-center gap-1" />
            <button
              type="button"
              className="pro-next flex h-11 w-11 items-center justify-center rounded-full glass transition-all hover:bg-primary hover:text-primary-foreground"
              aria-label="Next project"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default ProfessionalProjects;
