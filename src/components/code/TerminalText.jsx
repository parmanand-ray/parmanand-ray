/**
 * ============================================================
 *  TerminalText.jsx — Terminal output ke rangeen text pieces
 *  <Accent> = brand color, <Dim> = halka grey, <Hl> = doosra accent, <Link> = clickable
 *  (Alag file isliye: React fast-refresh chahta hai ki component files sirf components export karein)
 * ============================================================
 */
export const Accent = ({ children }) => <span className="text-[var(--color-primary)]">{children}</span>;
export const Dim = ({ children }) => <span className="text-[#6b7c87]">{children}</span>;
export const Hl = ({ children }) => <span className="text-[var(--color-highlight)]">{children}</span>;
export const Link = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted underline-offset-4 hover:text-[var(--color-primary)]">
    {children}
  </a>
);

