/**
 * ============================================================
 *  SocialLinks.jsx — GitHub/LinkedIn/... icons ki row
 * ============================================================
 *  Profile ke `socials` array se icons banata hai.
 *  Hero aur Footer dono jagah yahi component use hota hai (pehle code duplicate tha).
 * ============================================================
 */
import { getSocialIcon, prettyPlatform } from "@/utils/icons";

const SocialLinks = ({ socials = [], className = "" }) => (
  <div className={`flex items-center gap-3 ${className}`}>
    {socials.map((s) => {
      const Icon = getSocialIcon(s.platform);
      return (
        <a
          key={s.platform + s.url}
          href={s.url}
          target="_blank"
          rel="noopener noreferrer"
          title={prettyPlatform(s.platform)}
          aria-label={prettyPlatform(s.platform)}
          className="flex h-10 w-10 items-center justify-center rounded-full glass text-muted-foreground transition-all duration-300 hover:-translate-y-1 hover:text-primary hover:border-primary/40"
        >
          <Icon className="h-[18px] w-[18px]" />
        </a>
      );
    })}
  </div>
);

export default SocialLinks;
