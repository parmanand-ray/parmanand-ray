/**
 * ============================================================
 *  utils/icons.js — String name → asli Icon component
 * ============================================================
 *  Database me icon ko component ki tarah save nahi kar sakte,
 *  isliye sirf naam (jaise "github" ya "Code2") save hota hai.
 *  Ye file us naam ko React icon component me badal deti hai.
 * ============================================================
 */
import {
  FaGithub,
  FaLinkedin,
  FaInstagram,
  FaXTwitter,
  FaYoutube,
  FaFacebook,
  FaDribbble,
  FaMedium,
  FaGlobe,
} from "react-icons/fa6";
import { SiLeetcode, SiHashnode, SiDevdotto } from "react-icons/si";
import {
  Code2,
  Database,
  Rocket,
  Brain,
  ShieldCheck,
  Layers,
  Palette,
  Server,
  Smartphone,
  Zap,
  Globe,
  Cpu,
} from "lucide-react";

// Social platform name → icon (admin panel me platform ka naam likhna hota hai)
export const socialIcons = {
  github: FaGithub,
  linkedin: FaLinkedin,
  instagram: FaInstagram,
  leetcode: SiLeetcode,
  twitter: FaXTwitter,
  x: FaXTwitter,
  youtube: FaYoutube,
  facebook: FaFacebook,
  dribbble: FaDribbble,
  medium: FaMedium,
  hashnode: SiHashnode,
  devto: SiDevdotto,
  website: FaGlobe,
};

// Naam nahi mila to globe icon
export const getSocialIcon = (platform = "") => socialIcons[platform.toLowerCase()] || FaGlobe;

// About section ke highlight cards ke icons
export const featureIcons = {
  Code2,
  Database,
  Rocket,
  Brain,
  ShieldCheck,
  Layers,
  Palette,
  Server,
  Smartphone,
  Zap,
  Globe,
  Cpu,
};

export const getFeatureIcon = (name) => featureIcons[name] || Code2;

/** Social platform ka sundar naam: "github" → "Github" */
export const prettyPlatform = (p = "") => p.charAt(0).toUpperCase() + p.slice(1);
