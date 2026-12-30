import { useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Modal from "./Modal.jsx";

import aiGenai from "../assets/art/cards/ai-genai.png";
import java from "../assets/art/cards/java.png";
import python from "../assets/art/cards/python.png";
import webDev from "../assets/art/cards/web-dev.png";
import dsa from "../assets/art/cards/dsa.png";
import databases from "../assets/art/cards/databases.png";
import ragLlm from "../assets/art/cards/rag-llm.png";
import devops from "../assets/art/cards/devops.png";
import systemDesign from "../assets/art/cards/system-design.png";
import projectBuilding from "../assets/art/cards/project-building.png";
import creativeTech from "../assets/art/cards/creative-tech.png";
import leadership from "../assets/art/cards/leadership.png";
import learning from "../assets/art/cards/learning.png";
import wildcard from "../assets/art/cards/wildcard.png";

// The deck: real card art, one per skill/interest, in the same rank order
// the cards were drawn in (Ace high down to the pips, Wildcard closing it out).
const CARD_DECK = [
  { img: aiGenai, rank: "A", suit: "♠", label: "AI / GenAI" },
  { img: java, rank: "K", suit: "♥", label: "Java" },
  { img: python, rank: "Q", suit: "♦", label: "Python" },
  { img: webDev, rank: "J", suit: "♣", label: "Web Dev" },
  { img: dsa, rank: "10", suit: "♠", label: "DSA & Problem Solving" },
  { img: databases, rank: "9", suit: "♦", label: "Databases" },
  { img: ragLlm, rank: "8", suit: "♣", label: "RAG & LLM Systems" },
  { img: devops, rank: "7", suit: "♥", label: "DevOps" },
  { img: systemDesign, rank: "6", suit: "♠", label: "System Design" },
  { img: projectBuilding, rank: "5", suit: "♦", label: "Project Building" },
  { img: creativeTech, rank: "4", suit: "♣", label: "Creative Tech" },
  { img: leadership, rank: "3", suit: "♥", label: "Leadership & Collaboration" },
  { img: learning, rank: "2", suit: "♠", label: "Learning & Adaptability" },
  { img: wildcard, rank: "A", suit: "♥", label: "Wildcard" },
];

// Hand-tilted, not randomized: a small deliberate wobble per word reads as
// playful; a randomized one would reshuffle on every edit and risk tipping
// into illegible.
const HEADING_WORDS = [
  { text: "Cards", rotate: -7, y: -3, color: "text-accentCyan" },
  { text: "I", rotate: 5, y: 4 },
  { text: "Play", rotate: -4, y: -2, color: "text-accentPink" },
  { text: "With", rotate: 6, y: 3 },
];

const SUIT_NAMES = { "♠": "Spades", "♥": "Hearts", "♦": "Diamonds", "♣": "Clubs" };
const RANK_NAMES = { A: "Ace", K: "King", Q: "Queen", J: "Jack" };

function cardAlt(card) {
  const rank = RANK_NAMES[card.rank] ?? card.rank;
  const suit = SUIT_NAMES[card.suit] ?? card.suit;
  return `${rank} of ${suit}: ${card.label}`;
}

// Deterministic jitter, same seeding technique Apartment.jsx uses for its
// window lights, so the scatter looks tossed but doesn't reshuffle on
// every re-render.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

// Loose grid plus per-card jitter: keeps 14 cards legibly spread across the
// open screen instead of either a rigid grid or fully random overlap.
const COLUMNS = 5;
const ROWS = 3;

// A deterministic shuffle for the burst order, so the cards don't fly out
// in strict A-K-Q rank order (mechanical) but in a riffled order (natural).
const shuffleRand = seeded(777);
const burstOrder = CARD_DECK.map((_, i) => i)
  .map((i) => ({ i, key: shuffleRand() }))
  .sort((a, b) => a.key - b.key)
  .map((entry) => entry.i);
const burstDelayIndex = new Array(CARD_DECK.length);
burstOrder.forEach((originalIndex, position) => {
  burstDelayIndex[originalIndex] = position;
});

const SCATTER = CARD_DECK.map((card, i) => {
  const rand = seeded(i * 97 + 13);
  const col = i % COLUMNS;
  const row = Math.floor(i / COLUMNS);
  const cellW = 100 / COLUMNS;
  const cellH = 100 / ROWS;
  return {
    ...card,
    left: cellW * col + cellW / 2 + (rand() - 0.5) * cellW * 0.7,
    top: cellH * row + cellH / 2 + (rand() - 0.5) * cellH * 0.7,
    rotate: (rand() - 0.5) * 36,
    deckTilt: (rand() - 0.5) * 14,
    delayIndex: burstDelayIndex[i],
  };
});

// Clicking the poker box opens this: the deck bursts from its center and
// settles loose across the screen, no card-box background behind it, like
// a hand thrown down on a table. No motion plays under prefers-reduced-motion.
export default function CardBoxModal({ open, onClose }) {
  const reduced = useReducedMotion();
  const containerRef = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => setSize({ w: el.offsetWidth, h: el.offsetHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy="card-box-heading"
      panelClassName="max-w-4xl"
    >
      <div className="px-4 py-10 md:px-10">
        <h3
          id="card-box-heading"
          className="font-heading text-xl md:text-2xl text-textMain mb-1 text-center flex flex-wrap justify-center gap-x-2"
          style={{ textShadow: "0 2px 12px rgba(0,0,0,0.7)" }}
        >
          {HEADING_WORDS.map((word) => (
            <span
              key={word.text}
              className={`inline-block ${word.color ?? ""}`}
              style={{ transform: `rotate(${word.rotate}deg) translateY(${word.y}px)` }}
            >
              {word.text}
            </span>
          ))}
        </h3>
        <p
          className="text-textMuted text-sm text-center mb-6"
          style={{ textShadow: "0 1px 8px rgba(0,0,0,0.7)" }}
        >
          A deck of skills and interests I pick from, depending on the game.
        </p>

        <div
          ref={containerRef}
          className="relative w-full h-[420px] sm:h-[480px] md:h-[560px]"
        >
          {size.w > 0 &&
            SCATTER.map((card) => {
              // Travel offset: from the container's center (plus a slight
              // rise) to this card's resting slot, in screen-space pixels so
              // the card's own spin doesn't bend its flight path.
              const dx = ((50 - card.left) / 100) * size.w;
              const dy = ((50 - card.top) / 100) * size.h + 36;

              return (
                <motion.div
                  key={card.label}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${card.left}%`,
                    top: `${card.top}%`,
                    width: "clamp(72px, 13vw, 128px)",
                    aspectRatio: "5 / 9",
                  }}
                  whileHover={{ zIndex: 30 }}
                >
                  <motion.div
                    className="absolute inset-0"
                    initial={
                      reduced
                        ? false
                        : { x: dx, y: dy, rotate: card.deckTilt, scale: 0.55, opacity: 0 }
                    }
                    animate={{ x: 0, y: 0, rotate: card.rotate, scale: 1, opacity: 1 }}
                    whileHover={{ scale: 1.14 }}
                    transition={{
                      duration: 0.6,
                      delay: reduced ? 0 : 0.1 + card.delayIndex * 0.045,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <img
                      src={card.img}
                      alt={cardAlt(card)}
                      className="block w-full h-full"
                      style={{
                        objectFit: "cover",
                        borderRadius: "10px",
                        boxShadow: "0 10px 24px rgba(0,0,0,0.55)",
                      }}
                    />
                  </motion.div>
                </motion.div>
              );
            })}
        </div>
      </div>
    </Modal>
  );
}
