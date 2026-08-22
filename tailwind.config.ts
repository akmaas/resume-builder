import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FAF9F5",
        "paper-dim": "#F1EFE8",
        ink: "#14181C",
        "ink-soft": "#454B52",
        line: "#DAD5C8",
        signal: {
          DEFAULT: "#1B8A5A",
          dim: "#E7F3EC",
        },
        redact: {
          DEFAULT: "#D98A2B",
          dim: "#FBEEDC",
        },
        scan: {
          DEFAULT: "#1F3A93",
        },
      },
      fontFamily: {
        mono: ["'JetBrains Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
        sans: ["'IBM Plex Sans'", "system-ui", "sans-serif"],
      },
      keyframes: {
        scanline: {
          "0%": { transform: "translateY(0%)" },
          "100%": { transform: "translateY(2600%)" },
        },
        fadein: {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        scanline: "scanline 3.2s cubic-bezier(0.65,0,0.35,1) infinite",
        fadein: "fadein 0.5s ease-out both",
      },
    },
  },
  plugins: [],
};
export default config;
