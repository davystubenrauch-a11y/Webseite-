import type { Config } from "tailwindcss";

/**
 * FOAV design system: 100 % monochrome.
 * The colour values live in design/tokens.css (CSS variables, imported by app/globals.css and
 * inlined into the static pages by design/build.py). Tailwind only points at those variables,
 * so there is exactly one place to change a colour.
 *
 *  studio    #FAFAFA  page background, header, floating pills
 *  surface   #F3F3F5  cards, showcase areas, pills on the page
 *  muted     #6E6E73  secondary text, nav links, meta
 *  graphite  #141416  raised dark cards, hover of primary buttons
 *  obsidian  #0A0B0E  headlines, text, logo, primary buttons
 *  ondark    #F4F5F7  text on dark
 *  line      #E5E5E7  fine border on light
 *
 * No colour accents in the interface. Colour comes only from photos, videos, renderings,
 * device mockups and the Google logo on the NFC plate (`google.*` below is for that plate only).
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.ts"],
  theme: {
    extend: {
      colors: {
        studio: "var(--studio)",
        surface: "var(--surface)",
        muted: "var(--muted)",
        graphite: "var(--graphite)",
        obsidian: "var(--obsidian)",
        ondark: "var(--on-dark)",
        line: {
          DEFAULT: "var(--border-solid)",
          soft: "var(--border)",
          strong: "var(--border-strong)",
          dark: "var(--border-dark)",
        },
        google: {
          blue: "#4285F4",
          red: "#EA4335",
          yellow: "#FBBC05",
          green: "#34A853",
        },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        heading: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-serif)", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(10,11,14,0.04), 0 24px 48px -32px rgba(10,11,14,0.18)",
        lift: "0 1px 2px rgba(10,11,14,0.05), 0 32px 64px -36px rgba(10,11,14,0.28)",
        ring: "0 0 0 4px rgba(10,11,14,0.14)",
      },
      maxWidth: {
        site: "78rem",
      },
      keyframes: {
        drift: {
          "0%,100%": { transform: "translate3d(0,0,0) scale(1)" },
          "50%": { transform: "translate3d(2%,-3%,0) scale(1.06)" },
        },
      },
      animation: {
        drift: "drift 24s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
