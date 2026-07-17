import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "var(--paper)",
        card: "var(--card)",
        pine: "var(--pine)",
        moss: "var(--moss)",
        "moss-soft": "var(--moss-soft)",
        gold: "var(--gold)",
        "gold-soft": "var(--gold-soft)",
        bluey: "var(--blue)",
        ink: "var(--ink)",
        "ink-soft": "var(--ink-soft)",
        line: "var(--line)",
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        body: ["Nunito", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "1.25rem",
        pill: "999px",
      },
      boxShadow: {
        soft: "0 2px 10px rgba(44, 74, 54, 0.07)",
        lift: "0 6px 24px rgba(44, 74, 54, 0.12)",
      },
    },
  },
  plugins: [],
} satisfies Config;
