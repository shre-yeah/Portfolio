import { motion, useTransform, useReducedMotion } from "framer-motion";
import skylineFull from "../assets/art/skyline-full.webp";
import cornerLeft from "../assets/art/corner-left.webp";
import cornerRight from "../assets/art/corner-right.webp";

// Deterministic-but-irregular window lights scattered across the skyline band
// of the source photo, excluding the open sky (no buildings there) and the
// sun disc (center, would just wash out). Three flicker "personalities" —
// steady, slow-pulse, occasional-blink — so the city doesn't breathe in
// lockstep. Pure opacity keyframes: cheap on the compositor even at this count.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const VARIANTS = ["light-steady", "light-pulse", "light-blink"];

function inSunZone(x, y) {
  return x > 36 && x < 64 && y > 38 && y < 60;
}

const GLOW_WINDOWS = (() => {
  const rand = seeded(42);
  const points = [];
  let i = 0;
  while (points.length < 34) {
    const x = 2 + rand() * 96;
    const y = 33 + rand() * 60; // skyline band only, never the empty upper sky
    if (inSunZone(x, y)) continue;
    points.push({
      id: i,
      x,
      y,
      size: 8 + rand() * 12,
      duration: 3 + rand() * 8,
      delay: rand() * 9,
      variant: VARIANTS[i % VARIANTS.length],
    });
    i++;
  }
  return points;
})();

// A handful of deliberately bigger, clickable windows — "scroll or click on
// one of the windows" from the brief. Same destination as the hero CTA.
// Hand-placed (not seeded) so each sits clearly apart from the ambient field,
// and clear of the sun disc.
const HOTSPOTS = [
  { id: "h0", x: 15, y: 55 },
  { id: "h1", x: 28, y: 42 },
  { id: "h2", x: 70, y: 44 },
  { id: "h3", x: 82, y: 56 },
  { id: "h4", x: 58, y: 70 },
  { id: "h5", x: 42, y: 75 },
];

export default function Skyline({ scrollYProgress, onWindowClick }) {
  // Backdrop drifts slowest (far), corners drift a bit faster in opposing
  // directions (near) — the depth cue the brief asks for, built from crops
  // of the same photograph rather than invented geometry.
  const prefersReducedMotion = useReducedMotion();
  const backdropY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ["0%", "0%"] : ["0%", "-6%"]
  );
  const leftY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ["0%", "0%"] : ["0%", "4%"]
  );
  const rightY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ["0%", "0%"] : ["0%", "5%"]
  );

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden">
      {/* Purely decorative — the real interactive windows are a separate layer below */}
      <div className="absolute inset-0" aria-hidden>
        <motion.img
          src={skylineFull}
          alt=""
          style={{ y: backdropY }}
          className="absolute inset-0 w-full h-full object-cover object-bottom scale-[1.04]"
        />

        {/* City lights blinking — opacity-only keyframes, cheap even at this count */}
        {GLOW_WINDOWS.map((w) => (
          <span
            key={w.id}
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

        <motion.img
          src={cornerLeft}
          alt=""
          style={{ y: leftY }}
          className="absolute left-0 bottom-0 w-[30%] md:w-[26%] max-w-[420px] h-auto object-contain object-bottom"
        />
        <motion.img
          src={cornerRight}
          alt=""
          style={{ y: rightY }}
          className="absolute right-0 bottom-0 w-[20%] md:w-[16%] max-w-[260px] h-auto object-contain object-bottom"
        />

        {/* Top vignette keeps the title readable over the busy sky */}
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-bgPrimary/80 to-transparent" />
      </div>

      {/* Real, keyboard-reachable windows — "scroll or click on one of the
          windows" from the brief. Bigger hit target than their visible glow. */}
      {onWindowClick && (
        <div className="absolute inset-0">
          {HOTSPOTS.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={onWindowClick}
              aria-label="Who lives here? — peek through a window"
              className="window-hotspot light-steady absolute rounded-full flex items-center justify-center"
              style={{
                left: `${h.x}%`,
                top: `${h.y}%`,
                width: "38px",
                height: "38px",
                marginLeft: "-19px",
                marginTop: "-19px",
              }}
            >
              <span
                aria-hidden
                className="block rounded-full"
                style={{
                  width: "16px",
                  height: "16px",
                  background:
                    "radial-gradient(circle, rgba(255,217,142,0.95) 0%, rgba(255,181,107,0.45) 55%, transparent 80%)",
                  mixBlendMode: "screen",
                }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
