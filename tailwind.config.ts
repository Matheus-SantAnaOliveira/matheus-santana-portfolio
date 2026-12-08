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
        // zinc-500 padrão (#71717a) fica abaixo de 4.5:1 sobre os fundos escuros; este tom passa no WCAG AA (~5.4:1)
        zinc: { 500: "#8b8b95" },
        obsidian: "#09090B",
        graphite: "#0D1117",
        surface: "rgba(255, 255, 255, 0.03)",
        electric: {
          DEFAULT: "#38BDF8",
          glow: "#0EA5E9",
        },
        gold: {
          DEFAULT: "#F59E0B",
          soft: "#FBBF24",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      animation: {
        "marquee-slow": "marquee 32s linear infinite",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
