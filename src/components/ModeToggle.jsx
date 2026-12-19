/**
 * ============================================================
 *  ModeToggle.jsx — Dark ☾ / Light ☀ mode badalne ka button
 * ============================================================
 *  Click karne pe button ki jagah se ek circle failta hai aur naya mode
 *  reveal hota hai (animation ThemeContext ke setMode me hai).
 *  Icon bhi ghoomke (rotate + scale) badalta hai.
 * ============================================================
 */
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

const ModeToggle = ({ className = "" }) => {
  const { mode, toggleMode } = useTheme();
  const isDark = mode === "dark";

  const handleClick = (e) => {
    // Button ka center = circle animation ka starting point
    const rect = e.currentTarget.getBoundingClientRect();
    toggleMode({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
      className={`relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full glass text-muted-foreground transition-colors hover:text-primary ${className}`}
    >
      {/* Dono icons ek ke upar ek; jo active nahi wo ghoomke chhota/gayab */}
      <Sun
        className={`absolute h-[18px] w-[18px] transition-all duration-500 ${isDark ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"}`}
      />
      <Moon
        className={`absolute h-[18px] w-[18px] transition-all duration-500 ${isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"}`}
      />
    </button>
  );
};

export default ModeToggle;
