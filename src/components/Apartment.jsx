import { forwardRef, useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import apartmentFull from "../assets/art/apartment-full.webp";
import apartmentWriting from "../assets/art/apartment-writing.webp";
import apartmentWriting2 from "../assets/art/apartment-writing-2.webp";
import apartmentBootDesktop from "../assets/art/apartment-boot-desktop.webp";
import apartmentBootBooting from "../assets/art/apartment-boot-booting.webp";
import apartmentBootInitializing from "../assets/art/apartment-boot-initializing.webp";
import apartmentCoffeeIdle from "../assets/art/apartment-coffee-idle.webp";
import apartmentCoffeeReach from "../assets/art/apartment-coffee-reach.webp";
import apartmentCoffeeSip from "../assets/art/apartment-coffee-sip.webp";
import apartmentWindow1 from "../assets/art/apartment-window-1.webp";
import { about } from "../data.js";
import { TechList } from "./SkillsWall.jsx";

// Deterministic-but-irregular window lights across the city visible through
// the room's own window — same seeded technique and flicker personalities as
// the hero Skyline, just a smaller band. Excludes the sun disc so it doesn't
// wash out.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}
const VARIANTS = ["light-steady", "light-pulse", "light-blink"];
const WINDOW_LIGHTS = (() => {
  const rand = seeded(7);
  const points = [];
  let i = 0;
  while (points.length < 22) {
    const x = 55 + rand() * 42;
    const y = 26 + rand() * 42;
    points.push({
      id: i,
      x,
      y,
      size: 7 + rand() * 7,
      duration: 3.5 + rand() * 6,
      delay: rand() * 8,
      variant: VARIANTS[i % VARIANTS.length],
    });
    i++;
  }
  return points;
})();

// Twinkling stars in the open sky above the skyline band, reusing the
// existing .twinkle keyframe (duration/delay set inline, same pattern as
// the window lights).
const STARS = (() => {
  const rand = seeded(19);
  const points = [];
  for (let i = 0; i < 14; i++) {
    points.push({
      id: i,
      x: 55 + rand() * 42,
      y: 2 + rand() * 20,
      size: 1.5 + rand() * 2,
      duration: 2 + rand() * 2.5,
      delay: rand() * 4,
    });
  }
  return points;
})();

// Crop boxes as % of the 1670x942 source.
// CRT monitor screen — the "click the computer" hotspot.
const MONITOR_BOX = { left: 33.23, top: 35.56, width: 12.87, height: 20.17 };

// The poker box on the desk, as % of the source — the "Card Box" hotspot.
const POKER_BOX = { left: 17.66, top: 50.42, width: 6.89, height: 15.39 };

// The open notebook on the desk — click it and she leans in to write for a
// few seconds, then settles back.
const NOTEBOOK_BOX = { left: 15.27, top: 72.19, width: 23.05, height: 19.11 };

// The cat mug on the desk — hover it and she picks it up for a sip.
const MUG_BOX = { left: 28.2, top: 62.5, width: 8.2, height: 12.5 };

// The window over the sunset city — hover it and she turns to gaze out.
const WINDOW_BOX = { left: 69.0, top: 5.0, width: 28.5, height: 40.0 };

// The cassette/record deck at the far left of the desk, below the camera —
// click it to open or close the record player widget.
const PLAYER_BOX = { left: 4.6, top: 65.5, width: 13.4, height: 10.5 };

// How long she stays writing before easing back to resting, and how long
// each scribble frame holds (two near-identical frames, so the pen reads
// as moving without the background reshuffling).
const WRITE_HOLD_MS = 6000;
const SCRIBBLE_MS = 380;

// Hover the monitor and the computer cycles its boot screens on a loop:
// Booting → Initializing → Desktop → Initializing → (back to Booting). All
// frames share one body/room (only the screen and its glow change), so the
// stages hard-cut without the room flickering. BOOT_SEQUENCE is the ping-pong
// path through the three stages; STEP_MS is how long each one dwells.
const BOOT_SEQUENCE = [0, 1, 2, 1]; // 0 Booting, 1 Initializing, 2 Desktop
const STEP_MS = { 0: 1000, 1: 900, 2: 1200 };

// Coffee is a real arm motion, so unlike the boot (hard-cut screen) its three
// keyframes crossfade — and because all three composite onto one identical
// idle frame, only the arm/mug/face dissolve while the room stays dead still.
// Ping-pong path idle → reach → sip → reach → (idle), the sip dwelling longest.
const COFFEE_SEQUENCE = [0, 1, 2, 1]; // 0 Idle, 1 Reach, 2 Sip
const COFFEE_STEP_MS = { 0: 900, 1: 650, 2: 1400 };
const COFFEE_FADE = 0.4; // seconds to dissolve between keyframes
const COFFEE_CYCLE_MS = 3600; // one full sip before a touch tap settles back

// Looking out the window: she simply turns from the screen to gaze out while
// the pointer rests, via the group's opacity crossfade. One pose, no loop.
const WINDOW_HOLD_MS = 4000; // how long a touch tap holds the gaze before back

const Apartment = forwardRef(function Apartment(
  { onOpenHolograph, onOpenCardBox, playerOpen, onTogglePlayer },
  ref
) {
  const prefersReducedMotion = useReducedMotion();

  // Click the notebook → crossfade to the writing pose and loop two frames
  // so her hand scribbles, then fade back. A full-scene crossfade (not a
  // cutout) because her writing arm overlaps the desk; the two frames share
  // a near-identical background, so hard-cutting between them reads as the
  // pen moving, not as the room jumping.
  const [writing, setWriting] = useState(false);
  const [scribbleFrame, setScribbleFrame] = useState(0);
  const writeTimer = useRef(null);
  const scribbleTimer = useRef(null);

  // Hover/focus the monitor → the computer cycles its boot screens, leave →
  // back to resting. bootStep: 0 Booting, 1 Initializing, 2 Desktop.
  const [booting, setBooting] = useState(false);
  const [bootStep, setBootStep] = useState(0);
  const bootTimer = useRef(null);

  // Hover/focus the mug → she sips, leave → settles back. coffeeStep: 0 Idle,
  // 1 Reach, 2 Sip. coffeeHold auto-returns after one cycle on a touch tap.
  const [sipping, setSipping] = useState(false);
  const [coffeeStep, setCoffeeStep] = useState(0);
  const coffeeTimer = useRef(null);
  const coffeeHold = useRef(null);

  // Hover/focus the window → she turns to gaze out, leave → back to the screen.
  const [lookingOut, setLookingOut] = useState(false);
  const windowHold = useRef(null);

  // Hover drives the animation on a real pointer; touch has no hover, so a
  // tap stands in for it there (and auto-returns, since there's no leave).
  const hoverCapable = useRef(
    typeof window !== "undefined" &&
      !!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches
  ).current;
  // Hover or keyboard focus → write while the pointer/focus rests on it.
  const beginWriting = () => {
    clearTimeout(writeTimer.current);
    setWriting(true);
  };
  const endWriting = () => setWriting(false);
  // Touch tap fallback: write, then ease back on its own after a few seconds.
  const tapWriting = () => {
    if (hoverCapable) return;
    setWriting(true);
    clearTimeout(writeTimer.current);
    writeTimer.current = setTimeout(() => setWriting(false), WRITE_HOLD_MS);
  };
  // Boot has no touch tap: on touch the monitor tap opens the hologram
  // instead, so it stays hover/focus-only.
  const beginBoot = () => setBooting(true);
  const endBoot = () => setBooting(false);
  // Hover/focus → sip while the pointer rests; touch tap → one cycle, then back.
  const beginCoffee = () => {
    clearTimeout(coffeeHold.current);
    setSipping(true);
  };
  const endCoffee = () => setSipping(false);
  const tapCoffee = () => {
    if (hoverCapable) return;
    setSipping(true);
    clearTimeout(coffeeHold.current);
    coffeeHold.current = setTimeout(() => setSipping(false), COFFEE_CYCLE_MS);
  };
  const beginWindow = () => {
    clearTimeout(windowHold.current);
    setLookingOut(true);
  };
  const endWindow = () => setLookingOut(false);
  const tapWindow = () => {
    if (hoverCapable) return;
    setLookingOut(true);
    clearTimeout(windowHold.current);
    windowHold.current = setTimeout(() => setLookingOut(false), WINDOW_HOLD_MS);
  };
  useEffect(() => {
    // The scribble loop is movement for its own sake, so it's dropped under
    // reduced motion — she still crossfades to the writing pose, just holds
    // still on the first frame.
    if (!writing || prefersReducedMotion) {
      setScribbleFrame(0);
      return;
    }
    scribbleTimer.current = setInterval(
      () => setScribbleFrame((f) => (f === 0 ? 1 : 0)),
      SCRIBBLE_MS
    );
    return () => clearInterval(scribbleTimer.current);
  }, [writing, prefersReducedMotion]);
  useEffect(() => {
    clearTimeout(bootTimer.current);
    if (!booting) {
      setBootStep(0);
      return;
    }
    // Under reduced motion, skip the looping stage flicker and settle straight
    // on the desktop (the group still gently crossfades in).
    if (prefersReducedMotion) {
      setBootStep(2);
      return;
    }
    // Walk the ping-pong sequence on a recursive timeout so each stage can
    // dwell for its own duration; loops for as long as the pointer rests.
    let i = 0;
    setBootStep(BOOT_SEQUENCE[0]);
    const tick = () => {
      i = (i + 1) % BOOT_SEQUENCE.length;
      const step = BOOT_SEQUENCE[i];
      setBootStep(step);
      bootTimer.current = setTimeout(tick, STEP_MS[step]);
    };
    bootTimer.current = setTimeout(tick, STEP_MS[BOOT_SEQUENCE[0]]);
    return () => clearTimeout(bootTimer.current);
  }, [booting, prefersReducedMotion]);
  useEffect(() => {
    clearTimeout(coffeeTimer.current);
    if (!sipping) {
      setCoffeeStep(0);
      return;
    }
    // Reduced motion: no arm movement — settle on the held sip via the group's
    // opacity crossfade alone, with no looping reach/lower.
    if (prefersReducedMotion) {
      setCoffeeStep(2);
      return;
    }
    let i = 0;
    setCoffeeStep(COFFEE_SEQUENCE[0]);
    const tick = () => {
      i = (i + 1) % COFFEE_SEQUENCE.length;
      const step = COFFEE_SEQUENCE[i];
      setCoffeeStep(step);
      coffeeTimer.current = setTimeout(tick, COFFEE_STEP_MS[step]);
    };
    coffeeTimer.current = setTimeout(tick, COFFEE_STEP_MS[COFFEE_SEQUENCE[0]]);
    return () => clearTimeout(coffeeTimer.current);
  }, [sipping, prefersReducedMotion]);
  useEffect(
    () => () => {
      clearTimeout(writeTimer.current);
      clearInterval(scribbleTimer.current);
      clearTimeout(bootTimer.current);
      clearTimeout(coffeeTimer.current);
      clearTimeout(coffeeHold.current);
      clearTimeout(windowHold.current);
    },
    []
  );

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const backdropY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ["0%", "0%"] : ["3%", "-3%"]
  );

  // The receiving half of the Hero-to-Apartment handoff (App.jsx has the
  // giving half): scaled from and faded in continuously against this one
  // element's own arrival, not the whole section, so it resolves exactly as
  // the room reaches its natural size, and reverses cleanly on scroll-up.
  const imgWrapRef = useRef(null);
  const { scrollYProgress: enterProgress } = useScroll({
    target: imgWrapRef,
    offset: ["start end", "start start"],
  });
  const enterScale = useTransform(
    enterProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [1.12, 1]
  );
  const enterOpacity = useTransform(
    enterProgress,
    [0, 0.85],
    prefersReducedMotion ? [1, 1] : [0, 1]
  );

  return (
    <section
      ref={ref}
      className="relative min-h-screen w-full bg-bgSecondary overflow-hidden flex flex-col items-center gap-12 pb-24"
    >
      <motion.div
        ref={imgWrapRef}
        style={{ aspectRatio: "1670 / 942", scale: enterScale, opacity: enterOpacity }}
        className="relative w-full overflow-hidden"
      >
        <motion.img
          src={apartmentFull}
          alt="Shreya's cozy apartment at dusk — a desk with a retro CRT monitor facing a window over the sunset city"
          style={{ y: backdropY }}
          className="absolute inset-0 w-full h-full object-cover scale-[1.03]"
        />

        {/* Writing pose — same scene, she's leaned in over the notebook.
            The whole group crossfades over the resting base on demand; inside
            it, frame B hard-cuts on and off above frame A to make her hand
            scribble. Stays hidden (opacity 0) until the notebook is clicked. */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          initial={false}
          animate={{ opacity: writing ? 1 : 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.15 : 0.45,
            ease: [0.23, 1, 0.32, 1],
          }}
        >
          <motion.img
            src={apartmentWriting}
            alt=""
            aria-hidden
            style={{ y: backdropY }}
            className="absolute inset-0 w-full h-full object-cover scale-[1.03]"
          />
          <motion.img
            src={apartmentWriting2}
            alt=""
            aria-hidden
            style={{ y: backdropY, opacity: scribbleFrame === 1 ? 1 : 0 }}
            className="absolute inset-0 w-full h-full object-cover scale-[1.03]"
          />
        </motion.div>

        {/* Boot sequence — same technique: the group crossfades in on hover of
            the monitor, then the screen hard-cuts through Booting →
            Initializing → Desktop → Initializing → … on a loop. Desktop is the
            always-on base; the two stage overlays sit above it and only the
            screen (and its glow) differ, so the room never flickers. */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          initial={false}
          animate={{ opacity: booting ? 1 : 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.15 : 0.45,
            ease: [0.23, 1, 0.32, 1],
          }}
        >
          <motion.img
            src={apartmentBootDesktop}
            alt=""
            aria-hidden
            style={{ y: backdropY }}
            className="absolute inset-0 w-full h-full object-cover scale-[1.03]"
          />
          <motion.img
            src={apartmentBootBooting}
            alt=""
            aria-hidden
            style={{ y: backdropY, opacity: bootStep === 0 ? 1 : 0 }}
            className="absolute inset-0 w-full h-full object-cover scale-[1.03]"
          />
          <motion.img
            src={apartmentBootInitializing}
            alt=""
            aria-hidden
            style={{ y: backdropY, opacity: bootStep === 1 ? 1 : 0 }}
            className="absolute inset-0 w-full h-full object-cover scale-[1.03]"
          />
        </motion.div>

        {/* Coffee — the group crossfades in on hover of the mug. Inside it the
            three keyframes (Idle base, Reach, Sip) crossfade rather than
            hard-cut, so the arm lifting the mug reads as motion; all three
            share one background, so only the arm/mug/face ever dissolve. */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          initial={false}
          animate={{ opacity: sipping ? 1 : 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.15 : 0.45,
            ease: [0.23, 1, 0.32, 1],
          }}
        >
          <motion.img
            src={apartmentCoffeeIdle}
            alt=""
            aria-hidden
            style={{ y: backdropY }}
            className="absolute inset-0 w-full h-full object-cover scale-[1.03]"
          />
          <motion.img
            src={apartmentCoffeeReach}
            alt=""
            aria-hidden
            initial={false}
            style={{ y: backdropY }}
            animate={{ opacity: coffeeStep >= 1 ? 1 : 0 }}
            transition={{ duration: COFFEE_FADE, ease: [0.23, 1, 0.32, 1] }}
            className="absolute inset-0 w-full h-full object-cover scale-[1.03]"
          />
          <motion.img
            src={apartmentCoffeeSip}
            alt=""
            aria-hidden
            initial={false}
            style={{ y: backdropY }}
            animate={{ opacity: coffeeStep === 2 ? 1 : 0 }}
            transition={{ duration: COFFEE_FADE, ease: [0.23, 1, 0.32, 1] }}
            className="absolute inset-0 w-full h-full object-cover scale-[1.03]"
          />
        </motion.div>

        {/* Looking out the window — a single pose that crossfades in on hover,
            turning her head from the screen to the city, and back on leave. */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          initial={false}
          animate={{ opacity: lookingOut ? 1 : 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.15 : 0.6,
            ease: [0.23, 1, 0.32, 1],
          }}
        >
          <motion.img
            src={apartmentWindow1}
            alt=""
            aria-hidden
            style={{ y: backdropY }}
            className="absolute inset-0 w-full h-full object-cover scale-[1.03]"
          />
        </motion.div>

        {/* Ambient window lights — same system as the hero skyline */}
        <div className="absolute inset-0" aria-hidden>
          {WINDOW_LIGHTS.map((w, i) => (
            <span
              key={i}
              className={`${w.variant} absolute rounded-full`}
              style={{
                left: `${w.x}%`,
                top: `${w.y}%`,
                width: `${w.size}px`,
                height: `${w.size}px`,
                background:
                  "radial-gradient(circle, rgba(255,217,142,0.95) 0%, rgba(255,181,107,0.4) 55%, transparent 80%)",
                mixBlendMode: "screen",
                animationDuration: `${w.duration}s`,
                animationDelay: `${w.delay}s`,
              }}
            />
          ))}
        </div>

        {/* Stars in the open sky above the city — denser, livelier window view */}
        <div className="absolute inset-0" aria-hidden>
          {STARS.map((s) => (
            <span
              key={s.id}
              className="twinkle absolute rounded-full bg-white"
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: `${s.size}px`,
                height: `${s.size}px`,
                animationDuration: `${s.duration}s`,
                animationDelay: `${s.delay}s`,
              }}
            />
          ))}
        </div>

        {/* Monitor — hover (or focus) "the computer" and it boots up; click it
            to raise the Operating System hologram. No fill (the art stays
            visible), a soft cyan pulse invites the interaction. */}
        {onOpenHolograph && (
          <button
            type="button"
            onClick={onOpenHolograph}
            onMouseEnter={hoverCapable ? beginBoot : undefined}
            onMouseLeave={hoverCapable ? endBoot : undefined}
            onFocus={beginBoot}
            onBlur={endBoot}
            aria-haspopup="dialog"
            className="monitor-hotspot absolute rounded-xl"
            aria-label="Open the Operating System hologram from the monitor"
            style={{
              left: `${MONITOR_BOX.left}%`,
              top: `${MONITOR_BOX.top}%`,
              width: `${MONITOR_BOX.width}%`,
              height: `${MONITOR_BOX.height}%`,
            }}
          />
        )}

        {/* Poker box on the desk — "Cards I Play With". Same hotspot
            pattern as the monitor: no fill, just a soft invite glow. */}
        {onOpenCardBox && (
          <button
            type="button"
            onClick={onOpenCardBox}
            aria-haspopup="dialog"
            className="monitor-hotspot absolute rounded-md"
            aria-label="Open Cards I Play With: browse tech and skill cards"
            style={{
              left: `${POKER_BOX.left}%`,
              top: `${POKER_BOX.top}%`,
              width: `${POKER_BOX.width}%`,
              height: `${POKER_BOX.height}%`,
            }}
          />
        )}

        {/* Record deck on the desk — click it to open or close the record
            player (the skinned widget that docks in the corner). Same no-fill
            hotspot pattern as the monitor and poker box, so the art stays
            visible under the invite pulse. */}
        {onTogglePlayer && (
          <button
            type="button"
            onClick={onTogglePlayer}
            aria-expanded={playerOpen}
            aria-controls="music-player"
            className="monitor-hotspot absolute rounded-md"
            aria-label={playerOpen ? "Close the record player" : "Open the record player"}
            style={{
              left: `${PLAYER_BOX.left}%`,
              top: `${PLAYER_BOX.top}%`,
              width: `${PLAYER_BOX.width}%`,
              height: `${PLAYER_BOX.height}%`,
            }}
          />
        )}

        {/* Notebook on the desk — hover (or focus) and she leans in to write;
            she settles back when the pointer or focus leaves. Touch has no
            hover, so a tap triggers it there instead. */}
        <button
          type="button"
          onMouseEnter={hoverCapable ? beginWriting : undefined}
          onMouseLeave={hoverCapable ? endWriting : undefined}
          onFocus={beginWriting}
          onBlur={endWriting}
          onClick={tapWriting}
          aria-pressed={writing}
          className="monitor-hotspot absolute rounded-lg"
          aria-label="Hover the notebook to watch Shreya write in it"
          style={{
            left: `${NOTEBOOK_BOX.left}%`,
            top: `${NOTEBOOK_BOX.top}%`,
            width: `${NOTEBOOK_BOX.width}%`,
            height: `${NOTEBOOK_BOX.height}%`,
          }}
        />

        {/* Mug on the desk — hover (or focus) and she lifts it for a sip,
            settling back when the pointer or focus leaves. Touch has no hover,
            so a tap plays one sip and returns. */}
        <button
          type="button"
          onMouseEnter={hoverCapable ? beginCoffee : undefined}
          onMouseLeave={hoverCapable ? endCoffee : undefined}
          onFocus={beginCoffee}
          onBlur={endCoffee}
          onClick={tapCoffee}
          aria-pressed={sipping}
          className="monitor-hotspot absolute rounded-xl"
          aria-label="Hover the mug to watch Shreya sip her coffee"
          style={{
            left: `${MUG_BOX.left}%`,
            top: `${MUG_BOX.top}%`,
            width: `${MUG_BOX.width}%`,
            height: `${MUG_BOX.height}%`,
          }}
        />

        {/* Window — hover (or focus) and she turns from the screen to gaze out
            over the city, turning back when the pointer or focus leaves. Touch
            has no hover, so a tap holds the gaze a while, then turns back. */}
        <button
          type="button"
          onMouseEnter={hoverCapable ? beginWindow : undefined}
          onMouseLeave={hoverCapable ? endWindow : undefined}
          onFocus={beginWindow}
          onBlur={endWindow}
          onClick={tapWindow}
          aria-pressed={lookingOut}
          className="monitor-hotspot absolute rounded-lg"
          aria-label="Hover the window to watch Shreya gaze out at the city"
          style={{
            left: `${WINDOW_BOX.left}%`,
            top: `${WINDOW_BOX.top}%`,
            width: `${WINDOW_BOX.width}%`,
            height: `${WINDOW_BOX.height}%`,
          }}
        />
      </motion.div>

      {/* About copy, styled like the neon sign on the wall the brief asks for */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.7, delay: 0.15, ease: [0.23, 1, 0.32, 1] }}
        className="max-w-measure text-center px-6"
      >
        <h2
          className="font-heading text-2xl md:text-3xl font-semibold text-accentPink mb-5"
          style={{ textShadow: "0 0 14px rgba(242,138,203,0.55), 0 0 2px rgba(242,138,203,0.8)" }}
        >
          Who lives here?
        </h2>
        <div className="flex flex-col gap-3">
          {about.map((line, i) => (
            <p
              key={i}
              className="font-body text-textMuted text-base md:text-lg leading-relaxed"
            >
              {line}
            </p>
          ))}
        </div>
      </motion.div>

      <TechList />
    </section>
  );
});

export default Apartment;
