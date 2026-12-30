import { motion, useReducedMotion } from "framer-motion";
import { stats, inventory } from "../data.js";

// Four accent colors cycling per bar/tag — the same palette used everywhere
// else on the site, just doing a labeling job here (each item gets a
// distinct, consistent color across visits).
const BAR_COLORS = ["#A78BFA", "#F28ACB", "#FFB56B", "#78E6F7"];

function StatBar({ stat, index, reduced }) {
  const color = BAR_COLORS[index % BAR_COLORS.length];
  const fill = Math.max(0, Math.min(10, stat.value)) / 10;

  return (
    <div className="flex items-center gap-4">
      <span className="font-mono text-xs md:text-sm text-textMuted w-40 md:w-48 shrink-0 text-right">
        {stat.label}
      </span>
      <div className="relative flex-1 h-2.5 rounded-full bg-black/30 overflow-hidden">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full origin-left"
          style={{
            background: color,
            boxShadow: `0 0 10px 1px ${color}99, 0 0 2px ${color}`,
            width: "100%",
          }}
          initial={{ scaleX: reduced ? fill : 0 }}
          whileInView={{ scaleX: fill }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{
            duration: 0.7,
            delay: reduced ? 0 : index * 0.08,
            ease: [0.23, 1, 0.32, 1],
          }}
        />
      </div>
      <span className="font-mono text-[11px] text-textMuted/70 w-10 shrink-0">
        {stat.value}/10
      </span>
    </div>
  );
}

// The quick at-a-glance tech list — always visible under the About text, no
// click required. Kept separate from the Operating System hologram so
// visitors who never click the monitor still see the tech stack.
export function TechList() {
  const reduced = useReducedMotion();
  return (
    <div className="flex flex-wrap justify-center gap-2.5">
      {inventory.map((item, i) => (
        <motion.span
          key={item}
          initial={{ opacity: 0, y: 6 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{
            duration: 0.4,
            delay: reduced ? 0 : i * 0.05,
            ease: [0.23, 1, 0.32, 1],
          }}
          className="font-mono text-xs text-textMuted border border-white/10 rounded-full px-3 py-1"
        >
          {item}
        </motion.span>
      ))}
    </div>
  );
}

// The "Operating System" stat bars — content of the hologram that pops up
// when the monitor is clicked. headingId lets the opening Modal point its
// aria-labelledby at this heading.
export function OperatingSystemPanel({ headingId }) {
  const reduced = useReducedMotion();

  return (
    <div>
      <h3
        id={headingId}
        className="font-mono text-xs tracking-[0.2em] uppercase text-accentCyan mb-6 text-center"
        style={{ textShadow: "0 0 10px rgba(120,230,247,0.5)" }}
      >
        Operating System
      </h3>

      <div className="flex flex-col gap-4">
        {stats.map((stat, i) => (
          <StatBar key={stat.label} stat={stat} index={i} reduced={reduced} />
        ))}
      </div>
    </div>
  );
}
