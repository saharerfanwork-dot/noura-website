/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        persian: ["Darbareh", "Vazirmatn", "Tahoma", "system-ui", "sans-serif"],
        studio: ["Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      colors: {
        paper: "rgb(var(--page-rgb) / <alpha-value>)",
        ink: {
          1: "rgb(var(--ink1-rgb) / <alpha-value>)",
          2: "rgb(var(--ink2-rgb) / <alpha-value>)",
          3: "rgb(var(--ink3-rgb) / <alpha-value>)",
          4: "rgb(var(--ink4-rgb) / <alpha-value>)",
          5: "rgb(var(--ink5-rgb) / <alpha-value>)",
        },
        amber: {
          brand: "rgb(var(--accent-rgb) / <alpha-value>)",
        },
        teal: {
          brand: "rgb(var(--teal-rgb) / <alpha-value>)",
          deep: "rgb(var(--teal-deep-rgb) / <alpha-value>)",
        },
        macro: {
          protein: "rgb(var(--macro-protein-rgb) / <alpha-value>)",
          carb: "rgb(var(--macro-carb-rgb) / <alpha-value>)",
          fat: "rgb(var(--macro-fat-rgb) / <alpha-value>)",
        },
        wellness: {
          sage: "rgb(var(--exercise-rgb) / <alpha-value>)",
          sleep: "rgb(var(--sleep-rgb) / <alpha-value>)",
          cycle: "rgb(var(--cycle-rgb) / <alpha-value>)",
        },
      },
      borderRadius: {
        card: "1.5rem",
        panel: "2rem",
      },
      boxShadow: {
        soft: "var(--shadow-soft)",
        card: "var(--shadow-card)",
        glass: "var(--glass-shadow)",
        accent: "var(--shadow-accent)",
      },
    },
  },
  plugins: [],
};
