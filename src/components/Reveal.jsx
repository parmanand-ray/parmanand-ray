/**
 * ============================================================
 *  Reveal.jsx — Scroll karte waqt element ko animate karke dikhana
 * ============================================================
 *  IntersectionObserver browser ki API hai jo batati hai ki element
 *  screen (viewport) me aaya ya nahi. Aate hi hum `is-visible` class
 *  laga dete hain → CSS (.reveal) fade + slide-up animation chala deta hai.
 *
 *  Use:  <Reveal delay={200}> ...kuch bhi... </Reveal>
 * ============================================================
 */
import { useEffect, useRef, useState } from "react";

const Reveal = ({ children, delay = 0, className = "", as: Tag = "div", ...props }) => {
  const ref = useRef(null);
  // Purane browser me IntersectionObserver nahi hai → shuru se hi dikha do
  const [visible, setVisible] = useState(() => !("IntersectionObserver" in window));

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Screen pe aaya, YA nav link se jump karke uske neeche pahunch gaye (element upar chhoot gaya)
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          setVisible(true);
          observer.unobserve(el); // Ek baar dikh gaya, ab dobara observe ki zarurat nahi
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }, // 12% dikhte hi trigger
    );
    observer.observe(el);
    return () => observer.disconnect(); // Cleanup
  }, [visible]);

  return (
    <Tag
      ref={ref}
      className={`reveal ${visible ? "is-visible" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
      {...props}
    >
      {children}
    </Tag>
  );
};

export default Reveal;
