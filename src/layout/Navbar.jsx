/**
 * ============================================================
 *  Navbar.jsx — Upar fixed navigation bar
 * ============================================================
 *  Features:
 *   - Scroll karne pe background glass (blur) ho jaata hai
 *   - Jis section pe aap ho, uska link highlight hota hai (active section)
 *   - Dark/Light toggle (☾/☀), accent color picker (palette), Ctrl+K search button
 *   - Mobile pe hamburger menu
 * ============================================================
 */
import { useEffect, useState } from "react";
import { Menu, Search, X } from "lucide-react";
import Button from "@/components/Button";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import ModeToggle from "@/components/ModeToggle";

// Command palette kholne ka event (CommandPalette.jsx sun raha hai)
const openPalette = () => window.dispatchEvent(new Event("palette:open"));
import { usePortfolio } from "@/context/PortfolioContext";

// Nav links — `href` section ki id se match hona chahiye
const navLinks = [
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#projects", label: "Projects" },
  { href: "#professional-projects", label: "Client Work" },
  { href: "#experience", label: "Experience" },
  { href: "#education", label: "Education" },
  { href: "#contact", label: "Contact" },
];

const Navbar = () => {
  const { profile } = usePortfolio();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [active, setActive] = useState(""); // Abhi kaunsa section screen pe hai

  // 1) Scroll 20px se zyada → navbar ka background dikhao
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // 2) Active section pata karna — IntersectionObserver se
  useEffect(() => {
    const sections = navLinks
      .map((l) => document.querySelector(l.href))
      .filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        });
      },
      // Screen ke beech wali patti me jo section ho wahi "active"
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // 3) Mobile menu khula ho to peeche ka page scroll na ho
  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-50 transition-all duration-500 ${isScrolled ? "glass-strong py-3" : "bg-transparent py-5"}`}
    >
      <nav className="container mx-auto flex items-center justify-between px-6">
        {/* Logo */}
        <a href="#top" className="font-display text-2xl font-bold tracking-tight" aria-label="Home">
          {profile.logoText}
          <span className="text-primary">.</span>
        </a>

        {/* Desktop links (xl screen se upar — buttons badh gaye, isliye lg pe jagah kam thi) */}
        <div className="hidden xl:flex items-center rounded-full glass px-1.5 py-1.5">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`rounded-full px-4 py-2 text-sm transition-all duration-300 ${
                active === link.href
                  ? "bg-primary/15 text-primary" // Active link
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Right side: search + mode + theme + CTA (desktop) */}
        <div className="hidden xl:flex items-center gap-2">
          <button
            type="button"
            onClick={openPalette}
            className="flex h-10 items-center gap-2 rounded-full glass pl-3 pr-2 text-sm text-muted-foreground transition-colors hover:text-primary"
            aria-label="Open command palette"
          >
            <Search className="h-4 w-4" />
            <kbd className="rounded-md border border-border px-1.5 py-0.5 font-mono text-[10px]">Ctrl K</kbd>
          </button>
          <ModeToggle />
          <ThemeSwitcher />
          <Button size="sm" href="#contact">
            Hire Me
          </Button>
        </div>

        {/* Mobile/tablet: search + mode + theme + hamburger */}
        <div className="flex items-center gap-2 xl:hidden">
          <button type="button" onClick={openPalette} aria-label="Open command palette"
            className="hidden h-10 w-10 items-center justify-center rounded-full glass text-muted-foreground sm:flex">
            <Search className="h-[18px] w-[18px]" />
          </button>
          <ModeToggle />
          <ThemeSwitcher />
          <button
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-full glass text-foreground"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu panel */}
      {isMobileMenuOpen && (
        <div className="xl:hidden glass-strong animate-fade-in" style={{ animationDuration: "0.3s" }}>
          <div className="container mx-auto flex flex-col gap-1 px-6 py-6">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)} // Link click → menu band
                className={`rounded-xl px-4 py-3 text-lg transition-colors ${active === link.href ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`}
              >
                {link.label}
              </a>
            ))}
            <Button href="#contact" className="mt-3" onClick={() => setIsMobileMenuOpen(false)}>
              Hire Me
            </Button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
