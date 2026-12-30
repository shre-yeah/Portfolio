import { useRef, useState } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import Hero from "./components/Hero.jsx";
import Skyline from "./components/Skyline.jsx";
import Apartment from "./components/Apartment.jsx";
import HolographModal from "./components/HolographModal.jsx";
import CardBoxModal from "./components/CardBoxModal.jsx";
import MusicPlayer from "./components/MusicPlayer.jsx";
import { useScrollTo } from "./lib/LenisProvider.jsx";

export default function App() {
  const heroRef = useRef(null);
  const apartmentRef = useRef(null);
  const scrollTo = useScrollTo();
  const reducedMotion = useReducedMotion();
  const [holographOpen, setHolographOpen] = useState(false);
  const [cardBoxOpen, setCardBoxOpen] = useState(false);
  const [playerOpen, setPlayerOpen] = useState(false);

  // Drives Skyline's internal multi-layer parallax AND the pinned hero's own
  // zoom-out below: one scroll position, so the whole handoff into the
  // Apartment scene (Apartment.jsx has the receiving half) reads off it
  // instead of separate listeners drifting out of sync. "end end" (not
  // "end start"): progress must reach 1 exactly where the sticky releases
  // (parent bottom meets viewport bottom), not after the whole 170vh section
  // has scrolled past, otherwise the fade starts well after the hand-off.
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end end"],
  });
  const heroScale = useTransform(
    scrollYProgress,
    [0, 0.55, 1],
    reducedMotion ? [1, 1, 1] : [1, 1, 1.18]
  );
  const heroOpacity = useTransform(
    scrollYProgress,
    [0, 0.55, 0.95],
    reducedMotion ? [1, 1, 1] : [1, 1, 0]
  );
  // Once the hero has faded out, stop its (still-laid-out) sticky overlay from
  // intercepting pointer events over the Apartment below — otherwise the
  // invisible hero swallows hover on the apartment's top region (the window).
  const heroPointer = useTransform(scrollYProgress, (v) =>
    v >= 0.92 ? "none" : "auto"
  );

  const scrollToNext = () => scrollTo(apartmentRef);

  return (
    <main className="bg-bgPrimary">
      {reducedMotion ? (
        <section
          ref={heroRef}
          className="relative h-screen w-full overflow-hidden"
        >
          <Skyline scrollYProgress={scrollYProgress} onWindowClick={scrollToNext} />
          <Hero onEnter={scrollToNext} />
        </section>
      ) : (
        // Extra scroll room (70vh beyond the viewport) is what the zoom-out
        // above plays across while the hero stays pinned. The negative
        // bottom margin pulls Apartment up to start right where the pin
        // releases, instead of leaving a dead scroll of already-faded hero
        // still sliding past underneath it.
        <section
          ref={heroRef}
          className="relative h-[170vh] w-full overflow-hidden -mb-[100vh]"
        >
          <motion.div
            style={{ scale: heroScale, opacity: heroOpacity, pointerEvents: heroPointer }}
            className="sticky top-0 z-10 h-screen w-full overflow-hidden"
          >
            <Skyline scrollYProgress={scrollYProgress} onWindowClick={scrollToNext} />
            <Hero onEnter={scrollToNext} />
          </motion.div>
        </section>
      )}

      <Apartment
        ref={apartmentRef}
        onOpenHolograph={() => setHolographOpen(true)}
        onOpenCardBox={() => setCardBoxOpen(true)}
        playerOpen={playerOpen}
        onTogglePlayer={() => setPlayerOpen((v) => !v)}
      />

      {/* Mounted here, not inside Apartment's animated card — Framer Motion
          leaves a permanent transform on anything it has animated, and that
          pins position:fixed descendants to its box instead of the viewport. */}
      <HolographModal open={holographOpen} onClose={() => setHolographOpen(false)} />
      <CardBoxModal open={cardBoxOpen} onClose={() => setCardBoxOpen(false)} />

      {/* Skinned record player. The deck in Apartment toggles its visibility;
          the hidden Spotify iframe inside it keeps playing even when hidden. */}
      <MusicPlayer open={playerOpen} onClose={() => setPlayerOpen(false)} />
    </main>
  );
}
