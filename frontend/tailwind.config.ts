import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#07111f",
        mist: "#edf4ff",
        signal: "#ff7a18",
        wave: "#0496ff",
        ember: "#ff4d6d",
      },
      boxShadow: {
        panel: "0 24px 80px rgba(7, 17, 31, 0.18)",
      },
    },
  },
  plugins: [],
};

export default config;
