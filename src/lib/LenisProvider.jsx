import { createContext, useContext, useEffect, useRef } from "react";
import Lenis from "lenis";

// One shared Lenis instance for the whole page — every section's scroll-tied
// motion (Framer Motion's useScroll, which still reads native scrollY) and
// every programmatic "scroll to X" call read from and drive this same clock,
// instead of each section fighting native scroll-event throttling on its own.
const LenisContext = createContext(null);

export function LenisProvider({ children }) {
  const lenisRef = useRef(null);

  useEffect(() => {
    // Reduced motion: skip the smoothing layer entirely and leave native
    // scroll in charge — momentum easing is exactly the motion this user
    // asked to turn off. useScrollTo() below falls back to native
    // scrollIntoView whenever lenisRef.current is null, so this is the
    // only branch needed.
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => 1 - Math.pow(1 - t, 3), // strong ease-out, matches the rest of the site
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return (
    <LenisContext.Provider value={lenisRef}>{children}</LenisContext.Provider>
  );
}

// Returns a stable scrollTo(target) function. Falls back to native
// scrollIntoView when Lenis isn't running (reduced motion), so callers never
// need to branch on it themselves.
export function useScrollTo() {
  const lenisRef = useContext(LenisContext);
  return (target) => {
    const el = target?.current ?? target;
    if (!el) return;
    if (lenisRef?.current) {
      lenisRef.current.scrollTo(el, { offset: 0 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };
}
