/**
 * ============================================================
 *  CommandPalette.jsx — Ctrl+K / ⌘K wala quick-action menu
 * ============================================================
 *  VS Code / GitHub jaisa: kahin bhi Ctrl+K dabao → search box khulta hai.
 *  Type karke filter karo, ↑/↓ se chuno, Enter se chalao, Esc se band.
 *  Actions: kisi section pe jao, dark/light mode, accent color, email copy,
 *  CV kholo, social profiles, terminal kholo.
 *
 *  Navbar ka search button `window.dispatchEvent(new Event("palette:open"))` se ise kholta hai.
 * ============================================================
 */
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Copy,
  CornerDownLeft,
  FileDown,
  Hash,
  Moon,
  Palette,
  Search,
  Sparkles,
  Sun,
  Terminal,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { usePortfolio } from "@/context/PortfolioContext";
import { getSocialIcon, prettyPlatform } from "@/utils/icons";
import { resolveImage } from "@/api/client";

const sections = [
  ["top", "Home"],
  ["about", "About"],
  ["playground", "Developer Playground"],
  ["skills", "Skills"],
  ["projects", "Projects"],
  ["professional-projects", "Client Work"],
  ["github", "GitHub Activity"],
  ["experience", "Experience"],
  ["education", "Education"],
  ["testimonials", "Testimonials"],
  ["contact", "Contact"],
];

const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

export default function CommandPalette() {
  const { mode, setMode, themes, setTheme, theme } = useTheme();
  const { profile } = usePortfolio();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0); // Kaunsa item selected hai
  const [toast, setToast] = useState("");
  const inputRef = useRef(null);
  const listRef = useRef(null);

  // Saare actions ki list — group ke saath (list me heading banti hai)
  const actions = useMemo(
    () => [
      { group: "Quick actions", label: "Ask the AI assistant", icon: Sparkles, run: () => window.dispatchEvent(new CustomEvent("chat:open")) },
      { group: "Quick actions", label: "Open interactive terminal", icon: Terminal, run: () => { scrollTo("playground"); window.dispatchEvent(new Event("terminal:focus")); } },
      { group: "Quick actions", label: mode === "dark" ? "Switch to light mode" : "Switch to dark mode", icon: mode === "dark" ? Sun : Moon, run: () => setMode(mode === "dark" ? "light" : "dark") },
      { group: "Quick actions", label: "Copy email address", icon: Copy, hint: profile.email, run: () => navigator.clipboard?.writeText(profile.email).then(() => flash("Email copied! 📋")) },
      ...(profile.resumeUrl ? [{ group: "Quick actions", label: "Download CV", icon: FileDown, run: () => window.open(resolveImage(profile.resumeUrl), "_blank", "noopener") }] : []),
      ...sections.map(([id, label]) => ({ group: "Navigate", label: `Go to ${label}`, icon: Hash, run: () => scrollTo(id) })),
      ...themes.map((t) => ({
        group: "Accent color",
        label: `Theme: ${t.name}`,
        icon: Palette,
        hint: t.id === theme ? "current" : "",
        swatch: t.swatch,
        run: () => setTheme(t.id),
      })),
      ...profile.socials.map((s) => ({
        group: "Social",
        label: `Open ${prettyPlatform(s.platform)}`,
        icon: getSocialIcon(s.platform),
        run: () => window.open(s.url, "_blank", "noopener"),
      })),
    ],
    [mode, setMode, profile, themes, theme, setTheme],
  );

  // Search filter — label ya group me query ho
  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return q ? actions.filter((a) => `${a.label} ${a.group}`.toLowerCase().includes(q)) : actions;
  }, [actions, query]);

  function flash(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 1800);
  }

  const close = () => {
    setOpen(false);
    setQuery("");
    setIndex(0);
  };

  // Global shortcut: Ctrl+K / ⌘K, aur navbar button ka event
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault(); // Browser ka apna Ctrl+K (search bar) mat khulne do
        setOpen((o) => !o);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("palette:open", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("palette:open", onOpen);
    };
  }, []);

  // Khulte hi input pe focus + peeche page scroll band
  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 10);
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Selected item hamesha list me dikhta rahe (scroll into view)
  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${index}"]`)?.scrollIntoView({ block: "nearest" });
  }, [index]);

  const runAction = (a) => {
    close();
    // Thoda ruko taaki palette band ho jaye, phir action (scroll smooth lagta hai)
    setTimeout(() => a.run(), 50);
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndex((i) => (i + 1) % Math.max(filtered.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndex((i) => (i - 1 + filtered.length) % Math.max(filtered.length, 1));
    } else if (e.key === "Enter" && filtered[index]) {
      runAction(filtered[index]);
    }
  };

  return (
    <>
      {/* Chhota toast (jaise "Email copied!") — palette band hone ke baad bhi dikhe */}
      {toast && (
        <div className="fixed bottom-24 left-1/2 z-[80] -translate-x-1/2 rounded-full border border-border bg-card px-4 py-2 text-sm shadow-xl animate-fade-in" style={{ animationDuration: "0.25s" }}>
          {toast}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Command palette">
          {/* Dark backdrop — click se band */}
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={close} />

          <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-card shadow-2xl animate-fade-in" style={{ animationDuration: "0.2s" }}>
            {/* Search input */}
            <div className="flex items-center gap-3 border-b border-border px-4">
              <Search className="h-5 w-5 text-muted-foreground" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setIndex(0);
                }}
                onKeyDown={onKeyDown}
                placeholder="Type a command or search..."
                className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
                aria-label="Search commands"
              />
              <kbd className="rounded-md border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">ESC</kbd>
            </div>

            {/* Results */}
            <div ref={listRef} className="max-h-[50vh] overflow-y-auto p-2">
              {filtered.length === 0 && <p className="px-3 py-8 text-center text-sm text-muted-foreground">No results for “{query}”</p>}
              {filtered.map((a, i) => {
                const showGroup = i === 0 || filtered[i - 1].group !== a.group; // Naya group → heading
                const Icon = a.icon;
                return (
                  <div key={a.group + a.label}>
                    {showGroup && (
                      <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{a.group}</p>
                    )}
                    <button
                      data-idx={i}
                      onMouseMove={() => setIndex(i)}
                      onClick={() => runAction(a)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${i === index ? "bg-primary/10 text-primary" : "text-foreground"}`}
                    >
                      {a.swatch ? (
                        <span className="h-4 w-4 shrink-0 rounded-full" style={{ background: `linear-gradient(135deg, ${a.swatch[0]} 50%, ${a.swatch[1]} 50%)` }} />
                      ) : (
                        <Icon className="h-4 w-4 shrink-0" />
                      )}
                      <span className="flex-1 truncate">{a.label}</span>
                      {a.hint && <span className="truncate text-xs text-muted-foreground">{a.hint}</span>}
                      {i === index && <CornerDownLeft className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Footer: keyboard hints */}
            <div className="flex items-center gap-4 border-t border-border px-4 py-2.5 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1"><kbd className="font-mono">↑↓</kbd> navigate</span>
              <span className="flex items-center gap-1"><CornerDownLeft className="h-3 w-3" /> select</span>
              <span className="ml-auto flex items-center gap-1">Powered by curiosity <ArrowRight className="h-3 w-3" /></span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
