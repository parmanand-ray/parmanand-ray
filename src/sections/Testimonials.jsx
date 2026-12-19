/**
 * ============================================================
 *  Testimonials.jsx — Logon ke reviews ka carousel
 * ============================================================
 *  - Ek baar me ek testimonial, prev/next buttons + dots
 *  - Har 6 second me apne aap agla (mouse upar ho to ruk jaata hai)
 *  - Avatar image ho to photo, warna naam ka pehla akshar
 *  - Pehle dots me `key` aur `aria-label` nahi the — fix
 * ============================================================
 */
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import SectionHeader from "@/components/SectionHeader";
import Reveal from "@/components/Reveal";
import { usePortfolio } from "@/context/PortfolioContext";
import { resolveImage } from "@/api/client";

const Testimonials = () => {
  const { testimonials } = usePortfolio();
  const list = [...testimonials].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  // % (modulo) se last ke baad wapas first pe aa jaate hain
  const next = useCallback(() => setActiveIdx((i) => (i + 1) % list.length), [list.length]);
  const previous = () => setActiveIdx((i) => (i - 1 + list.length) % list.length);

  // Autoplay — har 6 sec me next (pause na ho to)
  useEffect(() => {
    if (paused || list.length < 2) return;
    const t = setInterval(next, 6000);
    return () => clearInterval(t);
  }, [paused, next, list.length]);

  if (!list.length) return null;
  const current = list[activeIdx % list.length];

  return (
    <section id="testimonials" className="relative overflow-hidden py-24 md:py-28">
      <div className="absolute left-1/2 top-1/2 h-[40rem] w-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl" />

      <div className="container relative z-10 mx-auto px-6">
        <SectionHeader eyebrow="What People Say" title="Kind words from" highlight="amazing people." />

        <Reveal className="mx-auto max-w-4xl">
          <div
            className="relative rounded-[2rem] glass p-8 glow-border md:p-12"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {/* Quote icon */}
            <div className="absolute -top-6 left-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/30">
              <Quote className="h-6 w-6 text-primary-foreground" />
            </div>

            {/* `key` badalne se React naya element banata hai → fade-in animation har baar chalta hai */}
            <div key={activeIdx} className="animate-fade-in" style={{ animationDuration: "0.5s" }}>
              <blockquote className="pt-4 text-lg leading-relaxed md:text-2xl md:leading-relaxed">
                “{current.quote}”
              </blockquote>

              <div className="mt-8 flex items-center gap-4">
                {current.avatar ? (
                  <img
                    src={resolveImage(current.avatar)}
                    alt={current.author}
                    className="h-14 w-14 rounded-full object-cover ring-2 ring-primary/40"
                  />
                ) : (
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-2xl font-semibold text-primary ring-2 ring-primary/30">
                    {current.author.charAt(0)}
                  </span>
                )}
                <div>
                  <div className="font-semibold">{current.author}</div>
                  <div className="text-sm text-muted-foreground">{current.role}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          {list.length > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={previous}
                aria-label="Previous testimonial"
                className="flex h-11 w-11 items-center justify-center rounded-full glass transition-all hover:bg-primary hover:text-primary-foreground"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div className="flex gap-2">
                {list.map((t, index) => (
                  <button
                    key={t._id || t.author}
                    type="button"
                    onClick={() => setActiveIdx(index)}
                    aria-label={`Show testimonial ${index + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${index === activeIdx ? "w-8 bg-primary" : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/60"}`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={next}
                aria-label="Next testimonial"
                className="flex h-11 w-11 items-center justify-center rounded-full glass transition-all hover:bg-primary hover:text-primary-foreground"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
};

export default Testimonials;
