import { useEffect } from "react";

const SELECTOR = ".reveal, .editorial, .feature-card, .values-grid article";

/* Scroll-reveal animation: fades sections in as they enter the viewport.
   Re-scans the page whenever `key` (the current route) changes. */
export function useReveal(key) {
  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    )
      return undefined;
    document.documentElement.classList.add("motion-ready");
    const observer = new IntersectionObserver(
      (entries, obs) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" },
    );
    document
      .querySelectorAll(SELECTOR)
      .forEach((el) => !el.classList.contains("is-visible") && observer.observe(el));
    return () => observer.disconnect();
  }, [key]);
}
