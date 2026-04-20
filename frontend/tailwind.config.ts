import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--primary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        ink: "#07111f",
        mist: "#edf4ff",
        signal: "#ff7a18",
        wave: "#0496ff",
        ember: "#ff4d6d",
        // Product design tokens
        pg: {
          bg: {
            base: "var(--pg-bg-base)",
            panel: "var(--pg-bg-panel)",
            elevated: "var(--pg-bg-elevated)",
            sunken: "var(--pg-bg-sunken)",
            hover: "var(--pg-bg-hover)",
            line: "var(--pg-bg-line)",
            "line-strong": "var(--pg-bg-line-strong)",
            plot: "var(--pg-bg-plot)",
          },
          ink: {
            black: "var(--pg-ink-black)",
            body: "var(--pg-ink-body)",
            dim: "var(--pg-ink-dim)",
            faint: "var(--pg-ink-faint)",
            muted: "var(--pg-ink-muted)",
            white: "var(--pg-ink-white)",
          },
          accent: {
            clay: "var(--pg-accent-clay)",
            "clay-deep": "var(--pg-accent-clay-deep)",
            ochre: "var(--pg-accent-ochre)",
            sage: "var(--pg-accent-sage)",
            rust: "var(--pg-accent-rust)",
            plum: "var(--pg-accent-plum)",
            cream: "var(--pg-accent-cream)",
          },
          sem: {
            "pos-weight": "var(--pg-sem-pos-weight)",
            "neg-weight": "var(--pg-sem-neg-weight)",
            "pos-act": "var(--pg-sem-pos-act)",
            "neg-act": "var(--pg-sem-neg-act)",
            loss: "var(--pg-sem-loss)",
            acc: "var(--pg-sem-acc)",
            emphasis: "var(--pg-sem-emphasis)",
          },
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        panel: "0 24px 80px rgba(7, 17, 31, 0.18)",
        "pg-sm": "var(--pg-shadow-sm)",
        "pg-md": "var(--pg-shadow-md)",
      },
    },
  },
  plugins: [],
};

export default config;
