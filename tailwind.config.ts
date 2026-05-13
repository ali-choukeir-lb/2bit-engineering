import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#0e8fcf",
        secondary: "#102c47",
        ink: "#143047",
        "on-primary": "#ffffff",
        "on-secondary": "#e9f6ff",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Arial", "sans-serif"],
        display: ["var(--font-display)", "Arial", "sans-serif"],
      },
      backgroundImage: {
        "glass-blue":
          "linear-gradient(135deg, rgba(16, 44, 71, 0.88), rgba(16, 44, 71, 0.64))",
        "glass-blue-hover":
          "linear-gradient(135deg, rgba(21, 58, 90, 0.9), rgba(16, 44, 71, 0.72))",
        "hero-light":
          "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
        "news-bg":
          "linear-gradient(180deg, #f6fbff 0%, #eef5ff 100%)",
      },
      boxShadow: {
        glass: "0 10px 24px rgba(8, 23, 39, 0.28)",
        card: "0 10px 24px rgba(15, 35, 60, 0.15)",
        "card-hover": "0 16px 32px rgba(15, 35, 60, 0.22)",
        "card-dark": "0 12px 30px rgba(0, 0, 0, 0.4)",
      },
      borderColor: {
        glass: "rgba(159, 231, 255, 0.42)",
      },
      keyframes: {
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-14px)" },
        },
      },
      animation: {
        "float-slow": "floatSlow 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
