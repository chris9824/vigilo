import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        vigilo: {
          canvas: "#F8FAFC",
          card: "#FFFFFF",
          border: "#E2E8F0",
          fg: "#0F172A",
          "fg-muted": "#475569",
          accent: "#1D4ED8",
          "accent-hover": "#1E40AF",
          success: "#16A34A",
          warning: "#D97706",
          danger: "#DC2626",
          /** Entre warning et danger — faiblesses / HIGH */
          "risk-high": "#EA580C",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgb(15 23 42 / 0.04), 0 4px 12px rgb(15 23 42 / 0.06)",
        "card-sm": "0 1px 2px rgb(15 23 42 / 0.05)",
        /** Cartes KPI / blocs mis en avant — légère élévation */
        kpi: "0 1px 2px rgb(15 23 42 / 0.045), 0 8px 20px -6px rgb(15 23 42 / 0.08)",
      },
      borderRadius: {
        xl: "0.75rem",
        "2xl": "1rem",
      },
      accentColor: {
        vigilo: "#1D4ED8",
      },
    },
  },
  plugins: [],
};

export default config;
