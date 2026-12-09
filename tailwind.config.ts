import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          ink: "#0B1512",
          forest: "#0F3D2E",
          emerald: "#16A34A",
          mint: "#22C55E",
          gold: "#D9A441",
          sand: "#F7F4EE",
        },
      },
    },
  },
  plugins: [],
};

export default config;
