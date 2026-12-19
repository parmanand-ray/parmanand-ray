/**
 * ============================================================
 *  Button.jsx — Primary (bhara hua) button
 * ============================================================
 *  - `href` diya to <a> (link) banta hai, warna <button>.
 *    (Pehle code me <a> ke andar <button> tha — wo invalid HTML hai, isliye ye fix.)
 *  - `size`: "sm" | "md" | "lg"
 *  - `variant`: "primary" (bhara hua) | "outline" (sirf border)
 * ============================================================
 */
const sizeClasses = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-base",
  lg: "px-7 py-3.5 text-base md:text-lg",
};

const variantClasses = {
  primary:
    "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:brightness-110",
  outline:
    "border border-border text-foreground hover:border-primary/60 hover:text-primary bg-card/40",
};

const Button = ({
  className = "",
  size = "md",
  variant = "primary",
  href,
  children,
  ...props
}) => {
  const classes = `group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-medium
    transition-all duration-300 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary
    focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60 disabled:cursor-not-allowed
    ${sizeClasses[size] || sizeClasses.md} ${variantClasses[variant] || variantClasses.primary} ${className}`;

  // Shine effect: hover pe ek chamakti patti button ke upar se guzarti hai
  const shine = variant === "primary" && (
    <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
  );

  // href hai → link
  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {shine}
        <span className="relative flex items-center gap-2">{children}</span>
      </a>
    );
  }

  // warna normal button
  return (
    <button className={classes} {...props}>
      {shine}
      <span className="relative flex items-center gap-2">{children}</span>
    </button>
  );
};

export default Button;
