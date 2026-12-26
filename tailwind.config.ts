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
        bg: "#050706",
        glow: "#101A10",
        card: "#0E1410",
        "card-elevated": "#151F16",
        accent: "#B7FF00",
        "text-main": "#F4F7F2",
        "text-secondary": "#A4AEA5",
        "btn-text": "#101800",
      },
      fontFamily: {
        sans: ["var(--font-manrope)", "Manrope", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "18px",
        btn: "14px",
      },
    },
  },
  plugins: [],
};

export default config;
