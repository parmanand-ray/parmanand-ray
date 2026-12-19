/**
 * ============================================================
 *  ThemeSwitcher.jsx — Navbar me ACCENT COLOR badalne ka dropdown
 * ============================================================
 *  Palette icon pe click → saare accent colors ki list khulti hai.
 *  (Dark/Light mode alag button hai — ModeToggle.jsx)
 *  Kisi theme pe click → useTheme().setTheme() → poori site ka rang badal jaata hai.
 *  Bahar click karne ya Escape dabane pe dropdown band ho jaata hai.
 * ============================================================
 */
import { useEffect, useRef, useState } from "react";
import { Check, Palette } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

const ThemeSwitcher = ({ align = "right" }) => {
  const { theme, setTheme, themes } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Dropdown ke bahar click ya Escape key → band karo
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      {/* Toggle button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Change accent color"
        aria-expanded={open}
        className="flex h-10 w-10 items-center justify-center rounded-full glass text-muted-foreground transition-colors hover:text-primary"
      >
        <Palette className="h-[18px] w-[18px]" />
      </button>

      {/* Dropdown list */}
      {open && (
        <div
          className={`absolute top-12 z-50 w-52 rounded-2xl border border-border bg-card p-2 shadow-2xl animate-fade-in ${align === "right" ? "right-0" : "left-0"}`}
          style={{ animationDuration: "0.25s" }}
        >
          <p className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Accent color
          </p>
          {themes.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTheme(t.id);
                setOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors hover:bg-surface ${theme === t.id ? "text-primary" : "text-foreground"}`}
            >
              {/* Do rang ka chhota circle — theme ka preview */}
              <span
                className="h-5 w-5 shrink-0 rounded-full ring-2 ring-border"
                style={{ background: `linear-gradient(135deg, ${t.swatch[0]} 50%, ${t.swatch[1]} 50%)` }}
              />
              <span className="flex-1 text-left">{t.name}</span>
              {theme === t.id && <Check className="h-4 w-4" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ThemeSwitcher;
