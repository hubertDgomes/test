import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#102822",
        forest: "#15684f",
        emeraldDeep: "#0d4a38",
        mint: "#e7f5ed",
        paper: "#f6f8f5",
        gold: "#f4b740"
      },
      boxShadow: {
        soft: "0 14px 40px -12px rgba(16, 40, 34, 0.08), 0 2px 8px -2px rgba(16, 40, 34, 0.04)",
        elevated: "0 24px 60px -15px rgba(16, 40, 34, 0.14), 0 4px 16px -4px rgba(16, 40, 34, 0.06)",
        glow: "0 12px 32px -6px rgba(21, 104, 79, 0.28)"
      },
      keyframes: {
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px) rotate(2deg)" },
          "50%": { transform: "translateY(-8px) rotate(1deg)" }
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        eqBar: {
          "0%, 100%": { transform: "scaleY(0.35)" },
          "50%": { transform: "scaleY(1)" }
        }
      },
      animation: {
        "float-slow": "floatSlow 5s ease-in-out infinite",
        "fade-up": "fadeUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "eq-1": "eqBar 0.8s ease-in-out infinite",
        "eq-2": "eqBar 0.6s ease-in-out 0.15s infinite",
        "eq-3": "eqBar 0.9s ease-in-out 0.3s infinite"
      }
    }
  },
  plugins: []
};

export default config;
