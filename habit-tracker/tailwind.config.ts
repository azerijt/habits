import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "hsl(var(--color-cream) / <alpha-value>)",
        card: "hsl(var(--color-card) / <alpha-value>)",
        line: "hsl(var(--color-line) / <alpha-value>)",
        ink: "hsl(var(--color-ink) / <alpha-value>)",
        sage: "hsl(var(--color-sage) / <alpha-value>)",
        terracotta: "hsl(var(--color-terracotta) / <alpha-value>)",
        lavender: "hsl(var(--color-lavender) / <alpha-value>)",
      },
      boxShadow: {
        card: "0 8px 24px hsl(var(--color-shadow) / 0.08)",
        soft: "0 4px 14px hsl(var(--color-shadow) / 0.06)",
      },
      keyframes: {
        pulseSoft: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.03)" },
        },
      },
      animation: {
        pulseSoft: "pulseSoft 2.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
