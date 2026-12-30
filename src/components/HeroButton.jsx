import { motion } from "framer-motion";

export default function HeroButton({ onClick, children }) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="relative px-8 py-3 rounded-full font-heading font-medium text-textMain
                 bg-gradient-to-r from-accentPurple to-accentPink
                 shadow-[0_0_0_rgba(167,139,250,0)]
                 hover:shadow-[0_0_28px_rgba(242,138,203,0.55)]
                 transition-shadow duration-500"
    >
      {children}
    </motion.button>
  );
}
