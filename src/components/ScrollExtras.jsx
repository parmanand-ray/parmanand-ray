/**
 * ============================================================
 *  ScrollExtras.jsx — Scroll se jude do chhote features
 * ============================================================
 *  1) ScrollProgress: page ke sabse upar ek patli line jo batati hai
 *     ki page kitna scroll ho chuka hai (0% → 100%).
 *  2) BackToTop: thoda neeche scroll karne ke baad right-bottom me
 *     ek button aata hai jo click karne pe page ke top pe le jaata hai.
 * ============================================================
 */
import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

// Custom hook: kitna scroll hua (pixels) aur kitna percent
function useScroll() {
  const [state, setState] = useState({ y: 0, progress: 0 });
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setState({ y: window.scrollY, progress: max > 0 ? window.scrollY / max : 0 });
    };
    onScroll();
    // passive: true → scroll smooth rehta hai (browser ko wait nahi karna padta)
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return state;
}

export function ScrollProgress() {
  const { progress } = useScroll();
  return (
    <div className="fixed left-0 right-0 top-0 z-[60] h-[3px] bg-transparent">
      <div
        className="h-full origin-left bg-gradient-to-r from-primary to-highlight"
        style={{ transform: `scaleX(${progress})` }} // scaleX = width animate karne ka fast tareeka
      />
    </div>
  );
}

export function BackToTop() {
  const { y } = useScroll();
  const show = y > 600; // 600px se zyada scroll hone pe hi dikhe (bottom-24: neeche AI chat ka button hai)
  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`back-to-top fixed bottom-24 right-7 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition-all duration-300 hover:-translate-y-1 ${show ? "opacity-100 translate-y-0" : "pointer-events-none opacity-0 translate-y-4"}`}
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}
