import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import HeroButton from "./HeroButton.jsx";
import ScrollIndicator from "./ScrollIndicator.jsx";
import { profile } from "../data.js";

export default function Hero({ onEnter }) {
  const [titleIndex, setTitleIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setTitleIndex((i) => (i + 1) % profile.titles.length);
    }, 3200);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative z-30 flex flex-col items-center text-center px-6 h-full pt-[24vh] md:pt-[22vh] pointer-events-none">
      <motion.h1
        className="neon-flicker font-heading text-5xl md:text-7xl font-semibold tracking-tight text-textMain"
        style={{ textShadow: "0 2px 24px rgba(23,24,42,0.9), 0 0 18px rgba(167,139,250,0.5)" }}
      >
        {profile.name}
      </motion.h1>

      <div className="h-8 mt-4 relative w-full max-w-md">
        <AnimatePresence mode="wait">
          <motion.p
            key={profile.titles[titleIndex]}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            className="absolute inset-x-0 font-body text-lg md:text-xl text-accentCyan"
            style={{ textShadow: "0 1px 12px rgba(23,24,42,0.85)" }}
          >
            {profile.titles[titleIndex]}
          </motion.p>
        </AnimatePresence>
      </div>

      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.7, ease: "easeOut" }}
        className="mt-8 font-body text-textMuted text-sm md:text-base max-w-sm leading-relaxed"
        style={{ textShadow: "0 1px 10px rgba(23,24,42,0.8)" }}
      >
        {profile.tagline}
        <br />
        <span className="font-quote italic text-textMain text-lg md:text-xl">
          {profile.taglineAccent}
        </span>
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.6, duration: 0.6, ease: "easeOut" }}
        className="mt-10 pointer-events-auto"
      >
        <HeroButton onClick={onEnter}>Who lives here?</HeroButton>
      </motion.div>

      <ScrollIndicator />
    </div>
  );
}
