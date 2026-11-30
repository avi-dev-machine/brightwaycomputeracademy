import type { Config } from "tailwindcss";

/**
 * Brightway Computer Academy — Design Tokens (Quiet Luxury · Soft-UI · Glass & Gold)
 * Colour ratio: ~60% white/ivory, 25% blue/navy, 10% gold, 5% neutral.
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "var(--navy-950)", // #050F24
          900: "var(--navy-900)", // #0A1F44
        },
        royal: {
          600: "var(--blue-600)", // #1D4ED8
          500: "var(--blue-500)", // #3B82F6
          100: "var(--blue-100)", // #E6EEFB
        },
        ivory: "var(--ivory)", // #F7F9FD
        gold: {
          500: "var(--gold-500)", // #C9A227
          300: "var(--gold-300)", // #E8CF7A
        },
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-manrope)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      boxShadow: {
        "soft-raised":
          "12px 12px 32px rgba(10, 31, 68, 0.08), -10px -10px 28px rgba(255, 255, 255, 0.9)",
        "soft-raised-sm":
          "6px 6px 18px rgba(10, 31, 68, 0.06), -6px -6px 16px rgba(255, 255, 255, 0.9)",
        "soft-hover":
          "16px 16px 40px rgba(10, 31, 68, 0.11), -12px -12px 32px rgba(255, 255, 255, 0.95)",
        "soft-inset":
          "inset 4px 4px 10px rgba(10, 31, 68, 0.07), inset -4px -4px 10px rgba(255, 255, 255, 0.9)",
        "glass-panel":
          "0 16px 40px rgba(10, 31, 68, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.85)",
      },
      borderRadius: {
        card: "24px",
        "card-lg": "28px",
      },
      transitionTimingFunction: {
        luxury: "cubic-bezier(0.22, 1, 0.36, 1)",
        curtain: "cubic-bezier(0.76, 0, 0.24, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
