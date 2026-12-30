/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bgPrimary: "#17182A",
        bgSecondary: "#252642",
        accentPurple: "#A78BFA",
        accentPink: "#F28ACB",
        accentOrange: "#FFB56B",
        accentCyan: "#78E6F7",
        cream: "#FFF7ED",
        textMain: "#F8F7FF",
        textMuted: "#CFCFE8",
      },
      fontFamily: {
        heading: ["'Space Grotesk'", "sans-serif"],
        display: ["'Syne'", "sans-serif"],
        body: ["'Manrope'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
        quote: ["'Cormorant Garamond'", "serif"],
      },
      backgroundImage: {
        sunset: "linear-gradient(135deg, #A78BFA 0%, #F28ACB 50%, #FFB56B 100%)",
      },
      maxWidth: {
        measure: "68ch",
      },
    },
  },
  plugins: [],
};
