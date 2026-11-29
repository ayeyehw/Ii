import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const scrollToId = (href: string) => {
  const el = document.querySelector(href);
  if (!el) return;
  const lenis = (window as any).__lenis;
  // Absolute target: Lenis' element lookup can stop short while lazy media changes the page height.
  if (lenis) lenis.scrollTo(el.getBoundingClientRect().top + window.scrollY - 80);
  else el.scrollIntoView({ behavior: "smooth" });
};

export { gsap, ScrollTrigger };
