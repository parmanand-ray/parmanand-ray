/**
 * ============================================================
 *  Hero.jsx — Website ka pehla (sabse upar wala) section
 * ============================================================
 *  - Left: badge, typing effect wale roles, heading, description, buttons, socials
 *  - Right: profile photo + floating badges (experience, available)
 *  - Neeche: skills ki chalti hui patti (marquee)
 *  - Background: grid lines + rangeen blur blobs (theme ke saath rang badalte hain)
 * ============================================================
 */
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ChevronDown, Download, Sparkles, SquareTerminal } from "lucide-react";
import Button from "@/components/Button";
import { AnimatedBorderButton } from "@/components/AnimatedBorderButton";
import SocialLinks from "@/components/SocialLinks";
import { usePortfolio } from "@/context/PortfolioContext";
import { resolveImage } from "@/api/client";

/**
 * Typing effect hook: words ki list leke ek-ek letter type karta hai,
 * phir mitaata hai, phir agla word. (Jaise koi live type kar raha ho)
 */
function useTypewriter(words, { typeSpeed = 70, deleteSpeed = 40, pause = 1600 } = {}) {
  const [index, setIndex] = useState(0); // Kaunsa word chal raha hai
  const [text, setText] = useState(""); // Abhi tak kitna type hua
  const [deleting, setDeleting] = useState(false); // Mitaa rahe hain ya likh rahe hain

  useEffect(() => {
    if (!words.length) return;
    const current = words[index % words.length];

    // Poora word likh gaya → thoda ruko, phir mitana shuru
    if (!deleting && text === current) {
      const t = setTimeout(() => setDeleting(true), pause);
      return () => clearTimeout(t);
    }
    // Poora mit gaya → agla word
    if (deleting && text === "") {
      const t = setTimeout(() => {
        setDeleting(false);
        setIndex((i) => i + 1);
      }, 0);
      return () => clearTimeout(t);
    }
    // Ek letter jodo ya hatao
    const t = setTimeout(
      () => setText(current.slice(0, text.length + (deleting ? -1 : 1))),
      deleting ? deleteSpeed : typeSpeed,
    );
    return () => clearTimeout(t);
  }, [text, deleting, index, words, typeSpeed, deleteSpeed, pause]);

  return text;
}

/** careerStart date se ab tak kitne saal (kam se kam 1) */
function yearsSince(dateStr) {
  const start = new Date(dateStr);
  if (Number.isNaN(start.getTime())) return 1;
  const years = (Date.now() - start.getTime()) / (365.25 * 24 * 3600 * 1000);
  return Math.max(1, Math.floor(years));
}

