/**
 * ============================================================
 *  Footer.jsx — Page ke sabse neeche wala hissa
 * ============================================================
 *  Logo + chhota intro, quick links, contact info, social icons, copyright.
 *  Saara data PortfolioContext (admin panel) se aata hai.
 * ============================================================
 */
import { Mail, MapPin, Phone } from "lucide-react";
import SocialLinks from "@/components/SocialLinks";
import { usePortfolio } from "@/context/PortfolioContext";

const footerLinks = [
  { href: "#about", label: "About" },
  { href: "#playground", label: "Playground" },
  { href: "#skills", label: "Skills" },
  { href: "#projects", label: "Projects" },
  { href: "#professional-projects", label: "Client Work" },
  { href: "#github", label: "GitHub" },
  { href: "#experience", label: "Experience" },
  { href: "#education", label: "Education" },
  { href: "#testimonials", label: "Testimonials" },
  { href: "#contact", label: "Contact" },
];

export const Footer = () => {
  const { profile } = usePortfolio();
  const currentYear = new Date().getFullYear(); // Copyright saal apne aap update

  return (
    <footer className="relative border-t border-border pt-16 pb-8">
      {/* Upar halki gradient line */}
      <div className="absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

      <div className="container mx-auto px-6">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-2 space-y-4">
            <a href="#top" className="font-display text-2xl font-bold">
              {profile.logoText}
              <span className="text-primary">.</span>
            </a>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              {profile.quote}
            </p>
            <SocialLinks socials={profile.socials} />
          </div>

          {/* Quick links */}
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider">Quick Links</h4>
            <ul className="grid grid-cols-2 gap-2">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider">Get in touch</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <a href={`mailto:${profile.email}`} className="flex items-center gap-2 hover:text-primary">
                  <Mail className="h-4 w-4 text-primary" /> {profile.email}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`}
                  className="flex items-center gap-2 hover:text-primary"
                >
                  <Phone className="h-4 w-4 text-primary" /> {profile.phone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" /> {profile.location}
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-sm text-muted-foreground md:flex-row">
          <p>
            © {currentYear} {profile.name}. All rights reserved.
          </p>
          <p>
            Designed & built with <span className="text-primary">React</span> +{" "}
            <span className="text-primary">Node.js</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
