/**
 * ============================================================
 *  SectionHeader.jsx — Har section ka same style wala heading block
 * ============================================================
 *  Pehle har section me heading ka code copy-paste tha (aur kuch me
 *  `text-white` hardcoded tha jo light theme me gayab ho jaata).
 *  Ab ek component hai:
 *    eyebrow   → upar chhota label ("About Me")
 *    title     → normal heading text
 *    highlight → italic gradient wala hissa
 *    description → neeche chhota paragraph
 *    align     → "center" ya "left"
 * ============================================================
 */
import Reveal from "@/components/Reveal";

const SectionHeader = ({ eyebrow, title, highlight, description, align = "center" }) => {
  const isCenter = align === "center";
  return (
    <Reveal className={`mb-14 md:mb-16 max-w-3xl ${isCenter ? "mx-auto text-center" : ""}`}>
      {/* Eyebrow label — line + text */}
      <span
        className={`inline-flex items-center gap-3 text-xs md:text-sm font-semibold uppercase tracking-[0.2em] text-primary ${isCenter ? "justify-center" : ""}`}
      >
        <span className="h-px w-8 bg-primary/60" />
        {eyebrow}
        {isCenter && <span className="h-px w-8 bg-primary/60" />}
      </span>

      {/* Main heading */}
      <h2 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-bold leading-tight text-foreground">
        {title}{" "}
        {highlight && (
          <span className="font-serif italic font-normal text-gradient pr-1">{highlight}</span>
        )}
      </h2>

      {description && (
        <p className="mt-5 text-base md:text-lg text-muted-foreground leading-relaxed">
          {description}
        </p>
      )}
    </Reveal>
  );
};

export default SectionHeader;
