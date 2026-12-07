import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F1F1EC",
        ink: "#0C0F0D",
        forest: "#08170F",
        moss: "#123026",
        lime: "#C9F86A",
        lav: "#E6DEF8",
        mint: "#DDF1D5",
        butter: "#F6F0C6",
        sky: "#DDE8F8",
        line: "rgba(12,15,13,0.08)",
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "SF Pro Display",
          "SF Pro Text",
          "Inter",
          "Segoe UI",
          "sans-serif",
        ],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      boxShadow: {
        float: "0 24px 60px -24px rgba(8,23,15,0.45)",
        card: "0 30px 60px -30px rgba(0,0,0,0.6)",
        nav: "0 18px 40px -14px rgba(8,23,15,0.28)",
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        sheet: {
          "0%": { transform: "translateY(100%)" },
          "100%": { transform: "translateY(0)" },
        },
        fade: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        rise: "rise .5s cubic-bezier(.22,1,.36,1) both",
        sheet: "sheet .38s cubic-bezier(.22,1,.36,1) both",
        fade: "fade .25s ease both",
      },
    },
  },
  plugins: [],
};

export default config;
