import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        rausch: { DEFAULT: "#FF385C", dark: "#E31C5F", soft: "#FFF1F3" },
        ink: { DEFAULT: "#222222", soft: "#717171" },
        line: "#DDDDDD",
        wash: "#F7F7F7",
      },
      fontFamily: {
        sans: ['"Airbnb Cereal VF"', "Circular", "-apple-system", "BlinkMacSystemFont", "Roboto", '"Helvetica Neue"', "sans-serif"],
      },
      boxShadow: {
        card: "0 6px 16px rgba(0,0,0,0.12)",
        search: "0 3px 12px rgba(0,0,0,0.12)",
        pop: "0 8px 28px rgba(0,0,0,0.18)",
      },
    },
  },
  plugins: [],
};
export default config;
