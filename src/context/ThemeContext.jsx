/**
 * ============================================================
 *  ThemeContext.jsx — Theme (accent color) + Mode (dark/light) manage karta hai
 * ============================================================
 *  Do alag cheezein:
 *   - theme → accent color: "teal" | "violet" | "ocean" | "sunset"
 *   - mode  → "dark" | "light"
 *  Dono <html data-theme="..." data-mode="..."> pe lagte hain; colors index.css me hain.
 *
 *  Kaun si value lagegi (priority):
 *   1) Visitor ne khud choose kiya (localStorage me save) — sabse upar
 *   2) Admin ki default (profile.defaultTheme / defaultMode)
 *   3) Mode ke liye: visitor ke computer/phone ki setting (prefers-color-scheme)
 * ============================================================
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

// Accent colors — `swatch` theme picker ke chhote circle ke liye, `dark/light` = background preview
// eslint-disable-next-line react-refresh/only-export-components
export const themes = [
  { id: "teal", name: "Teal", swatch: ["#20b2a6", "#f5a623"], dark: "#0b1114" },
  { id: "violet", name: "Violet", swatch: ["#8b5cf6", "#ec4899"], dark: "#0c0a16" },
  { id: "ocean", name: "Ocean", swatch: ["#3b82f6", "#22d3ee"], dark: "#070d1a" },
  { id: "sunset", name: "Sunset", swatch: ["#f97316", "#facc15"], dark: "#120c0a" },
];
const LIGHT_BG = "#f6f8fa";

const THEME_KEY = "portfolio_theme";
const MODE_KEY = "portfolio_mode";
const isTheme = (id) => themes.some((t) => t.id === id);

// Visitor ke system ki setting: dark pasand hai ya light?
const systemMode = () =>
  window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark";

/** localStorage se purani choice padho (purane version me "light" ek theme thi — use convert karo) */
function readSaved() {
  const t = localStorage.getItem(THEME_KEY);
  const m = localStorage.getItem(MODE_KEY);
  if (t === "light") return { theme: "teal", mode: m || "light" }; // legacy
  return { theme: isTheme(t) ? t : null, mode: m === "dark" || m === "light" ? m : null };
}

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [saved] = useState(readSaved);
  const [theme, setThemeState] = useState(saved.theme || "teal");
  const [mode, setModeState] = useState(saved.mode || systemMode());
  // Visitor ne khud choose kiya? Tab admin ki default use override nahi karegi
  const [chose, setChose] = useState({ theme: !!saved.theme, mode: !!saved.mode });
  // Same value ref me bhi — taaki setDefaults function kabhi badle nahi (warna API dobara call hoti)
  const choseRef = useRef(chose);
  useEffect(() => {
    choseRef.current = chose;
  }, [chose]);

  // State badle → <html> attributes + mobile browser bar ka rang update
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-mode", mode);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", mode === "light" ? LIGHT_BG : themes.find((t) => t.id === theme)?.dark);
  }, [theme, mode]);

  // System setting badle (jaise phone shaam ko dark ho gaya) aur visitor ne choose nahi kiya → follow karo
  useEffect(() => {
    if (chose.mode) return;
    const mq = window.matchMedia?.("(prefers-color-scheme: light)");
    const onChange = () => setModeState(mq.matches ? "light" : "dark");
    mq?.addEventListener("change", onChange);
    return () => mq?.removeEventListener("change", onChange);
  }, [chose.mode]);

  const setTheme = useCallback((id) => {
    if (!isTheme(id)) return;
    setThemeState(id);
    setChose((c) => ({ ...c, theme: true }));
    localStorage.setItem(THEME_KEY, id);
  }, []);

  /**
   * Mode badlo. `origin` = {x, y} (click ki jagah) diya to wahan se
   * circle failte hue naya mode reveal hota hai (View Transitions API).
   */
  const setMode = useCallback((next, origin) => {
    if (next !== "dark" && next !== "light") return;
    const apply = () => {
      setModeState(next);
      setChose((c) => ({ ...c, mode: true }));
      localStorage.setItem(MODE_KEY, next);
    };

    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || !origin || reduceMotion) return apply();

    // flushSync → React turant DOM update kare, taaki browser "naya" screenshot sahi le
    const transition = document.startViewTransition(() => flushSync(apply));
    transition.ready.then(() => {
      // Click point se sabse door wale kone tak ki doori = circle ka final radius
      const r = Math.hypot(
        Math.max(origin.x, window.innerWidth - origin.x),
        Math.max(origin.y, window.innerHeight - origin.y),
      );
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${origin.x}px ${origin.y}px)`, `circle(${r}px at ${origin.x}px ${origin.y}px)`] },
        { duration: 600, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    });
  }, []);

  const toggleMode = useCallback((origin) => setMode(mode === "dark" ? "light" : "dark", origin), [mode, setMode]);

  // Admin ki defaults — sirf wahi lagao jo visitor ne khud nahi chuna
  const setDefaults = useCallback(
    (defTheme, defMode) => {
      if (defTheme === "light") [defTheme, defMode] = ["teal", "light"]; // purana data
      if (!choseRef.current.theme && isTheme(defTheme)) setThemeState(defTheme);
      if (!choseRef.current.mode && (defMode === "dark" || defMode === "light")) setModeState(defMode);
      // defMode "system" → kuch mat karo, system setting hi chalegi
    },
    [],
  );

  return (
    <ThemeContext.Provider value={{ theme, setTheme, mode, setMode, toggleMode, setDefaults, themes }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Kisi bhi component me: const { mode, toggleMode, theme, setTheme } = useTheme()
// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => useContext(ThemeContext);