const Hero = () => {
  const { profile, skills } = usePortfolio();
  const typed = useTypewriter(profile.roles || []);
  const experience = useMemo(() => yearsSince(profile.careerStart), [profile.careerStart]);

  // Marquee me sirf skill ke naam chahiye
  const skillNames = skills.map((s) => s.name);

  return (
    <section id="top" className="relative flex min-h-screen items-center overflow-hidden">
      {/* ---------- Background layers ---------- */}
      <div className="absolute inset-0 bg-grid opacity-60" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {/* Teen blur blobs jo dheere ghoomte hain */}
        <div className="absolute -left-32 top-10 h-[28rem] w-[28rem] rounded-full bg-primary/20 blur-[120px] animate-blob" />
        <div
          className="absolute -right-20 top-1/3 h-[24rem] w-[24rem] rounded-full bg-highlight/15 blur-[120px] animate-blob"
          style={{ animationDelay: "-6s" }}
        />
        <div
          className="absolute bottom-0 left-1/3 h-[20rem] w-[20rem] rounded-full bg-primary/10 blur-[100px] animate-blob"
          style={{ animationDelay: "-12s" }}
        />
      </div>
      {/* Neeche ki taraf page ke rang me fade */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-background" />

      {/* ---------- Content ---------- */}
      <div className="container relative z-10 mx-auto px-6 pt-32 pb-12 md:pb-16">
        <div className="grid items-center gap-16 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Left column */}
          <div className="space-y-8">
            {/* Badge */}
            <div className="animate-fade-in">
              <span className="inline-flex items-center gap-2 rounded-full glass px-4 py-2 text-sm text-primary">
                <Sparkles className="h-4 w-4" />
                Hi, I'm {profile.name}
              </span>
            </div>

            {/* Typing roles */}
            <p className="animate-fade-in animate-delay-100 font-display text-lg md:text-xl text-muted-foreground">
              <span className="text-foreground">{typed}</span>
              <span className="ml-0.5 inline-block h-6 w-[2px] translate-y-1 bg-primary animate-blink" />
            </p>

            {/* Main heading */}
            <h1 className="animate-fade-in animate-delay-200 text-4xl font-bold leading-[1.1] sm:text-5xl lg:text-6xl xl:text-7xl">
              {profile.heroTitle}{" "}
              <span className="font-serif italic font-normal text-gradient pr-2">
                {profile.heroHighlight}
              </span>
            </h1>

            <p className="max-w-xl animate-fade-in animate-delay-300 text-base leading-relaxed text-muted-foreground md:text-lg">
              {profile.heroDescription}
            </p>

            {/* CTA buttons */}
            <div className="flex flex-wrap gap-4 animate-fade-in animate-delay-400">
              <Button size="lg" href="#contact">
                Let's Talk <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Button>
              {profile.resumeUrl && (
                <AnimatedBorderButton href={resolveImage(profile.resumeUrl)} target="_blank" rel="noopener noreferrer">
                  <Download className="h-5 w-5" />
                  Download CV
                </AnimatedBorderButton>
              )}
            </div>

            {/* Socials */}
            <div className="flex items-center gap-4 animate-fade-in animate-delay-500">
              <span className="text-sm text-muted-foreground">Find me on</span>
              <span className="h-px w-8 bg-border" />
              <SocialLinks socials={profile.socials} />
            </div>

            {/* Playground ka hint — visitor ko khelne ke liye bulao */}
            <a
              href="#playground"
              className="group inline-flex animate-fade-in animate-delay-600 items-center gap-2 rounded-lg border border-dashed border-border px-3 py-2 font-mono text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <SquareTerminal className="h-4 w-4" />
              <span>
                <span className="text-primary">$</span> try the interactive terminal
              </span>
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </a>
          </div>

          {/* Right column: profile photo */}
          <div className="relative mx-auto w-full max-w-sm animate-fade-in animate-delay-300 lg:max-w-md">
            {/* Photo ke peeche ghoomta hua gradient ring */}
            <div className="absolute -inset-4 rounded-[2.5rem] bg-linear-to-br from-primary/40 via-transparent to-highlight/30 blur-2xl" />
            <div className="relative rounded-[2rem] glass p-2 glow-border">
              <img
                src={resolveImage(profile.profileImage)}
                alt={profile.name}
                className="aspect-[4/5] w-full rounded-[1.6rem] object-cover"
                fetchPriority="high"
              />

              {/* Experience badge (upar left) */}
              <div className="absolute -left-4 top-8 rounded-2xl glass px-4 py-3 shadow-xl animate-float sm:-left-8">
                <div className="font-display text-3xl font-bold text-gradient">{experience}+</div>
                <div className="text-xs text-muted-foreground">Years Experience</div>
              </div>

              {/* Projects badge (beech right) */}
              <div
                className="absolute -right-4 top-1/2 rounded-2xl glass px-4 py-3 shadow-xl animate-float sm:-right-8"
                style={{ animationDelay: "1.2s" }}
              >
                <div className="font-display text-3xl font-bold text-gradient">
                  {profile.projectsCompleted}+
                </div>
                <div className="text-xs text-muted-foreground">Projects Shipped</div>
              </div>

              {/* Available badge (neeche) — sirf jab admin ne available = true rakha ho */}
              {profile.available && (
                <div
                  className="absolute -bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full glass px-4 py-2.5 shadow-xl animate-float"
                  style={{ animationDelay: "2.4s" }}
                >
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-500" />
                  </span>
                  <span className="text-sm font-medium">Available for work</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ---------- Skills marquee ---------- */}
        <div className="mt-24 animate-fade-in animate-delay-600">
          <p className="mb-6 text-center text-xs uppercase tracking-[0.25em] text-muted-foreground">
            Technologies I work with
          </p>
          {/* Dono kinaron pe fade (mask) taaki patti smoothly gayab ho */}
          <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
            {/* List 2 baar — taaki loop bina jhatke ke chale (-50% tak move hota hai) */}
            <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
              {[...skillNames, ...skillNames].map((skill, index) => (
                <span
                  key={index}
                  className="mx-3 flex items-center gap-3 whitespace-nowrap font-display text-lg font-medium text-muted-foreground/80 md:text-xl"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <a
        href="#about"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-muted-foreground transition-colors hover:text-primary md:flex"
        aria-label="Scroll to about"
      >
        <span className="text-[10px] uppercase tracking-[0.3em]">Scroll</span>
        <ChevronDown className="h-5 w-5 animate-bounce" />
      </a>
    </section>
  );
};

export default Hero;
