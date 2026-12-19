/**
 * ============================================================
 *  AnimatedBorderButton.jsx — Outline button jiske border pe
 *  hover karne se roshni (light) ghoomti hai
 * ============================================================
 *  - `href` diya to <a> banta hai (link), warna <button>.
 *  - Border ek SVG path hai; CSS (index.css → .animated-border-path)
 *    uske stroke-dashoffset ko animate karke "chalti roshni" banata hai.
 * ============================================================
 */
export const AnimatedBorderButton = ({ children, href, className = "", ...props }) => {
  const classes = `group relative inline-flex items-center justify-center rounded-full border border-border
    bg-transparent px-7 py-3.5 text-base md:text-lg font-medium text-foreground transition-all duration-500
    hover:border-primary/50 hover:bg-primary/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary
    disabled:opacity-50 ${className}`;

  // Button ke andar ka content (SVG border + text)
  const inner = (
    <>
      <svg
        className="pointer-events-none absolute left-0 top-0 h-full w-full"
        viewBox="0 0 200 60"
        preserveAspectRatio="none"
        style={{ overflow: "visible" }}
        aria-hidden="true"
      >
        {/* Rounded rectangle ka path — isi pe roshni chalti hai */}
        <path
          d="M 30,1 A 29,29 0 0 0 1,30 L 1,30 A 29,29 0 0 0 30,59 L 170,59 A 29,29 0 0 0 199,30 L 199,30 A 29,29 0 0 0 170,1 Z"
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="2"
          strokeDasharray="400 550"
          strokeDashoffset="400"
          strokeLinecap="round"
          className="animated-border-path"
        />
      </svg>
      <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
    </>
  );

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {inner}
      </a>
    );
  }
  return (
    <button className={classes} {...props}>
      {inner}
    </button>
  );
};
